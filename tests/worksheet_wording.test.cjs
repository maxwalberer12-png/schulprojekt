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

const previewPath = path.resolve(__dirname, '../components/ArbeitsblattPreview.tsx')
const ArbeitsblattPreviewMod = loadComponent(previewPath)
const ArbeitsblattPreview = ArbeitsblattPreviewMod.default || ArbeitsblattPreviewMod
const { formatTeacherPrintDiagnostic, formatOversizedTaskLabel } = ArbeitsblattPreviewMod

console.log('--- STARTING WORKSHEET WORDING & DIAGNOSTICS TESTS (TASK-006) ---')

// 1. Fallback view: No raw technical JSON parsing wording, accessible status
{
  const rawFallback = 'Das ist unstrukturierter Text für das Arbeitsblatt'
  const html = renderToStaticMarkup(React.createElement(ArbeitsblattPreview, { rawContent: rawFallback, formValues: { fach: 'mathe' } }))
  assert(!html.includes('JSON geparst'), 'Must not expose raw JSON technical term')
  assert(!html.includes('Rohausgabe'), 'Must not expose raw internal Rohausgabe term')
  assert(html.includes('Hinweis zur Textansicht'), 'Uses friendly teacher wording for fallback text')
  assert(html.includes('role="status"'), 'Fallback notice has role=status')
  assert(html.includes('aria-live="polite"'), 'Fallback notice has aria-live=polite')
  assert(html.includes(rawFallback), 'Preserves raw content exactly')
}

// 2. formatTeacherPrintDiagnostic translations: Known technical strings vs safe unknown fallback
{
  // Einblatt budget overflow
  const budgetMsg = formatTeacherPrintDiagnostic('Einblatt-Budget überschritten (Inhalt benötigt 3 Seiten)')
  assert(!budgetMsg.includes('Einblatt-Budget'), 'Must replace Einblatt-Budget')
  assert(budgetMsg.includes('3 Seiten'), 'Preserves page count information')
  assert(budgetMsg.includes('Wähle Mehrblatt'), 'Offers actionable teacher guidance')

  // Oversized task error
  const oversizedMsg = formatTeacherPrintDiagnostic('Überhohe Aufgaben: Block 1 ist zu groß')
  assert(!oversizedMsg.includes('Überhohe Aufgaben:'), 'Must replace technical prefix')
  assert(oversizedMsg.includes('Aufgabenblöcke'), 'Uses understandable wording')

  // Calculation in progress
  const pendingMsg = formatTeacherPrintDiagnostic('Seitenberechnung läuft...')
  assert(pendingMsg.includes('Seitenaufteilung wird berechnet'), 'Clear pending message')

  // Calculation failed
  const failMsg = formatTeacherPrintDiagnostic('Seitenberechnung fehlgeschlagen (Loop erkannt)')
  assert(!failMsg.includes('Loop'), 'Must not expose technical loop/algo term')
  assert(failMsg.includes('nicht automatisch berechnet werden'), 'Honest guidance')

  for (const term of ['Zahlenraum', 'Zehnerübergang', 'Lineatur']) {
    const message = formatTeacherPrintDiagnostic(`${term}: INTERNAL_PAYLOAD`)
    assert(message.includes(term))
    assert(!message.includes('INTERNAL_PAYLOAD'))
  }
  // Unknown / arbitrary diagnostic: safe generic wording without inventing causes
  const unknownMsg = formatTeacherPrintDiagnostic('XYZ_INTERNAL_BUFFER_EXCEEDED_CODE_99')
  assert(!unknownMsg.includes('XYZ_INTERNAL_BUFFER_EXCEEDED'), 'Must not expose raw unknown code')
  assert(unknownMsg.includes('Hinweis zur Seitenaufteilung'), 'Safe generic teacher wording')
}

// 3. formatOversizedTaskLabel: Human friendly labels vs technical IDs/types
{
  // Known mathe type
  const labelKnown = formatOversizedTaskLabel({ taskId: 'task-101', type: 'rechendreiecke' }, 0)
  assert.equal(labelKnown, 'Rechendreiecke')

  // Human title already provided
  const labelTitle = formatOversizedTaskLabel({ taskId: 'task-102', type: 'sachaufgaben', title: 'Sachaufgaben zum Schulfest' }, 1)
  assert.equal(labelTitle, 'Sachaufgaben zum Schulfest')

  // Fallback when only raw taskId / technical placeholder exists
  const labelFallback = formatOversizedTaskLabel({ taskId: 'raw-uuid-999', type: 'unknown_custom_type' }, 2)
  assert.equal(labelFallback, 'Aufgabenbereich 3')
}

