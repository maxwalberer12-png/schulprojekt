const assert = require('node:assert/strict')
const fs = require('node:fs')
const Module = require('node:module')
const path = require('node:path')
const ts = require('typescript')
const root = path.resolve(__dirname, '..')
const resolve = Module._resolveFilename
Module._resolveFilename = function (name, ...args) {
  return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args)
}
require.extensions['.ts'] = (module, filename) => module._compile(
  ts.transpileModule(fs.readFileSync(filename, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS } }).outputText, filename)

const { generateUniversalMathArbeitsblatt: generate } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { updateWorksheet } = require('../lib/worksheetUpdate.ts')
const { mathTaskDemandLevel, readMathTaskDemandPlans } = require('../lib/mathTaskDemandPlan.ts')
const { generateMixedMathWorksheet } = require('../lib/mathTopicWorksheet.ts')
const options = { grade: 1, thema: 'k1_zr10_zerlegung', selectedTaskTypes: ['schuettelboxen', 'rechenhaeuser'] }
const initial = ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III']
const revised = initial.map((level, index) => index === 1 ? 'AB_II' : level)
const withPlan = plan => ({ ...options, taskDemandPlans: { schuettelboxen: plan } })

const saveRandom = Math.random
let seed = 261214
Math.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296
try {
  assert.deepEqual(readMathTaskDemandPlans('{"schuettelboxen":["AB_III"],"invalid":["mixed"]}'), { schuettelboxen: ['AB_III'] })
  assert(generate(options).tasks[0].items.every(item => !mathTaskDemandLevel(item)))
  const cache = new Map()
  const first = updateWorksheet(generate(withPlan(initial)), cache)
  const edited = updateWorksheet(generate(withPlan(revised)), cache)
  assert.deepEqual(first.tasks[0].items.map(mathTaskDemandLevel), initial)
  assert.deepEqual(edited.tasks[0].items.map(mathTaskDemandLevel), revised)
  for (const [index, item] of first.tasks[0].items.entries()) {
    if (index === 1) continue
    assert.deepEqual(edited.tasks[0].items[index], item)
    assert.equal(edited.tasks[0].solutionItems[index], first.tasks[0].solutionItems[index])
  }
  assert.deepEqual(edited.tasks[1], first.tasks[1])
  const item = edited.tasks[0].items[1]
  assert(edited.tasks[0].solutionItems[1].startsWith(`${item.left + item.change} + ${item.right - item.change} = ${item.total}`))
  const only = generate(withPlan(['AB_III'])).tasks[0]
  assert.equal(only.items.length, 1)
  assert.equal(mathTaskDemandLevel(only.items[0]), 'AB_III')
  const total = only.items[0].total
  for (let left = 0; left <= total; left++) assert(only.solutionItems[0].includes(`${left} + ${total - left} = ${total}`))
  const topics = new Map()
  const mixed = generateMixedMathWorksheet([withPlan(initial)], topics)
  const mixedEdited = generateMixedMathWorksheet([withPlan(revised)], topics)
  assert.deepEqual(mixedEdited.tasks[0].items.slice(2), mixed.tasks[0].items.slice(2))
  assert.deepEqual(mixedEdited.tasks[0].items.map(mathTaskDemandLevel), revised)
  const arithmetic = { grade: 1, thema: 'k1_zr10_plusminus', selectedTaskTypes: ['kopfrechnen'] }
  const arithmeticCache = new Map()
  const planArithmetic = plan => updateWorksheet(generate({ ...arithmetic, taskDemandPlans: { kopfrechnen: plan } }), arithmeticCache).tasks[0]
  const a = planArithmetic(initial)
  const b = planArithmetic(revised)
  assert.equal(a.type, 'kopfrechnen')
  assert.deepEqual(a.items.map(mathTaskDemandLevel), initial)
  assert.equal(a.items[5].variant, 'neighbor')
  assert.equal(a.items[5].a - (a.items[5].b + 1), a.items[5].result - 1)
  const claims = planArithmetic(['AB_III', 'AB_III', 'AB_III', 'AB_III']).items
  assert.deepEqual(claims.map(item => Boolean(item.discoverRule)), [false, true, false, true])
  assert.deepEqual(claims.map(item => item.operation), ['+', '+', '-', '-'])
  assert.deepEqual(b.items.map(mathTaskDemandLevel), revised)
  assert.equal(b.items[1].variant, 'inverse')
  assert.equal(b.items[1].a + b.items[1].b, b.items[1].result)
  assert.deepEqual(a.items.slice(2), b.items.slice(2))
  assert.deepEqual(a.solutionItems.slice(2), b.solutionItems.slice(2))
  assert(generate(arithmetic).tasks[0].items.every(item => !mathTaskDemandLevel(item)))
  for (const type of ['groesser_kleiner_gleich', 'nachbarzahlen', 'aufgabenfamilien']) {
    const make = plan => generate({ ...arithmetic, selectedTaskTypes: [type], taskDemandPlans: { [type]: plan } }).tasks[0]
    for (let seedRun = 0; seedRun < 24; seedRun++) {
      const task = make(['AB_I', 'AB_II', 'AB_III'])
      assert.deepEqual(task.items.map(mathTaskDemandLevel), ['AB_I', 'AB_II', 'AB_III'])
      assert(task.items[0].routineItem !== undefined)
      const [, link, explore] = task.items
      assert(link.lines.some(line => line.includes('□')))
      assert(explore.lines.some(line => line.includes('□')))
      assert.equal(explore.solvedLines.length, type === 'aufgabenfamilien' ? 6 : type === 'nachbarzahlen' ? 3 : 1)
      for (const item of [link, explore]) {
        for (const text of item.solvedLines) {
          const parts = text.match(/^(\d+) ([+−<]) (\d+)(?: = (\d+))?$/)
          if (!parts) continue
          const [, a, operation, b, result] = parts
          if (operation === '<') assert(Number(a) < Number(b))
          else assert.equal(operation === '+' ? Number(a) + Number(b) : Number(a) - Number(b), Number(result))
        }
      }
    }
  }
  const orientation = generate({ ...options, thema: 'k1_zr20_orientierung',
    selectedTaskTypes: ['nachbarzahlen', 'groesser_kleiner_gleich', 'zahlenstrahl_20'],
    taskDemandPlans: Object.fromEntries(['nachbarzahlen', 'groesser_kleiner_gleich', 'zahlenstrahl_20']
      .map(type => [type, ['AB_I', 'AB_II', 'AB_III']])) })
  for (const task of orientation.tasks) assert.deepEqual(task.items.map(mathTaskDemandLevel), ['AB_I', 'AB_II', 'AB_III'])
  const line = orientation.tasks[2].items[1]
  assert.equal(orientation.tasks[0].items[2].lines.length,3)
  assert.equal(orientation.tasks[1].items[2].lines.join('').split('□').length-1,3)
  assert.equal(line.numberLine.filter(value => value === null).length, 1)
  assert.equal(line.solvedNumberLine[2], (line.numberLine[0] + line.numberLine[4]) / 2)
  const methods = ['schuettelboxen', 'rechenhaeuser', 'rechendreiecke', 'zahlenmauern', 'zwanzigerfeld', 'kopfrechnen']
  for (const type of methods) {
    const make = plan => generate({ ...options, selectedTaskTypes: [type], taskDemandPlans: { [type]: plan } }).tasks[0]
    for (let i = 0; i < 30; i++) {
      const task = make(['AB_I', 'AB_II', 'AB_III', 'AB_III'])
      assert.deepEqual(task.items.map(mathTaskDemandLevel), ['AB_I', 'AB_II', 'AB_III', 'AB_III'], type)
      assert(task.solutionItems.every(answer => typeof answer === 'string' && answer.trim()), type)
      const diagrams = task.items.slice(1).flatMap(item => item.answers ?? [])
      for (const item of task.items.slice(2)) {
        if (type === 'rechenhaeuser') {
          const roof = item.answers[0][0]
          assert.deepEqual(item.answers.flatMap(house => house.filter((_, j) => j % 2 === 1)),
            Array.from({ length: roof + 1 }, (_, left) => left))
        } else if (type === 'zahlenmauern') {
          const top = item.answers[0][5]
          assert.deepEqual(item.answers.map(wall => wall[0]), Array.from({ length: top - 1 }, (_, left) => left))
          assert(item.answers.every(wall => wall[1] === 1 && wall[5] === top))
        } else if (type === 'zwanzigerfeld') {
          assert.deepEqual(item.answers.map(field => field[0]), [6, 7, 8, 9, 10])
        }
      }
      for (const numbers of diagrams) {
        assert(numbers.every(n => Number.isInteger(n) && n >= 0 && n <= 10), type)
        const [a,b,c,d,e,f] = numbers
        if (type === 'rechenhaeuser') {
          for (let j = 1; j < numbers.length; j += 2) assert.equal(numbers[j] + numbers[j + 1], a)
        } else if (type === 'rechendreiecke') {
          assert.deepEqual([d,e,f], [a + b, b + c, c + a])
        } else if (type === 'zahlenmauern') {
          assert.deepEqual([d,e,f], [a + b, b + c, a + 2 * b + c])
        } else if (type === 'zwanzigerfeld') assert.equal(a + b, 10)
      }
    }
    const max = make(Array(24).fill('AB_I'))
    assert(max.items.every((item, index) => !('routineItem' in item) || item.routineItem !== undefined), type)
  }
} finally {
  Math.random = saveRandom
}
console.log('PASS Schüttelboxen: 4/2/1, Einzelwechsel mit stabilen Nachbarn, AB III allein, vollständige Lösungen und Themen-Cache')
