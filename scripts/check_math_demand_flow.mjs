// Normal UI path, including cache invalidation when changing demand modes.
import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { CDPClient, getFreePort, ensureServerRunning, CHROME_PATH, getAuditBaseUrl } from './export_audit_topic.mjs'

import { demandCases } from './math-demand-cases.mjs'

await ensureServerRunning()
const caseKey = process.argv[2] || '--plusminus'
const probe = demandCases[caseKey]
if (!probe) throw new Error('Unknown demand case: ' + caseKey)
const orientation = caseKey === '--orientation'
const { topic, chipLabel } = probe
const out = path.resolve(`scratch/lehrplan-ab-roadmap/${probe.directory}/ui`)
fs.mkdirSync(out, { recursive: true })
const port = await getFreePort(9360), sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const chrome = spawn(CHROME_PATH, ['--headless=new', `--remote-debugging-port=${port}`, '--disable-gpu', '--no-sandbox', '--window-size=1400,1800', 'about:blank'], { windowsHide: true, stdio: 'ignore' })
let ws
try {
  let target
  for (let i = 0; i < 40; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); if (target) break } catch {}
    await sleep(150)
  }
  if (!target) throw new Error('Chrome unavailable')
  ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
  const cdp = new CDPClient(ws)
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable')
  await cdp.send('Page.navigate', { url: getAuditBaseUrl() + '/dashboard/tool/aufgaben-differenziert' })
  for (let i = 0; i < 100; i++) {
    if (await cdp.eval(`!!document.getElementById('thema')`)) break
    await sleep(250)
  }
  const change = async (id, value) => {
    const ok = await cdp.eval(`(() => {const el=document.getElementById(${JSON.stringify(id)});if(!el)return false;if(el.value===${JSON.stringify(value)})return true;Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event('change',{bubbles:true}));return true})()`)
    if (!ok) throw new Error('Missing select: ' + id)
    await sleep(300)
  }
  await sleep(1500) // Allow initial client effects to install the topic defaults before interacting.
  await change('fach', 'Mathematik'); await change('klasse', `${probe.grade}. Klasse`); await change('thema', topic)
  const clicked = await cdp.eval(`(() => {const label=[...document.querySelectorAll('label')].find(l=>l.textContent.includes('Bild aktivieren'));const input=label?.querySelector('input');if(input?.checked)input.click();const buttons=[...document.querySelectorAll('button')];const pages=buttons.find(b=>b.textContent.includes('Mehrere DIN-A4-Seiten'));pages?.click();const chip=buttons.find(b=>b.textContent.startsWith('+ '+${JSON.stringify(chipLabel)}));if(!chip)return buttons.some(b=>b.textContent.startsWith('✓'+${JSON.stringify(chipLabel)})||b.textContent.startsWith('✓ '+${JSON.stringify(chipLabel)}));chip.click();return true})()`)
  if (!clicked) throw new Error('Missing selectable investigation chip: ' + JSON.stringify(await cdp.eval(`({topic:document.getElementById('thema')?.value,buttons:[...document.querySelectorAll('button')].map(b=>b.textContent).filter(t=>/untersuchen|Plus|Nachbar|Kopfrechnen/.test(t))})`)))
  await sleep(300)
  if (probe.extraChip) {
    const extra = await cdp.eval(`(() => {const chip=[...document.querySelectorAll('button')].find(b=>b.textContent.startsWith('+ '+${JSON.stringify(probe.extraChip)}));if(!chip)return false;chip.click();return true})()`)
    if (!extra) throw new Error('Missing extra selectable chip: '+probe.extraChip)
    await sleep(300)
  }
  const results = []
  if (probe.investigationCount) {
    const label = 'Anzahl ' + chipLabel
    const selector = `input[type="number"][aria-label=${JSON.stringify(label)}]`
    const found = await cdp.eval(`(() => {const input=document.querySelector(${JSON.stringify(selector)});if(!input)return false;input.focus();input.select();return true})()`)
    if (!found) throw new Error('Missing investigation quantity input: '+label)
    await cdp.send('Input.insertText', { text: String(probe.investigationCount) }); await sleep(200)
    if (await cdp.eval(`document.querySelector(${JSON.stringify(selector)}).value`) !== String(probe.investigationCount)) throw new Error('Investigation quantity not applied')
  }
  for (const mode of ['AB_III', 'AB_I', 'AB_II', 'mixed']) {
    await change('math-demand-mode', mode)
    const generated = await cdp.eval(`(() => {const b=[...document.querySelectorAll('button')].find(b=>/Arbeitsblatt generieren|Arbeitsblatt aktualisieren/.test(b.textContent));if(!b||b.disabled)return false;b.click();return true})()`)
    if (!generated) throw new Error('Generate unavailable')
    let result
    for (let attempt = 0; attempt < 80; attempt++) {
      await sleep(250)
      result = await cdp.eval(`(() => {const area=document.getElementById('arbeitsblatt-print-area');if(!area)return null;return {mode:document.getElementById('math-demand-mode').value,levels:[...area.querySelectorAll('[data-demand-level]')].map(x=>x.dataset.demandLevel),variants:[...area.querySelectorAll('[data-demand-variant]')].map(x=>x.dataset.demandVariant),ready:area.dataset.mathPrintReady,errors:area.dataset.mathLayoutErrors,selected:[...document.querySelectorAll('button')].filter(b=>b.textContent.startsWith('✓')).map(b=>b.textContent)}})()`)
      if (result?.levels.length && result.ready === 'true' && (mode === 'mixed' ? new Set(result.levels).size === 3 : result.levels.every(x => x === mode))) break
    }
    if (!result?.levels.length || result.ready !== 'true' || (mode === 'mixed' ? new Set(result.levels).size !== 3 : result.levels.some(x => x !== mode))) throw new Error('Wrong mode or blocked layout: ' + JSON.stringify(result))
    if (mode === 'AB_II' && !probe.variants.every(v => result.variants.includes(v))) throw new Error('Missing AB II variants: ' + probe.variants.join(', '))
    if (result.selected.length !== probe.selected) throw new Error('Selection changed unexpectedly: '+JSON.stringify(result.selected))
    if (probe.pdf) {
      for (const view of ['Schülerblatt', 'Lösungsblatt']) {
        await cdp.eval(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes(${JSON.stringify(view)}))?.click()`)
        await sleep(500)
        const pdf = await cdp.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true })
        fs.writeFileSync(path.join(out, `${mode}-${view}.pdf`), Buffer.from(pdf.data, 'base64'))
      }
      await cdp.eval(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes('Schülerblatt'))?.click()`)
    }
    results.push(result)
  }
  if (orientation) {
    const clickedLine = await cdp.eval(`(() => {const chip=[...document.querySelectorAll('button')].find(b=>b.textContent.startsWith('+ Zahlenstrahl ablesen'));if(!chip)return buttons.some(b=>b.textContent.startsWith('✓'+${JSON.stringify(chipLabel)})||b.textContent.startsWith('✓ '+${JSON.stringify(chipLabel)}));chip.click();return true})()`)
    if (!clickedLine) throw new Error('Missing number-line chip')
    await sleep(300)
    await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Arbeitsblatt aktualisieren')).click()`)
    let lineResult
    for (let attempt=0;attempt<80;attempt++) {
      await sleep(250)
      lineResult=await cdp.eval(`(() => {const area=document.getElementById('arbeitsblatt-print-area');return {ready:area?.dataset.mathPrintReady,lines:area?.querySelectorAll('[data-number-line-20]').length,selected:[...document.querySelectorAll('button')].filter(b=>b.textContent.startsWith('✓')).length}})()`)
      if(lineResult.ready==='true'&&lineResult.lines>=3)break
    }
    if(lineResult.ready!=='true'||lineResult.lines<3||lineResult.selected!==4)throw new Error('Number-line UI/layout failed: '+JSON.stringify(lineResult))
    results.push(lineResult)
  }
  await change('klasse', '1. Klasse')
  await change('thema', 'Zahlzerlegung & Verliebte Zahlen zur 10 (ZR 10)')
  if (!(await cdp.eval(`document.querySelector('label[for="math-demand-mode"]')?.textContent.includes('Zerlegungen untersuchen')`))) throw new Error('Wrong label in decomposition topic')
  await change('fach', 'Deutsch')
  if (await cdp.eval(`!!document.getElementById('math-demand-mode')`)) throw new Error('AB selector leaked into an unsupported topic')
  fs.writeFileSync(path.join(out, 'result.json'), JSON.stringify(results, null, 2))
  console.log('PASS: normal UI selection, all four demand modes, topic-specific tasks, cache changes and topic switching: ' + topic)
} finally { ws?.close(); chrome.kill() }
