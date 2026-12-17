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

const out = 'output/math/k3-complete'
fs.mkdirSync(out, { recursive: true })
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
    for (let i = 0; i < 180; i++) {
      if (await cdp.eval(`Boolean(${expr})`)) return
      await sleep(100)
    }
    throw new Error('Timeout ' + expr)
  }

  await wait("document.querySelector('.task-type-card-art[data-fitted=true]')")
  await cdp.eval(`(() => {
    const s = document.querySelector('#klasse');
    s.value = '3. Klasse';
    s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)
  await sleep(300)

  const scenarios = [
    {
      name: 'zr1000-schriftlich-k3',
      topicSub: 'Schriftliche Addition',
      cardWait: 'Schriftliche Addition',
      configs: [
        { idx: 0, levels: { AB_I: '4', AB_II: '4', AB_III: '1' } }, // 4 written grids per row!
        { idx: 2, levels: { AB_I: '4', AB_II: '0', AB_III: '0' } }, // Klecksaufgaben
      ],
      total: 13,
    },
    {
      name: 'groessen-waagen-k3',
      topicSub: 'Größen: Gewichte',
      cardWait: 'Waage',
      configs: [
        { idx: 0, levels: { AB_I: '4', AB_II: '2', AB_III: '0' } }, // Umrechnen
        { idx: 2, levels: { AB_I: '2', AB_II: '1', AB_III: '1' } }, // Waagen SVG
      ],
      total: 10,
    },
    {
      name: 'geometrie-daten-k3',
      topicSub: 'Daten, Diagramme',
      cardWait: 'Säulendiagramm',
      configs: [
        { idx: 0, levels: { AB_I: '2', AB_II: '1', AB_III: '0' } }, // Balkendiagramm SVG
        { idx: 1, levels: { AB_I: '2', AB_II: '1', AB_III: '1' } }, // Wahrscheinlichkeit Kugeln
      ],
      total: 7,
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
        await cdp.eval(`(() => {
          const inp = ${card}.querySelector('[data-demand-quantity="${lvl}"]');
          const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
          setter.call(inp, '${val}');
          inp.dispatchEvent(new Event('input', { bubbles: true }));
          inp.dispatchEvent(new Event('change', { bubbles: true }));
        })()`)
      }
      await sleep(150)
    }

    const area = "document.querySelector('#arbeitsblatt-print-area')"
    await wait(`${area}?.dataset.mathPrintReady === 'true' && ${area}.querySelectorAll('[data-math-view=student] [data-demand-level]').length === ${sc.total}`)

    await cdp.eval(`(() => {
      const sel = document.querySelector('select[aria-label="Objektstil des Arbeitsblatts"]');
      if (sel) {
        sel.value = 'illustrated';
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    })()`)
    await sleep(350)
    await wait(`${area}?.dataset.mathPrintReady === 'true'`)

    const checks = await cdp.eval(`(() => {
      const pages = [...document.querySelectorAll('#arbeitsblatt-print-area [data-math-view=student]')];
      let overlaps = 0, brokenImgs = 0;
      for (const p of pages) {
        const boxes = [...p.querySelectorAll('[data-demand-level]')].map(el => el.getBoundingClientRect());
        for (let i = 0; i < boxes.length; i++) {
          for (let j = i + 1; j < boxes.length; j++) {
            const a = boxes[i], b = boxes[j];
            if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 2 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 2) overlaps++;
          }
        }
        for (const img of p.querySelectorAll('img')) {
          if (!img.complete || img.naturalWidth === 0) brokenImgs++;
        }
      }
      return { pages: pages.length, overlaps, brokenImgs };
    })()`)

    assert.equal(checks.overlaps, 0, `${sc.name}: overlaps detected`)
    assert.equal(checks.brokenImgs, 0, `${sc.name}: broken images detected`)

    await cdp.eval("document.documentElement.dataset.worksheetExportAllowed='true'")
    const pdf = Buffer.from(
      (await cdp.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true })).data,
      'base64'
    )
    const pdfPath = `${out}/${sc.name}-student.pdf`
    fs.writeFileSync(pdfPath, pdf)
    const geom = inspectPdfGeometry(pdf, checks.pages)
    assert.equal(geom.valid, true, geom.errors.join(', '))
    console.log(`PASS Grade 3 ${sc.name}: ${checks.pages} A4 page(s), ${sc.total} items, illustrated + 0 overlaps + 0 broken images + PDF valid`)
  }
} finally {
  ws?.close()
  chrome?.kill()
}
