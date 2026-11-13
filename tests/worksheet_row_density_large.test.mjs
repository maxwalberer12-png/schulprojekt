import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { CDPClient, CHROME_PATH, getFreePort, ensureServerRunning, getAuditBaseUrl } from '../scripts/export_audit_topic.mjs'
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const out = path.resolve('scratch/row-density-large')
fs.mkdirSync(out, { recursive: true })
let chrome, ws
try {
  await ensureServerRunning()
  const port = await getFreePort(10380)
  chrome = spawn(CHROME_PATH, ['--headless=new', `--remote-debugging-port=${port}`, '--no-sandbox', 'about:blank'], { windowsHide: true, stdio: 'ignore' })
  let target
  for (let i = 0; i < 80; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page') } catch {}
    if (target) break
    await sleep(100)
  }
  assert(target)
  ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
  const cdp = new CDPClient(ws)
  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
  const wait = async expression => {
    for (let i = 0; i < 100; i++) { if (await cdp.eval(`Boolean(${expression})`)) return; await sleep(100) }
    throw Error('Timeout: ' + expression + ' ' + await cdp.eval(`document.querySelector('.worksheet-preview-header')?.textContent`))
  }
  await cdp.send('Page.navigate', { url: getAuditBaseUrl() + '/dashboard/tool/aufgaben-differenziert' })
  await wait(`document.querySelector('[data-task-type-card="Rechenhäuser"] button')`)
  await sleep(500)
  await cdp.eval(`document.querySelector('[data-task-type-card="Rechenhäuser"] button').click()`)
  await wait(`document.querySelector('[data-worksheet-print-area]')?.dataset.mathPrintReady === 'true'`)
  const before = await cdp.eval(`document.querySelector('[data-worksheet-print-area]').textContent`)
  await cdp.eval(`(() => { const s = document.querySelector('select[aria-label="Aufgaben pro Zeile: Rechenhäuser"]'); s.value = '1'; s.dispatchEvent(new Event('change', { bubbles: true })); const size = document.querySelector('select[aria-label="Aufgabengröße: Rechenhäuser"]'); size.value = 'large'; size.dispatchEvent(new Event('change', { bubbles: true })) })()`)
  await sleep(1000)
  await wait(`document.querySelector('[data-worksheet-print-area]')?.dataset.mathPrintReady === 'true'`)
  const geometry = await cdp.eval(`(() => { const p=document.querySelector('[data-worksheet-print-area]'); return { pages: p.querySelectorAll('[data-math-view="student"]').length, items: [...p.querySelectorAll('[data-math-view="student"] .task-block')].reduce((n,t)=>n+Number(t.dataset.taskItemCount),0), oversized: Number(p.dataset.mathOversizedCount), heights: [...p.querySelectorAll('[data-math-view="student"] [data-density-item]')].map(e=>e.offsetHeight), columns: [...p.querySelectorAll('[data-math-view="student"] [data-row-density]')].map(e=>getComputedStyle(e).gridTemplateColumns.split(' ').length) } })()`)
  assert.equal(geometry.items, 3)
  assert.equal(geometry.oversized, 0)
  assert(geometry.columns.every(count => count === 1))
  assert(geometry.heights.every(height => height < 800), 'A single large diagram must fit one A4 page')
  assert(geometry.pages > 1, 'Large diagrams must paginate instead of clipping')
  await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`)
  await sleep(400)
  const pdf = await cdp.send('Page.printToPDF', { printBackground: true, preferCSSPageSize: true })
  const pdfPath = path.join(out, 'large-student-solution.pdf')
  fs.writeFileSync(pdfPath, Buffer.from(pdf.data, 'base64'))
  const result = spawnSync('python', ['-c', 'import sys,json;from pypdf import PdfReader;r=PdfReader(sys.argv[1]);assert len(r.pages)==int(sys.argv[2]);assert all(abs(float(p.mediabox.width)-595.28)<2 and abs(float(p.mediabox.height)-841.89)<2 for p in r.pages);print(json.dumps({"physicalPages":len(r.pages),"textLengths":[len(p.extract_text() or "") for p in r.pages]}))', pdfPath, String(geometry.pages * 2)], { encoding: 'utf8' })
  assert.equal(result.status, 0, result.stdout + result.stderr)
  fs.writeFileSync(path.join(out, 'large.png'), Buffer.from((await cdp.send('Page.captureScreenshot', { format: 'png' })).data, 'base64'))
  console.log('PASS single-column large diagrams: ' + JSON.stringify(geometry) + '; ' + result.stdout.trim())
} finally { ws?.close(); chrome?.kill() }
