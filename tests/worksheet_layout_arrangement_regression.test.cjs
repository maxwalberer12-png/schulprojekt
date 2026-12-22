const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const ts = require('typescript')
const assert = require('node:assert/strict')

const root = path.resolve(__dirname, '..')
const origResolve = Module._resolveFilename
Module._resolveFilename = function (name, ...args) {
  return origResolve.call(
    this,
    name.startsWith('@/') ? path.join(root, name.slice(2)) : name,
    ...args
  )
}
for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (m, f) =>
    m._compile(
      ts.transpileModule(fs.readFileSync(f, 'utf8'), {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
          esModuleInterop: true,
        },
        fileName: f,
      }).outputText,
      f
    )
}

const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const {
  getMathTaskGridCols,
  estimateMathTaskHeight,
  paginateMathTasks,
  inspectMathWorksheetLayout,
} = require('../lib/mathWorksheetPagination.ts')
const { K3BatchAPlanBlock } = require('../components/mathe/K3BatchAPlanBlock.tsx')
const { K3BatchBPlanBlock } = require('../components/mathe/K3BatchBPlanBlock.tsx')
const { K3BatchCPlanBlock } = require('../components/mathe/K3BatchCPlanBlock.tsx')
const { K3BatchDPlanBlock } = require('../components/mathe/K3BatchDPlanBlock.tsx')
const { K4BatchAPlanBlock } = require('../components/mathe/K4BatchAPlanBlock.tsx')
const { K4BatchBPlanBlock } = require('../components/mathe/K4BatchBPlanBlock.tsx')
const { PlusMinusInvestigationBlock } = require('../components/mathe/PlusMinusInvestigation.tsx')
const { DecompositionPlanBlock } = require('../components/mathe/DecompositionPlanBlock.tsx')

// 1. Splitting 12-col demand-plan tasks across pages must leave paginationGridCols undefined
const makeDemandItems = (count, extra = {}) =>
  Array.from({ length: count }, (_, i) => ({
    prefix: `${String.fromCharCode(97 + (i % 26))})`,
    plannedDemandLevel: 'AB_I',
    level: 'AB_I',
    prompt: `Aufgabe ${i + 1}: Berechne sorgfältig und überprüfe das Ergebnis.`,
    ...extra,
  }))

const k3aTask = {
  id: 1,
  type: 'stellenwert_hze_einzeln',
  title: 'Stellenwert HZE',
  instruction: 'Bearbeite alle Aufgaben.',
  items: makeDemandItems(18, { kind: 'stellenwert_hze_einzeln' }),
  solutionItems: Array.from({ length: 18 }, (_, i) => `${i + 1}`),
}
const k4aTask = {
  id: 2,
  type: 'stellenwert_million',
  title: 'Stellenwert bis Million',
  instruction: 'Bearbeite alle Aufgaben.',
  items: makeDemandItems(18, { kind: 'stellenwert_million' }),
  solutionItems: Array.from({ length: 18 }, (_, i) => `${i + 1}`),
}
const plusMinusTask = {
  id: 3,
  type: 'kopfrechnen',
  title: 'Plus und Minus',
  instruction: 'Löse.',
  items: makeDemandItems(18, { variant: 'inverse', a: 3, b: 2, operation: '+', result: 5 }),
  solutionItems: Array.from({ length: 18 }, (_, i) => `${i + 1}`),
}
const decompTask = {
  id: 4,
  type: 'rechenhaeuser',
  title: 'Rechenhäuser',
  instruction: 'Zerlege.',
  items: makeDemandItems(18, { diagrams: [[5, 2, 3]], answers: [[5, 2, 3]] }),
  solutionItems: Array.from({ length: 18 }, (_, i) => `${i + 1}`),
}

for (const task of [k3aTask, k4aTask, plusMinusTask, decompTask]) {
  const totalH = estimateMathTaskHeight(task)
  const budget = Math.max(estimateMathTaskHeight(task, 2) + 10, Math.floor(totalH * 0.55))
  const pages = paginateMathTasks([task], { page1Budget: budget, subsequentBudget: budget })
  assert(pages.length >= 2, `Expected ${task.type} to split across pages (totalH=${totalH}, budget=${budget})`)
  for (const chunk of pages.flat()) {
    assert.equal(
      chunk.paginationGridCols,
      undefined,
      `${task.type} chunk must not set paginationGridCols`
    )
  }
  const layout = inspectMathWorksheetLayout([task], { page1Budget: budget, subsequentBudget: budget })
  assert(layout.pages.length >= 2, `Expected inspectMathWorksheetLayout to split ${task.type}`)
  for (const chunk of layout.pages.flat()) {
    assert.equal(
      chunk.paginationGridCols,
      undefined,
      `${task.type} inspected chunk must not set paginationGridCols`
    )
  }
}

// 2. Uniform multi-column task (schuettelboxen with 15 items) keeps paginationGridCols: 5 across splits,
//    and changing back to 3 items returns a single-page task with paginationGridCols: undefined
const makeBoxItems = (count) =>
  Array.from({ length: count }, (_, i) => ({
    prefix: `${String.fromCharCode(97 + (i % 26))})`,
    total: 8,
    left: i % 5,
    right: 8 - (i % 5),
  }))

