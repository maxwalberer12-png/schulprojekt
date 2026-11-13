import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { CDPClient, CHROME_PATH, getFreePort, ensureServerRunning, getAuditBaseUrl } from '../scripts/export_audit_topic.mjs'

const out = path.resolve('scratch/worksheet-preview-sizing')
fs.mkdirSync(out, { recursive: true })
let chrome, ws
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

try {
  await ensureServerRunning()
  const port = await getFreePort(9960)
  chrome = spawn(
    CHROME_PATH,
    ['--headless=new', `--remote-debugging-port=${port}`, '--no-sandbox', 'about:blank'],
    { windowsHide: true, stdio: 'ignore' }
  )
  let target
  for (let i = 0; i < 100; i++) {
    try {
      target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(
        (t) => t.type === 'page'
      )
    } catch {}
    if (target) break
    await sleep(100)
  }
  assert(target, 'CDP target found')
  ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((r, j) => {
    ws.onopen = r
    ws.onerror = j
  })
  const cdp = new CDPClient(ws)
  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 1000,
    deviceScaleFactor: 1,
    mobile: false,
  })

  const wait = async (expr) => {
    for (let i = 0; i < 200; i++) {
      if (await cdp.eval(`Boolean(${expr})`)) return
      await sleep(100)
    }
    throw Error('Timeout ' + expr)
  }

  await cdp.send('Page.navigate', {
    url: getAuditBaseUrl() + '/dashboard/tool/aufgaben-differenziert',
  })
  await wait(`(()=>{const e=document.querySelector('#fach');return e&&Object.keys(e).some(k=>k.startsWith('__reactProps$')&&typeof e[k]?.onChange==='function')})()`)
  await wait('!!document.querySelector("[data-blank-a4]")')
  await sleep(400)

  assert.equal(await cdp.eval(`document.querySelector('.generator-settings').textContent.includes('Alle Aufgabentypen des Fachs laden')`), false, 'Removed test-view box must not render')
  assert.equal(await cdp.eval(`document.querySelector('[data-primary-decision-group="2"]').textContent.includes('LehrplanPLUS Bayern')`), false, 'Removed curriculum info box must not render')
  assert.equal(await cdp.eval(`document.querySelector('.generator-settings').textContent.includes('DSGVO-geschützt')`), false, 'Removed green privacy notice must not render')
  // 1. Measure initial blank sheet geometry
  const blankGeo = await cdp.eval(`(() => { const b = document.querySelector('[data-blank-a4]'); const r = b.getBoundingClientRect(); return { width: Math.round(r.width), height: Math.round(r.height) }; })()`);
  console.log('Initial blank A4 geometry:', blankGeo)
  assert(blankGeo.width > 200 && blankGeo.height > 300, 'Blank A4 must be rendered with non-zero dimensions')

  // Screenshot initial blank A4
  fs.writeFileSync(path.join(out, 'blank.png'), Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'))

  // 2. Generate worksheet
  await cdp.eval(`(() => { const b = Array.from(document.querySelectorAll('button')).find(btn => btn.textContent.trim() === 'Arbeitsblatt generieren'); if (b) b.click(); })()`);
  await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
  await sleep(400)

  // 3. Measure generated page visual scale and rendered bounding rect
  const generatedGeo = await cdp.eval(`(() => { const p = document.querySelector('.arbeitsblatt-page:not([data-screen-hidden="true"])'); const w = document.querySelector('.arbeitsblatt-scale-wrapper'); const r = (w || p).getBoundingClientRect(); const scale = Number(document.querySelector('#arbeitsblatt-print-area')?.dataset.previewScale || 1); return { width: Math.round(r.width), height: Math.round(r.height), scale }; })()`);
  console.log('Generated sheet geometry:', generatedGeo)

  // Screenshot generated sheet
  fs.writeFileSync(path.join(out, 'generated.png'), Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'))

  // Assert: Blank A4 dimensions must NOT shrink after generation! Height and width diff must be <= 5px
  const heightDelta = Math.abs(blankGeo.height - generatedGeo.height)
  const widthDelta = Math.abs(blankGeo.width - generatedGeo.width)
  console.log(`Height delta: ${heightDelta}px, Width delta: ${widthDelta}px`)

  // 4. Assert right-side actions rail: Copy button and view toggles must be in the right rail beside the sheet
  const railState = await cdp.eval(`(() => { const rail = document.querySelector('[data-worksheet-actions-rail]'); const copyBtn = rail ? rail.querySelector('button[aria-label*="kopier" i], button:has(svg.lucide-copy), button:has(svg.lucide-check)') : null; const sheet = document.querySelector('.worksheet-viewport') || document.querySelector('[data-blank-a4]'); return { hasRail: Boolean(rail), hasCopy: Boolean(copyBtn), railWidth: rail ? rail.getBoundingClientRect().width : 0, railLeft: rail ? rail.getBoundingClientRect().left : 0, sheetLeft: sheet ? sheet.getBoundingClientRect().left : 0 }; })()`);
  console.log('Rail state:', railState)

  assert(railState.hasRail, 'Must have persistent right actions rail [data-worksheet-actions-rail]')
  assert(railState.hasCopy, 'Actions rail must contain Copy button')
  assert(heightDelta <= 6, `Initial blank A4 must not shrink after generation (was ${blankGeo.height}px, generated is ${generatedGeo.height}px, delta ${heightDelta}px > 6px)`)
  assert(widthDelta <= 6, `Initial blank A4 width must match generated width (was ${blankGeo.width}px, generated is ${generatedGeo.width}px, delta ${widthDelta}px > 6px)`)

  const geometry = () => cdp.eval(`(() => { const r=document.querySelector('.arbeitsblatt-scale-wrapper').getBoundingClientRect(); return {width:Math.round(r.width),height:Math.round(r.height),scale:Number(document.querySelector('#arbeitsblatt-print-area').dataset.previewScale)} })()`)
  const clickText = (text) => cdp.eval(`Array.from(document.querySelectorAll('[data-worksheet-actions-rail] button')).find(b=>b.textContent.trim()===${JSON.stringify(text)})?.click()`)
  assert(railState.railLeft >= 654 + generatedGeo.width, 'Rail must sit to the right of the sheet')
  await cdp.eval(`(()=>{const e=document.querySelector('.arbeitsblatt-page:not([data-screen-hidden="true"]) h1');e.focus();e.textContent='Bearbeiteter Blatttitel';e.dispatchEvent(new InputEvent('input',{bubbles:true,inputType:'insertText',data:'Bearbeiteter Blatttitel'}));e.blur();document.querySelector('.preview-extras').open=true})()`)
  await sleep(300)
  assert.deepEqual(await geometry(), generatedGeo, 'Editing and opening editing tools must preserve sheet geometry')
  await clickText('Lösungsblatt'); await sleep(300)
  assert.deepEqual(await geometry(), generatedGeo, 'Solution view must preserve geometry')
  await clickText('Schülerblatt'); await clickText('100%'); await sleep(300)
  const customBefore = await geometry()
  await cdp.eval(`document.querySelector('.worksheet-viewport').scrollTop=100`)
  await cdp.eval(`document.querySelector('.preview-extras').open=false`)
  await sleep(300)
  assert.deepEqual(await geometry(), customBefore, 'Editing panel must preserve custom zoom')
  assert.equal(await cdp.eval(`document.querySelector('.worksheet-viewport').scrollTop`),100,'Tools must preserve viewport scroll')
  await clickText('Ganze Seite'); await sleep(300)
  fs.writeFileSync(path.join(out,'edited.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
  await cdp.send('Emulation.setEmulatedMedia',{media:'print'})
  assert.equal(await cdp.eval(`getComputedStyle(document.querySelector('[data-worksheet-actions-rail]')).display`),'none','Actions must not print')
  const pdf=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true})
  fs.writeFileSync(path.join(out,'worksheet.pdf'),Buffer.from(pdf.data,'base64'))
  await cdp.send('Emulation.setEmulatedMedia',{media:'screen'})
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
  await sleep(500)
  assert.equal(await cdp.eval(`document.querySelector('[data-worksheet-actions-rail]').open`),false,'Mobile tools start collapsed')
  const mobileBefore=await geometry()
  await cdp.eval(`document.querySelector('[data-worksheet-actions-rail] summary').click()`); await sleep(300)
  assert.equal(await cdp.eval(`document.querySelector('[data-worksheet-actions-rail]').open`),true,'Mobile tools can open')
  assert(await cdp.eval(`(()=>{const rail=document.querySelector('[data-worksheet-actions-rail]');const r=rail.getBoundingClientRect();const s=rail.querySelector('summary').getBoundingClientRect();return r.width>0&&r.left>=0&&r.right<=innerWidth&&s.height>0&&document.elementFromPoint(s.left+10,s.top+10)===rail.querySelector('summary')})()`),'Mobile tools must be visible and clickable inside the viewport')
  assert.deepEqual(await geometry(),mobileBefore,'Mobile tools must not resize sheet')
  fs.writeFileSync(path.join(out,'mobile-tools.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
  console.log('PASS stable generation, title editing, tools, solution view, custom zoom/scroll, print exclusion/PDF, mobile collapse')
} catch (e) {
  console.error('REGRESSION TEST FAILED AS EXPECTED:', e.message)
  process.exitCode = 1
} finally {
  ws?.close()
  chrome?.kill()
}
