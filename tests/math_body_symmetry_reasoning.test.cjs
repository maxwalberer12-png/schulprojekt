const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { BodySymmetryReasoningBlock } = require('../components/mathe/BodySymmetryReasoningBlock.tsx')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original = Math.random, variants = new Set(), topic = 'k2_geometrie_koerper', type = 'koerper_symmetrie_entdecken_k2'
const expectedNames = { Wuerfel: 'Würfel', Quader: 'Quader', Kugel: 'Kugel', Zylinder: 'Zylinder', Prisma: 'Prisma', Pyramide: 'Pyramide', Kegel: 'Kegel' }
let checked = 0
try {
  for (let seed = 1; seed <= 100; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
      const count = mode === 'AB_I' ? 7 : 6
      const task = gen({ grade: 2, thema: topic, selectedTaskTypes: [type], tasksPerLevel: count, demandMode: mode }).tasks[0]
      assert.equal(task.type, type); assert.equal(task.items.length, count)
      if (mode === 'mixed') assert.deepEqual([...new Set(task.items.map(x => x.level))], ['AB_I', 'AB_II', 'AB_III'])
      if (mode === 'AB_I') assert.deepEqual(task.items.map(x => x.data.bodies[0]).sort(), Object.keys(expectedNames).sort())
      for (const [index, item] of task.items.entries()) {
        variants.add(item.variant); if (mode !== 'mixed') assert.equal(item.level, mode)
        assert.equal(task.solutionItems[index], item.solution)
        const d = item.data, answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => x.answer)
        assert(d.bodies.every(body => expectedNames[body]))
        if (item.variant === 'nameBody') { assert.equal(d.bodies.length, 1); assert.deepEqual(answers, [expectedNames[d.bodies[0]]]); assert(!d.showNames) }
        if (item.variant === 'cubeFamily') { assert.deepEqual(d.bodies, ['Wuerfel', 'Quader']); assert(item.solution.includes('Quadrate sind besondere Rechtecke')); assert(item.space >= 144) }
        if (item.variant === 'curvedSurfaces' || item.variant === 'ownSorting') assert.deepEqual([...d.bodies].sort(), Object.keys(expectedNames).sort())
        if (item.variant === 'ownSorting') {
          const groups = item.solution.match(/Oberfläche \(([^)]+)\) \/ nur ebene Flächen \(([^)]+)\)/)
          assert(groups); assert.deepEqual(groups[1].split(', ').sort(), ['Kegel', 'Kugel', 'Zylinder']); assert.deepEqual(groups[2].split(', ').sort(), ['Dreiecksprisma', 'Pyramide', 'Quader', 'Würfel']); assert(item.space >= 288)
        }
        if (item.variant === 'foldCheck') { assert(item.prompt.includes('kein Quadrat')); assert(item.prompt.includes('Spiegel')); assert(item.solution.includes('Mittelpunkte der langen Seiten')); assert(item.solution.includes('Mittelpunkte der kurzen Seiten')) }
        if (item.variant === 'modelCounterexample') { assert(item.prompt.includes('zwei passende Körpermodelle')); assert(item.solution.includes('länglicher Quader')); assert(item.space >= 256) }
        if (item.variant === 'diagonalClaim') { assert(item.prompt.includes('quadratischen Blatt')); assert(item.solution.includes('beide Diagonalen')); assert(item.solution.includes('verschieden lange Seiten')); assert(item.space >= 256) }
        checked++
      }
      if (seed === 1) for (const colorMode of ['color', 'bw']) {
        const pupil = render(React.createElement(BodySymmetryReasoningBlock, { task, colorMode })), solution = render(React.createElement(BodySymmetryReasoningBlock, { task, colorMode, isSolution: true }))
        assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution)); assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
        assert.equal((pupil.match(/data-study-body=/g) || []).length, task.items.reduce((n, item) => n + item.data.bodies.length, 0))
        assert.equal((pupil.match(/data-math-measure-item=/g) || []).length, count)
        if (mode === 'AB_I') assert(!pupil.includes('Prisma') && !pupil.includes('Kegel') && !pupil.includes('Pyramide'), 'Naming answers must not be printed or revealed by alt labels')
      }
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 7)
const config = getTopicConfig(2, topic)
assert.deepEqual(config.defaultTaskTypes, ['geometrie_koerper', 'koerpernetze', 'achsensymmetrie'])
assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 2/)
const out = path.resolve(root, process.env.QA_REPORT_DIR || 'output/math/k2-koerper')
fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(path.join(out, 'catalog-a4-plan.json'), JSON.stringify([1, 6, 12, 18, 24].map(count => ({ id: topic + '-n' + count, grade: 2, topic, types: config.availableTaskTypes, count, taskCounts: Object.fromEntries(config.availableTaskTypes.map(taskType => [taskType, resolveMathTaskCount({ grade: 2, topic, taskType, explicitCount: count })])) })), null, 2))
console.log(`PASS body/symmetry: ${checked} new items; seven bodies, sorting, special cases, models, fold/mirror criteria, hidden naming answers and B/W`)
