const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const assert = require('node:assert/strict')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

const originalResolveFilename = Module._resolveFilename
Module._resolveFilename = function (request, parent, isMain, options) {
  if (request.startsWith('@/')) {
    const target = path.join(__dirname, '..', request.slice(2))
    for (const ext of ['', '.ts', '.tsx', '.js', '.jsx']) {
      const candidate = target + ext
      if (fs.existsSync(candidate) && !fs.statSync(candidate).isDirectory()) {
        return candidate
      }
    }
  }
  return originalResolveFilename.call(this, request, parent, isMain, options)
}

for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (mod, filename) =>
    mod._compile(
      ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
          esModuleInterop: true,
          target: ts.ScriptTarget.ES2020,
        },
      }).outputText,
      filename
    );
}

function loadComponent(filePath) {
  const sourceText = fs.readFileSync(filePath, 'utf8')
  const sourceFile = ts.createSourceFile(filePath, sourceText, ts.ScriptTarget.ES2020, true, ts.ScriptKind.TSX)
  function transformer(context) {
    return (rootNode) => {
      function visit(node) {
        if (ts.isJsxAttribute(node)) {
          const name = node.name.text
          if (name === 'jsx' || name === 'global') return undefined
        }
        return ts.visitEachChild(node, visit, context)
      }
      return ts.visitNode(rootNode, visit)
    }
  }
  const transformed = ts.transform(sourceFile, [transformer])
  const printer = ts.createPrinter()
  const transformedSource = printer.printFile(transformed.transformed[0])
  const result = ts.transpileModule(transformedSource, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      jsx: ts.JsxEmit.ReactJSX,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true
    }
  })
  const m = { exports: {} }
  const customRequire = Module.createRequire(filePath)
  const fn = new Function('require', 'module', 'exports', result.outputText)
  fn(customRequire, m, m.exports)
  return m.exports
}

const toolbarPath = path.resolve(__dirname, '../components/ArbeitsblattToolbar.tsx')
const { ArbeitsblattToolbar } = loadComponent(toolbarPath)

// 1. Accessibility, Aria-pressed, Non-color active indicators, Focus styles, Labels
const baseProps = {
  identityFields: { name: { visible: false, text: '' }, klasse: { visible: false, text: '' }, datum: { visible: false, text: '' } },
  changeIdentityField: () => {},
  totalPagesCount: 2,
  viewTab: 'student',
  setViewTab: () => {},
  colorMode: 'bw',
  setColorMode: () => {},
  onExportDocx: () => {},
  onSwitchToMultiPage: () => {},
  activeImageUrl: null,
  isGeneratingImage: false,
  imagePosition: 'top',
  handleSetPosition: () => {},
  onRegenerateIllustration: () => {},
  printBoth: false,
  setPrintBoth: () => {},
  handlePrint: () => {},
  isMathSheet: true,
  mathPrintCheck: { canPrint: true, errors: [] },
  onTriggerPrintCheck: () => {},
  zoomScale: 1,
  setZoomScale: () => {},
  colorScheme: 'bw',
  setColorScheme: () => {},
}

function extractToggleButtons(html) {
  const buttonsMatch = [...html.matchAll(/<button[^>]*>([\s\S]*?<\/button>)/g)]
  const toggleButtons = buttonsMatch.filter(b => {
    const text = b[0].replace(/<[^>]+>/g, '').trim()
    return text === 'Schülerblatt' || text === 'Lösungsblatt'
  })
  assert.equal(toggleButtons.length, 2, 'Exactly two toggle buttons expected')
  const parseBtn = (full) => {
    const tag = full[0]
    const ariaPressed = /aria-pressed="([^"]+)"/.exec(tag)?.[1]
    const dataActive = /data-active="([^"]+)"/.exec(tag)?.[1]
    const minH = tag.includes('min-h-[40px]')
    const text = tag.replace(/<[^>]+>/g, '').trim()
    return { tag, ariaPressed, dataActive, minH, text }
  }
  const groupMatch = html.match(/role="group"[^>]*aria-label="Ansichtsmodus[^"]*"/)
  assert(groupMatch, 'View mode group found')
  const groupHtml = toggleButtons.map(b => b[0]).join(' ')
  return {
    studentBtn: parseBtn(toggleButtons[0]),
    solutionBtn: parseBtn(toggleButtons[1]),
    groupHtml
  }
}

