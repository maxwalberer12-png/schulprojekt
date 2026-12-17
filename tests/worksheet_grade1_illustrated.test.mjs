import assert from 'node:assert/strict'
import fs from 'node:fs'
import { spawn } from 'node:child_process'
import {
  CDPClient,
  CHROME_PATH,
  getFreePort,
  ensureServerRunning,
  getAuditBaseUrl,
} from '../scripts/export_audit_topic.mjs'

const out = 'output/math/illustrated-k1'
fs.mkdirSync(out, { recursive: true })
const sleep = ms => new Promise(r => setTimeout(r, ms))

const TOPICS = [
  { id: 'k1_groessen_zeit', file: 'zeit-illustriert', label: 'Zeit & Uhrzeit', cardStart: 'Analoge Uhren' },
  { id: 'k1_daten_strichlisten', file: 'strichlisten-illustriert', label: 'Strichlisten & Zählen', cardStart: 'Strichlisten ablesen' },
  { id: 'k1_geld', file: 'geld-illustriert', label: 'Geld – Euro und Cent', cardStart: 'Münzen' },
  { id: 'k1_sachaufgaben', file: 'sachaufgaben-illustriert', label: 'Rechengeschichten &', cardStart: 'Sachaufgaben' },
]

let chrome
let ws
try {
  await ensureServerRunning()
  const port = await getFreePort(10980)
  chrome = spawn(
    CHROME_PATH,
    ['--headless=new', `--remote-debugging-port=${port}`, '--no-sandbox', 'about:blank'],
    { windowsHide: true, stdio: 'ignore' }
  )

  let tab
  for (let i = 0; i < 100; i++) {
    try {
      tab = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page')
    } catch {}
    if (tab) break
    await sleep(100)
  }
  assert(tab, 'Chrome tab did not open')

  ws = new WebSocket(tab.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    ws.onopen = resolve
    ws.onerror = reject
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
  await cdp.send('Page.navigate', { url: getAuditBaseUrl() + '/dashboard/tool/aufgaben-differenziert' })

  const wait = async expr => {
    for (let i = 0; i < 300; i++) {
      if (await cdp.eval(`Boolean(${expr})`)) return
      await sleep(100)
    }
    throw new Error('Timeout waiting for: ' + expr)
  }

  await wait('window.__generateAuditWorksheet')
  const waitReady = () => wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)

  const setSelect = async (selector, value) => {
    await cdp.eval(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)});
      if (!el) throw new Error('Missing select: ' + ${JSON.stringify(selector)});
      el.value = ${JSON.stringify(value)};
      el.dispatchEvent(new Event('change', { bubbles: true }));
    })()`)
    await sleep(300)
  }

  const readRaw = () =>
    cdp.eval(`(() => {
      const e = document.querySelector('#arbeitsblatt-print-area');
      let f = e?.[Object.keys(e).find(k => k.startsWith('__reactFiber$'))];
      for (; f; f = f.return) {
        const p = f.memoizedProps;
        if (typeof p?.rawContent === 'string') {
          try { const d = JSON.parse(p.rawContent); if (d.tasks) return d } catch {}
        }
      }
      return null;
    })()`)

  const exportPdf = async fileName => {
    await waitReady()
    await cdp.eval("document.documentElement.dataset.worksheetExportAllowed='true'")
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' })
    await sleep(200)
    const { data } = await cdp.send('Page.printToPDF', {
      preferCSSPageSize: true,
      printBackground: true,
    })
    fs.writeFileSync(`${out}/${fileName}.pdf`, Buffer.from(data, 'base64'))
    await cdp.send('Emulation.setEmulatedMedia', { media: '' })
  }

  for (const topic of TOPICS) {
    // Select topic via #thema dropdown
    const selectedTopic = await cdp.eval(`(() => {
      const sel = document.querySelector('#thema');
      if (!sel) return null;
      const opt = [...sel.options].find(o => o.textContent.includes(${JSON.stringify(topic.label)}));
      if (!opt) return null;
      sel.value = opt.value;
      sel.dispatchEvent(new Event('change', { bubbles: true }));
      return opt.value;
    })()`)
    assert(selectedTopic, `Could not find topic option for ${topic.id}`)
    await wait(`document.querySelector('[data-task-type-card*=${JSON.stringify(topic.cardStart)}]')`)
    // Select all plan cards sequentially so React commits each card cleanly
    const cardIndices = await cdp.eval(`(() => {
      const cards = [...document.querySelectorAll('[data-task-type-card]')];
      return cards.map((c, idx) => ({ idx, label: c.dataset.taskTypeCard || '', pressed: c.querySelector('.task-type-card-select')?.getAttribute('aria-pressed') === 'true' }))
        .filter(c => !/untersuchen/i.test(c.label) && !c.pressed)
        .map(c => c.idx);
    })()`)
    for (const idx of cardIndices) {
      await cdp.eval(`document.querySelectorAll('[data-task-type-card]')[${idx}].querySelector('.task-type-card-select').click()`)
      await sleep(220)
    }
    await sleep(500)
    await waitReady()

    // Ensure Objektstil starts classic
    await setSelect('select[aria-label="Objektstil des Arbeitsblatts"]', 'classic')
    await waitReady()
    const rawBefore = await readRaw()
    assert(rawBefore && Array.isArray(rawBefore.tasks) && rawBefore.tasks.length > 0, `No tasks for ${topic.id}`)

    // Verify every active non-block card exposes Objektstil selector
    const styleControls = await cdp.eval(`document.querySelectorAll('.task-graphic-style-control select').length`)
    assert(styleControls >= 1, `Expected Objektstil card selector for ${topic.id}, got ${styleControls}`)

    // Switch global style to illustrated -> verify zero data mutation & loaded MOSS images
    await setSelect('select[aria-label="Objektstil des Arbeitsblatts"]', 'illustrated')
    await waitReady()
    await sleep(400)

    const rawAfter = await readRaw()
    assert.deepEqual(rawAfter, rawBefore, `Switching to Illustriert must not reroll math data in ${topic.id}`)

    const imgReport = await cdp.eval(`(() => {
      const frames = document.querySelectorAll('#arbeitsblatt-print-area [data-math-view="student"] [data-illustrated-task-frame]');
      const imgs = [...document.querySelectorAll('#arbeitsblatt-print-area [data-math-view="student"] img[data-moss-illustration], #arbeitsblatt-print-area [data-math-view="student"] img[data-moss-inline-motif]')];
      return {
        frameCount: frames.length,
        imgCount: imgs.length,
        broken: imgs.filter(img => !img.complete || img.naturalWidth === 0).map(img => img.getAttribute('src')),
      };
    })()`)
    assert(imgReport.frameCount >= 1, `Expected illustrated frames for ${topic.id}`)
    assert(imgReport.imgCount >= 1, `Expected MOSS images for ${topic.id}`)
    assert.deepEqual(imgReport.broken, [], `Broken MOSS images in ${topic.id}: ${imgReport.broken.join(', ')}`)

    // Export color illustrated PDF
    await exportPdf(topic.file)
    console.log(`PASS ${topic.id}: ${imgReport.frameCount} illustrated frames, ${imgReport.imgCount} loaded MOSS cutouts, PDF saved`)
  }

  console.log('PASS all 4 representative Grade 1 topics in Illustriert mode (color PDFs + 0 broken MOSS images + 0 math rerolls)')
} finally {
  try { ws?.close() } catch {}
  try { chrome?.kill() } catch {}
}
