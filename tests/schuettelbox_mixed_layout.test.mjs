import assert from 'node:assert/strict'
import fs from 'node:fs'
import { spawn } from 'node:child_process'
import { CDPClient, CHROME_PATH, getFreePort, ensureServerRunning, getAuditBaseUrl } from '../scripts/export_audit_topic.mjs'

const sleep = ms => new Promise(r => setTimeout(r, ms))
await ensureServerRunning()
const port = await getFreePort(10996)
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
    for (let i = 0; i < 150; i++) {
      if (await cdp.eval(`Boolean(${expr})`)) return
      await sleep(100)
    }
    throw new Error('Timeout ' + expr)
  }

  await wait("document.querySelector('.task-type-card-art[data-fitted=true]')")
  await sleep(300)
  const card = "document.querySelectorAll('[data-task-type-card]')[0]"
  await cdp.eval(`(() => {
    const btn = ${card}.querySelector('.task-type-card-select');
    if (btn && btn.getAttribute('aria-pressed') !== 'true') btn.click();
  })()`)
  await wait(`${card}.querySelector('[data-task-demand-controls]')`)
  await cdp.eval(`${card}.querySelector('summary').click()`)

  for (const [lvl, val] of [['AB_I', '9'], ['AB_II', '2'], ['AB_III', '2']]) {
    await cdp.eval(`(() => {
      const el = ${card}.querySelector('[data-demand-quantity="${lvl}"]');
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, '${val}');
      el.dispatchEvent(new Event('input', { bubbles: true }));
    })()`)
  }
  await sleep(500)
  await wait("document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady === 'true'")

  const checkOverlaps = async label => {
    const res = await cdp.eval(`(() => {
      const pages = [...document.querySelectorAll('#arbeitsblatt-print-area [data-math-view=student]')];
      const hits = [];
      let total = 0;
      for (const page of pages) {
        const els = [...page.querySelectorAll('[data-demand-level]')];
        total += els.length;
        const rects = els.map(e => ({ p: e.dataset.mathMeasureItem, r: e.getBoundingClientRect() }));
        for (let i = 0; i < rects.length; i++) {
          for (let j = i + 1; j < rects.length; j++) {
            const a = rects[i].r, b = rects[j].r;
            if (a.width && b.width && a.left < b.right - 2 && a.right > b.left + 2 && a.top < b.bottom - 2 && a.bottom > b.top + 2) {
              hits.push(rects[i].p + ' vs ' + rects[j].p);
            }
          }
        }
      }
      return { total, hits };
    })()`)
    assert.equal(res.total, 13, `Expected 13 items for ${label}, got ${res.total}`)
    assert.deepEqual(res.hits, [], `Overlapping items in ${label}: ${res.hits.join(', ')}`)
    console.log(`PASS Schüttelboxen 9/2/2 (${label}): ${res.total} items, 0 overlaps`)
  }

  await checkOverlaps('normal')

  // Switch Boxgröße to Klein and verify 0 overlaps as well
  await cdp.eval(`(() => {
    const sel = document.querySelector('select[aria-label="Aufgabengröße Schüttelboxen"]');
    sel.value = 'small';
    sel.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)
  await sleep(450)
  await wait("document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady === 'true'")
  await checkOverlaps('small')

  if (process.argv.includes('--shot')) {
    const shot = await cdp.send('Page.captureScreenshot', { format: 'png' })
    fs.writeFileSync('C:/Users/maxwa/.gemini/antigravity/brain/6af0d8f7-adbd-4444-ad21-763e23b74b1b/schuettelbox-fixed.png', Buffer.from(shot.data, 'base64'))
  }
} finally {
  try { ws?.close() } catch {}
  try { chrome.kill() } catch {}
}
