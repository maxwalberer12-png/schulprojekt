import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import {
  CDPClient,
  CHROME_PATH,
  getFreePort,
  ensureServerRunning,
  getAuditBaseUrl,
} from '../scripts/export_audit_topic.mjs'

const sleep = ms => new Promise(r => setTimeout(r, ms))

await ensureServerRunning()
const port = await getFreePort(10999)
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

  // 1. Select Rechenhäuser (card index 1 in K1 ZR 10) with AB II = 1
  const card = `document.querySelectorAll('[data-task-type-card]')[1]`
  await cdp.eval(`(() => {
    const cards = [...document.querySelectorAll('[data-task-type-card]')];
    cards.forEach((c, idx) => {
      const btn = c.querySelector('.task-type-card-select');
      const pressed = btn?.getAttribute('aria-pressed') === 'true';
      if (idx === 1 && !pressed) btn.click();
      if (idx !== 1 && pressed) btn.click();
    });
  })()`)
  await wait(`${card}.querySelector('[data-task-demand-controls]')`)
  await cdp.eval(`${card}.querySelector('summary').click()`)
  await cdp.eval(`(() => {
    const inp = ${card}.querySelector('[data-demand-quantity="AB_II"]');
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(inp, '1');
    inp.dispatchEvent(new Event('input', { bubbles: true }));
    inp.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)

  await wait("document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady === 'true' && document.querySelector('#arbeitsblatt-print-area [data-inline-edit-key]')")
  await sleep(300)

  const check1 = await cdp.eval(`(() => {
    const area = document.querySelector('#arbeitsblatt-print-area');
    const editables = [...area.querySelectorAll('[data-math-view=student] [data-inline-edit-key]')];
    const svgEditables = [...area.querySelectorAll('[data-math-view=student] svg [contenteditable="true"]')];
    const texts = editables.map(e => e.textContent.trim());
    return { count: editables.length, svgEditableCount: svgEditables.length, texts };
  })()`)

  assert.ok(check1.count >= 1, 'Expected inline editable text elements in Rechenhäuser')
  assert.equal(check1.svgEditableCount, 0, 'SVGs must NEVER be contentEditable')
  assert.ok(
    check1.texts.some(t => t.includes('erkläre kurz, was dir auffällt')),
    `Expected improved Rechenhaus AB II prompt, got: ${JSON.stringify(check1.texts)}`
  )
  assert.ok(
    !check1.texts.some(t => t.includes('Zeige mit Pfeilen')),
    'Old confusing arrow wording must be gone'
  )

  // 2. Edit the prompt text inline and verify persistence in worksheet state
  const edited = 'Mein eigener Lehrertext für die Klasse 1a!'
  await cdp.eval(`(() => {
    const el = [...document.querySelectorAll('#arbeitsblatt-print-area [data-math-view=student] [data-inline-edit-key]')]
      .find(e => e.textContent.includes('erkläre kurz'));
    el.focus();
    el.textContent = ${JSON.stringify(edited)};
    el.dispatchEvent(new Event('input', { bubbles: true }));
    el.blur();
  })()`)
  await sleep(350)

  const afterEdit = await cdp.eval(`(() => {
    const texts = [...document.querySelectorAll('#arbeitsblatt-print-area [data-math-view=student] [data-inline-edit-key]')].map(e => e.textContent.trim());
    return texts.includes(${JSON.stringify(edited)});
  })()`)
  assert.equal(afterEdit, true, 'Edited inline text must persist in preview')

  // 3. Switch to Klasse 3 Schriftliche Addition and verify prompts are editable while H/Z/E digits are NOT
  await cdp.eval(`(() => {
    const s = document.querySelector('#klasse');
    s.value = '3. Klasse';
    s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)
  await sleep(250)
  await cdp.eval(`(() => {
    const s = document.querySelector('#thema');
    const opt = [...s.options].find(o => o.textContent.includes('Schriftliche Addition'));
    s.value = opt.value;
    s.dispatchEvent(new Event('change', { bubbles: true }));
  })()`)
  await wait("document.querySelector('[data-task-type-card*=\"Schriftliche Addition\"]')")
  await sleep(300)
  await cdp.eval(`(() => {
    const c = document.querySelectorAll('[data-task-type-card]')[0];
    const btn = c.querySelector('.task-type-card-select');
    if (btn && btn.getAttribute('aria-pressed') !== 'true') btn.click();
  })()`)
  await wait("document.querySelectorAll('[data-task-type-card]')[0]?.querySelector('[data-task-demand-controls]')")
  await cdp.eval(`(() => {
    const c = document.querySelectorAll('[data-task-type-card]')[0];
    c.querySelector('[data-task-demand-controls] summary')?.click();
    c.querySelector('[data-short-practice]')?.click();
  })()`)
  await wait("document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady === 'true' && document.querySelector('#arbeitsblatt-print-area [data-math-view=student] [data-inline-edit-key]')")
  await sleep(250)

  const checkK3 = await cdp.eval(`(() => {
    const area = document.querySelector('#arbeitsblatt-print-area');
    const editables = [...area.querySelectorAll('[data-math-view=student] [data-inline-edit-key]')];
    const singleCharOrDigit = editables.filter(e => /^[0-9HZEÜ+=−a-z)\s]{1,2}$/.test(e.textContent.trim()));
    return {
      count: editables.length,
      badCells: singleCharOrDigit.map(e => e.textContent.trim()),
      sample: editables.slice(0, 3).map(e => e.textContent.trim()),
    };
  })()`)

  assert.ok(checkK3.count >= 4, 'Expected editable prompt texts in K3 written addition')
  assert.deepEqual(checkK3.badCells, [], 'H/Z/E headers and single digits must NOT be editable')

  console.log(`PASS inline_task_text_editing (Rechenhäuser edited & SVG-safe, K3 prompts=${checkK3.count} editable, 0 grid cells touched)`)
} finally {
  ws?.close()
  chrome?.kill()
}
