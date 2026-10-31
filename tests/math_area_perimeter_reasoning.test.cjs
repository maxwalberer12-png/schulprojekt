const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { tileBoundary, rectangleTiles } = require('../lib/generators/mathe/areaPerimeterReasoning.ts')
const { AreaPerimeterReasoningBlock } = require('../components/mathe/AreaPerimeterReasoningBlock.tsx')
const { MATH_UI_TOPICS } = require('../lib/curriculum/mathe/mathUiTopics.ts')
const { resolveLehrplanStandard } = require('../lib/curriculum/mathe/resolver.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original = Math.random, variants = new Set(), topic = 'k2_flaechen_umfaenge', type = 'flaechen_rand_entdecken_k2'
const rectSize = cells => [Math.max(...cells.map(c => c[0])) + 1, Math.max(...cells.map(c => c[1])) + 1]
let checked = 0
try {
  for (let seed = 1; seed <= 100; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
      const task = gen({ grade: 2, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
      assert.equal(task.type, type); assert.equal(task.items.length, 6)
      if (mode === 'mixed') assert.deepEqual([...new Set(task.items.map(x => x.level))], ['AB_I', 'AB_II', 'AB_III'])
      for (const [index, item] of task.items.entries()) {
        variants.add(item.variant); if (mode !== 'mixed') assert.equal(item.level, mode)
        assert.equal(task.solutionItems[index], item.solution)
        const d = item.data, answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => +x.answer)
        for (const figure of d.figures) { const [w, h] = rectSize(figure.cells); assert.equal(figure.cells.length, w * h); assert.equal(new Set(figure.cells.map(c => c.join(','))).size, figure.cells.length); assert.equal(tileBoundary(figure.cells), 2 * (w + h)) }
        if (item.variant === 'countTiles') assert.deepEqual(answers, [d.figures[0].cells.length])
        if (item.variant === 'sameArea') {
          const [a, b] = d.figures.map(f => f.cells), [wa, ha] = rectSize(a), [wb, hb] = rectSize(b)
          assert.equal(a.length, b.length); assert.notEqual(wa + ha, wb + hb)
          assert.deepEqual(answers, [a.length, b.length, 2 * (wa + ha), 2 * (wb + hb)])
        }
        if (item.variant === 'borderError') { const [w, h] = rectSize(d.figures[0].cells); assert.deepEqual(answers, [2 * (w + h)]); assert.notEqual(answers[0], d.figures[0].cells.length * 4) }
        if (item.variant === 'allRectangles') {
          const possibilities = new Set()
          for (let divisor = 1; divisor <= d.tileCount; divisor++) if (d.tileCount % divisor === 0) possibilities.add([divisor, d.tileCount / divisor].sort((a, b) => a - b).join(','))
          assert.deepEqual(d.pairs.map(pair => pair.join(',')).sort(), [...possibilities].sort()); assert(d.blankGrid); assert(item.space >= 128)
        }
        if (item.variant === 'ownCounterexample') {
          const example = item.solution.match(/aus (\d+) mal (\d+) Plättchen: (\d+) Flächen, (\d+) Stablängen/)
          assert(example); const [w, h, area, border] = example.slice(1).map(Number)
          assert.equal(w * h, area); assert.equal(2 * (w + h), border); assert(area > d.tileCount); assert(border < 2 * (d.tileCount + 1)); assert(item.solution.includes('Andere zusammenhängende Figuren'))
        }
        checked++
      }
      if (seed === 1) for (const colorMode of ['color', 'bw']) {
        const pupil = render(React.createElement(AreaPerimeterReasoningBlock, { task, colorMode })), solution = render(React.createElement(AreaPerimeterReasoningBlock, { task, colorMode, isSolution: true }))
        assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution)); assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
        assert.equal((pupil.match(/data-math-measure-item=/g) || []).length, 6)
        assert.equal((pupil.match(/data-unit-tile=/g) || []).length, task.items.reduce((sum, x) => sum + x.data.figures.reduce((n, f) => n + f.cells.length, 0), 0))
        assert(!pupil.includes('Alle Möglichkeiten (Spalten'))
      }
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 5)
assert.equal(tileBoundary([[0, 0], [1, 0], [0, 1]]), 8, 'Concave connected tile figures also count outer edges correctly')
assert.equal(tileBoundary(rectangleTiles(3, 3)), 12)
assert.deepEqual(getTopicConfig(2, topic).defaultTaskTypes, [type]); assert.equal(gen({ grade: 2, thema: topic }).tasks[0].type, type)
const standard = resolveLehrplanStandard(2, topic)
assert.equal(standard.id, 'by_k2_flaechen_umfaenge')
assert.equal(gen({ grade: 2, thema: standard.titel, selectedTaskTypes: [type] }).tasks[0].type, type, 'API curriculum resolution must preserve the new topic')
assert.equal(MATH_UI_TOPICS.filter(x => x.klasse === 2)[0].id, 'k2_zr100_orientierung', 'Existing first topic must stay unchanged')
assert.deepEqual(getTopicConfig(2, 'k2_geometrie_koerper').defaultTaskTypes, ['geometrie_koerper', 'koerpernetze', 'achsensymmetrie'])
assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 2/)
const out = path.resolve(root, process.env.QA_REPORT_DIR || 'output/math/k2-flaechen')
fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(path.join(out, 'catalog-a4-plan.json'), JSON.stringify([1, 6, 12, 18, 24].map(count => ({ id: topic + '-n' + count, grade: 2, topic, types: [type], count, taskCounts: { [type]: count } })), null, 2))
console.log(`PASS area/boundary: ${checked} new items; equal unit areas, independent boundary counts, all rectangles, counterexamples, B/W diagrams and isolated new topic`)
