const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original = Math.random, variants = new Set(), boundaries = new Set(), sums = new Set()
const topic = 'k3_zr1000_orientierung', type = 'orientierung_entdecken_k3'
let checked = 0
try {
  for (let seed = 1; seed <= 100; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
      const task = gen({ grade: 3, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
      assert.equal(task.type, type); assert.equal(task.items.length, 6)
      if (mode === 'mixed') assert.deepEqual([...new Set(task.items.map(x => x.level))], ['AB_I', 'AB_II', 'AB_III'])
      for (const [index, item] of task.items.entries()) {
        checked++; variants.add(item.variant)
        assert.equal(task.solutionItems[index], item.solution)
        if (mode !== 'mixed') assert.equal(item.level, mode)
        const { n, result, digitSum, numbers, direct, viaTen } = item.data
        assert(n >= 0 && n <= 1000)
        const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => Number(x.answer))
        if (item.variant === 'places') { assert.equal(answers[0] * 1000 + answers[1] * 100 + answers[2] * 10 + answers[3], n); assert(answers.every(x => x >= 0 && x <= 9)); boundaries.add(n) }
        if (item.variant === 'carryUp' || item.variant === 'carryDown') {
          assert.equal(result, n + (item.variant === 'carryUp' ? 1 : -1)); assert.deepEqual(answers, [result]); boundaries.add(`${n}->${result}`)
          assert(item.space >= 144); assert(item.solution.includes('Begründung'))
        }
        if (item.variant === 'placeError') { assert(n % 100 < 10 && n % 10 > 0); assert.deepEqual(answers, [n]); assert(item.solution.includes('Zehnerziffer ist 0')) }
        if (item.variant === 'allNumbers') {
          sums.add(digitSum)
          const expected = Array.from({ length: 900 }, (_, i) => i + 100).filter(n => String(n).split('').reduce((s, x) => s + Number(x), 0) === digitSum)
          assert.deepEqual(numbers, expected)
          assert.deepEqual(item.solution.split('. Die Hunderterziffer')[0].match(/\d+/g).map(Number), expected)
          assert(expected.some(n => n % 100 === 0)); assert(item.space >= 224); assert(item.solution.includes('jede Möglichkeit genau einmal'))
        }
        if (item.variant === 'roundingClaim') {
          // School rounding determined by remainder, independently of Math.round.
          const round = (n, unit) => n - n % unit + (n % unit >= unit / 2 ? unit : 0)
          assert.equal(direct, round(n, 100)); assert.equal(viaTen, round(round(n, 10), 100)); assert.notEqual(direct, viaTen)
          assert.deepEqual(answers, [direct, round(n, 10), viaTen]); assert(item.solution.includes('Gegenbeispiel'))
        }
      }
      if (seed === 1) for (const colorMode of ['color', 'bw']) {
        const pupil = render(React.createElement(MathReasoningBlock, { task, colorMode, measureItems: true }))
        const solution = render(React.createElement(MathReasoningBlock, { task, colorMode, isSolution: true, measureItems: true }))
        assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution))
        assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
        assert.equal((pupil.match(/data-math-measure-item=/g) || []).length, 6)
        assert(!pupil.includes('Alle Zahlen:')); assert(!pupil.includes('Dieses Gegenbeispiel widerlegt'))
      }
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 6); assert.equal(sums.size, 3)
for (const boundary of [1000, '199->200', '200->199', '999->1000', '1000->999']) assert(boundaries.has(boundary), String(boundary))
const config = getTopicConfig(3, topic)
assert.deepEqual(config.defaultTaskTypes, ['stellenwert_hze_einzeln', 'zahlwoerter_k3', 'dienes_tausender'])
assert(config.availableTaskTypes.includes('zahlen_vergleichen_k3'));assert(config.availableTaskTypes.includes('zahlen_ordnen_k3'))
const selected = ['groesser_kleiner_ordnen_k3', type]
assert.deepEqual(gen({ grade: 3, thema: topic, selectedTaskTypes: selected, tasksPerLevel: 3 }).tasks.map(t => t.type), selected)
for (const [grade, thema] of [[2, 'k2_zr100_orientierung'], [3, 'k3_zr1000_halbschriftlich'], [4, 'k4_zr1m_orientierung']]) assert.throws(() => gen({ grade, thema, selectedTaskTypes: [type] }), /nur für Klasse 3/)
const out = path.resolve(root, 'output/math/k3-orientierung'); fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(path.join(out, 'catalog-a4-plan.json'), JSON.stringify([1, 6, 12, 18, 24].map(count => ({ id: topic + '-n' + count, grade: 3, topic, types: config.availableTaskTypes, count, taskCounts: Object.fromEntries(config.availableTaskTypes.map(taskType => [taskType, resolveMathTaskCount({ grade: 3, topic, taskType, explicitCount: count })])) })), null, 2))
console.log(`PASS orientation1000 AB: ${checked} items, 6 variants, all carry boundaries, exhaustive digit sums, rounding counterexamples, render, chip order and topic isolation`)
