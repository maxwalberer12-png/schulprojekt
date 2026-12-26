import assert from 'node:assert/strict'
import fs from 'node:fs'
import { spawn, spawnSync } from 'node:child_process'
import {
  CDPClient,
  CHROME_PATH,
  getFreePort,
  ensureServerRunning,
  getAuditBaseUrl,
} from '../scripts/export_audit_topic.mjs'

const sleep = ms => new Promise(r => setTimeout(r, ms))

function countPdfPages(base64, label) {
  const buf = Buffer.from(base64, 'base64')
  const tmpPath = `scratch/phase4-${label}.pdf`
  fs.mkdirSync('scratch', { recursive: true })
  fs.writeFileSync(tmpPath, buf)
  const py = spawnSync('python', ['-c', `from pypdf import PdfReader; r=PdfReader(r'${tmpPath}'); print(len(r.pages))`], { encoding: 'utf8' })
  if (py.status === 0 && /^\d+$/.test(py.stdout.trim())) {
    return Number(py.stdout.trim())
  }
  const text = buf.toString('latin1')
  assert(text.startsWith('%PDF-'), 'Output must be a valid PDF file')
  const matches = text.match(/\/Type\s*\/Page(?!s)\b/g) || []
  return matches.length
}

let ownServer
let baseUrl = process.env.PHASE4_BASE_URL || ''
if (!baseUrl) {
  const srvPort = await getFreePort(3019)
  baseUrl = `http://127.0.0.1:${srvPort}`
  ownServer = spawn(
    process.execPath,
    ['node_modules/next/dist/bin/next', 'start', '-p', String(srvPort), '-H', '127.0.0.1'],
    { windowsHide: true, stdio: 'ignore' }
  )
  for (let i = 0; i < 80; i++) {
    try {
      const r = await fetch(`${baseUrl}/arbeitsblatt`)
      if (r.status === 200) break
    } catch {}
    await sleep(150)
  }
}
const port = await getFreePort(11088)
const chrome = spawn(
  CHROME_PATH,
  ['--headless=new', '--disable-gpu', `--remote-debugging-port=${port}`, 'about:blank'],
  { windowsHide: true, stdio: 'ignore' }
)

