import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import { CDPClient, CHROME_PATH, getFreePort } from '../scripts/export_audit_topic.mjs'

const sleep = ms => new Promise(r => setTimeout(r, ms))

function writeAndCountPdf(base64, label) {
  const buf = Buffer.from(base64, 'base64')
  const outPath = `scratch/phase7-${label}.pdf`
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

const srvPort = await getFreePort(3045)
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

const cdpPort = await getFreePort(11135)
const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'schul-p7-e2e-'))
const chrome = spawn(
  CHROME_PATH,
  ['--headless=new', '--disable-gpu', `--user-data-dir=${profileDir}`, `--remote-debugging-port=${cdpPort}`, 'about:blank'],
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
      runtimeErrors.push(m.params.exceptionDetails?.exception?.description || m.params.exceptionDetails?.text || 'exceptionThrown')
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

  // 1. Focus mode in Editor
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  await cdp.send('Page.navigate', { url: `${baseUrl}/dashboard/tool/aufgaben-differenziert?fach=Mathematik&klasse=1.+Klasse&topic=k1_zr10_zerlegung&cards=rechenhaeuser` })
  await waitFor(`document.querySelector('[data-toggle-pro-options="true"]') && document.querySelector('[data-pro-options-open]')`)
  const initOpen = await cdp.eval(`document.querySelector('[data-pro-options-open]').dataset.proOptionsOpen`)
  assert.equal(initOpen, 'false', 'Editor must open in calm Focus Mode by default')
  await cdp.eval(`document.querySelector('[data-toggle-pro-options="true"]').click()`)
  await waitFor(`document.querySelector('[data-pro-options-open="true"]')`)
  console.log('PASS E2E 1/4: Editor opens in Focus Mode and expands cleanly on click')

  // 2. Unified workspace inside DashboardShell (no marketing header!)
  for (const slug of ['eigene-woerter', 'vertretung', 'korrektur', 'lernraum']) {
    await cdp.send('Page.navigate', { url: `${baseUrl}/dashboard/werkzeug/${slug}` })
    await waitFor(`document.querySelector('#dashboard-navigation')`)
    const hasMarketingHeader = await cdp.eval(`Boolean(document.querySelector('.site-header'))`)
    assert.equal(hasMarketingHeader, false, `/dashboard/werkzeug/${slug} must stay inside DashboardShell`)
  }
  console.log('PASS E2E 2/4: All 4 tools stay seamlessly inside DashboardShell sidebar')

  // 3. Eigene Lernwörter & Texte -> Lineatur, Suchsel, Cloze + PDF
  await cdp.send('Page.navigate', { url: `${baseUrl}/dashboard/werkzeug/eigene-woerter` })
  await waitFor(`document.querySelector('#eigene-woerter-print-area [role="img"]')`)
  const customPdfRes = await cdp.send('Page.printToPDF', { paperWidth: 8.27, paperHeight: 11.69, preferCSSPageSize: true, printBackground: true })
  const customPdf = writeAndCountPdf(customPdfRes.data, 'custom-words')
  assert(customPdf.pages >= 1 && customPdf.bytes > 25000, `Custom words PDF unexpected: ${JSON.stringify(customPdf)}`)

  await cdp.eval(`(() => { const s = document.querySelector('[data-custom-output-select="true"]'); const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set; setter.call(s, 'suchsel'); s.dispatchEvent(new Event('change', { bubbles: true })); })()`)
  await waitFor(`document.querySelector('[data-custom-suchsel-grid="true"] td')`)

  await cdp.eval(`document.querySelector('[data-custom-mode="cloze_text"]').click()`)
  await waitFor(`/wortspeicher:/i.test(document.body.innerText)`)

  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
  await sleep(150)
  const cwOverflow = await cdp.eval(`document.documentElement.scrollWidth - document.documentElement.clientWidth`)
  assert(cwOverflow <= 1, `Eigene Wörter mobile overflow: ${cwOverflow}px`)
  console.log(`PASS E2E 3/4: Eigene Wörter (Lineatur PDF ${customPdf.pages}p/${customPdf.bytes}B, Suchsel, Lückentext, 0 mobile overflow)`)

  // 4. Upgraded SubstitutePack with real GrundschulLineatur + PDF
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  await cdp.send('Page.navigate', { url: `${baseUrl}/dashboard/werkzeug/vertretung` })
  await waitFor(`document.querySelector('#arbeitsblatt-print-area [role="img"]') && document.querySelector('[aria-label="Rechenkästchen"]')`)
  const subPdfRes = await cdp.send('Page.printToPDF', { paperWidth: 8.27, paperHeight: 11.69, preferCSSPageSize: true, printBackground: true })
  const subPdf = writeAndCountPdf(subPdfRes.data, 'vertretung')
  assert(subPdf.pages >= 1 && subPdf.bytes > 25000, `Vertretung PDF unexpected: ${JSON.stringify(subPdf)}`)
  console.log(`PASS E2E 4/4: Schulbuch-Vertretung (Rechenkästchen + GrundschulLineatur + PDF ${subPdf.pages}p/${subPdf.bytes}B)`)

  assert.equal(runtimeErrors.length, 0, `Unexpected runtime errors:\n${runtimeErrors.join('\n')}`)
  console.log('PASS phase7_e2e: ALL 4 checks passed with 0 runtime/hydration errors!')
} finally {
  if (ws) ws.close()
  chrome.kill()
  server.kill()
  try {
    fs.rmSync(profileDir, { recursive: true, force: true })
  } catch {}
}
