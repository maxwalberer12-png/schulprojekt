import assert from 'node:assert/strict'
import fs from 'node:fs'
import { spawn, spawnSync } from 'node:child_process'
import {
  CDPClient,
  CHROME_PATH,
  getFreePort,
} from '../scripts/export_audit_topic.mjs'

const sleep = ms => new Promise(r => setTimeout(r, ms))

function writeAndCountPdf(base64, label) {
  const buf = Buffer.from(base64, 'base64')
  const outPath = `scratch/phase5-${label}.pdf`
  fs.mkdirSync('scratch', { recursive: true })
  fs.writeFileSync(outPath, buf)
  const text = buf.toString('latin1')
  assert(text.startsWith('%PDF-'), `${label}: Output must be a valid PDF`)
  const py = spawnSync('python', ['-c', `from pypdf import PdfReader; r=PdfReader(r'${outPath}'); print(len(r.pages))`], { encoding: 'utf8' })
  if (py.status === 0 && /^\d+$/.test(py.stdout.trim())) {
    return { bytes: buf.length, pages: Number(py.stdout.trim()), path: outPath }
  }
  const matches = text.match(/\/Type\s*\/Page(?!s)\b/g) || []
  return { bytes: buf.length, pages: matches.length, path: outPath }
}

const srvPort = await getFreePort(3025)
const baseUrl = `http://127.0.0.1:${srvPort}`
const server = spawn(
  process.execPath,
  ['node_modules/next/dist/bin/next', 'start', '-p', String(srvPort), '-H', '127.0.0.1'],
  { windowsHide: true, stdio: 'ignore' }
)

for (let i = 0; i < 80; i++) {
  try {
    const r = await fetch(`${baseUrl}/`)
    if (r.status === 200) break
  } catch {}
  await sleep(150)
}

const cdpPort = await getFreePort(11095)
const chrome = spawn(
  CHROME_PATH,
  ['--headless=new', '--disable-gpu', `--remote-debugging-port=${cdpPort}`, 'about:blank'],
  { windowsHide: true, stdio: 'ignore' }
)