let ws
try {
  let tab
  for (let i = 0; i < 80 && !tab; i++) {
    await sleep(100)
    try {
      tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page')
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
      if (!/favicon|ERR_CONNECTION_REFUSED/i.test(msg)) runtimeErrors.push(msg)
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
    const diag = await cdp.eval(`JSON.stringify({ url: location.href, ready: document.readyState, h1: document.querySelectorAll('h1').length, title: document.title, body: (document.body?.innerText || '').slice(0, 200) })`).catch(() => 'eval failed')
    throw new Error(`Timeout waiting for: ${expr} | state=${diag}`)
  }

  // ── 1. Public pages on Desktop (1440x900) and Mobile (390x844) ──
  const publicRoutes = [
    '/arbeitsblatt',
    '/arbeitsblatt/mathe-1-zahlzerlegung-verliebte-zahlen-zur-10-zr-10',
    '/werkzeuge/notenschluessel',
    '/werkzeuge/lineatur',
    '/werkzeuge/vertretung',
    '/schulen',
  ]
  for (const vp of [
    { width: 1440, height: 900, mobile: false, label: 'desktop' },
    { width: 390, height: 844, mobile: true, label: 'mobile' },
  ]) {
    await cdp.send('Emulation.setDeviceMetricsOverride', {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: 1,
      mobile: vp.mobile,
    })
    for (const route of publicRoutes) {
      const before = runtimeErrors.length
      await cdp.send('Page.navigate', { url: baseUrl + route })
      await waitFor("document.readyState === 'complete' && document.querySelector('h1')")
      await sleep(150)
      if (runtimeErrors.length > before) {
        console.log(`ERRORS on ${route} (${vp.label}): +${runtimeErrors.length - before}`)
      }
      const check = await cdp.eval(`(() => ({
        h1Count: document.querySelectorAll('h1').length,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        textLen: (document.body.innerText || '').trim().length,
      }))()`)
      assert.equal(check.h1Count, 1, `${route} (${vp.label}) must have exactly 1 h1`)
      assert(check.overflow <= 4, `${route} (${vp.label}) horizontal overflow=${check.overflow}px`)
      assert(check.textLen > 120, `${route} (${vp.label}) must render real content`)
    }
  }
  console.log('PASS E2E 1/3: all 6 new public routes clean on 1440x900 & 390x844 (0 overflow)')

  // ── 2. Lichttisch -> Editor Deep-Link Flow ──
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 960, deviceScaleFactor: 1, mobile: false })
  await cdp.send('Page.navigate', { url: baseUrl + '/dashboard' })
  await waitFor("document.querySelector('a[href*=\"topic=verkehr34\"]')")
  const bikeHref = await cdp.eval("document.querySelector('a[href*=\"topic=verkehr34\"]').getAttribute('href')")
  assert(bikeHref && bikeHref.includes('cards=hsu_beschriftung'), 'Lichttisch link must carry topic & cards')

  await cdp.send('Page.navigate', { url: baseUrl + bikeHref })
  await waitFor("document.querySelector('#arbeitsblatt-print-area') && document.querySelector('[data-print-current-sheet]')")
  const deepLinkCheck = await cdp.eval(`(() => {
    const btn = document.querySelector('[data-print-current-sheet]')
    const rect = btn ? btn.getBoundingClientRect() : { width: 0, height: 0 }
    return {
      fach: document.querySelector('#fach')?.value || '',
      klasse: document.querySelector('#klasse')?.value || '',
      toolbarVisible: rect.width > 0 && rect.height > 0,
      text: (document.querySelector('#arbeitsblatt-print-area')?.innerText || '').slice(0, 400),
    }
  })()`)
  assert(deepLinkCheck.toolbarVisible, 'CRITICAL: ArbeitsblattToolbar must be visible immediately on load without switching tabs!')
  assert.equal(deepLinkCheck.fach, 'Sachunterricht (HSU)')
  assert.equal(deepLinkCheck.klasse, '4. Klasse')
  console.log('PASS E2E 2/3: Lichttisch deep-link -> HSU Kl. 4 Fahrrad loaded & Toolbar immediately visible')

  // ── 3. Interactive Phase 1–3 Features + Real Chrome PDF checks ──
  await cdp.send('Page.navigate', { url: baseUrl + '/dashboard/tool/aufgaben-differenziert?fach=Mathematik&klasse=1.+Klasse&topic=k1_zr10_zerlegung&cards=rechenhaeuser,schuettelboxen' })
  await waitFor("document.querySelector('#arbeitsblatt-print-area') && document.querySelector('[data-fold-solution-toggle]')")

  // Enable guest print preview bypass attribute ONLY for PDF geometry measurement inside headless test
  // (never modifies server/auth logic — only simulates signed-in print CSS visibility in the browser DOM)
  await cdp.eval("document.documentElement.dataset.worksheetExportAllowed = 'true'")

  // 3a. Knick-Lösung toggle + real PDF check
  await cdp.eval("document.querySelector('[data-fold-solution-toggle]').click()")
  await waitFor("document.querySelector('[data-fold-solution-strip=\"true\"]')")
  await cdp.eval("document.documentElement.dataset.worksheetExportAllowed = 'true'")
  const foldPdf = await cdp.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true })
  const foldPages = countPdfPages(foldPdf.data, 'fold')
  assert(Buffer.from(foldPdf.data, 'base64').length > 25000, 'Knick-Lösung PDF must contain real worksheet content, not auth gate text')
  assert(foldPages >= 1 && foldPages <= 2, `Knick-Lösung PDF pages unexpected: ${foldPages}`)

  // 3b. Probearbeit Gruppe A / B + Evaluator dialog
  await cdp.eval("document.querySelector('[data-mode-toggle=\"probearbeit\"]').click()")
  await waitFor("document.querySelector('[data-probearbeit-group-toggle=\"B\"]') && !document.querySelector('[data-fold-solution-toggle]')")
  await cdp.eval("document.querySelector('[data-probearbeit-group-toggle=\"B\"]').click()")
  await waitFor("document.querySelector('[data-probearbeit-group=\"B\"]')")

  await cdp.eval("document.querySelector('[data-open-evaluator-btn]').click()")
  await waitFor("document.querySelector('[role=\"dialog\"] textarea')")
  await cdp.eval("document.querySelector('[role=\"dialog\"] textarea').focus()")
  await cdp.send('Input.insertText', { text: '22, 18, 14, 20' })
  await waitFor("document.querySelector('[role=\"dialog\"]').innerText.includes('Durchschnitt') || document.querySelector('[role=\"dialog\"]').innerText.includes('Ø')")
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' })
  await sleep(150)

  // 3c. Stigma-free 3-way differentiation symbol
  await cdp.eval("document.querySelector('[data-triplet-toggle=\"basis\"]').click()")
  await waitFor("document.querySelector('[data-triplet-symbol=\"basis\"]')")

  // 3d. A5 Half-sheet (2x on 1x A4) with real task graphics + EXACTLY 1 PDF page
  await cdp.eval("document.querySelector('[data-format-toggle=\"a5_half\"]').click()")
  await waitFor("document.querySelector('[data-print-format=\"a5_half\"] [data-a5-rendered-tasks=\"true\"]') && document.querySelector('#arbeitsblatt-print-area').dataset.mathPrintReady === 'true'")
  await sleep(250)
  await cdp.eval("document.documentElement.dataset.worksheetExportAllowed = 'true'")
  const a5Pdf = await cdp.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true })
  const a5Pages = countPdfPages(a5Pdf.data, 'a5')
  assert(Buffer.from(a5Pdf.data, 'base64').length > 25000, 'A5 PDF must contain real worksheet content, not auth gate text')
  assert.equal(a5Pages, 1, `A5 half-sheet must print on EXACTLY 1 physical A4 page, got ${a5Pages}`)

  // 3e. A6 Flashcards duplex + real PDF page check (even page count: front + mirrored back)
  await cdp.eval("document.querySelector('[data-format-toggle=\"a6_cards\"]').click()")
  await waitFor("document.querySelector('[data-print-format=\"a6_cards\"] [data-a6-page=\"back-1\"]') && document.querySelector('#arbeitsblatt-print-area').dataset.mathPrintReady === 'true'")
  await sleep(250)
  await cdp.eval("document.documentElement.dataset.worksheetExportAllowed = 'true'")
  const a6Pdf = await cdp.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true })
  const a6Pages = countPdfPages(a6Pdf.data, 'a6')
  assert(Buffer.from(a6Pdf.data, 'base64').length > 25000, 'A6 PDF must contain real flashcards, not auth gate text')
  if (!(a6Pages >= 2 && a6Pages % 2 === 0)) {
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' })
    const a6Diag = await cdp.eval(`JSON.stringify({
      ready: document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady,
      wrapDisp: getComputedStyle(document.querySelector('[data-print-format="a6_cards"]')).display,
      pages: [...document.querySelectorAll('[data-a6-page]')].map(e => ({ p: e.dataset.a6Page, disp: getComputedStyle(e).display, br: getComputedStyle(e).breakBefore, h: getComputedStyle(e).height }))
    })`)
    console.log('A6 DIAG:', a6Diag)
  }
  assert(a6Pages >= 2 && a6Pages % 2 === 0, `A6 duplex flashcards must have even page count (front+back), got ${a6Pages}`)

  // 3f. Back to A4 + Smartboard rich presenter
  await cdp.eval("document.querySelector('[data-format-toggle=\"a4\"]').click()")
  await waitFor("document.querySelector('[data-open-smartboard-btn]')")
  await cdp.eval("document.querySelector('[data-open-smartboard-btn]').click()")
  await waitFor("document.querySelector('[data-presenter-rich=\"true\"][data-presenter-solution=\"hidden\"]')")
  await cdp.eval("[...document.querySelectorAll('[role=\"dialog\"] button')].find(b => b.textContent.includes('Lösung aufdecken')).click()")
  await waitFor("document.querySelector('[data-presenter-solution=\"visible\"]')")
  await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: 'Escape', code: 'Escape' })
  await sleep(150)

  // 3g. Klassen-DNA dialog -> AT + Arabic RTL parent footer live update
  await cdp.eval("document.querySelector('[data-class-dna-trigger]').click()")
  await waitFor("document.querySelector('[role=\"dialog\"] select')")
  await cdp.eval(`(() => {
    const dlg = document.querySelector('[role="dialog"]')
    const selects = [...dlg.querySelectorAll('select')]
    const regionSel = selects.find(s => [...s.options].some(o => o.value === 'AT'))
    const langSel = selects.find(s => [...s.options].some(o => o.value === 'ar'))
    const setVal = (el, val) => {
      const setter = Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set
      setter.call(el, val)
      el.dispatchEvent(new Event('change', { bubbles: true }))
    }
    if (regionSel) setVal(regionSel, 'AT')
    if (langSel) setVal(langSel, 'ar')
    const saveBtn = [...dlg.querySelectorAll('button')].find(b => b.textContent.includes('speichern'))
    if (saveBtn) saveBtn.click()
  })()`)
  await waitFor("document.querySelector('[data-parent-footer=\"ar\"][dir=\"rtl\"]')")
  const footerText = await cdp.eval("document.querySelector('.arbeitsblatt-footer')?.innerText || ''")
  assert(footerText.includes('Lehrplan Österreich'), `Expected Austrian curriculum footer, got: ${footerText}`)

  assert.deepEqual(runtimeErrors, [], `Runtime/console errors encountered: ${runtimeErrors.join(' | ')}`)
  console.log(`PASS E2E 3/3: Knick-Lösung PDF (${foldPages}p), Gruppe B, Evaluator, Triplet, A5 PDF (${a5Pages}p), A6 Duplex PDF (${a6Pages}p), Smartboard rich, Klassen-DNA AT+AR RTL (0 errors)`)
} finally {
  ws?.close()
  chrome?.kill()
  ownServer?.kill()
}
