const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const Module = require('node:module')
const ts = require('typescript')

const root = path.resolve(__dirname, '..')
const origResolve = Module._resolveFilename
Module._resolveFilename = function (request, parent, isMain, options) {
  if (request.startsWith('@/')) {
    return origResolve.call(this, path.join(root, request.slice(2)), parent, isMain, options)
  }
  return origResolve.call(this, request, parent, isMain, options)
}

for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (m, filename) => {
    const src = fs.readFileSync(filename, 'utf8')
    const out = ts.transpileModule(src, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
        target: ts.ScriptTarget.ES2020,
      },
      fileName: filename,
    })
    m._compile(out.outputText, filename)
  }
}
require.extensions['.css'] = () => {}

const React = require('react')
const { renderToStaticMarkup } = require('react-dom/server')
const registry = require('../output/math/registry.json')
const { supportsTaskGraphicStyle, taskGraphicStyleChoices, resolveTaskGraphicStyle } = require('../lib/taskGraphicStyle.ts')
const { GRADE1_TASK_ILLUSTRATIONS, matchContextIllustration } = require('../lib/mathe/grade1IllustrationCatalog.ts')
const { balancedDemandSpans } = require('../lib/mathTaskDemandPlan.ts')
const { WorksheetGraphicStyleProvider, TaskTypeGraphicStyleControl } = require('../components/WorksheetGraphicStyle.tsx')
const { IllustratedTaskSection } = require('../components/mathe/IllustratedTaskFrame.tsx')

// 1. Every unique Grade-1 individual-plan task type must support Objektstil (Normal gezeichnet <-> Illustriert)
const grade1PlanTypes = new Set()
for (const topic of registry.topics.filter(t => t.grade === 1)) {
  for (const card of topic.cards) {
    if (card.individual) grade1PlanTypes.add(card.type)
  }
}
assert(grade1PlanTypes.size >= 30, `Expected >= 30 Grade 1 plan types, got ${grade1PlanTypes.size}`)

for (const type of grade1PlanTypes) {
  assert(supportsTaskGraphicStyle(type), `Grade 1 task type must support Objektstil: ${type}`)
  const choices = taskGraphicStyleChoices(type).map(c => c.value)
  assert(choices.includes('classic') && choices.includes('illustrated'), `${type} must offer classic and illustrated`)
  assert.notEqual(resolveTaskGraphicStyle('illustrated', type), 'classic', `${type} must resolve illustrated`)
  const controlHtml = renderToStaticMarkup(
    React.createElement(
      WorksheetGraphicStyleProvider,
      null,
      React.createElement(TaskTypeGraphicStyleControl, { type })
    )
  )
  assert(controlHtml.includes('value="illustrated"'), `TaskTypeGraphicStyleControl missing illustrated for ${type}`)
}

// 2. Context-aware story & tally illustration matching
assert(matchContextIllustration('Mia hat 5 Äpfel und bekommt 3 dazu.')?.src.endsWith('/06-apfel.png'))
assert(matchContextIllustration('Wie viele Birnen sind im Korb?')?.src.endsWith('/47-birne.png'))
assert(matchContextIllustration('Banane')?.src.endsWith('/48-banane.png'))
assert(matchContextIllustration('Max kauft 4 Bleistifte.')?.src.endsWith('/07-bleistift.png'))
assert(matchContextIllustration('Im Garten spielen 6 Katzen.')?.src.endsWith('/11-katze.png'))

// 3. Classic vs. Illustrated framing renders cleanly without double-wrapping
const classicHtml = renderToStaticMarkup(
  React.createElement(
    WorksheetGraphicStyleProvider,
    null,
    React.createElement(
      IllustratedTaskSection,
      { type: 'uhrzeit_ablesen', colorMode: 'color' },
      React.createElement('div', null, 'CORE_MATH_VALUE_42')
    )
  )
)
assert(!classicHtml.includes('data-illustrated-task-frame'), 'Classic mode must not wrap with illustrated frame')
assert(classicHtml.includes('CORE_MATH_VALUE_42'))

