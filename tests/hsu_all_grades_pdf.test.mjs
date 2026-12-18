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

const out = 'output/hsu/all-grades'
fs.mkdirSync(out, { recursive: true })
const sleep = ms => new Promise(r => setTimeout(r, ms))

await ensureServerRunning()
const port = await getFreePort(11024)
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
  const errors = []
  ws.addEventListener('message', e => {
    const m = JSON.parse(String(e.data))
    if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails)
    if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') {
      errors.push(m.params.args.map(a => a.value || a.description).join(' '))
    }
  })
  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 1000, deviceScaleFactor: 1, mobile: false })
  await cdp.send('Page.navigate', { url: getAuditBaseUrl() + '/dashboard/tool/aufgaben-differenziert' })

  const wait = async expr => {
    for (let i = 0; i < 120; i++) {
      if (await cdp.eval(`Boolean(${expr})`)) return
      await sleep(100)
    }
    const diag = await cdp.eval(`({
      dataset: { ...(document.querySelector('#arbeitsblatt-print-area')?.dataset || {}) },
      warnings: [...document.querySelectorAll('[data-math-raw-diagnostics]')].map(e => e.textContent),
    })`)
    throw new Error('Timeout ' + expr + ' | diag=' + JSON.stringify(diag))
  }

  const selectVal = async (id, value) => {
    await cdp.eval(`(() => {
      const e = document.getElementById(${JSON.stringify(id)});
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(e, ${JSON.stringify(value)});
      e.dispatchEvent(new Event('change', { bubbles: true }));
    })()`)
    await sleep(350)
  }

  await wait("document.querySelector('.task-type-card-art[data-fitted=true]')")

  const hsuFach = await cdp.eval(`(() => {
    const f = document.getElementById('fach');
    const opt = [...f.options].find(o => /Sachunterricht|HSU/i.test(o.textContent || o.value));
    return opt ? opt.value : '';
  })()`)
  assert.ok(hsuFach, 'HSU subject option found')
  await selectVal('fach', hsuFach)
  await sleep(350)

  const cases = [
    { name: 'hsu-k1-jahreszeiten', grade: '1. Klasse', topicSub: 'Jahreszeiten', chipSub: '' },
    { name: 'hsu-k2-sinne', grade: '2. Klasse', topicSub: 'Sinne', chipSub: 'Sachwissen' },
    { name: 'hsu-k3-wasserkreislauf', grade: '3. Klasse', topicSub: 'Wasserkreislauf', chipSub: 'Sachwissen' },
    { name: 'hsu-k4-strom-lueckentext', grade: '4. Klasse', topicSub: 'Strom, Magnetismus', chipSub: 'Lückentext' },
  ]

  for (const tc of cases) {
    await selectVal('klasse', tc.grade)
    const topicVal = await cdp.eval(`(() => {
      const t = document.getElementById('thema');
      const opt = [...t.options].find(o => (o.textContent || '').includes(${JSON.stringify(tc.topicSub)}));
      return opt ? opt.value : '';
    })()`)
    assert.ok(topicVal, `${tc.name}: topic option found`)
    await selectVal('thema', topicVal)
    await sleep(350)
    await cdp.eval(`(() => {
      const chips = [...document.querySelectorAll('[data-primary-decision-group="3"] .task-type-card-select')];
      if (!chips.length) return;
      const chipSub = ${JSON.stringify(tc.chipSub)};
      if (chipSub) {
        const target = chips.find(c => (c.textContent || '').includes(chipSub));
        if (target) {
          if (target.getAttribute('title') !== 'Klicken zum Abwählen') target.click();
          for (const c of chips) {
            if (c !== target && c.getAttribute('title') === 'Klicken zum Abwählen') c.click();
          }
          return;
        }
      }
      if (!chips.some(c => c.getAttribute('title') === 'Klicken zum Abwählen')) chips[0].click();
    })()`)
    await sleep(300)

    await cdp.eval(`(() => {
      const btn = [...document.querySelectorAll('button')].find(b => /Arbeitsblatt generieren/i.test(b.textContent || ''));
      if (btn && !btn.disabled) btn.click();
    })()`)
    await sleep(700)
    await cdp.eval(`(() => {
      const mb = [...document.querySelectorAll('button')].find(b => /Mehrblatt verwenden/i.test(b.textContent || ''));
      if (mb) mb.click();
    })()`)
    await wait("document.querySelector('#arbeitsblatt-print-area .task-block')")

    // Switch Objektstil to Illustriert
    await cdp.eval(`(() => {
      const sel = document.querySelector('select[aria-label="Objektstil des Arbeitsblatts"]');
      if (sel) {
        Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(sel, 'illustrated');
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      }
    })()`)
    await sleep(450)
    await cdp.eval(`(() => {
      const mb = [...document.querySelectorAll('button')].find(b => /Mehrblatt verwenden/i.test(b.textContent || ''));
      if (mb) mb.click();
    })()`)
    await wait("document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady === 'true'")

    const checks = await cdp.eval(`(() => {
      const pages = [...document.querySelectorAll('#arbeitsblatt-print-area [data-math-view=student]')];
      let brokenImgs = 0;
      let totalImgs = 0;
      for (const p of pages) {
        for (const img of p.querySelectorAll('img')) {
          totalImgs++;
          if (!img.complete || img.naturalWidth === 0) brokenImgs++;
        }
      }
      const editableCount = document.querySelectorAll('#arbeitsblatt-print-area [data-math-view=student] [data-inline-edit-key]').length;
      return { pages: pages.length, brokenImgs, totalImgs, editableCount };
    })()`)

    assert.equal(checks.brokenImgs, 0, `${tc.name}: broken images`)
    assert.ok(checks.totalImgs >= 1, `${tc.name}: illustrated MOSS image rendered`)
    assert.ok(checks.pages >= 1, `${tc.name}: at least 1 page`)

    await cdp.eval("document.documentElement.dataset.worksheetExportAllowed='true'")
    const pdf = Buffer.from(
      (await cdp.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true })).data,
      'base64'
    )
    fs.writeFileSync(`${out}/${tc.name}.pdf`, pdf)
    const geom = inspectPdfGeometry(pdf, checks.pages)
    assert.equal(geom.valid, true, geom.errors.join(', '))
    console.log(`PASS ${tc.name}: ${checks.pages} A4 page(s), ${checks.totalImgs} illustrated img(s) / 0 broken, editableTexts=${checks.editableCount}, PDF valid`)
  }

  assert.deepEqual(errors, [], 'Zero console errors across HSU K1-K4')
} finally {
  ws?.close()
  chrome?.kill()
}
