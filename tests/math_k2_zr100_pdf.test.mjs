import assert from 'node:assert/strict'
import fs from 'node:fs'
import { spawn } from 'node:child_process'
import { inspectPdfGeometry } from '../scripts/check_generator_workspace.mjs'
import {
  CDPClient,
  CHROME_PATH,
  getFreePort,
  ensureServerRunning,
  getAuditBaseUrl,
} from '../scripts/export_audit_topic.mjs'

const out = 'output/math/k2-zr100'
fs.mkdirSync(out, { recursive: true })
const sleep = ms => new Promise(r => setTimeout(r, ms))

await ensureServerRunning()
const port = await getFreePort(10991)
const chrome = spawn(CHROME_PATH, ['--headless=new', `--remote-debugging-port=${port}`, 'about:blank'], {
  windowsHide: true,
  stdio: 'ignore',
})

let ws
try {
  let tab
  for (let i = 0; i < 80 && !tab; i++) {
    await sleep(100)
    try {
      tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page')
    } catch {}
  }
  assert(tab, 'Chrome tab did not open')
  ws = new WebSocket(tab.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    ws.onopen = resolve
    ws.onerror = reject
  })
  const cdp = new CDPClient(ws)
  await cdp.send('Page.enable')
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
  await cdp.send('Page.navigate', { url: getAuditBaseUrl() + '/dashboard/tool/aufgaben-differenziert' })

  const wait = async expr => {
    for (let i = 0; i < 180; i++) {
      if (await cdp.eval(`Boolean(${expr})`)) return
      await sleep(100)
    }
    throw new Error('Timeout ' + expr)
  }

  await wait("document.querySelector('.task-type-card-art[data-fitted=true]')")
  // Switch to Grade 2
  await cdp.eval(`(() => {
    const s = document.querySelector('#klasse');
    s.value = '2. Klasse';
    s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)
  await wait("document.querySelector('[data-task-type-card^=\"Zahlenkreuz\"]')")

  // Select 4 representative cards of Topic 1 (Zahlenkreuz, Hunderterfeld, Zehnerstangen, Ergänzen 100) with 1/1/1
  const indices = [0, 3, 5, 7]
  for (const idx of indices) {
    const card = `document.querySelectorAll('[data-task-type-card]')[${idx}]`
    await cdp.eval(`${card}.querySelector('.task-type-card-select').click()`)
    await wait(`${card}.querySelector('[data-task-demand-controls]')`)
    await cdp.eval(`${card}.querySelector('summary').click()`)
    for (const level of ['AB_I', 'AB_II', 'AB_III']) {
      const field = `${card}.querySelector('[data-demand-quantity="${level}"]')`
      await cdp.eval(`(() => {
        const el = ${field};
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '1');
        el.dispatchEvent(new Event('input', { bubbles: true }));
      })()`)
      await wait(`${field}.value==='1'`)
    }
  }

  const area = "document.querySelector('#arbeitsblatt-print-area')"
  await wait(`${area}?.dataset.mathPrintReady==='true' && ${area}.querySelectorAll('[data-math-view=student] [data-demand-level]').length===12`)

  // Switch Objektstil to Illustriert so we inspect the full textbook look!
  await cdp.eval(`(() => {
    const sel = document.querySelector('select[aria-label="Objektstil des Arbeitsblatts"]');
    sel.value = 'illustrated';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)
  await sleep(400)
  await wait(`${area}?.dataset.mathPrintReady==='true'`)

  const broken = await cdp.eval(`[...document.querySelectorAll('#arbeitsblatt-print-area img[data-moss-illustration]')].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'))`)
  assert.deepEqual(broken, [], `Broken MOSS images in Grade 2 Topic 1: ${broken.join(', ')}`)

  for (const [index, view] of ['student', 'solution'].entries()) {
    await cdp.eval(`document.querySelectorAll('[aria-label="Ansichtsmodus: Schülerblatt oder Lösungsblatt"] button')[${index}].click()`)
    await wait(`${area}.dataset.mathActiveView==='${view}' && ${area}.dataset.mathPrintReady==='true'`)
    await cdp.eval("document.documentElement.dataset.worksheetExportAllowed='true'")
    const pageCount = await cdp.eval(`document.querySelectorAll('#arbeitsblatt-print-area [data-math-view=${view}]').length`)
    const pdf = Buffer.from(
      (await cdp.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true })).data,
      'base64'
    )
    const file = `${out}/${view}.pdf`
    fs.writeFileSync(file, pdf)
    const check = inspectPdfGeometry(pdf, pageCount)
    assert.equal(check.valid, true, check.errors.join(', '))
    console.log(`PASS Grade 2 Topic 1 ${view}: ${pageCount} A4 PDF page(s), 12 items, illustrated + PDF geometry valid`)
  }
} finally {
  try { ws?.close() } catch {}
  try { chrome.kill() } catch {}
}