// 4. Full A4 12-column row packing invariants
assert.deepEqual(
  balancedDemandSpans('uhrzeit_ablesen', [
    { plannedDemandLevel: 'AB_I', timePlan: true },
    { plannedDemandLevel: 'AB_II', timePlan: true },
    { plannedDemandLevel: 'AB_III', timePlan: true },
  ]),
  [4, 8, 12],
  '1/1/1 time mix packs 1a+1b to 4+8 (12/12) and 1c AB_III to 12/12'
)
assert.deepEqual(
  balancedDemandSpans('uhrzeit_ablesen', [
    { plannedDemandLevel: 'AB_I', timePlan: true },
    { plannedDemandLevel: 'AB_I', timePlan: true },
    { plannedDemandLevel: 'AB_I', timePlan: true },
  ]),
  [4, 4, 4],
  '3 AB I clocks pack into 3 equal thirds (12/12)'
)
assert.deepEqual(
  balancedDemandSpans('uhrzeit_ablesen', [
    { plannedDemandLevel: 'AB_I', timePlan: true },
    { plannedDemandLevel: 'AB_I', timePlan: true },
    { plannedDemandLevel: 'AB_I', timePlan: true },
    { plannedDemandLevel: 'AB_I', timePlan: true },
    { plannedDemandLevel: 'AB_II', timePlan: true },
  ]),
  [3, 3, 3, 3, 12],
  'Kurzübung 4x AB I + 1x AB II fills both rows to 12/12'
)
assert.deepEqual(
  balancedDemandSpans('geld_vergleich', [
    { plannedDemandLevel: 'AB_I', moneyPlan: true },
    { plannedDemandLevel: 'AB_II', moneyPlan: true },
    { plannedDemandLevel: 'AB_III', moneyPlan: true },
  ]),
  [6, 12, 12],
  'Compact AB I geld_vergleich stays 6/12 while AB II/III take full 12/12'
)
assert.deepEqual(
  balancedDemandSpans('strichliste_ablesen', [
    { plannedDemandLevel: 'AB_I', tallyPlan: true },
    { plannedDemandLevel: 'AB_II', tallyPlan: true },
    { plannedDemandLevel: 'AB_III', tallyPlan: true },
  ]),
  [6, 6, 12],
  '1/1/1 tally mix fills both rows cleanly (6+6, 12)'
)

// 5. Optional strict asset check when --check-assets is passed (after MOSS install)
if (process.argv.includes('--check-assets')) {
  const referenced = new Set()
  for (const spec of Object.values(GRADE1_TASK_ILLUSTRATIONS)) {
    referenced.add(spec.src)
    if (spec.secondarySrc) referenced.add(spec.secondarySrc)
  }
  for (const sample of ['Äpfel', 'Birnen', 'Bananen', 'Bleistifte', 'Schulranzen', 'Bücher', 'Luftballon', 'Katze', 'Hund', 'Hase', 'Fisch', 'Blume', 'Auto', 'Schmetterling', 'Karotte', 'Marienkäfer', 'Frosch', 'Eule', 'Biene', 'Schere', 'Pinsel', 'Haus', 'Baum', 'Sonne']) {
    const hit = matchContextIllustration(sample)
    assert(hit, `Expected context motif for ${sample}`)
    referenced.add(hit.src)
  }
  const missing = [...referenced].filter(rel => !fs.existsSync(path.join(root, 'public', rel.replace(/^\//, ''))))
  assert.deepEqual(missing, [], `Missing MOSS PNG assets in public/: ${missing.join(', ')}`)
  console.log(`PASS all ${referenced.size} referenced MOSS-Image PNG cutouts exist in public/illustrations/moss/`)
}

console.log(`PASS Grade 1 Objektstil (${grade1PlanTypes.size} plan types), context motifs, and 12-col full A4 row packing`)
