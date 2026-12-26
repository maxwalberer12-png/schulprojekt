import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawn, spawnSync } from 'node:child_process'
import {
  CDPClient,
  CHROME_PATH,
  getFreePort,
} from '../scripts/export_audit_topic.mjs'

const sleep = ms => new Promise(r => setTimeout(r, ms))

function writeAndCountPdf(base64, label) {
  const buf = Buffer.from(base64, 'base64')
  const outPath = `scratch/phase6-${label}.pdf`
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

const srvPort = await getFreePort(3031)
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

const cdpPort = await getFreePort(11105)
const chromeProfileDir = fs.mkdtempSync(path.join(os.tmpdir(), 'schul-p6-e2e-'))
const chrome = spawn(
  CHROME_PATH,
  ['--headless=new', '--disable-gpu', `--user-data-dir=${chromeProfileDir}`, `--remote-debugging-port=${cdpPort}`, 'about:blank'],
  { windowsHide: true, stdio: 'ignore' }
)

async function openTab(cdpBase) {
  const res = await fetch(`${cdpBase}/json/new?about:blank`, { method: 'PUT' })
  return res.json()
}

let wsHost
let wsPlayer
try {
  let hostTab
  for (let i = 0; i < 80 && !hostTab; i++) {
    await sleep(100)
    try {
      hostTab = (await (await fetch(`http://127.0.0.1:${cdpPort}/json`)).json()).find(t => t.type === 'page')
    } catch {}
  }
  assert(hostTab, 'Headless Chrome tab must open')

  wsHost = new WebSocket(hostTab.webSocketDebuggerUrl)
  await new Promise((res, rej) => { wsHost.onopen = res; wsHost.onerror = rej })
  const cdp = new CDPClient(wsHost)

  const runtimeErrors = []
  const attachErrorListener = (ws, label) => {
    ws.addEventListener('message', e => {
      const m = JSON.parse(String(e.data))
      if (m.method === 'Runtime.exceptionThrown') {
        const det = m.params.exceptionDetails
        runtimeErrors.push(`[${label}] ` + (det?.exception?.description || det?.text || 'exceptionThrown'))
      }
      if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
        const msg = m.params.args.map(a => a.value || a.description || '').join(' ')
        if (!/favicon|ERR_CONNECTION_REFUSED|401|503/i.test(msg)) {
          runtimeErrors.push(`[${label}] ${msg}`)
        }
      }
    })
  }
  attachErrorListener(wsHost, 'host')

  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')

  const waitFor = async (client, expr, timeoutMs = 15000) => {
    const start = Date.now()
    while (Date.now() - start < timeoutMs) {
      if (await client.eval(`Boolean(${expr})`)) return
      await sleep(120)
    }
    throw new Error(`Timeout waiting for: ${expr}`)
  }

  // ── 1. Security Headers + Startseite Deep-Link Check ───────────────────────
  const homeRes = await fetch(`${baseUrl}/`)
  const csp = homeRes.headers.get('content-security-policy') || ''
  const perm = homeRes.headers.get('permissions-policy') || ''
  assert(csp.includes("object-src 'none'"), `CSP header missing or incomplete: ${csp}`)
  assert(perm.includes('camera=(self)') && perm.includes('microphone=(self)'), `Permissions-Policy wrong: ${perm}`)

  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  await cdp.send('Page.navigate', { url: `${baseUrl}/` })
  await waitFor(cdp, `document.readyState === 'complete' && document.querySelector('.llp-root a[href*="k2_einmaleins_kern"]')`)
  const deepHref = await cdp.eval(`document.querySelector('.llp-root a[href*="k2_einmaleins_kern"]')?.getAttribute('href')`)
  assert(deepHref && deepHref.includes('k2_einmaleins_kern'), `Expected valid k2_einmaleins_kern link, got ${deepHref}`)
  console.log('PASS E2E 1/5: Security headers (CSP + Permissions-Policy) & LiveLandingPlayground valid deep link')

  // ── 2. Command Palette (⌘K) in DashboardShell ──────────────────────────────
  await cdp.send('Page.navigate', { url: `${baseUrl}/dashboard` })
  await waitFor(cdp, `(() => { const b = document.querySelector('[data-command-palette-trigger="true"]'); return b && Object.keys(b).some(k => k.startsWith('__reactProps$')); })()`)
  await cdp.eval(`document.querySelector('[data-command-palette-trigger="true"]').click()`)
  await waitFor(cdp, `document.querySelector('[data-command-palette-input="true"]')`)
  const cpCount = await cdp.eval(`document.querySelectorAll('[data-command-palette="true"] [role="option"]').length`)
  assert(cpCount >= 8, `CommandPalette should show default tools/navigation, got ${cpCount}`)
  await cdp.eval(`document.querySelector('[data-command-palette="true"] button[aria-label="Schnellsuche schließen"]').click()`)
  console.log(`PASS E2E 2/5: Atelier Dashboard & CommandPalette (${cpCount} default entries)`)

  // ── 3. Atelier Korrektur (/werkzeuge/korrektur) + Real PDF ─────────────────
  await cdp.send('Page.navigate', { url: `${baseUrl}/werkzeuge/korrektur` })
  await waitFor(cdp, `document.querySelector('[data-save-next-paper="true"]') && document.querySelector('#korrektur-print-area')`)
  // Save 2 anonymous papers
  await cdp.eval(`document.querySelector('[data-save-next-paper="true"]').click()`)
  await sleep(150)
  await cdp.eval(`document.querySelector('[data-save-next-paper="true"]').click()`)
  await waitFor(cdp, `document.querySelector('[data-correction-diagnosis="true"]') && document.querySelector('[data-remedial-sheet-link="true"]')`)
  const deskOverflowDesktop = await cdp.eval(`document.documentElement.scrollWidth - document.documentElement.clientWidth`)
  assert(deskOverflowDesktop <= 1, `Korrektur desktop overflow: ${deskOverflowDesktop}px`)

  const pdfRes = await cdp.send('Page.printToPDF', { paperWidth: 8.27, paperHeight: 11.69, preferCSSPageSize: true, printBackground: true })
  const pdfInfo = writeAndCountPdf(pdfRes.data, 'correction-cards')
  assert(pdfInfo.pages >= 1 && pdfInfo.bytes > 15000, `Korrektur PDF too small or empty: ${JSON.stringify(pdfInfo)}`)

  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
  await sleep(150)
  const deskOverflowMobile = await cdp.eval(`document.documentElement.scrollWidth - document.documentElement.clientWidth`)
  assert(deskOverflowMobile <= 1, `Korrektur mobile overflow: ${deskOverflowMobile}px`)
  console.log(`PASS E2E 3/5: Atelier Korrektur (diagnosis + remedial link + PDF ${pdfInfo.pages}p / ${pdfInfo.bytes}B, 0 overflow)`)

  // ── 4. Klassenraum Live Host + Player via BroadcastChannel / localStorage ──
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 900, deviceScaleFactor: 1, mobile: false })
  await cdp.send('Page.navigate', { url: `${baseUrl}/lernraum` })
  await waitFor(cdp, `document.querySelector('[data-liveroom-pin][data-liveroom-ready="true"]') && document.querySelector('[data-liveroom-start-btn="true"]')`)
  const pin = await cdp.eval(`document.querySelector('[data-liveroom-pin]').dataset.liveroomPin`)
  assert(/^\d{6}$/.test(pin), `Invalid PIN: ${pin}`)

  const created = await cdp.send('Target.createTarget', { url: 'about:blank' })
  const targets = await (await fetch(`http://127.0.0.1:${cdpPort}/json`)).json()
  const playerTab = targets.find(t => t.id === created.targetId) || await openTab(`http://127.0.0.1:${cdpPort}`)
  wsPlayer = new WebSocket(playerTab.webSocketDebuggerUrl)
  await new Promise((res, rej) => { wsPlayer.onopen = res; wsPlayer.onerror = rej })
  attachErrorListener(wsPlayer, 'player')
  const pCdp = new CDPClient(wsPlayer)
  await pCdp.send('Page.enable')
  await pCdp.send('Runtime.enable')
  await pCdp.send('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 2, mobile: true })
  await pCdp.send('Page.navigate', { url: `${baseUrl}/lernraum/beitreten?pin=${pin}` })
  await waitFor(pCdp, `document.querySelector('[data-liveroom-join-btn="true"]') && !document.querySelector('[data-liveroom-join-btn="true"]').disabled`)
  await pCdp.eval(`document.querySelector('[data-liveroom-join-btn="true"]').click()`)
  await waitFor(pCdp, `document.querySelector('[data-liveroom-player-active="true"]')`)

  // Host should receive join event over BroadcastChannel
  await waitFor(cdp, `Number(document.querySelector('[data-liveroom-player-count]').dataset.liveroomPlayerCount) >= 1`, 8000)
  await cdp.eval(`document.querySelector('[data-liveroom-start-btn="true"]').click()`)
  await waitFor(pCdp, `document.querySelector('[data-player-choice="0"]')`, 8000)
  await pCdp.eval(`document.querySelector('[data-player-choice="0"]').click()`)
  await waitFor(cdp, `document.body.innerText.includes('1 / 1 Antworten')`, 8000)
  await cdp.eval(`document.querySelector('[data-liveroom-reveal-btn="true"]').click()`)
  await waitFor(cdp, `document.querySelector('[data-liveroom-next-btn="true"]')`)
  const playerMobileOverflow = await pCdp.eval(`document.documentElement.scrollWidth - document.documentElement.clientWidth`)
  assert(playerMobileOverflow <= 1, `Live-Raum player mobile overflow: ${playerMobileOverflow}px`)
  console.log(`PASS E2E 4/5: Klassenraum Live two-tab sync (PIN ${pin}, join, start, answer 1/1, reveal, 0 mobile overflow)`)

  // ── 5. Self-paced station (#q=...) on 390x844 mobile ───────────────────────
  await cdp.send('Page.navigate', { url: `${baseUrl}/lernraum` })
  await waitFor(cdp, `document.querySelector('[data-liveroom-mode="station"]')`)
  await cdp.eval(`document.querySelector('[data-liveroom-mode="station"]').click()`)
  await waitFor(cdp, `document.querySelector('a[href*="#q="]')`)
  const stationHref = await cdp.eval(`document.querySelector('a[href*="#q="]').getAttribute('href')`)
  await pCdp.send('Page.navigate', { url: stationHref.startsWith('http') ? stationHref : `${baseUrl}${stationHref}` })
  await waitFor(pCdp, `document.querySelector('[data-liveroom-station="true"]')`)
  const stOverflow = await pCdp.eval(`document.documentElement.scrollWidth - document.documentElement.clientWidth`)
  assert(stOverflow <= 1, `Self-paced station mobile overflow: ${stOverflow}px`)
  console.log('PASS E2E 5/5: Self-paced QR/hash station (#q=...) on 390x844 (0 overflow)')

  assert.equal(runtimeErrors.length, 0, `Unexpected browser runtime/hydration errors:\n${runtimeErrors.join('\n')}`)
  console.log('PASS phase6_master_e2e: ALL 5 checks passed with 0 runtime/hydration/CSP errors!')
} finally {
  if (wsPlayer) wsPlayer.close()
  if (wsHost) wsHost.close()
  chrome.kill()
  server.kill()
  try {
    fs.rmSync(chromeProfileDir, { recursive: true, force: true })
  } catch {}
}