const box15 = {
  id: 10,
  type: 'schuettelboxen',
  title: 'Schüttelboxen',
  instruction: 'Ergänze.',
  items: makeBoxItems(15),
  solutionItems: Array.from({ length: 15 }, (_, i) => `${i}`),
}
const box15Pages = paginateMathTasks([box15], { page1Budget: 180, subsequentBudget: 180 })
assert(box15Pages.length >= 2, 'Expected 15 schuettelboxen to split across pages with tight budget')
for (const chunk of box15Pages.flat()) {
  assert.equal(chunk.paginationGridCols, 5, 'Expected split schuettelboxen chunk to keep paginationGridCols=5')
}

const box3 = {
  id: 10,
  type: 'schuettelboxen',
  title: 'Schüttelboxen',
  instruction: 'Ergänze.',
  items: makeBoxItems(3),
  solutionItems: Array.from({ length: 3 }, (_, i) => `${i}`),
}
const box3Pages = paginateMathTasks([box3])
assert.equal(box3Pages.length, 1, 'Expected 3 schuettelboxen to fit on 1 page')
assert.equal(box3Pages[0].length, 1)
assert.equal(box3Pages[0][0].paginationGridCols, undefined, 'Unsplit 3 schuettelboxen should leave paginationGridCols undefined')
assert.equal(getMathTaskGridCols(box3), 4, '3 schuettelboxen should use 4 columns')

// 3. getMathTaskGridCols matches MathTaskDispatcher for 4-item vs 3-item layouts
for (const type of ['rechendreiecke', 'zwanzigerfeld', 'zehnerstopp', 'analogie', 'aufgabenfamilien']) {
  const t3 = { id: 1, type, title: type, instruction: '', items: [{}, {}, {}] }
  const t4 = { id: 1, type, title: type, instruction: '', items: [{}, {}, {}, {}] }
  assert.equal(getMathTaskGridCols(t3), 3, `${type} with 3 items should be 3 cols`)
  assert.equal(getMathTaskGridCols(t4), 4, `${type} with 4 items should be 4 cols`)
}

// 4. ArbeitsblattPrintStyles.tsx removes blanket descendant override and excludes .grid-cols-12 & [data-self-managed-grid]
const printStylesSrc = fs.readFileSync(
  path.join(root, 'components', 'ArbeitsblattPrintStyles.tsx'),
  'utf8'
)
assert(
  !printStylesSrc.includes('[data-pagination-grid-cols="1"] [data-editable-task-body] .grid'),
  'ArbeitsblattPrintStyles must not contain blanket descendant grid override'
)
assert(
  printStylesSrc.includes(':not(.grid-cols-12):not([data-self-managed-grid])'),
  'ArbeitsblattPrintStyles must exclude .grid-cols-12 and [data-self-managed-grid]'
)

// 5. SSR output of K3BatchA..K4BatchB includes data-self-managed-grid="true" and data-math-measure-item
const batchCases = [
  ['K3BatchAPlanBlock', K3BatchAPlanBlock, 'stellenwert_hze_einzeln'],
  ['K3BatchBPlanBlock', K3BatchBPlanBlock, 'schriftlich_addition'],
  ['K3BatchCPlanBlock', K3BatchCPlanBlock, 'laengen_umrechnen_einzeln_k3'],
  ['K3BatchDPlanBlock', K3BatchDPlanBlock, 'wuerfelnetze_k3'],
  ['K4BatchAPlanBlock', K4BatchAPlanBlock, 'stellenwert_million'],
  ['K4BatchBPlanBlock', K4BatchBPlanBlock, 'flaecheninhalt_einzeln'],
]
for (const [name, Component, type] of batchCases) {
  const html = renderToStaticMarkup(
    React.createElement(Component, {
      task: {
        id: 1,
        type,
        title: name,
        instruction: '',
        items: [
          { prefix: 'a)', kind: type, plannedDemandLevel: 'AB_I', prompt: 'Test A' },
          { prefix: 'b)', kind: type, plannedDemandLevel: 'AB_I', prompt: 'Test B' },
        ],
      },
      isSolution: false,
      colorMode: 'color',
    })
  )
  assert(html.includes('data-self-managed-grid="true"'), `${name} missing data-self-managed-grid="true"`)
  assert(html.includes('data-math-measure-item="a)"'), `${name} missing data-math-measure-item="a)"`)
  assert(html.includes('data-math-measure-item="b)"'), `${name} missing data-math-measure-item="b)"`)
}

const pmHtml = renderToStaticMarkup(
  React.createElement(PlusMinusInvestigationBlock, {
    task: plusMinusTask,
    isSolution: false,
    colorMode: 'color',
    planned: true,
  })
)
assert(pmHtml.includes('data-self-managed-grid="true"'), 'PlusMinusInvestigationBlock missing data-self-managed-grid="true"')

const decompHtml = renderToStaticMarkup(
  React.createElement(DecompositionPlanBlock, {
    task: {
      id: 4,
      type: 'rechenhaeuser',
      title: 'Rechenhäuser',
      instruction: '',
      items: [{ prefix: 'a)', plannedDemandLevel: 'AB_I', diagrams: [[5, 2, 3]], answers: [[5, 2, 3]] }],
    },
    type: 'rechenhaeuser',
    solution: false,
    colorMode: 'color',
    renderRoutine: () => null,
  })
)
assert(decompHtml.includes('data-self-managed-grid="true"'), 'DecompositionPlanBlock missing data-self-managed-grid="true"')

console.log('PASS worksheet_layout_arrangement_regression')
