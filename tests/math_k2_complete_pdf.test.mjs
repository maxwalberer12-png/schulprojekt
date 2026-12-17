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

const out = 'output/math/k2-complete'
fs.mkdirSync(out, { recursive: true })
const sleep = ms => new Promise(r => setTimeout(r, ms))

await ensureServerRunning()
const port = await getFreePort(10994)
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

  const scenarios = [
    {
      name: 'zeit-k2',
      topicSub: 'Uhrzeit, Zeitspannen',
      cardWait: 'Uhr',
      configs: [
        { idx: 0, levels: { AB_I: '4', AB_II: '1', AB_III: '1' } }, // 4 clocks in 1 row!
        { idx: 3, levels: { AB_I: '2', AB_II: '1', AB_III: '0' } }, // Kalender
      ],
      total: 9,
    },
    {
      name: 'daten-k2',
      topicSub: 'Daten, Häufigkeiten',
      cardWait: 'Säulendiagramm',
      configs: [
        { idx: 0, levels: { AB_I: '1', AB_II: '1', AB_III: '0' } }, // Diagramm
        { idx: 2, levels: { AB_I: '1', AB_II: '1', AB_III: '1' } }, // Kombinatorik
      ],
      total: 5,
    },
  ]

  for (const sc of scenarios) {
    await cdp.eval(`(() => {
      const s = document.querySelector('#thema');
      const opt = [...s.options].find(o => o.textContent.includes(${JSON.stringify(sc.topicSub)}));
      s.value = opt.value;
      s.dispatchEvent(new Event('change', { bubbles: true }));
    })()`)
    await wait(`document.querySelector('[data-task-type-card*=${JSON.stringify(sc.cardWait)}]')`)
    await sleep(300)

    // Deselect any auto-selected cards not in sc.configs, select sc.configs
    const wanted = new Set(sc.configs.map(c => c.idx))
    const cardCount = await cdp.eval(`document.querySelectorAll('[data-task-type-card]').length`)
    for (let i = 0; i < cardCount; i++) {
      const card = `document.querySelectorAll('[data-task-type-card]')[${i}]`
      const pressed = await cdp.eval(`${card}.querySelector('.task-type-card-select')?.getAttribute('aria-pressed') === 'true'`)
      if (pressed && !wanted.has(i)) {
        await cdp.eval(`${card}.querySelector('.task-type-card-select').click()`)
        await sleep(150)
      }
    }

    for (const cfg of sc.configs) {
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
    await wait(`${area}?.dataset.mathPrintReady==='true' && ${area}.querySelectorAll('[data-math-view=student] [data-demand-level]').length===${sc.total}`)

    await cdp.eval(`(() => {
      const sel = document.querySelector('select[aria-label="Objektstil des Arbeitsblatts"]');
      sel.value = 'illustrated';
      sel.dispatchEvent(new Event('change', { bubbles: true }));
    })()`)
    await sleep(350)
    await wait(`${area}?.dataset.mathPrintReady==='true'`)

    const broken = await cdp.eval(`[...document.querySelectorAll('#arbeitsblatt-print-area img[data-moss-illustration]')].filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute('src'))`)
    assert.deepEqual(broken, [], `Broken MOSS images in ${sc.name}: ${broken.join(', ')}`)

    await cdp.eval("document.documentElement.dataset.worksheetExportAllowed='true'")
    const pageCount = await cdp.eval(`document.querySelectorAll('#arbeitsblatt-print-area [data-math-view=student]').length`)
    const pdf = Buffer.from(
      (await cdp.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true })).data,
      'base64'
    )
    fs.writeFileSync(`${out}/${sc.name}-student.pdf`, pdf)
    const check = inspectPdfGeometry(pdf, pageCount)
    assert.equal(check.valid, true, check.errors.join(', '))
    console.log(`PASS Grade 2 ${sc.name}: ${pageCount} A4 page(s), ${sc.total} items, illustrated + 0 broken images + PDF valid`)
  }
} finally {
  try { ws?.close() } catch {}
  try { chrome.kill() } catch {}
}
