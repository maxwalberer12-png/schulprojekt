const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { generateArithmetic1000Reasoning } = require('../lib/generators/mathe/arithmetic1000Reasoning.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original = Math.random, variants = new Set(), totals = new Set()
const topic = 'k3_zr1000_halbschriftlich', type = 'plusminus_entdecken_k3'
let checked = 0
const verify = (item, task, index, mode) => {
  variants.add(item.variant); assert.equal(task.solutionItems[index], item.solution)
  if (mode !== 'mixed') assert.equal(item.level, mode)
  const { a, b, result, rounded, wrong, total, change, operation } = item.data
  assert(a >= b || operation === '+'); assert(result >= 0 && result <= 1000)
  assert.equal(result, operation === '+' ? a + b : a - b)
  for (const m of item.solution.matchAll(/(\d+) ([+−]) (\d+) = (\d+)/g)) {
    const x = Number(m[1]), y = Number(m[3]), actual = Number(m[4])
    assert.equal(actual, m[2] === '+' ? x + y : x - y)
    assert(x >= 0 && x <= 1000 && y >= 0 && y <= 1000 && actual >= 0 && actual <= 1000)
  }
  const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => Number(x.answer))
  if (['add', 'subtract'].includes(item.variant)) {
    const h = Math.floor(b / 100) * 100, z = Math.floor(b / 10) % 10 * 10
    const sign = operation === '+' ? 1 : -1
    assert.deepEqual(answers, [a + sign * h, a + sign * (h + z), result])
  }
  if (item.variant.startsWith('compare')) {
    const subtract = operation === '−', firstStep = subtract ? a - rounded : a + rounded
    const correction = rounded - b
    assert(correction >= 1 && correction <= 3)
    assert.equal(firstStep + (subtract ? correction : -correction), result)
    assert.deepEqual(answers, [result]); assert(item.solution.includes('nachvollziehbar begründete Wahl'))
  }
  if (item.variant === 'subtractionError') {
    assert.equal(wrong - result, 100); assert.deepEqual(answers, [result, a])
    assert.equal(result + b, a); assert(item.solution.includes('nicht sicher bestimmbar'))
  }
  if (item.variant === 'allHundredPairs') {
    totals.add(total)
    const expected = []
    for (let x = 100; x <= 1000; x += 100) for (let y = 100; y <= 1000; y += 100) if (x + y === total) expected.push([x, y, total])
    const actual = [...item.solution.split('. Die erste Zahl')[0].matchAll(/(\d+) \+ (\d+) = (\d+)/g)].map(m => m.slice(1).map(Number))
    assert.deepEqual(actual, expected); assert(item.prompt.includes('Beide Zahlen müssen größer als 0 sein')); assert(item.space >= 224)
  }
  if (item.variant === 'differenceClaim') {
    assert.equal(a + change - (b + change), result); assert.equal(a + change - b, result + change)
    assert(a + change <= 1000); assert.notEqual(result, 600)
    assert(item.solution.includes('Beispiele allein ersetzen die allgemeine Begründung nicht')); assert(item.space >= 224)
  }
}
try {
  for (let seed = 1; seed <= 100; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
      const task = gen({ grade: 3, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
      assert.equal(task.type, type); assert.equal(task.items.length, 6)
      if (mode === 'mixed') assert.deepEqual([...new Set(task.items.map(x => x.level))], ['AB_I', 'AB_II', 'AB_III'])
      task.items.forEach((item, index) => { verify(item, task, index, mode); checked++ })
      if (seed === 1) for (const colorMode of ['color', 'bw']) {
        const pupil = render(React.createElement(MathReasoningBlock, { task, colorMode, measureItems: true }))
        const solution = render(React.createElement(MathReasoningBlock, { task, colorMode, isSolution: true, measureItems: true }))
        assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution))
        assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
        assert.equal((pupil.match(/data-math-measure-item=/g) || []).length, 6)
        assert(!pupil.includes('Alle Aufgaben:')); assert(!pupil.includes('Die Behauptung gilt:'))
      }
    }
  }
  // Exercise both extremes of every random parameter at the maximum supported quantity.
  for (const value of [0, 1 - Number.EPSILON]) {
    Math.random = () => value
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
      const task = generateArithmetic1000Reasoning(24, mode)
      assert.equal(task.items.length, 24)
      task.items.forEach((item, index) => verify(item, task, index, mode))
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 7); assert.deepEqual([...totals].sort((a,b) => a-b), [600, 700, 800, 900, 1000])
const config = getTopicConfig(3, topic)
assert.deepEqual(config.defaultTaskTypes, ['halbschriftlich_addition_k3', 'halbschriftlich_subtraktion_k3', 'kopfrechnen_k3'])
const selected = [type, 'kopfrechnen_k3']
assert.deepEqual(gen({ grade: 3, thema: topic, selectedTaskTypes: selected, tasksPerLevel: 3 }).tasks.map(t => t.type), selected)
for (const [grade, thema] of [[2, 'k2_zr100_orientierung'], [3, 'k3_zr1000_orientierung'], [4, 'k4_zr1m_schriftlich_add_sub']]) assert.throws(() => gen({ grade, thema, selectedTaskTypes: [type] }), /nur für Klasse 3/)
const out = path.resolve(root, 'output/math/k3-plusminus'); fs.mkdirSync(out, { recursive: true })
fs.writeFileSync(path.join(out, 'catalog-a4-plan.json'), JSON.stringify([1, 6, 12, 18, 24].map(count => ({ id: topic + '-n' + count, grade: 3, topic, types: config.availableTaskTypes, count, taskCounts: Object.fromEntries(config.availableTaskTypes.map(taskType => [taskType, resolveMathTaskCount({ grade: 3, topic, taskType, explicitCount: count })])) })), null, 2))
console.log(`PASS arithmetic1000 AB: ${checked} seeded items and 192 parameter-boundary items; steps, both compensation directions, error probes, complete hundred pairs, difference rule, render and isolation`)