// Render with viewTab = 'student' and printBoth = false
const studentHtml = renderToStaticMarkup(React.createElement(ArbeitsblattToolbar, baseProps))
const studentToggle = extractToggleButtons(studentHtml)
assert.equal(studentToggle.studentBtn.ariaPressed, 'true', 'Student button must have exact aria-pressed="true" when active')
assert.equal(studentToggle.solutionBtn.ariaPressed, 'false', 'Solution button must have exact aria-pressed="false" when inactive')
assert.equal(studentToggle.studentBtn.dataActive, 'true')
assert.equal(studentToggle.solutionBtn.dataActive, 'false')
assert(studentToggle.studentBtn.minH, 'Student button must have min-h-[40px]')
assert(studentToggle.solutionBtn.minH, 'Solution button must have min-h-[40px]')
assert(studentHtml.includes('Schülerblatt drucken / PDF'), 'Single student print label must be "Schülerblatt drucken / PDF"')
assert(studentHtml.includes('role="group"'), 'Toggle must be contained in an accessible group')
assert(studentHtml.includes('aria-label="Ansichtsmodus: Schülerblatt oder Lösungsblatt"'), 'Group must have accessible label')
assert(studentHtml.includes('focus-visible:ring-2'), 'Interactive controls must have visible focus rings')

// Check non-color indicators (icons & text present for both)
assert(studentHtml.includes('Schülerblatt'), 'Student button must have visible text label')
assert(studentHtml.includes('Lösungsblatt'), 'Solution button must have visible text label')
assert(studentHtml.includes('lucide-file-text') || studentHtml.includes('FileText') || studentHtml.includes('<svg'), 'Student button must have distinct icon')
assert(studentHtml.includes('lucide-file-check') || studentHtml.includes('FileCheck') || studentHtml.includes('<svg'), 'Solution button must have distinct icon')

// View toggle labels must not mention Print/Drucken
assert(!studentToggle.groupHtml.includes('drucken') && !studentToggle.groupHtml.includes('Drucken'), 'View switch buttons must not mention printing')

// Render with viewTab = 'solution' and printBoth = false
const solutionHtml = renderToStaticMarkup(React.createElement(ArbeitsblattToolbar, { ...baseProps, viewTab: 'solution' }))
const solutionToggle = extractToggleButtons(solutionHtml)
assert.equal(solutionToggle.studentBtn.ariaPressed, 'false', 'Student button must have exact aria-pressed="false" when inactive')
assert.equal(solutionToggle.solutionBtn.ariaPressed, 'true', 'Solution button must have exact aria-pressed="true" when active')
assert.equal(solutionToggle.studentBtn.dataActive, 'false')
assert.equal(solutionToggle.solutionBtn.dataActive, 'true')
assert(solutionHtml.includes('Lösungsblatt drucken / PDF'), 'Single solution print label must be "Lösungsblatt drucken / PDF"')

// Render with printBoth = true
const bothStudentHtml = renderToStaticMarkup(React.createElement(ArbeitsblattToolbar, { ...baseProps, printBoth: true }))
assert(bothStudentHtml.includes('Schüler- und Lösungsblatt drucken / PDF'), 'When printBoth is true, print button label must be "Schüler- und Lösungsblatt drucken / PDF"')

const bothSolutionHtml = renderToStaticMarkup(React.createElement(ArbeitsblattToolbar, { ...baseProps, viewTab: 'solution', printBoth: true }))
assert(bothSolutionHtml.includes('Schüler- und Lösungsblatt drucken / PDF'), 'When printBoth is true, solution view must also show combined print label')

// Checkbox for printBoth: aria-label and distinct section
assert(studentHtml.includes('aria-label="Schüler- und Lösungsblatt zusammen drucken"') || studentHtml.includes('title="Schüler- und Lösungsblatt zusammen drucken"'), 'printBoth checkbox must have clear accessible description')

