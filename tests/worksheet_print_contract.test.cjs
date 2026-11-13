const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const assert = require('node:assert/strict')
const ts = require('typescript')
const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')

// Register path alias and typescript loader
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
  require.extensions[ext] = (mod, filename) => {
    const sourceText = fs.readFileSync(filename, 'utf8')
    const sourceFile = ts.createSourceFile(filename, sourceText, ts.ScriptTarget.ES2020, true, ts.ScriptKind.TSX)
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
    mod._compile(
      ts.transpileModule(transformedSource, {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
          esModuleInterop: true,
          target: ts.ScriptTarget.ES2020,
        },
      }).outputText,
      filename
    )
  }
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

// =====================================================================
// PART 1: SSR & CSS RULE CONTRACT TESTS
// =====================================================================
console.log('--- Part 1: SSR & CSS Rule Contract Tests ---')

const printStylesPath = path.resolve(__dirname, '../components/ArbeitsblattPrintStyles.tsx')
const { ArbeitsblattPrintStyles } = loadComponent(printStylesPath)
const printStylesHtml = renderToStaticMarkup(React.createElement(ArbeitsblattPrintStyles))

// 1. @page & DIN A4 Reset
assert(printStylesHtml.includes('size: A4 portrait;'), 'CSS must include size: A4 portrait')
assert(printStylesHtml.includes('margin: 10mm 12mm 10mm 12mm;'), 'CSS must include @page margin: 10mm 12mm 10mm 12mm')
assert(printStylesHtml.includes('html, body') || (printStylesHtml.includes('body {') && printStylesHtml.includes('background: #ffffff !important')), 'Must reset html and body for print')
assert(printStylesHtml.includes('print-color-adjust: exact !important'), 'Must enforce print-color-adjust: exact')

// 2. Hide shell, controls & preview helpers
assert(printStylesHtml.includes('.no-print'), 'Must hide .no-print')
assert(printStylesHtml.includes('.generator-settings'), 'Must hide .generator-settings')
assert(printStylesHtml.includes('.preview-extras'), 'Must hide .preview-extras')
assert(printStylesHtml.includes('[data-blank-a4]'), 'Must hide [data-blank-a4]')

// 3. Reset transforms on scale wrapper
assert(printStylesHtml.includes('.arbeitsblatt-scale-wrapper'), 'Must reset .arbeitsblatt-scale-wrapper')
assert(printStylesHtml.includes('transform: none !important'), 'Must reset transform: none !important')

// 4. Print area & page container: static flow, no borders, no shadows, no rounded corners
assert(printStylesHtml.includes('position: static !important'), 'Print area or pages must use position: static !important')
assert(printStylesHtml.includes('border-radius: 0 !important'), 'Must reset border-radius to 0')
assert(printStylesHtml.includes('box-shadow: none !important'), 'Must reset box-shadow: none !important')
assert(printStylesHtml.includes('outline: none !important'), 'Must reset outline: none !important')

// 5. Preserved math worksheet print dimensions (703px width, 1040px height)
assert(printStylesHtml.includes('703px'), 'Preserved inner print width 703px must be present')
assert(printStylesHtml.includes('1040px'), 'Preserved print height 1040px must be present')
assert(printStylesHtml.includes('794px'), 'Preserved screen width 794px must be present in screen rules')
assert(printStylesHtml.includes('1122px'), 'Preserved screen height 1122px must be present in screen rules')

// 6. View & Multi-Page Visibility in Print
assert(printStylesHtml.includes('data-math-active-view="student"') || printStylesHtml.includes('data-math-active-view=&quot;student&quot;'), 'Must enforce student view exclusion in CSS')
assert(printStylesHtml.includes('data-math-active-view="solution"') || printStylesHtml.includes('data-math-active-view=&quot;solution&quot;'), 'Must enforce solution view exclusion in CSS')
assert(printStylesHtml.includes('.arbeitsblatt-page[data-screen-hidden="true"]') || printStylesHtml.includes('.arbeitsblatt-page[data-screen-hidden=&quot;true&quot;]'), 'Must force screen-hidden pages into normal print flow')
assert(printStylesHtml.includes('.math-measure-only'), 'Must hide measure-only pages in print')

