// User contract: no empty/full counting frames or trivial zero-operand routine exercises.
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateZwanzigerfeldTask } = require('../lib/generators/mathe/zwanzigerfeldGenerator.ts')
const { generateSchuettelboxTask } = require('../lib/generators/mathe/schuettelboxGenerator.ts')
const { generateHunderterfeldPunkteTask, generateHundertertafelTask, generateStellenwertZETask, generateMultiplicationArrayTask, generateEinmaleinsTask } = require('../lib/generators/mathe/klasse2Generator.ts')
const { generateUniversalMathArbeitsblatt, getTopicConfig, generateUniversalTaskWithConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MATH_TOPIC_ROUTES } = require('../lib/curriculum/mathe/mathTopicRoutes.ts')
const original = Math.random, selected = process.argv[2] || 'all'
let checked = 0
function positive(a, b, result, max, label) {
  assert([a, b, result].every(n => Number.isInteger(n) && n > 0 && n <= max), `${label}: nontrivial positive numbers within ${max}: ${a}, ${b}, ${result}`)
  checked++
}
function frames(count) {
  for (const options of [
    { thema: 'Zahlzerlegung & Verliebte Zahlen zur 10', maxNumber: 10 },
    { thema: 'ZR 10', maxNumber: 10 },
    { thema: 'ZR 20', maxNumber: 20 },
    { thema: 'Mit Zehnerübergang', maxNumber: 20 },
    { thema: 'Ohne Zehnerübergang', maxNumber: 20, withoutTransition: true },
  ]) {
    const task = generateZwanzigerfeldTask({ ...options, count })
    assert.equal(task.items.length, count)
    task.items.forEach((item, i) => {
      const capacity = item.isTenFrame ? 10 : 20
      positive(item.num1, item.num2, item.result, capacity, task.title)
      assert(item.num1 < capacity && item.num2 < capacity, 'Neither part may be empty or fill the whole frame')
      assert.equal(item.num1 + item.num2, item.result)
      const shown = item.isVerliebteZahlen ? item.num1 : item.result
      assert(shown > 0 && shown < capacity, `Frame must be neither empty nor full: ${JSON.stringify(item)}`)
      if (/Mit /.test(options.thema)) assert(item.result > 10 && item.num1 < 10 && item.num2 < 10)
      if (options.withoutTransition) assert((item.num1 % 10) + (item.num2 % 10) <= 10)
      assert.equal(task.solutionItems[i], `${item.prefix} ${item.num1} + ${item.num2} = ${item.result}`)
    })
  }
  for (const item of generateHunderterfeldPunkteTask(count).items) {
    assert(item.count > 0 && item.count < 100)
    assert.equal(item.count + item.ergaenzung100, 100)
    assert.equal(item.zehner * 10 + item.einer, item.count); checked++
  }
  for (const item of generateHundertertafelTask(count).items) {
    if (item.type === 'kreuz') assert([item.center, item.top, item.bottom, item.left, item.right].every(n => n > 0 && n < 100))
    else assert((item.num ?? item.solution) > 0 && (item.num ?? item.solution) < 100)
    checked++
  }
  for (const item of generateStellenwertZETask(count).items) { assert(item.num > 0 && item.num < 100); checked++ }
  for (const item of generateMultiplicationArrayTask(count).items) positive(item.rows, item.cols, item.product, 99, 'multiplication point array')
}
function routine(count) {
  const { generateConsistentRechenhaeuser } = require('../lib/rechenhaeuser.ts')
  for (const house of generateConsistentRechenhaeuser(1, 10, undefined, true, true).items) {
    for (const floor of house.floors) positive(floor.left, floor.right, house.roof, 10, 'systematic house')
    assert.equal(house.floors.length, house.roof - 1)
  }
  for (const topic of MATH_TOPIC_ROUTES) {
    const types = topic.types.filter(type => /^(kopfrechnen(?:_k[23])?|schriftlich_(?:addition|subtraktion|multiplikation|division)|einmaleins|einmaleins_kernaufgaben|einmaleins_quadratzahlen|einmaleins_tauschaufgaben|schuettelboxen|aufgabenfamilien|rechenhaeuser)$/.test(type))
    for (const type of types) {
      const task = generateUniversalMathArbeitsblatt({ grade: topic.grade, thema: topic.id, selectedTaskTypes: [type], tasksPerLevel: count }).tasks[0]
      const max = getTopicConfig(topic.grade, topic.id).maxNumber
      for (const [i, item] of task.items.entries()) {
        const label = `${topic.id}/${type}`
        if (typeof item === 'string') {
          const solution = String(task.solutionItems[i])
          const half = solution.match(/Die Hälfte von (\d+) ist (\d+)/)
          if (half) { positive(+half[1], 2, +half[2], max, label); assert.equal(+half[1] / 2, +half[2]); continue }
          const m = solution.match(/\) ([\d.]+) ([+−\-·*:]) ([\d.]+) = ([\d.]+)/)
          assert(m, `Must independently parse arithmetic: ${label}: ${task.solutionItems[i]}`)
          const [a, b, result] = [m[1], m[3], m[4]].map(n => Number(n.replace(/\./g, '')))
          positive(a, b, result, max, label)
          const op = m[2], expected = op === '+' ? a + b : op === '-' || op === '−' ? a - b : op === ':' ? Math.floor(a / b) : a * b
          assert.equal(result, expected)
        } else if (type === 'schuettelboxen') positive(item.leftCount, item.rightCount, item.total, max, label)
        else if (type === 'aufgabenfamilien') positive(item.a, item.b, item.sum, max, label)
        else if (type === 'rechenhaeuser') item.floors.forEach(f => positive(f.left, f.right, item.roof, max, label))
        else if (type.startsWith('einmaleins')) positive(item.rows, item.cols, item.product, max, label)
        else positive(item.num1, item.num2, item.result, max, label)
      }
    }
  }
}
function reasoning(count) {
  const choices = [['k1_zr10_zerlegung', 'zerlegung_entdecken'], ['k1_zr10_plusminus', 'plusminus_entdecken'], ['k1_zr20_ohne_uebergang', 'ohne_uebergang_entdecken'], ['k1_zr20_verdoppeln_halbieren', 'verdoppeln_entdecken'], ['k2_einmaleins_kern', 'einmaleins_entdecken_k2'], ['k2_division_umkehr', 'division_entdecken_k2'], ['k2_zr100_plusminus', 'plusminus_entdecken_k2'], ['k3_zr1000_halbschriftlich', 'plusminus_entdecken_k3']]
  for (const [topic, type] of choices) for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
    const config = { ...getTopicConfig(Number(topic[1]), topic), demandMode: mode }
    const task = generateUniversalMathArbeitsblatt({ grade: config.grade, thema: topic, selectedTaskTypes: [type], tasksPerLevel: count, demandMode: mode }).tasks[0]
    for (const item of task.items) {
      const checkFact = f => positive(f.a, f.b, f.result, 20, type)
      if (type === 'zerlegung_entdecken') {
        positive(item.left, item.right, item.total, 10, type)
        if (item.change) positive(item.left + item.change, item.right - item.change, item.total, 10, type)
        if (item.level === 'AB_III') {
          const pairs = [...task.solutionItems[task.items.indexOf(item)].matchAll(/(\d+) \+ (\d+) = (\d+)/g)].map(m => m.slice(1).map(Number))
          assert.deepEqual(pairs, Array.from({ length: item.total - 1 }, (_, i) => [i + 1, item.total - i - 1, item.total]))
        }
      } else if (type === 'plusminus_entdecken' || type === 'ohne_uebergang_entdecken') {
        checkFact(item)
        for (const example of item.examples || []) {
          checkFact(example)
          if (example.changedA !== undefined) positive(example.changedA, example.changedB, example.changedResult, 10, type)
        }
        if (item.smallA !== undefined) positive(item.smallA, item.b, item.smallResult, 9, type)
      } else if (type === 'verdoppeln_entdecken') {
        assert(item.data.n > 0 && item.data.n <= 10)
        if (item.variant === 'near') assert(item.data.n + item.data.delta > 0)
        for (const n of item.data.examples || []) assert(n > 0)
        checked++
      } else if (type === 'plusminus_entdecken_k2' || type === 'plusminus_entdecken_k3') {
        positive(item.data.a, item.data.b, item.data.result, config.maxNumber, type)
        if (/^all(?:Tens|Hundred)Pairs$/.test(item.variant)) {
          const step = type.endsWith('k2') ? 10 : 100
          const pairs = [...item.solution.matchAll(/(\d+) \+ (\d+) = (\d+)/g)].map(m => m.slice(1).map(Number))
          assert.deepEqual(pairs, Array.from({ length: item.data.total / step - 1 }, (_, i) => [(i + 1) * step, item.data.total - (i + 1) * step, item.data.total]))
        }
      } else positive(item.data.factor, item.data.groups, item.data.product, 100, type)
    }
  }
}
try {
  for (let run = 1; run <= 100; run++) {
    let state = run
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const count of [1, 6, 12, 24]) {
      if (selected === 'all' || selected === 'frames') frames(count)
      if (selected === 'all' || selected === 'routine') routine(count)
      if (selected === 'all' || selected === 'reasoning') reasoning(count)
    }
  }
  // Degenerate RNG and exhausted unique pools must never bypass the rules.
  for (const edge of [0, 1 - Number.EPSILON]) {
    Math.random = () => edge
    if (selected === 'all' || selected === 'frames') frames(24)
    if (selected === 'all' || selected === 'routine') routine(1)
    if (selected === 'all' || selected === 'reasoning') reasoning(6)
  }
} finally { Math.random = original }
console.log(`PASS nontrivial ${selected}: ${checked} checked items/facts; 100 seeds, counts 1/6/12/24, RNG endpoints, grade/topic constraints`)
