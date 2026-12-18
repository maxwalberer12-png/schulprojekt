import assert from 'node:assert/strict'
import { inspectPdfGeometry } from '../scripts/check_generator_workspace.mjs'
import fs from 'node:fs'
import { spawn } from 'node:child_process'
import { CDPClient, CHROME_PATH, getFreePort, ensureServerRunning, getAuditBaseUrl } from '../scripts/export_audit_topic.mjs'

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const doubling = process.argv.includes('--double-half')
const carry = process.argv.includes('--carry')
const story = process.argv.includes('--story')
const puzzle = process.argv.includes('--puzzle10') ? 10 : process.argv.includes('--puzzle20') ? 20 : 0
const forms = process.argv.includes('--forms')
const space = process.argv.includes('--space')
const money = process.argv.includes('--money')
const time = process.argv.includes('--time')
const tally = process.argv.includes('--tally')
const topic = tally ? 'Strichlisten & Zählen' : time ? 'Zeit & Uhrzeit' : money ? 'Geld – Euro und Cent' : space ? 'Raum- & Lagebeziehungen' : forms ? 'Formen erkennen & Musterreihen' : puzzle ? 'Zahlenrätsel (bis '+puzzle+')' : story ? 'Rechengeschichten &' : carry ? 'Mit Zehnerübergang' : doubling ? 'Verdoppeln und Halbieren bis 20' : 'ohne Zehnerübergang'
const out = tally ? 'output/math/tally' : time ? 'output/math/time' : money ? 'output/math/money' : space ? 'output/math/space' : forms ? 'output/math/forms' : puzzle ? 'output/math/puzzle'+puzzle : story ? 'output/math/story' : carry ? 'output/math/carry' : doubling ? 'output/math/double-half' : 'output/math/no-carry'
await ensureServerRunning()
const port = await getFreePort(10211)
const chrome = spawn(CHROME_PATH, ['--headless=new', `--remote-debugging-port=${port}`, 'about:blank'], {windowsHide:true, stdio:'ignore'})
let ws, cdp
try {
  let tab
  for (let i=0; i<80 && !tab; i++) {
    await sleep(100)
    try { tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page') } catch {}
  }
  assert(tab)
  ws = new WebSocket(tab.webSocketDebuggerUrl)
  await new Promise((resolve,reject) => { ws.onopen = resolve; ws.onerror = reject })
  cdp = new CDPClient(ws)
  await cdp.send('Page.enable')
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
  await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
  const wait = async expr => {
    for(let i=0;i<150;i++){ if(await cdp.eval(`Boolean(${expr})`)) return; await sleep(100) }
    throw Error('Timeout ' + expr)
  }
  await wait("document.querySelector('.task-type-card-art[data-fitted=true]')")
  await cdp.eval(`(()=>{const s=document.querySelector('#thema');s.value=[...s.options].find(o=>o.textContent.includes('${topic}')).value;s.dispatchEvent(new Event('change',{bubbles:true}))})()`)
  await wait(tally ? "document.querySelector('[data-task-type-card^=\"Strichlisten ablesen\"]')" : time ? "document.querySelector('[data-task-type-card^=\"Analoge Uhren\"]')" : money ? "document.querySelector('[data-task-type-card^=\"Münzen\"]')" : space ? "document.querySelector('[data-task-type-card^=\"3x3-Gitter\"]')" : forms ? "document.querySelector('[data-task-type-card^=Grundformen]')" : puzzle ? "document.querySelector('[data-task-type-card^=Zahlenrätsel]')" : story ? "document.querySelector('[data-task-type-card*=Rechengeschichten]')" : carry ? "document.querySelector('[data-task-type-card^=Zehnerstopp]')" : doubling ? "document.querySelector('[data-task-type-card=Verdoppeln]')" : "document.querySelector('[data-task-type-card^=Analogieaufgaben]')")
  const types = tally ? ['strichliste_ablesen','strichliste_zeichnen','strichliste_zaehlen'] : time ? ['uhrzeit_ablesen','uhrzeit_zeichnen','wochentage'] : money ? ['geld_zaehlen','geld_rechnen','geld_vergleich'] : space ? ['raum_gitter_orientierung','raum_pfeile_zaehlen','raum_gitter_zeichnen'] : forms ? ['geometrie_formen_zaehlen','geometrie_muster','punktgitter_figuren','punktgitter_spiegeln'] : puzzle ? ['kopfrechnen','zahlenraetsel'] : story ? ['sachaufgaben'] : carry ? ['zehnerstopp','aufgabenfamilien','zahlenmauern','rechendreiecke'] : doubling ? ['verdoppeln_einzeln','halbieren_einzeln','kopfrechnen'] : ['kopfrechnen','analogieaufgaben','zahlenmauern','rechendreiecke','rechenhaeuser']
  const paired = process.argv.includes('--paired')
  const quantity = paired ? 2 : 1
  const count = types.length * 3 * quantity
  for(let i=0;i<types.length;i++){
    const card = `document.querySelectorAll('[data-task-type-card]')[${i}]`
    await cdp.eval(`${card}.querySelector('.task-type-card-select').click()`)
    await wait(`${card}.querySelector('[data-task-demand-controls]')`)
    await cdp.eval(`${card}.querySelector('summary').click()`)
    for(const level of ['AB_I','AB_II','AB_III']){
      const field = `${card}.querySelector('[data-demand-quantity="${level}"]')`
      await cdp.eval(`(()=>{const el=${field};Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,'${quantity}');el.dispatchEvent(new Event('input',{bubbles:true}))})()`)
      await wait(`${field}.value==='${quantity}'`)
    }
  }
  const area = "document.querySelector('#arbeitsblatt-print-area')"
  await wait(`${area}?.dataset.mathPrintReady==='true' && ${area}.querySelectorAll('[data-math-view=student] [data-demand-level]').length===${count}`)
  for (const [index,view] of ['student','solution'].entries()) {
    await cdp.eval(`document.querySelectorAll('[aria-label="Ansichtsmodus: Schülerblatt oder Lösungsblatt"] button')[${index}].click()`)
    await wait(`${area}.dataset.mathActiveView==='${view}' && ${area}.dataset.mathPrintReady==='true'`)
    const result = await cdp.eval(`[...${area}.querySelectorAll('[data-math-view=${view}]')].map(page=>[...page.querySelectorAll('[data-demand-level]')].map(el=>[el.closest('[data-task-type]').dataset.taskType,el.dataset.demandLevel,el.scrollWidth>el.clientWidth+1]))`)
    assert.deepEqual(result.flat(),types.flatMap(type=>['AB_I','AB_II','AB_III'].flatMap(level=>Array(quantity).fill([type,level,false]))))
    if(paired && puzzle){
      const positions=await cdp.eval(`[...${area}.querySelectorAll('[data-math-view=${view}] [data-demand-level]')].map(e=>[e.offsetLeft,e.offsetTop,e.offsetWidth,e.closest('[data-math-page-index]').dataset.mathPageIndex])`)
      for(let j=0;j<count;j+=2){
        const [left,right]=positions.slice(j,j+2)
        assert(left[3]===right[3] && left[1]===right[1] && left[0]+left[2]<=right[0], JSON.stringify({view,j,left,right}))
      }
    }
    console.log('PASS',view,result.length,'A4 preview pages,',count,'items')
    if (process.argv.includes('--pdf')) {
      // Local print-layout fixture, matching worksheet_separated_tasks.test.mjs.
      assert.equal(await cdp.eval("['localhost','127.0.0.1'].includes(location.hostname)"),true)
      await cdp.eval("document.documentElement.dataset.worksheetExportAllowed='true'")
      const pdf = Buffer.from((await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true})).data,'base64')
      const check = inspectPdfGeometry(pdf,result.length)
      assert.equal(check.valid,true,check.errors.join(', '))
      fs.mkdirSync(out,{recursive:true})
      fs.writeFileSync(out+'/'+view+(paired?'-paired':'')+'.pdf',pdf)
      console.log('PASS',view,'PDF geometry')
    }
  }
  if(!paired) {
  const entries = `[...${area}.querySelectorAll('[data-math-view=solution] [data-demand-level]')]`
  const snapshot = () => cdp.eval(`${entries}.map(el=>[el.dataset.demandLevel,el.textContent])`)
  const before = await snapshot()
  await cdp.eval(`(()=>{const card=document.querySelector('[data-task-type-card]');card.querySelector('details details summary').click();const s=card.querySelector('[data-demand-slot="1"]');s.value='AB_III';s.dispatchEvent(new Event('change',{bubbles:true}))})()`)
  await wait(`${area}.dataset.mathPrintReady==='true' && ${entries}[1]?.dataset.demandLevel==='AB_III'`)
  const after = await snapshot()
  assert.equal(after.length,count)
  // The old AB III entry moves from a) to b) when AB II joins its group.
  before[2][1]=before[2][1].replace(/^(123456789101112)?a\)/,'$1b)')
  assert.deepEqual(after.filter((_,i)=>i!==1),before.filter((_,i)=>i!==1))
  console.log('PASS individual change,',count-1,'unchanged neighbouring solutions')
  if(story){
    await cdp.eval("document.querySelector('[data-short-practice]').click()")
    await wait(`${area}.dataset.mathPrintReady==='true' && ${entries}.length===5`)
    for(const view of ['student','solution']){
      const pages=await cdp.eval(`[...${area}.querySelectorAll('[data-math-view=${view}]')].map(p=>[...p.querySelectorAll('[data-demand-level]')].map(e=>e.dataset.demandLevel))`)
      assert.deepEqual(pages,[['AB_I','AB_I','AB_I','AB_I','AB_II']])
    }
    console.log('PASS one-page short practice in both views')
  }
  }
} catch(error) {
  if(cdp) console.log(await cdp.eval(`({area:document.querySelector('#arbeitsblatt-print-area')?.dataset,items:document.querySelectorAll('[data-math-view=student] [data-demand-level]').length,buttons:[...document.querySelectorAll('button')].map(b=>b.textContent).filter(t=>/erstellen|generieren/i.test(t))})`))
  throw error
} finally { ws?.close(); chrome.kill() }
