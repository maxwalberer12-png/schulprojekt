const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { isCompositeSingleMathTask } = require('../lib/mathWorksheetPagination.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original = Math.random, variants = new Set(), topic = 'k2_laengen_messen', type = 'laengen_entdecken_k2'
let checked = 0
try {
  for (let seed = 1; seed <= 100; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
      const task = gen({ grade: 2, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
      assert.equal(task.type, type); assert.equal(task.items.length, 6); assert.equal(isCompositeSingleMathTask(task), false)
      if (mode === 'mixed') assert.deepEqual([...new Set(task.items.map(x => x.level))], ['AB_I', 'AB_II', 'AB_III'])
      for (const [index, item] of task.items.entries()) {
        variants.add(item.variant); if (mode !== 'mixed') assert.equal(item.level, mode)
        assert.equal(task.solutionItems[index], item.solution)
        const d = item.data, answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => x.answer)
        if (item.variant === 'mixedNotation') { assert.deepEqual(answers.map(Number), [d.metres, d.centimetres]); assert(d.metres >= 1 && d.metres <= 4); assert(d.centimetres >= 1 && d.centimetres < 100); assert(item.solution.includes(`${d.metres} m ${d.centimetres} cm`)) }
        if (item.variant === 'measurementError') { assert(d.start > 0 && d.end > d.start); assert.deepEqual(answers, [String(d.end - d.start)]); assert.notEqual(+answers[0], d.end) }
        if (item.variant === 'compareUnits') { assert(d.spans[0] < d.spans[1]); assert(item.solution.includes('verschieden lang')); assert(item.solution.includes('derselben')) }
        if (item.variant === 'measureObject') { assert.deepEqual(answers, ['individuell']); assert(item.solution.includes('Nullmarke')); assert(item.solution.includes('Keine einheitliche')) }
        if (item.variant === 'estimateCheck') { assert.deepEqual(answers, ['individuell', 'individuell']); assert(item.solution.includes('vor dem Messen')); assert(item.space >= 144) }
        if (item.variant === 'planMeasurement') { assert.deepEqual(answers, ['individuell', 'individuell']); assert(item.solution.includes('cm-Anteil kleiner als 100')); assert(item.prompt.includes('nicht auf dem Tisch')); assert(item.space >= 208) }
        if (item.variant === 'unitClaim') { assert.equal(10 * 10, 5 * 20); assert(item.solution.includes('stimmt nicht allgemein')); assert(item.solution.includes('Reststücken')); assert(item.space >= 224) }
        checked++
      }
      if (seed === 1) for (const colorMode of ['color', 'bw']) {
        const pupil = render(React.createElement(MathReasoningBlock, { task, colorMode })), solution = render(React.createElement(MathReasoningBlock, { task, colorMode, isSolution: true }))
        assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution)); assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
        assert(!pupil.includes('Individueller Messwert')); assert(solution.includes('cm'))
      }
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 7)
const config = getTopicConfig(2, topic)
assert.deepEqual(config.defaultTaskTypes, ['laengen_messen', 'laengen_umrechnen', 'laengen_vergleich'])
assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 2/)
// Focus plan for this changed topic only; do not regenerate the full existing catalog.
const out = path.resolve(root, process.env.QA_REPORT_DIR || 'output/math/k2-laengen')
fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(path.join(out, 'catalog-a4-plan.json'), JSON.stringify([1, 6, 12, 18, 24].map(count => ({ id: topic + '-n' + count, grade: 2, topic, types: config.availableTaskTypes, count, taskCounts: Object.fromEntries(config.availableTaskTypes.map(taskType => [taskType, resolveMathTaskCount({ grade: 2, topic, taskType, explicitCount: count })])) })), null, 2))
console.log(`PASS lengths: ${checked} new items; individual measurement criteria, mixed notation, offset errors, estimation, unit comparison and focused A4 plan`)
