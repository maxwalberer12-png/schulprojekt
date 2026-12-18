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

const out = 'output/englisch/all-topics'
fs.mkdirSync(out, { recursive: true })
const sleep = ms => new Promise(r => setTimeout(r, ms))

await ensureServerRunning()
const port = await getFreePort(11034)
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

  await selectVal('fach', 'Englisch')
  await sleep(350)

  const cases = [
    { name: 'english-k3-colours-matching', grade: '3. Klasse', topicSub: 'Colours', chipSub: 'Wörter zuordnen' },
    { name: 'english-k3-at-home-sentences', grade: '3. Klasse', topicSub: 'At Home', chipSub: 'Sätze vervollständigen' },
    { name: 'english-k4-clothes-kreuzwort', grade: '4. Klasse', topicSub: 'Clothes & Weather', chipSub: 'Kreuzwort' },
    { name: 'english-k4-festivals-reading', grade: '4. Klasse', topicSub: 'Festivals', chipSub: 'Leseverständnis' },
    { name: 'english-k3-school-dialogue', grade: '3. Klasse', topicSub: 'School', chipSub: 'Mini-Dialoge', count: 6 },
    { name: 'english-k4-in-town-listening', grade: '4. Klasse', topicSub: 'In Town', chipSub: 'rverst', count: 6 },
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

    // Select ONLY the requested task chip
    await cdp.eval(`(() => {
      const chips = [...document.querySelectorAll('[data-primary-decision-group="3"] .task-type-card-select')];
      const target = chips.find(c => (c.textContent || '').includes(${JSON.stringify(tc.chipSub)}));
      if (!target) return;
      if (target.getAttribute('title') !== 'Klicken zum Abwählen') target.click();
      for (const c of chips) {
        if (c !== target && c.getAttribute('title') === 'Klicken zum Abwählen') c.click();
      }
    })()`)
    await sleep(300)

    if (tc.count) {
      const stepper = `Array.from(document.querySelectorAll('button[aria-label^="Mehr "]')).find(button => button.getAttribute('aria-label').includes(${JSON.stringify(tc.chipSub)}))`;
      for (let count = 4; count < tc.count; count++) {
        await wait(`${stepper}`);
        await cdp.eval(`(${stepper}).click()`);
        await wait(`(${stepper}).parentElement.querySelector('input').value === '${count + 1}'`);
      }
    }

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
      return {
        pages: pages.length, brokenImgs, totalImgs, editableCount,
        exercises: pages.flatMap(page => Array.from(page.querySelectorAll('[data-local-exercise]'))).length,
        teacherScripts: pages.reduce((sum, page) => sum + page.querySelectorAll('[data-teacher-script]').length, 0),
        wordBanks: pages.flatMap(page => Array.from(page.querySelectorAll('[data-dialogue-word-bank]'), bank =>
          Array.from(bank.querySelectorAll('span > span'), word => word.textContent))),
      };
    })()`)

    assert.equal(checks.brokenImgs, 0, `${tc.name}: broken images`)
    assert.ok(checks.totalImgs >= 1, `${tc.name}: illustrated MOSS image rendered`)
    assert.ok(checks.pages >= 1, `${tc.name}: at least 1 page`)
    if (tc.count) {
      assert.equal(checks.exercises, tc.count, `${tc.name}: all exercises retained`);
      assert.equal(checks.teacherScripts, 0, `${tc.name}: no teacher scripts on student pages`);
    }
    if (tc.chipSub === 'Mini-Dialoge') {
      assert.equal(checks.wordBanks.length, checks.pages, `${tc.name}: word bank available on every page`);
      for (const bank of checks.wordBanks) {
        assert.equal(new Set(bank).size, tc.count, `${tc.name}: complete word bank`);
        assert.ok(bank.includes('rubber') && bank.includes('chair'), `${tc.name}: new answers in the word bank`);
      }
    }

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

  assert.deepEqual(errors, [], 'Zero console errors across Englisch K3-K4')
} finally {
  ws?.close()
  chrome?.kill()
}
