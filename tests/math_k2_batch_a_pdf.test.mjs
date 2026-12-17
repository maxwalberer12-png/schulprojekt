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

const out = 'output/math/k2-batch-a'
fs.mkdirSync(out, { recursive: true })
const sleep = ms => new Promise(r => setTimeout(r, ms))

await ensureServerRunning()
const port = await getFreePort(10993)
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
  assert(tab)
  ws = new WebSocket(tab.webSocketDebuggerUrl)
  await new Promise((r, j) => { ws.onopen = r; ws.onerror = j })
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
  await cdp.eval(`(() => {
    const s = document.querySelector('#klasse');
    s.value = '2. Klasse';
    s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)
  await sleep(300)

  // Test multiple layouts: Topic 6 (Kleines 1x1) with dense 4/2/1 on Einmaleins + 2/1/1 on Punktefeld
  await cdp.eval(`(() => {
    const s = document.querySelector('#thema');
    const opt = [...s.options].find(o => o.textContent.includes('Kleines 1×1'));
    s.value = opt.value;
    s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)
  await wait("document.querySelector('[data-task-type-card*=\"Punktefeld\"]')")

  const configs = [
    { idx: 0, levels: { AB_I: '2', AB_II: '1', AB_III: '1' } }, // Punktefeld
    { idx: 1, levels: { AB_I: '4', AB_II: '4', AB_III: '1' } }, // Kleines 1x1 (4 per row!)
  ]
  for (const cfg of configs) {
    const card = `document.querySelectorAll('[data-task-type-card]')[${cfg.idx}]`
    await cdp.eval(`(() => {
      const btn = ${card}.querySelector('.task-type-card-select');
      if (btn && btn.getAttribute('aria-pressed') !== 'true') btn.click();
    })()`)
    await wait(`${card}.querySelector('[data-task-demand-controls]')`)
    await cdp.eval(`${card}.querySelector('summary').click()`)
    for (const [lvl, val] of Object.entries(cfg.levels)) {
      const field = `${card}.querySelector('[data-demand-quantity="${lvl}"]')`
      await cdp.eval(`(() => {
        const el = ${field};
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '${val}');
        el.dispatchEvent(new Event('input', { bubbles: true }));
      })()`)
      await wait(`${field}.value==='${val}'`)
    }
  }

  const area = "document.querySelector('#arbeitsblatt-print-area')"
  await wait(`${area}?.dataset.mathPrintReady==='true' && ${area}.querySelectorAll('[data-math-view=student] [data-demand-level]').length===13`)

  // Switch to Illustriert & check 0 broken images + 0 overlaps
  await cdp.eval(`(() => {
    const sel = document.querySelector('select[aria-label="Objektstil des Arbeitsblatts"]');
    sel.value = 'illustrated';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)
  await sleep(400)
  await wait(`${area}?.dataset.mathPrintReady==='true'`)

  const broken = await cdp.eval(`[...document.querySelectorAll('#arbeitsblatt-print-area img[data-moss-illustration]')].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'))`)
  assert.deepEqual(broken, [], `Broken MOSS images in Batch A: ${broken.join(', ')}`)

  const overlaps = await cdp.eval(`(() => {
    const hits = [];
    for (const page of document.querySelectorAll('#arbeitsblatt-print-area [data-math-view=student]')) {
      const rects = [...page.querySelectorAll('[data-demand-level]')].map(e => ({ p: e.dataset.mathMeasureItem, r: e.getBoundingClientRect() }));
      for (let i = 0; i < rects.length; i++)
        for (let j = i + 1; j < rects.length; j++) {
          const a = rects[i].r, b = rects[j].r;
          if (a.width && b.width && a.left < b.right - 2 && a.right > b.left + 2 && a.top < b.bottom - 2 && a.bottom > b.top + 2)
            hits.push(rects[i].p + ' vs ' + rects[j].p);
        }
    }
    return hits;
  })()`)
  assert.deepEqual(overlaps, [], `Overlaps in Batch A: ${overlaps.join(', ')}`)

  for (const [index, view] of ['student', 'solution'].entries()) {
    await cdp.eval(`document.querySelectorAll('[aria-label="Ansichtsmodus: Schülerblatt oder Lösungsblatt"] button')[${index}].click()`)
    await wait(`${area}.dataset.mathActiveView==='${view}' && ${area}.dataset.mathPrintReady==='true'`)
    await cdp.eval("document.documentElement.dataset.worksheetExportAllowed='true'")
    const pageCount = await cdp.eval(`document.querySelectorAll('#arbeitsblatt-print-area [data-math-view=${view}]').length`)
    const pdf = Buffer.from(
      (await cdp.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true })).data,
      'base64'
    )
    fs.writeFileSync(`${out}/${view}.pdf`, pdf)
    const check = inspectPdfGeometry(pdf, pageCount)
    assert.equal(check.valid, true, check.errors.join(', '))
    console.log(`PASS Grade 2 Batch A (dense 4/4/1 + 2/1/1) ${view}: ${pageCount} A4 page(s), 13 items, 0 overlaps, PDF valid`)
  }
} finally {
  try { ws?.close() } catch {}
  try { chrome.kill() } catch {}
}
