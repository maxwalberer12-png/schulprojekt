// Read-only evidence for the next roadmap topic; no application changes.
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const topic = 'k1_zr10_plusminus', config = getTopicConfig(1, topic)
const existingTypes = config.availableTaskTypes.filter(type => type !== 'plusminus_entdecken')
const dir = path.join(root, 'scratch', 'lehrplan-ab-roadmap', topic)
fs.mkdirSync(dir, { recursive: true })
const summary = { topic, seeds: 20, requestedPerType: 6, types: existingTypes, blocks: 0, items: 0, checkedRelations: 0, zeroOperandInMentalArithmetic: false, instructions: {}, limitations: 'Current version of the four original chips; dedicated AB block is verified separately. Finite sample, no UI/PDF acceptance.' }
const original = Math.random
try {
  for (let run = 1; run <= 20; run++) {
    let state = run
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    const sheet = generateUniversalMathArbeitsblatt({ grade: 1, thema: topic, selectedTaskTypes: existingTypes, tasksPerLevel: 6 })
    assert.equal(sheet.tasks.length, existingTypes.length)
    for (const task of sheet.tasks) {
      summary.blocks++; summary.items += task.items.length
      summary.instructions[task.type] = task.instruction
      assert.equal(task.items.length, 6)
      assert.equal(task.solutionItems.length, 6)
      task.items.forEach((item, index) => {
        if (task.type === 'aufgabenfamilien') {
          assert.equal(item.a + item.b, item.sum)
          assert.equal(item.b + item.a, item.sum)
          assert.equal(item.sum - item.b, item.a)
          assert.equal(item.sum - item.a, item.b)
          assert(item.a >= 0 && item.b >= 0 && item.sum <= 10)
          const expected = `${item.prefix} ${item.a}+${item.b}=${item.sum}, ${item.b}+${item.a}=${item.sum}, ${item.sum}-${item.b}=${item.a}, ${item.sum}-${item.a}=${item.b}`
          assert.equal(task.solutionItems[index], expected)
          summary.checkedRelations += 4
        } else if (task.type === 'kopfrechnen') {
          const match = String(task.solutionItems[index]).match(/\) (\d+) ([+-]) (\d+) = (\d+)$/)
          assert(match, 'Recognised arithmetic format')
          const a = Number(match[1]), b = Number(match[3]), result = Number(match[4])
          assert.equal(match[2] === '+' ? a + b : a - b, result)
          assert([a, b, result].every(n => n >= 0 && n <= 10))
          if (a === 0 || b === 0) summary.zeroOperandInMentalArithmetic = true
          summary.checkedRelations++
        } else if (task.type === 'nachbarzahlen') {
          const match = String(task.solutionItems[index]).match(/\) (\d+) , (\d+) , (\d+)$/)
          assert(match)
          assert.equal(Number(match[1]) + 1, Number(match[2]))
          assert.equal(Number(match[2]) + 1, Number(match[3]))
          assert(Number(match[1]) >= 0 && Number(match[3]) <= 10)
          summary.checkedRelations += 2
        } else if (task.type === 'groesser_kleiner_gleich') {
          const match = String(task.solutionItems[index]).match(/\)\s+(\d+)\s+([<>=])\s+(\d+)$/)
          assert(match, 'Recognised numerical comparison format')
          const a = Number(match[1]), b = Number(match[3])
          assert.equal(match[2], a < b ? '<' : a > b ? '>' : '=')
          assert(a >= 0 && b >= 0 && a <= 10 && b <= 10)
          summary.checkedRelations++
        }
      })
    }
    if (run === 1) fs.writeFileSync(path.join(dir, 'example-current-seed-1.json'), JSON.stringify(sheet, null, 2))
  }
} finally { Math.random = original }
fs.writeFileSync(path.join(dir, 'inventory-current-summary.json'), JSON.stringify(summary, null, 2))
console.log(JSON.stringify(summary, null, 2))