// 4. Rendered Math sheet with diagnostics: No visible technical words, data attributes preserved
{
  const mathData = {
    title: 'Übungsblatt Rechnen',
    subject: 'mathe',
    grade: 2,
    tasks: [
      {
        id: 't1',
        type: 'rechendreiecke',
        title: 'Rechendreiecke ZR 20',
        instruction: 'Trage die fehlenden Zahlen ein.',
        items: [{ inner: [2, 3, 5], outer: [5, 8, 7] }],
        solutionItems: ['Lösung 1']
      }
    ]
  }

  const html = renderToStaticMarkup(React.createElement(ArbeitsblattPreview, {
    rawContent: JSON.stringify(mathData),
    formValues: { fach: 'mathe', klasse: '2' }
  }))

  // Navigation accessibility
  assert(html.includes('aria-label="Seitennavigation"'), 'Page navigation has accessible aria-label')
  assert(html.includes('aria-label="Vorherige Seite"'), 'Previous button has aria-label')
  assert(html.includes('aria-label="Nächste Seite"'), 'Next button has aria-label')
  assert(html.includes('role="status"'), 'Page count indicator has role=status')
  assert(html.includes('aria-live="polite"'), 'Page count indicator has aria-live=polite')
  assert(html.includes('aria-atomic="true"'), 'Page count indicator has aria-atomic=true')

  // Check that task instruction and content are rendered unchanged
  assert(html.includes('Trage die fehlenden Zahlen ein.'), 'Instruction preserved exactly')
  assert(html.includes('Übungsblatt Rechnen'), 'Title preserved')
}

// Exercise actual warning branches with controlled hook state, not just helpers.
{
  const hook = require('../components/useArbeitsblattPreview.tsx')
  const originalHook = hook.useArbeitsblattPreview
  const tasks = [1, 2].map(id => ({ id: String(id), type: 'rechendreiecke', title: `Aufgabe ${id}`, instruction: `Auftrag ${id}`, items: [] }))
  const props = { rawContent: JSON.stringify({ title: 'Probe', tasks }), formValues: { fach: 'mathe' } }
  let warning = true
  let mode = 'student'
  hook.useArbeitsblattPreview = (p) => ({
    ...originalHook(p), isMathSheet: true, viewTab: mode, printBoth: false,
    measureBothMathViews: false, pages: tasks.map(task => [task]), totalPagesCount: 2,
    mathPrintCheck: { ready: !warning, errors: warning ? ['INTERNAL_ARRAY_PAYLOAD', 'Für diesen Umfang bitte Mehrblatt wählen oder Aufgaben reduzieren.'] : [] },
    mathLayout: { singlePageOverflow: warning, oversizedTasks: warning ? [{ taskId: 'RAW_UUID', type: 'RAW_TYPE' }] : [] },
  })
  try {
    for (mode of ['student', 'solution']) {
      warning = false
      const normal = renderToStaticMarkup(React.createElement(ArbeitsblattPreview, props))
      warning = true
      const html = renderToStaticMarkup(React.createElement(ArbeitsblattPreview, props))
      const text = html.replace(/<style[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, '')
      assert(!/Einblatt-Budget|INTERNAL_ARRAY_PAYLOAD|RAW_UUID|RAW_TYPE|Netto-Seitenhöhe/.test(text), 'Technical diagnostics must not reach visible OR screen-reader text')
      assert(html.includes('data-math-oversized-warning="true"'))
      assert(html.includes('data-math-single-page-overflow="true"'))
      assert(text.includes('Wähle Mehrblatt'))
      assert(text.includes('Aufgabenbereich 1'))
      assert(html.includes('role="status" aria-live="polite" aria-atomic="true"'))
      const content = output => output.slice(output.indexOf('<div id="arbeitsblatt-print-area"')).replace(/^<div[^>]*>/, '')
      assert.equal(content(html), content(normal), 'Warnings cannot change rendered worksheet content or pagination')
      assert.deepEqual([...html.matchAll(/data-task-id="([^"]+)"/g)].map(m => m[1]), ['1', '2'])
      assert(text.includes('Auftrag 1') && text.includes('Auftrag 2'))
    }
  } finally { hook.useArbeitsblattPreview = originalHook }
}

console.log('PASS: worksheet_wording.test.cjs')