// 2. Real ArbeitsblattPreview hook & DOM integration via local headless browser harness
const { spawn, spawnSync } = require('node:child_process')
const { CHROME_PATH, CDPClient, getFreePort, ensureServerRunning, getAuditBaseUrl } = require('../scripts/export_audit_topic.mjs')

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function runIntegrationHarness() {
  await ensureServerRunning()
  const port = await getFreePort(9460)
  const chrome = spawn(
    CHROME_PATH,
    [
      '--headless=new',
      `--remote-debugging-port=${port}`,
      '--disable-gpu',
      '--no-sandbox',
      '--window-size=1400,2200',
      'about:blank',
    ],
    { windowsHide: true, stdio: 'ignore' }
  )

  let ws
  try {
    let targets
    for (let i = 0; i < 50; i++) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/json`)
        targets = await res.json()
        if (targets.some((t) => t.type === 'page')) break
      } catch {}
      await sleep(100)
    }
    const pageTarget = targets?.find((t) => t.type === 'page')
    if (!pageTarget) throw new Error('Kein CDP Page Target gefunden.')

    ws = new WebSocket(pageTarget.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => {
      ws.onopen = resolve
      ws.onerror = reject
    })
    const cdp = new CDPClient(ws)
    await cdp.send('Page.enable')
    await cdp.send('Runtime.enable')
    await cdp.send('Emulation.setDeviceMetricsOverride', { width: 1440, height: 650, deviceScaleFactor: 1, mobile: false })
    const cpuRate = Number(process.env.TOOLBAR_TEST_CPU_RATE || 1)
    if (cpuRate > 1) await cdp.send('Emulation.setCPUThrottlingRate', { rate: cpuRate })

    const baseUrl = getAuditBaseUrl()
    const wait = async (expr) => {
      for (let i = 0; i < 150; i++) {
        if (await cdp.eval(expr)) return
        await sleep(200)
      }
      const diagnostic = await cdp.eval(`(() => {const k=document.getElementById('klasse');return {url:location.href,grade:k?.value,hydrated:!!k && Object.keys(k).some(key=>key.startsWith('__reactProps$') && typeof k[key]?.onChange==='function'),blank:!!document.querySelector('[data-blank-a4]'),statuses:[...document.querySelectorAll('[role="status"],[role="alert"]')].map(e=>e.textContent),actions:[...document.querySelectorAll('.generator-settings button')].filter(b=>/generier|aktualisier/i.test(b.textContent)).map(b=>({text:b.textContent,disabled:b.disabled})),body:document.body.innerText.slice(-1000)}})()`)
      throw Error('Timeout ' + expr + '\n' + JSON.stringify(diagnostic))
    }
    const click = async (label) => {
      assert(await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(label)});if(!b||b.disabled)return false;b.click();return true})()`), label)
      await sleep(350)
    }
    const select = async (id, value) => {
      await cdp.eval(`(()=>{const s=document.getElementById(${JSON.stringify(id)});Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,${JSON.stringify(value)});s.dispatchEvent(new Event('change',{bubbles:true}))})()`)
      await sleep(450)
    }

    await cdp.send('Page.navigate', {
      url: `${baseUrl}/dashboard/tool/aufgaben-differenziert`,
    })
    await wait('!!document.querySelector("[data-blank-a4]")')
    await sleep(500)

    const gradeHydration = `(() => {const k=document.getElementById('klasse');return !!k && Object.keys(k).some(key=>key.startsWith('__reactProps$') && typeof k[key]?.onChange==='function')})()`
    console.log('Grade handler ready before interaction:', await cdp.eval(gradeHydration))
    await wait(gradeHydration)
    await select('klasse', '1. Klasse')
    for (const index of [0, 1, 4]) {
      await cdp.eval(`document.querySelectorAll('[data-task-type-card]')[${index}]?.querySelector('button[aria-pressed="false"]')?.click()`)
      await sleep(250)
    }
    if (await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Arbeitsblatt generieren')?.disabled===false`)) await click('Arbeitsblatt generieren')
    await wait('!!document.querySelector("#arbeitsblatt-print-area")')
    await wait('document.querySelector("#arbeitsblatt-print-area").dataset.mathPrintReady==="true"')
    await sleep(400)

    assert(await cdp.eval(`!document.querySelector('[data-primary-decision-group="4"]')`), 'Automatic page overflow replaces the manual mode switch')
    await cdp.eval(`(() => { const i = document.querySelector('.generator-settings input[aria-label^="Anzahl "]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, String(i.max || "12")); i.dispatchEvent(new Event("input", { bubbles: true })); })()`)
    await sleep(1200)
    await wait('document.querySelectorAll("[data-math-view=student]").length>1')

    await cdp.eval(`document.querySelector('[data-sheet-options]').open=true`)
    // Select a non-first page (Page 2) by clicking 'Nächste Seite' button
    await cdp.eval(`(() => {
      const nextBtn = document.querySelector('button[aria-label="Nächste Seite"]');
      if (nextBtn) nextBtn.click();
    })()`)
    await sleep(250)

    // Verify we are on page 2 (data-math-page-index='2' and not hidden)
    const currentPageIndex = await cdp.eval(`(() => {
      const visible = [...document.querySelectorAll('.arbeitsblatt-page:not([data-screen-hidden="true"])')].find(p => { const r=p.getBoundingClientRect(),v=document.querySelector('.worksheet-viewport').getBoundingClientRect(); return r.top>=v.top-20 && r.top<v.bottom });
      return visible ? visible.dataset.mathPageIndex : null;
    })()`)

    if(currentPageIndex!=='2') console.log('Page navigation diagnostics',await cdp.eval(`(()=>{const v=document.querySelector('.worksheet-viewport');return {scroll:v.scrollTop,height:v.clientHeight,scrollHeight:v.scrollHeight,scale:document.querySelector('[data-worksheet-print-area]').dataset.previewScale,pages:[...document.querySelectorAll('[data-math-view="student"]')].map(p=>({top:p.getBoundingClientRect().top,index:p.dataset.mathPageIndex,owner:p.dataset.documentPageId})),viewport:v.getBoundingClientRect().toJSON(),footer:document.querySelector('[data-page-footer]').textContent}})()`))
    assert.equal(currentPageIndex, '2', 'Must be on page 2 (non-first page)')

    // Extract visible tasks on selected page 2 in student mode
    const getVisibleTaskDetails = async () => {
      return await cdp.eval(`(() => {
        const visiblePage = [...document.querySelectorAll('.arbeitsblatt-page:not([data-screen-hidden="true"])')].find(p => { const r=p.getBoundingClientRect(),v=document.querySelector('.worksheet-viewport').getBoundingClientRect(); return r.top>=v.top-20 && r.top<v.bottom });
        if (!visiblePage) return [];
        const blocks = [...visiblePage.querySelectorAll('.task-block')];
        return blocks.map(b => ({
          id: b.dataset.taskId || b.getAttribute('data-task-id'),
          count: b.dataset.taskItemCount || b.getAttribute('data-task-item-count'),
          text: b.textContent.trim()
        }));
      })()`)
    }

    const studentPage2Tasks = await getVisibleTaskDetails()
    assert(studentPage2Tasks.length > 0, 'Page 2 must contain rendered task blocks in student mode')
    assert(studentPage2Tasks.every(task => task.id), 'Rendered task IDs must be present, not null')
    assert(studentPage2Tasks.every(task => Number.isInteger(Number(task.count)) && Number(task.count) > 0), 'Actual item counts must be present and positive')

    // Check exact button aria-pressed in DOM before toggle
    const getToolbarButtonsState = async () => {
      return await cdp.eval(`(() => {
        const group = document.querySelector('[role="group"][aria-label*="Ansichtsmodus"]');
        if (!group) return null;
        const btns = [...group.querySelectorAll('button')];
        return btns.map(b => ({
          text: b.textContent.trim(),
          pressed: b.getAttribute('aria-pressed'),
          active: b.getAttribute('data-active'),
          classes: b.className
        }));
      })()`)
    }

    const initialToolbar = await getToolbarButtonsState()
    assert.equal(initialToolbar[0].pressed, 'true', 'Student button must have exact aria-pressed="true"')
    assert.equal(initialToolbar[1].pressed, 'false', 'Solution button must have exact aria-pressed="false"')
    assert(initialToolbar[0].classes.includes('min-h-[40px]'), 'Student button must have min-h-[40px]')
    assert(initialToolbar[1].classes.includes('min-h-[40px]'), 'Solution button must have min-h-[40px]')

    // Click 'Lösungsblatt' Toolbar button
    await cdp.eval(`(() => {
      const group = document.querySelector('[role="group"][aria-label*="Ansichtsmodus"]');
      const solBtn = [...group.querySelectorAll('button')].find(b => b.textContent.includes('Lösungsblatt'));
      solBtn.focus();
      solBtn.click();
    })()`)
    await sleep(250)

    // Verify hook-selected page stability and tasks across student -> solution
    const solutionToolbar = await getToolbarButtonsState()
    assert.equal(solutionToolbar[0].pressed, 'false', 'Student button must have exact aria-pressed="false" when solution is active')
    assert.equal(solutionToolbar[1].pressed, 'true', 'Solution button must have exact aria-pressed="true" when solution is active')

    const pageAfterSolutionToggle = await cdp.eval(`(() => {
      const visible = [...document.querySelectorAll('.arbeitsblatt-page:not([data-screen-hidden="true"])')].find(p => { const r=p.getBoundingClientRect(),v=document.querySelector('.worksheet-viewport').getBoundingClientRect(); return r.top>=v.top-20 && r.top<v.bottom });
      return visible ? visible.dataset.mathPageIndex : null;
    })()`)
    assert.equal(pageAfterSolutionToggle, '2', 'Page selection must remain on non-first page (Page 2) after toggling to solution')

    const viewAfterSolutionToggle = await cdp.eval(`(() => {
      const visible = [...document.querySelectorAll('.arbeitsblatt-page:not([data-screen-hidden="true"])')].find(p => { const r=p.getBoundingClientRect(),v=document.querySelector('.worksheet-viewport').getBoundingClientRect(); return r.top>=v.top-20 && r.top<v.bottom });
      return visible ? visible.dataset.mathView : null;
    })()`)
    assert.equal(viewAfterSolutionToggle, 'solution', 'Rendered view must update to solution')

    const solutionPage2Tasks = await getVisibleTaskDetails()
    assert.equal(studentPage2Tasks.length, solutionPage2Tasks.length, 'Task block count on page 2 must be identical in solution mode')
    for (let i = 0; i < studentPage2Tasks.length; i++) {
      assert.equal(studentPage2Tasks[i].id, solutionPage2Tasks[i].id, `Task ID on page 2 block ${i} must be identical between modes`)
      assert.equal(studentPage2Tasks[i].count, solutionPage2Tasks[i].count, `Item quantity on page 2 block ${i} must be identical between modes`)
    }

    // Toggle back solution -> student via native keyboard Space/Enter
    await cdp.eval(`(() => {
      const group = document.querySelector('[role="group"][aria-label*="Ansichtsmodus"]');
      const menu = document.querySelector('.global-worksheet-menu'); if (menu) menu.open = true;
      const studBtn = [...group.querySelectorAll('button')].find(b => b.textContent.includes('Schülerblatt'));
      studBtn.focus();
    })()`)
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyDown', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 })
    await cdp.send('Input.dispatchKeyEvent', { type: 'keyUp', key: ' ', code: 'Space', windowsVirtualKeyCode: 32 })
    await sleep(250)

    const backStudentToolbar = await getToolbarButtonsState()
    assert.equal(backStudentToolbar[0].pressed, 'true', 'Student button must have exact aria-pressed="true"')
    assert.equal(backStudentToolbar[1].pressed, 'false', 'Solution button must have exact aria-pressed="false"')

    const pageAfterBackToggle = await cdp.eval(`(() => {
      const visible = [...document.querySelectorAll('.arbeitsblatt-page:not([data-screen-hidden="true"])')].find(p => { const r=p.getBoundingClientRect(),v=document.querySelector('.worksheet-viewport').getBoundingClientRect(); return r.top>=v.top-20 && r.top<v.bottom });
      return visible ? visible.dataset.mathPageIndex : null;
    })()`)
    assert.equal(pageAfterBackToggle, '2', 'Page selection must remain on non-first page (Page 2) after toggling back to student')
    const studentPage2Again = await getVisibleTaskDetails()
    assert.deepEqual(studentPage2Again, studentPage2Tasks, 'Returning to pupil mode must preserve exact page task content, order and quantities')

    // Test printBoth toggle independent state
    const checkboxChecked = await cdp.eval(`(() => {
      const cb = document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]');
      if (!cb) return null;
      cb.click();
      return cb.checked;
    })()`)
    assert.equal(checkboxChecked, true, 'printBoth checkbox must be checkable independently')
    await sleep(150)

    const printBtnLabelAfter = await cdp.eval(`document.querySelector('button:has(svg.lucide-printer) span, button[title*="Druck"] span')?.textContent`)
    assert.equal(printBtnLabelAfter, 'Schüler- und Lösungsblatt drucken / PDF', 'Print button label must reflect printBoth independent state')

    // Toggle view tab while printBoth is true and verify print label remains combined
    await cdp.eval(`(() => {
      const group = document.querySelector('[role="group"][aria-label*="Ansichtsmodus"]');
      const solBtn = [...group.querySelectorAll('button')].find(b => b.textContent.includes('Lösungsblatt'));
      solBtn.click();
    })()`)
    await sleep(150)
    const printBtnLabelInSolutionBoth = await cdp.eval(`document.querySelector('button:has(svg.lucide-printer) span, button[title*="Druck"] span')?.textContent`)
    assert.equal(printBtnLabelInSolutionBoth, 'Schüler- und Lösungsblatt drucken / PDF', 'Print button label must remain combined in solution view when printBoth is true')

  } finally {
    if (ws) ws.close()
    if (chrome && chrome.pid) {
      if (process.platform === 'win32') {
        spawnSync('taskkill', ['/PID', String(chrome.pid), '/T', '/F'], {
          windowsHide: true,
          stdio: 'ignore',
        })
      } else {
        chrome.kill('SIGKILL')
      }
    }
  }
}

runIntegrationHarness().then(() => {
  console.log('ALL WORKSHEET TOOLBAR & INTEGRATION TESTS PASSED')
}).catch((err) => {
  console.error('Integration test failed:', err)
  process.exit(1)
})
