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
const port = await getFreePort(11002)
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
    for (let i = 0; i < 180; i++) {
      if (await cdp.eval(`Boolean(${expr})`)) return
      await sleep(100)
    }
    throw new Error('Timeout ' + expr)
  }

  await wait("document.querySelector('.task-type-card-art[data-fitted=true]') && document.querySelector('[data-worksheet-assistant] [data-assistant-input]')")
  await sleep(300)

  // Type a Grade 3 prompt into the KI-Helfer like a real user and submit!
  const prompt = 'Klasse 3 Schriftliche Addition: 4 leichte, 2 mit Übertrag, Stil Illustriert'
  await cdp.eval(`document.querySelector('[data-assistant-input]').focus()`)
  await cdp.send('Input.insertText', { text: prompt })
  await wait("document.querySelector('[data-assistant-submit]') && !document.querySelector('[data-assistant-submit]').disabled")
  await cdp.eval(`document.querySelector('[data-assistant-submit]').click()`)

  await wait("document.querySelector('[data-assistant-reply]')")
  await wait("document.querySelector('#klasse')?.value === '3. Klasse' && document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady === 'true' && document.querySelectorAll('#arbeitsblatt-print-area [data-math-view=student] [data-demand-level]').length === 6")

  const result = await cdp.eval(`(() => ({
    klasse: document.querySelector('#klasse')?.value,
    reply: document.querySelector('[data-assistant-reply]')?.textContent?.trim(),
    source: document.querySelector('[data-assistant-source]')?.getAttribute('data-assistant-source'),
    levels: [...document.querySelectorAll('#arbeitsblatt-print-area [data-math-view=student] [data-demand-level]')].map(e => e.getAttribute('data-demand-level')),
  }))()`)

  assert.equal(result.klasse, '3. Klasse')
  assert.deepEqual(result.levels, ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II', 'AB_II'])
  assert.deepEqual(errors, [], 'Zero console errors expected')

  console.log(`PASS worksheet_assistant_ui (source=${result.source}, switched live to ${result.klasse}, 6 items AB_I/AB_II, 0 errors)`)
} finally {
  ws?.close()
  chrome?.kill()
}