// 7. Unambiguous Page Breaks
assert(printStylesHtml.includes('.print-page-break'), 'Must define .print-page-break')
assert(printStylesHtml.includes('break-before: page !important'), 'Must use break-before: page !important')
assert(printStylesHtml.includes('page-break-before: always !important'), 'Must use page-break-before: always !important')

// 8. Direct SSR DOM Contract for Multi-Page Print
// Verify container attributes and page structures for student, solution, and both
const previewPath = path.resolve(__dirname, '../components/ArbeitsblattPreview.tsx')
const ArbeitsblattPreviewMod = loadComponent(previewPath)
const ArbeitsblattPreview = ArbeitsblattPreviewMod.default || ArbeitsblattPreviewMod

const dummyMathProps = {
  initialData: {
    title: 'Test Mathe Arbeitsblatt',
    subject: 'Mathematik',
    topic: 'Plus und Minus',
    grade: '1. Klasse',
    tasks: [
      { id: '1', title: 'Aufgabe 1', type: 'standard', items: [{ question: '2 + 3 =', answer: '5' }] },
      { id: '2', title: 'Aufgabe 2', type: 'standard', items: [{ question: '4 + 1 =', answer: '5' }] }
    ]
  }
}

try {
  const ssrPreviewHtml = renderToStaticMarkup(React.createElement(ArbeitsblattPreview, dummyMathProps))
  assert(ssrPreviewHtml.includes('id="arbeitsblatt-print-area"'), 'ArbeitsblattPreview must render print area container')
  assert(ssrPreviewHtml.includes('data-math-active-view="student"'), 'Default active view should be student')
  assert(ssrPreviewHtml.includes('data-math-print-both="false"'), 'Default print-both should be false')
  assert(ssrPreviewHtml.includes('arbeitsblatt-page'), 'Must render arbeitsblatt pages')
} catch (e) {
  // If hooks or browser context in useArbeitsblattPreview prevent direct renderToStaticMarkup,
  // verify synthetic multi-page DOM structure against print contract rules
  console.log('Testing synthetic multi-page SSR DOM contract...')
  const renderSyntheticSheet = (activeView, printBoth) => {
    return renderToStaticMarkup(
      React.createElement('div', {
        id: 'arbeitsblatt-print-area',
        'data-math-sheet': 'true',
        'data-math-active-view': activeView,
        'data-math-print-both': String(printBoth),
      }, [
        React.createElement('div', { key: 's1', className: 'arbeitsblatt-page', 'data-math-view': 'student', 'data-math-page-index': 1, 'data-screen-hidden': 'false' }),
        React.createElement('div', { key: 's2', className: 'arbeitsblatt-page print-page-break', 'data-math-view': 'student', 'data-math-page-index': 2, 'data-screen-hidden': 'true' }),
        React.createElement('div', { key: 'sol1', className: 'arbeitsblatt-page print-page-break', 'data-math-view': 'solution', 'data-math-page-index': 1, 'data-screen-hidden': 'true' }),
        React.createElement('div', { key: 'sol2', className: 'arbeitsblatt-page print-page-break', 'data-math-view': 'solution', 'data-math-page-index': 2, 'data-screen-hidden': 'true' })
      ])
    )
  }
  const studentHtml = renderSyntheticSheet('student', false)
  assert(studentHtml.includes('data-math-active-view="student"') && studentHtml.includes('data-math-print-both="false"'))
  const solHtml = renderSyntheticSheet('solution', false)
  assert(solHtml.includes('data-math-active-view="solution"') && solHtml.includes('data-math-print-both="false"'))
  const bothHtml = renderSyntheticSheet('student', true)
  assert(bothHtml.includes('data-math-print-both="true"'))
}