let ws
try {
  let tab
  for (let i = 0; i < 80 && !tab; i++) {
    await sleep(100)
    try {
      tab = (await (await fetch(`http://127.0.0.1:${cdpPort}/json`)).json()).find(t => t.type === 'page')
    } catch {}
  }
  assert(tab, 'Headless Chrome tab must open')

  ws = new WebSocket(tab.webSocketDebuggerUrl)
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej })
  const cdp = new CDPClient(ws)

  const runtimeErrors = []
  ws.addEventListener('message', e => {
    const m = JSON.parse(String(e.data))
    if (m.method === 'Runtime.exceptionThrown') {
      const det = m.params.exceptionDetails
      runtimeErrors.push(det?.exception?.description || det?.text || 'exceptionThrown')
    }
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      const msg = m.params.args.map(a => a.value || a.description || '').join(' ')
      if (!/favicon|ERR_CONNECTION_REFUSED|401|503/i.test(msg)) runtimeErrors.push(msg)
    }
  })

  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')

  const waitFor = async (expr, timeoutMs = 15000) => {
    const start = Date.now()
    while (Date.now() - start < timeoutMs) {
      if (await cdp.eval(`Boolean(${expr})`)) return
      await sleep(120)
    }
    throw new Error(`Timeout waiting for: ${expr}`)
  }

  // ── 1. Startseite / + LiveLandingPlayground ───────────────────────────────
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  await cdp.send('Page.navigate', { url: `${baseUrl}/` })
  await waitFor(`document.readyState === 'complete' && document.querySelector('.llp-root')`)
  await sleep(300)

  const homeH1Count = await cdp.eval(`document.querySelectorAll('h1').length`)
  assert.equal(homeH1Count, 1, 'Startpage must have exactly one h1')
  const homeDeskOverflow = await cdp.eval(`document.documentElement.scrollWidth - document.documentElement.clientWidth`)
  assert(homeDeskOverflow <= 1, `Startpage desktop overflow: ${homeDeskOverflow}`)

  const beforeText = await cdp.eval(`document.querySelector('.llp-root')?.innerText || ''`)
  await cdp.eval(`Array.from(document.querySelectorAll('.llp-root button')).find(b => /Neu würfeln/i.test(b.textContent || ''))?.click()`)
  await sleep(150)
  const afterReroll = await cdp.eval(`document.querySelector('.llp-root')?.innerText || ''`)
  assert.notEqual(beforeText, afterReroll, 'LiveLandingPlayground reroll must update tasks')

  await cdp.eval(`Array.from(document.querySelectorAll('.llp-root button')).find(b => /^Lösung$/i.test((b.textContent || '').trim()))?.click()`)
  await sleep(120)

  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await sleep(150)
  const homeMobOverflow = await cdp.eval(`document.documentElement.scrollWidth - document.documentElement.clientWidth`)
  assert(homeMobOverflow <= 1, `Startpage mobile overflow: ${homeMobOverflow}`)
  console.log('PASS E2E 1/4: Startseite + LiveLandingPlayground (desktop & mobile 0 overflow, reroll, 1 h1)')

  // ── 2. /werkzeuge/wochenplan + real 1-page PDF ────────────────────────────
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  await cdp.send('Page.navigate', { url: `${baseUrl}/werkzeuge/wochenplan` })
  await waitFor(`document.readyState === 'complete' && document.querySelector('h1')`)
  await sleep(250)
  const wpH1 = await cdp.eval(`document.querySelectorAll('h1').length`)
  assert.equal(wpH1, 1, '/werkzeuge/wochenplan must have exactly 1 h1')
  const wpDeskOverflow = await cdp.eval(`document.documentElement.scrollWidth - document.documentElement.clientWidth`)
  assert(wpDeskOverflow <= 1, `/werkzeuge/wochenplan desktop overflow: ${wpDeskOverflow}`)

  const wpPdfRes = await cdp.send('Page.printToPDF', { paperWidth: 8.27, paperHeight: 11.69, preferCSSPageSize: true, printBackground: true })
  const wpPdf = writeAndCountPdf(wpPdfRes.data, 'wochenplan')
  assert(wpPdf.bytes > 15000 && wpPdf.pages === 1, `Wochenplan PDF must be 1 page >15KB, got ${JSON.stringify(wpPdf)}`)

  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await sleep(150)
  const wpMobOverflow = await cdp.eval(`document.documentElement.scrollWidth - document.documentElement.clientWidth`)
  assert(wpMobOverflow <= 1, `/werkzeuge/wochenplan mobile overflow: ${wpMobOverflow}`)
  console.log(`PASS E2E 2/4: /werkzeuge/wochenplan (${wpPdf.pages}p, ${wpPdf.bytes}B, 0 overflow desktop+mobile)`)

  // ── 3. Generator: Schulbuch-Kloner, QR-Check -> /loesung, Triplet & A+B Packets ──
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
  await cdp.send('Page.navigate', { url: `${baseUrl}/dashboard/tool/aufgaben-differenziert` })
  await waitFor(`document.readyState === 'complete' && document.querySelector('[data-textbook-clone-toggle]')`)
  await sleep(500)

  // Wait for initial worksheet generation or trigger via clone
  await cdp.eval(`document.querySelector('[data-textbook-clone-toggle]')?.click()`)
  await waitFor(`document.querySelector('[data-textbook-clone-input]')`)
  await cdp.eval(`(() => {
    const ta = document.querySelector('[data-textbook-clone-input]');
    const setter = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set;
    setter.call(ta, 'S. 42: 14+8, 27+6, 39+5');
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    ta.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)
  await sleep(100)
  await cdp.eval(`document.querySelector('[data-textbook-clone-apply]')?.click()`)
  await waitFor(`document.querySelector('[data-textbook-clone-result]')`)
  const cloneText = await cdp.eval(`document.querySelector('[data-textbook-clone-result]')?.innerText || ''`)
  assert(cloneText.includes('Mathematik') && cloneText.includes('2. Klasse') && cloneText.includes('ZR 100') && cloneText.includes('Zehnerübergang'), `Unexpected clone result: ${cloneText}`)

  // Wait until worksheet preview & toolbar are ready
  await cdp.eval(`(() => { const b = document.querySelector('.global-worksheet-menu > summary'); if (b) b.parentElement.open = true; })()`).catch(() => {})
  try {
    await waitFor(`document.querySelector('[data-qr-self-check-toggle]') && document.querySelector('[data-math-print-ready="true"]')`, 20000)
  } catch (e) {
    const diag = await cdp.eval(`JSON.stringify({
      hasQr: Boolean(document.querySelector('[data-qr-self-check-toggle]')),
      hasPrintArea: Boolean(document.querySelector('#arbeitsblatt-print-area')),
      ready: document.querySelector('#arbeitsblatt-print-area')?.getAttribute('data-math-print-ready'),
      errors: document.querySelector('#arbeitsblatt-print-area')?.getAttribute('data-math-layout-errors'),
      cards: document.querySelectorAll('[data-task-type-card]').length,
      fach: document.querySelector('select[name="fach"], select')?.value,
      bodyHead: document.body.innerText.slice(0, 400)
    })`)
    console.error('DIAG:', diag)
    throw e
  }

  // Enable QR-Self-Check & capture real PDF
  await cdp.eval(`document.querySelector('[data-qr-self-check-toggle]')?.click()`)
  await waitFor(`document.querySelector('[data-qr-self-check="true"] svg')`)
  await sleep(300)
  const qrReadyState = await cdp.eval(`document.querySelector('#arbeitsblatt-print-area')?.getAttribute('data-math-print-ready')`)
  console.log('QR print-ready state:', qrReadyState)
  const qrUrl = await cdp.eval(`document.querySelector('[data-qr-self-check="true"]')?.getAttribute('data-qr-url') || ''`)
  assert(qrUrl.includes('/loesung#d='), `QR URL missing /loesung#d=: ${qrUrl}`)

  await cdp.send('Emulation.setEmulatedMedia', { media: 'print' })
  await sleep(150)
  const guestBlockedRes = await cdp.send('Page.printToPDF', { paperWidth: 8.27, paperHeight: 11.69, preferCSSPageSize: true, printBackground: true })
  assert(Buffer.from(guestBlockedRes.data, 'base64').length < 25000, 'Guest print gate should block unauthenticated worksheet print')

  await cdp.eval("document.documentElement.dataset.worksheetExportAllowed = 'true'")
  await sleep(100)
  const qrPdfRes = await cdp.send('Page.printToPDF', { paperWidth: 8.27, paperHeight: 11.69, preferCSSPageSize: true, printBackground: true })
  await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' })
  const qrPdf = writeAndCountPdf(qrPdfRes.data, 'qr-sheet')
  assert(qrPdf.bytes > 25000 && qrPdf.pages >= 1, `QR sheet PDF unexpected (ready=${qrReadyState}): ${JSON.stringify(qrPdf)}`)

  // Stub window.print so we can inspect & capture real packet PDFs cleanly
  await cdp.eval(`window.__origPrint = window.print; window.print = () => { window.__printCalled = true }`)

  // Triplet 1-Click Batch Packet (3 student pages)
  await waitFor(`document.querySelector('[data-open-triplet-packet-btn]')`)
  await cdp.eval(`document.querySelector('[data-open-triplet-packet-btn]')?.click()`)
  await waitFor(`document.querySelector('[data-batch-packet-dialog]')`)
  await cdp.eval(`document.querySelector('[data-batch-print-btn]')?.click()`)
  await waitFor(`document.querySelectorAll('[data-batch-print-page="true"]').length === 3`)
  await cdp.send('Emulation.setEmulatedMedia', { media: 'print' })
  await cdp.eval("document.documentElement.dataset.worksheetExportAllowed = 'true'")
  await sleep(200)
  const tripletPdfRes = await cdp.send('Page.printToPDF', { paperWidth: 8.27, paperHeight: 11.69, preferCSSPageSize: true, printBackground: true })
  await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' })
  await cdp.eval(`window.dispatchEvent(new Event('afterprint'))`)
  await sleep(150)
  const tripletPdf = writeAndCountPdf(tripletPdfRes.data, 'triplet-packet')
  assert(tripletPdf.bytes > 25000 && tripletPdf.pages === 3, `Triplet packet PDF must be 3 pages, got ${JSON.stringify(tripletPdf)}`)

  // Probearbeit A + B 1-Click Batch Packet (2 student pages)
  await cdp.eval(`document.querySelector('[data-mode-toggle="probearbeit"]')?.click()`)
  await waitFor(`document.querySelector('[data-open-ab-packet-btn]')`)
  await cdp.eval(`document.querySelector('[data-open-ab-packet-btn]')?.click()`)
  await waitFor(`document.querySelector('[data-batch-packet-dialog]')`)
  await cdp.eval(`document.querySelector('[data-batch-print-btn]')?.click()`)
  await waitFor(`document.querySelectorAll('[data-batch-print-page="true"]').length === 2`)
  await cdp.send('Emulation.setEmulatedMedia', { media: 'print' })
  await cdp.eval("document.documentElement.dataset.worksheetExportAllowed = 'true'")
  await sleep(200)
  const abPdfRes = await cdp.send('Page.printToPDF', { paperWidth: 8.27, paperHeight: 11.69, preferCSSPageSize: true, printBackground: true })
  await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' })
  await cdp.eval(`window.dispatchEvent(new Event('afterprint'))`)
  const abPdf = writeAndCountPdf(abPdfRes.data, 'ab-packet')
  assert(abPdf.bytes > 20000 && abPdf.pages === 2, `A+B packet PDF must be 2 pages, got ${JSON.stringify(abPdf)}`)
  console.log(`PASS E2E 3/4: Clone + QR (${qrPdf.pages}p/${qrPdf.bytes}B) + Triplet (${tripletPdf.pages}p/${tripletPdf.bytes}B) + A+B (${abPdf.pages}p/${abPdf.bytes}B)`)

  // ── 4. Navigate to real decoded QR /loesung#d=... + Server PDF auth check ──
  const hashPart = qrUrl.slice(qrUrl.indexOf('/loesung#d='))
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 1, mobile: true })
  await cdp.send('Page.navigate', { url: `${baseUrl}${hashPart}` })
  await waitFor(`document.readyState === 'complete' && document.querySelectorAll('h1').length === 1`)
  await sleep(250)
  const loesungBody = await cdp.eval(`document.body.innerText`)
  assert(!/Scanne den QR-Code/i.test(loesungBody), 'QR /loesung page must decode valid payload instead of empty state')
  const loesungOverflow = await cdp.eval(`document.documentElement.scrollWidth - document.documentElement.clientWidth`)
  assert(loesungOverflow <= 1, `/loesung mobile overflow: ${loesungOverflow}`)
  // Reveal first item if clickable button exists
  await cdp.eval(`document.querySelector('main button[aria-expanded]')?.click()`)
  await sleep(100)

  // Check /api/export-pdf blocks unauthenticated guests
  const apiRes = await fetch(`${baseUrl}/api/export-pdf`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ html: '<p>Test</p>', css: '', title: 'Test' }),
  })
  assert([401, 503].includes(apiRes.status), `/api/export-pdf must block guests with 401 or 503, got ${apiRes.status}`)

  assert.equal(runtimeErrors.length, 0, `Unexpected runtime/console errors:\n${runtimeErrors.join('\n')}`)
  console.log(`PASS E2E 4/4: QR /loesung decoded on 390x844 (0 overflow) + /api/export-pdf=${apiRes.status} + 0 console/hydration errors`)
} finally {
  try { ws?.close() } catch {}
  try { chrome.kill() } catch {}
  try { server.kill() } catch {}
}
