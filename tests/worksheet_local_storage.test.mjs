import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import {
  CDPClient,
  CHROME_PATH,
  getFreePort,
  ensureServerRunning,
  getAuditBaseUrl,
} from '../scripts/export_audit_topic.mjs'

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))

let chrome
let ws
try {
  await ensureServerRunning()
  const port = await getFreePort(10470)
  chrome = spawn(
    CHROME_PATH,
    ['--headless=new', `--remote-debugging-port=${port}`, '--no-sandbox', 'about:blank'],
    { windowsHide: true, stdio: 'ignore' }
  )

  let target
  for (let i = 0; i < 80; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json`)).json()
      target = list.find(item => item.type === 'page')
    } catch {}
    if (target) break
    await sleep(100)
  }
  assert(target, 'No Chrome debug target found')

  ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => {
    ws.onopen = resolve
    ws.onerror = reject
  })

  const cdp = new CDPClient(ws)
  const errors = []
  ws.addEventListener('message', event => {
    const msg = JSON.parse(String(event.data))
    if (msg.method === 'Runtime.exceptionThrown') errors.push(msg.params.exceptionDetails)
  })
  await cdp.send('Page.enable')
  await cdp.send('Runtime.enable')
  await cdp.send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 960,
    deviceScaleFactor: 1,
    mobile: false,
  })

  const wait = async (expr, timeoutSteps = 160) => {
    for (let i = 0; i < timeoutSteps; i++) {
      if (await cdp.eval(`Boolean(${expr})`)) return
      await sleep(100)
    }
    throw new Error(`Timeout waiting for: ${expr}`)
  }

  const readRawContent = () =>
    cdp.eval(`(() => {
      const el = document.querySelector('[data-worksheet-print-area]')
      const key = el && Object.keys(el).find(k => k.startsWith('__reactFiber$'))
      let fiber = key ? el[key] : null
      for (; fiber; fiber = fiber.return) {
        if (typeof fiber.memoizedProps?.rawContent === 'string') return fiber.memoizedProps.rawContent
      }
      return null
    })()`)

  const setInputValue = async (selector, value) => {
    await cdp.eval(`(() => {
      const el = document.querySelector(${JSON.stringify(selector)})
      if (!el) throw new Error('Missing input ' + ${JSON.stringify(selector)})
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, ${JSON.stringify(value)})
      el.dispatchEvent(new Event('input', { bubbles: true }))
      el.dispatchEvent(new Event('change', { bubbles: true }))
    })()`)
  }

  const url = `${getAuditBaseUrl()}/dashboard/tool/aufgaben-differenziert`
  await cdp.send('Page.navigate', { url })
  await wait(`document.querySelector('[data-local-worksheet-storage]')`)

  // Start clean: clear IndexedDB from any earlier test run.
  await cdp.eval(`new Promise(resolve => {
    const req = indexedDB.deleteDatabase('schulassistent-worksheets')
    req.onsuccess = req.onerror = req.onblocked = () => resolve(true)
  })`)
  await cdp.send('Page.reload', { ignoreCache: true })
  await wait(`(() => { const b = document.querySelector('[data-task-type-card="Schüttelboxen (Zahlzerlegung)"] button'); return Boolean(b && Object.keys(b).some(k => k.startsWith('__reactProps$'))) })()`)
  await sleep(300)

  // Verify print media excludes local storage card.
  await cdp.send('Emulation.setEmulatedMedia', { media: 'print' })
  assert.equal(
    await cdp.eval(`getComputedStyle(document.querySelector('[data-local-worksheet-storage]')).display`),
    'none',
    'Local storage panel must be hidden in print media'
  )
  await cdp.send('Emulation.setEmulatedMedia', { media: '' })

  // Generate a real worksheet via real pointer click after hydration.
  const clickEl = async selector => {
    const pos = await cdp.eval(`(() => {
      const e = document.querySelector(${JSON.stringify(selector)})
      if (!e) throw new Error('Missing ' + ${JSON.stringify(selector)})
      e.scrollIntoView({ block: 'center' })
      const r = e.getBoundingClientRect()
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 }
    })()`)
    for (const type of ['mousePressed', 'mouseReleased']) {
      await cdp.send('Input.dispatchMouseEvent', { type, ...pos, button: 'left', clickCount: 1 })
    }
  }
  await clickEl('[data-task-type-card="Schüttelboxen (Zahlzerlegung)"] button')
  await wait(`document.querySelector('[data-worksheet-print-area]')?.dataset.mathPrintReady === 'true'`)
  await sleep(200)

  const originalRaw = await readRawContent()
  assert(originalRaw && originalRaw.length > 20, 'Generated worksheet rawContent must be present')

  // Wait for automatic IndexedDB draft save to finish cleanly.
  await wait(`document.querySelector('[data-local-storage-status]')?.dataset.localStorageStatus === 'saved'`)

  // Save as a named worksheet via inline form.
  await cdp.eval(`document.querySelector('[data-local-save-worksheet]').click()`)
  await wait(`document.querySelector('[data-local-save-title]')`)
  await setInputValue('[data-local-save-title]', 'Mathe 1 Testblatt')
  await cdp.eval(`document.querySelector('[data-local-save-confirm]').click()`)
  await wait(`document.querySelectorAll('[data-local-project-id]').length === 1`)

  // Full page reload: fresh blank sheet should NOT silently load draft, but offer restore banner.
  await cdp.send('Page.reload', { ignoreCache: true })
  await wait(`(() => { const b = document.querySelector('[data-local-restore-draft]'); return Boolean(b && Object.keys(b).some(k => k.startsWith('__reactProps$'))) })()`)
  assert.equal(
    await cdp.eval(`Boolean(document.querySelector('[data-blank-a4]'))`),
    true,
    'Fresh reload stays blank until user chooses to restore draft'
  )

  // Restore draft and verify exact tasks/solutions without reroll.
  await clickEl('[data-local-restore-draft]')
  await wait(`document.querySelector('[data-worksheet-print-area]')?.dataset.mathPrintReady === 'true'`)
  await sleep(250)
  const restoredRaw = await readRawContent()
  assert.equal(restoredRaw, originalRaw, 'Restored draft must match exact original tasks and solutions without reroll')

  // Open library: rename, duplicate, delete original, reload, open duplicate.
  await clickEl('[data-local-library-toggle]')
  await wait(`document.querySelectorAll('[data-local-project-id]').length === 1`)

  await clickEl('[data-local-rename-project]')
  await wait(`document.querySelector('[data-local-rename-input]')`)
  await setInputValue('[data-local-rename-input]', 'Mathe 1 Umbenannt')
  await clickEl('[data-local-rename-save]')
  await wait(`document.querySelector('[data-local-library-list]')?.textContent.includes('Mathe 1 Umbenannt')`)

  await clickEl('[data-local-duplicate-project]')
  await wait(`document.querySelectorAll('[data-local-project-id]').length === 2`)
  assert.equal(
    await cdp.eval(`document.querySelector('[data-local-library-list]')?.textContent.includes('Mathe 1 Umbenannt (Kopie)')`),
    true
  )

  // Delete the non-copy item (second in newest-first order).
  await cdp.eval(`document.querySelectorAll('[data-local-delete-project]')[1].click()`)
  await wait(`document.querySelector('[data-local-delete-confirm]')`)
  await clickEl('[data-local-delete-confirm]')
  await wait(`document.querySelectorAll('[data-local-project-id]').length === 1`)

  // Reload and open the saved duplicate from the library.
  await cdp.send('Page.reload', { ignoreCache: true })
  await wait(`(() => { const b = document.querySelector('[data-local-library-toggle]'); return Boolean(b && Object.keys(b).some(k => k.startsWith('__reactProps$'))) })()`)
  await clickEl('[data-local-library-toggle]')
  await wait(`document.querySelector('[data-local-open-project]')`)
  await clickEl('[data-local-open-project]')
  await wait(`document.querySelector('[data-worksheet-print-area]')?.dataset.mathPrintReady === 'true'`)
  await sleep(250)

  const openedCopyRaw = await readRawContent()
  assert.equal(openedCopyRaw, originalRaw, 'Opened duplicate must preserve exact tasks and solutions after reload')
  assert.deepEqual(errors, [], `Unexpected runtime exceptions: ${JSON.stringify(errors)}`)

  // Clean up test DB.
  await cdp.eval(`new Promise(resolve => {
    const req = indexedDB.deleteDatabase('schulassistent-worksheets')
    req.onsuccess = req.onerror = req.onblocked = () => resolve(true)
  })`)

  console.log(
    'PASS browser local worksheet storage: real IndexedDB autosave, non-intrusive reload restore offer, exact no-reroll roundtrip, save/rename/duplicate/delete, print exclusion'
  )
} finally {
  ws?.close()
  chrome?.kill()
}