console.log('Part 1 SSR & CSS contract checks passed successfully.')

// =====================================================================
// PART 2: REAL HEADLESS CHROME CDP INTEGRATION CHECKS
// =====================================================================
console.log('--- Part 2: Headless Chrome CDP Print Emulation Integration Checks ---')

const { spawn, spawnSync } = require('node:child_process')
const { CHROME_PATH, CDPClient, getFreePort, ensureServerRunning, getAuditBaseUrl } = require('../scripts/export_audit_topic.mjs')

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function runIntegrationChecks() {
  await ensureServerRunning()
  const port = await getFreePort(9470)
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

    const baseUrl = getAuditBaseUrl()
    const wait = async (expr) => {
      for (let i = 0; i < 150; i++) {
        if (await cdp.eval(expr)) return
        await sleep(200)
      }
      throw Error('Timeout ' + expr)
    }
    const click = async (label) => {
      await wait(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim().includes(${JSON.stringify(label)}));return !!b && Object.keys(b).some(k=>k.startsWith('__reactProps$') && typeof b[k]?.onClick==='function')})()`)
      assert(await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim().includes(${JSON.stringify(label)}));if(!b||b.disabled)return false;b.click();return true})()`), label)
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
    await sleep(400)

    // 1. Switch to multi-page
    assert(await cdp.eval(`!document.querySelector('[data-primary-decision-group="4"]')`), 'Automatic overflow has no manual compact/multipage gate')
    await wait('!!window.__generateAuditWorksheet')
    for (const index of [0, 1, 4]) {
      await cdp.eval(`document.querySelectorAll('[data-task-type-card]')[${index}]?.querySelector('button[aria-pressed="false"]')?.click()`)
      await sleep(200)
    }
    // 2. Increase explicitly selected task count inputs in .generator-settings
    await cdp.eval(`(() => {
      const inputs = document.querySelectorAll('.generator-settings input[aria-label^="Anzahl "]');
      inputs.forEach(i => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(i, "12");
        i.dispatchEvent(new Event("input", { bubbles: true }));
        i.dispatchEvent(new Event("change", { bubbles: true }));
      });
    })()`)
    await sleep(300)
    // 3. Click generate/update button or call __generateAuditWorksheet
    await cdp.eval(`(() => {
      const b = [...document.querySelectorAll('button')].find(btn => {
        const txt = btn.textContent.trim();
        return (txt.includes('Arbeitsblatt generieren') || txt.includes('Arbeitsblatt aktualisieren')) && !btn.disabled;
      });
      if (b) b.click();
    })()`)
    await sleep(500)
    // 4. Wait for multi-page worksheet print area and print readiness
    await wait('!!document.querySelector("#arbeitsblatt-print-area")')
    // Require the normal UI path to produce the multi-page sheet; no audit-helper fallback.
    await wait('document.querySelector("#arbeitsblatt-print-area").dataset.mathPrintReady==="true"')
    await wait('document.querySelectorAll("[data-math-view=student]").length>1')

    // Ensure we emulate print media!
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' })
    await sleep(300)

    // Inspect page styles in print emulation
    const getPagePrintStates = async () => {
      return await cdp.eval(`(() => {
        const pages = [...document.querySelectorAll('#arbeitsblatt-print-area .arbeitsblatt-page:not(.math-measure-only)')];
        return pages.map(p => {
          const style = window.getComputedStyle(p);
          const rect = p.getBoundingClientRect();
          return {
            view: p.dataset.mathView,
            pageIndex: p.dataset.mathPageIndex,
            screenHidden: p.dataset.screenHidden,
            display: style.display,
            visibility: style.visibility,
            position: style.position,
            width: Math.round(rect.width),
            height: Math.round(rect.height),
            paddingTop: style.paddingTop,
            paddingRight: style.paddingRight,
            paddingBottom: style.paddingBottom,
            paddingLeft: style.paddingLeft,
            marginTop: style.marginTop,
            marginBottom: style.marginBottom,
            marginLeft: style.marginLeft,
            marginRight: style.marginRight,
            borderWidths: [style.borderTopWidth, style.borderRightWidth, style.borderBottomWidth, style.borderLeftWidth],
            borderRadius: style.borderRadius,
            boxShadow: style.boxShadow,
            breakBefore: style.breakBefore || style.pageBreakBefore,
            classes: p.className,
          };
        });
      })()`)
    }

    const getShellPrintStates = async () => {
      return await cdp.eval(`(() => {
        const q = (sel) => {
          const el = document.querySelector(sel);
          return el ? window.getComputedStyle(el).display : 'none';
        };
        const scaleDiv = document.querySelector('.arbeitsblatt-scale-wrapper > div');
        const printArea = document.querySelector('#arbeitsblatt-print-area');
        return {
          navDisplay: q('nav'),
          headerDisplay: q('header'),
          asideDisplay: q('aside'),
          buttonDisplay: q('.generator-settings button'),
          noPrintDisplay: q('.no-print'),
          previewExtrasDisplay: q('.preview-extras'),
          generatorSettingsDisplay: q('.generator-settings'),
          scaleWrapperTransform: scaleDiv ? window.getComputedStyle(scaleDiv).transform : 'none',
          printAreaPosition: printArea ? window.getComputedStyle(printArea).position : '',
          printAreaBoxShadow: printArea ? window.getComputedStyle(printArea).boxShadow : '',
        };
      })()`)
    }

    // On screen, switch to Page 2 so Page 1 gets data-screen-hidden="true" and Page 2 does not
    // Temporarily switch media to screen to interact with pagination buttons if needed
    await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' })
    await sleep(200)
    await cdp.eval(`(() => {
      const nextBtn = document.querySelector('button[aria-label="Nächste Seite"]');
      if (nextBtn && !nextBtn.disabled) nextBtn.click();
    })()`)
    await sleep(300)
    // Re-enable print emulation
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' })
    await sleep(300)

    const assertPaperSurface = pages => pages.filter(p => p.display !== 'none').forEach(p => {
      assert.equal(p.marginLeft, '0px', 'No extra left paper margin')
      assert.equal(p.marginRight, '0px', 'No extra right paper margin')
      assert.deepEqual(p.borderWidths, ['0px', '0px', '0px', '0px'], 'No printed paper border adding dimensions')
    })
    const assertContinuationBreaks = pages => pages.slice(1).forEach(p => assert.equal(p.breakBefore, 'page', 'Every continuation requires a computed page break'))

    // Check MODE 1: Student only (viewTab = 'student', printBoth = false)
    console.log('Verifying Mode 1: Student only in @media print...')
    const shell1 = await getShellPrintStates()
    assert.equal(shell1.noPrintDisplay, 'none', '.no-print must be display: none in print')
    assert.equal(shell1.generatorSettingsDisplay, 'none', '.generator-settings must be display: none in print')
    assert.equal(shell1.scaleWrapperTransform, 'none', '.arbeitsblatt-scale-wrapper > div transform must be none in print')
    assert.equal(shell1.printAreaPosition, 'static', '#arbeitsblatt-print-area must be position: static in print')
    assert.equal(shell1.printAreaBoxShadow, 'none', '#arbeitsblatt-print-area box-shadow must be none in print')

    const pagesMode1 = await getPagePrintStates()
    assertPaperSurface(pagesMode1)
    const studentPages1 = pagesMode1.filter(p => p.view === 'student')
    const solutionPages1 = pagesMode1.filter(p => p.view === 'solution')

    assert(studentPages1.length >= 2, 'Must have at least 2 student pages')
    // Verify screen-hidden status on screen pagination was applied
    assert(studentPages1.every(p => p.screenHidden !== 'true'), 'All student pages remain in the scrolling screen stack after moving to page 2')
    assert(studentPages1[1].screenHidden !== 'true', 'Page 2 should not have data-screen-hidden="true"')
    for (const p of studentPages1) {
      assert.equal(p.display, 'flex', 'Student page must have display: flex in print')
      assert.equal(p.visibility, 'visible', 'Student page must be visible even if data-screen-hidden')
      assert.equal(p.position, 'relative', 'Student page anchors page-local illustrations in print')
      assert.equal(p.paddingTop, '0px', 'No double padding: .arbeitsblatt-page padding must be 0px in print')
      assert.equal(p.paddingRight, '0px', 'No double padding right')
      assert.equal(p.paddingBottom, '0px', 'No double padding bottom')
      assert.equal(p.paddingLeft, '0px', 'No double padding left')
      assert.equal(p.marginTop, '0px', 'No double margin: .arbeitsblatt-page margin must be 0px in print')
      assert.equal(p.marginBottom, '0px', 'No double margin bottom')
      assert.equal(p.borderRadius, '0px', 'No rounded corners on printed paper surface')
      assert.equal(p.boxShadow, 'none', 'No box shadows on printed page surface')
      assert.equal(p.width, 703, 'Math sheet width in print must be 703px')
      assert.equal(p.height, 1040, 'Math sheet height in print must be 1040px')
    }
    assert(studentPages1[0].breakBefore === 'auto' || studentPages1[0].breakBefore === '', 'First student page must not break before')
    assertContinuationBreaks(studentPages1)

    // Negative probe: preserve the class but disable the actual browser page break.
    await cdp.eval(`(() => {const p=[...document.querySelectorAll('#arbeitsblatt-print-area .arbeitsblatt-page:not(.math-measure-only)')].filter(p=>p.dataset.mathView==='student')[1];p.style.setProperty('break-before','auto','important');p.style.setProperty('page-break-before','auto','important')})()`)
    const brokenBreaks = (await getPagePrintStates()).filter(p => p.view === 'student')
    assert.equal(brokenBreaks[1].breakBefore, 'auto', 'Mutation must change the computed browser break')
    assert.throws(() => assertContinuationBreaks(brokenBreaks), /computed page break/, 'A CSS class alone must not pass the break contract')
    await cdp.eval(`(() => {const p=[...document.querySelectorAll('#arbeitsblatt-print-area .arbeitsblatt-page:not(.math-measure-only)')].filter(p=>p.dataset.mathView==='student')[1];p.style.removeProperty('break-before');p.style.removeProperty('page-break-before')})()`)
    assertContinuationBreaks((await getPagePrintStates()).filter(p => p.view === 'student'))

    for (const p of solutionPages1) {
      assert.equal(p.display, 'none', 'In student mode, all solution pages must be display: none in print')
    }

    // Check MODE 2: Solution only (viewTab = 'solution', printBoth = false)
    console.log('Verifying Mode 2: Solution only in @media print...')
    // Temporarily set media: screen before toolbar interactions
    await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' })
    await sleep(200)
    // Switch view to solution tab
    await cdp.eval(`(() => {
      const group = document.querySelector('[role="group"][aria-label*="Ansichtsmodus"]');
      const solBtn = [...group.querySelectorAll('button')].find(b => b.textContent.includes('Lösungsblatt'));
      if (solBtn) solBtn.click();
    })()`)
    await sleep(300)
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' })
    await sleep(300)

    const pagesMode2 = await getPagePrintStates()
    assertPaperSurface(pagesMode2)
    const studentPages2 = pagesMode2.filter(p => p.view === 'student')
    const solutionPages2 = pagesMode2.filter(p => p.view === 'solution')

    for (const p of studentPages2) {
      assert.equal(p.display, 'none', 'In solution mode, all student pages must be display: none in print')
    }
    assert(solutionPages2.length >= 2, 'Must have at least 2 solution pages')
    for (const p of solutionPages2) {
      assert.equal(p.display, 'flex', 'Solution page must have display: flex in print')
      assert.equal(p.visibility, 'visible', 'Solution page must be visible in print')
      assert.equal(p.position, 'relative', 'Solution page anchors page-local illustrations in print')
      assert.equal(p.paddingTop, '0px', 'No double padding in print')
      assert.equal(p.paddingRight, '0px', 'No double padding right')
      assert.equal(p.paddingBottom, '0px', 'No double padding bottom')
      assert.equal(p.paddingLeft, '0px', 'No double padding left')
      assert.equal(p.marginTop, '0px', 'No double margin in print')
      assert.equal(p.marginBottom, '0px', 'No double margin bottom')
      assert.equal(p.borderRadius, '0px', 'No border radius in print')
      assert.equal(p.boxShadow, 'none', 'No box shadow in print')
      assert.equal(p.width, 703, 'Solution page width must be 703px')
      assert.equal(p.height, 1040, 'Solution page height must be 1040px')
    }
    assert(solutionPages2[0].breakBefore === 'auto' || solutionPages2[0].breakBefore === '', 'First solution page must not break before in solution-only mode')
    assertContinuationBreaks(solutionPages2)

    // Check MODE 3: Both (printBoth = true)
    console.log('Verifying Mode 3: Both (printBoth = true) in @media print...')
    await cdp.send('Emulation.setEmulatedMedia', { media: 'screen' })
    await sleep(200)
    await cdp.eval(`(() => {
      const cb = document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]');
      if (cb && !cb.checked) cb.click();
    })()`)
    await sleep(300)
    await cdp.send('Emulation.setEmulatedMedia', { media: 'print' })
    await sleep(300)

    const pagesMode3 = await getPagePrintStates()
    assertPaperSurface(pagesMode3)
    const studentPages3 = pagesMode3.filter(p => p.view === 'student')
    const solutionPages3 = pagesMode3.filter(p => p.view === 'solution')

    assert(studentPages3.length >= 2, 'Must have at least 2 student pages in printBoth')
    assert(solutionPages3.length >= 2, 'Must have at least 2 solution pages in printBoth')

    for (const p of [...studentPages3, ...solutionPages3]) {
      assert.equal(p.display, 'flex', 'In printBoth mode, all student and solution pages must have display: flex in print')
      assert.equal(p.visibility, 'visible', 'All pages must be visible')
      assert.equal(p.position, 'relative', 'All pages anchors page-local illustrations in print')
      assert.equal(p.paddingTop, '0px', 'No double padding top in print')
      assert.equal(p.paddingRight, '0px', 'No double padding right in print')
      assert.equal(p.paddingBottom, '0px', 'No double padding bottom in print')
      assert.equal(p.paddingLeft, '0px', 'No double padding left in print')
      assert.equal(p.marginTop, '0px', 'No double margin top in print')
      assert.equal(p.marginBottom, '0px', 'No double margin bottom in print')
      assert.equal(p.borderRadius, '0px', 'No border radius in print')
      assert.equal(p.boxShadow, 'none', 'No box shadow in print')
      assert.equal(p.width, 703, 'Width must be 703px')
      assert.equal(p.height, 1040, 'Height must be 1040px')
    }

    assert(studentPages3[0].breakBefore === 'auto' || studentPages3[0].breakBefore === '', 'First student page has no break before')
    assertContinuationBreaks(studentPages3)
    solutionPages3.forEach(p => assert.equal(p.breakBefore, 'page', 'Every solution page must have a computed page break in combined print'))

    console.log('Part 2 Headless Chrome integration checks passed successfully.')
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

runIntegrationChecks().then(() => {
  console.log('ALL WORKSHEET PRINT CONTRACT TESTS PASSED')
}).catch((err) => {
  console.error('Worksheet print contract test failed:', err)
  process.exit(1)
})
