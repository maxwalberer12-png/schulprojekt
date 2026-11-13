const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { parseMathDemandMode } = require('../lib/generators/mathe/zerlegungAnforderungsbereiche.ts')
const { DecompositionInvestigationBlock } = require('../components/mathe/DecompositionInvestigation.tsx')
const { updateWorksheet } = require('../lib/worksheetUpdate.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const type = 'zerlegung_entdecken', topic = 'k1_zr10_zerlegung'
const original = Math.random
let checked = 0
const observedChanges = new Set()
try {
  for (let seed = 1; seed <= 200; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
      const task = generateUniversalMathArbeitsblatt({ grade: 1, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
      assert.equal(task.type, type)
      assert.equal(task.items.length, 6)
      assert.equal(task.solutionItems.length, 6)
      if (mode === 'mixed') assert.deepEqual([...new Set(task.items.map(x => x.level))], ['AB_I', 'AB_II', 'AB_III'])
      for (const [index, item] of task.items.entries()) {
        assert.equal(item.left + item.right, item.total)
        assert(item.left > 0 && item.right > 0 && item.total <= 10)
        if (mode !== 'mixed') assert.equal(item.level, mode)
        if (item.level === 'AB_II') {
          assert([1, 2].includes(item.change))
          observedChanges.add(item.change)
          assert(item.right > item.change, 'Moving counters must leave a positive part')
          assert.equal(item.left + item.change + item.right - item.change, item.total)
          assert(task.solutionItems[index].startsWith(`${item.left + item.change} + ${item.right - item.change} = ${item.total}.`))
        }
        if (item.level === 'AB_III') {
          const pairs = [...task.solutionItems[index].matchAll(/(\d+) \+ (\d+) = (\d+)/g)]
          assert.equal(pairs.length, item.total - 1)
          assert.equal(new Set(pairs.map(x => x[1])).size, item.total - 1)
          for (const pair of pairs) assert.equal(Number(pair[1]) + Number(pair[2]), item.total)
          assert(task.solutionItems[index].includes('Andere Reihenfolgen'))
        }
        checked++
      }
      for (const colorMode of ['color', 'bw']) {
        const student = render(React.createElement(DecompositionInvestigationBlock, { task, colorMode }))
        const solution = render(React.createElement(DecompositionInvestigationBlock, { task, isSolution: true, colorMode }))
        assert(!/undefined|NaN|\[object Object\]/.test(student + solution))
        assert(!student.includes('Eine mögliche Reihenfolge'))
        const expectedRows = task.items.filter(x => x.level === 'AB_III').reduce((sum, x) => sum + x.total - 1, 0)
        assert.equal((student.match(/class="text-xl whitespace-nowrap"/g) || []).length, expectedRows, 'Rendered answer rows match all positive pairs')
        if (expectedRows) assert(student.includes('in zwei Zahlen größer als 0'))
        if (task.items.some(x => x.level !== 'AB_I')) assert(student.includes('Platz zum Zeichnen'))
        if (task.items.some(x => x.level === 'AB_III')) assert(solution.includes('Eine mögliche Reihenfolge'))
      }
    }
  }
} finally { Math.random = original }
assert.deepEqual([...observedChanges].sort(), [1, 2], 'AB II must transfer one and two counters across variants')
const defaults = generateUniversalMathArbeitsblatt({ grade: 1, thema: topic })
assert(!defaults.tasks.some(t => t.type === type), 'New block must be explicitly selected')
const sheet = mode => generateUniversalMathArbeitsblatt({ grade: 1, thema: topic, selectedTaskTypes: [type], demandMode: mode })
const cache = new Map()
updateWorksheet(sheet('AB_I'), cache)
assert(updateWorksheet(sheet('AB_III'), cache).tasks[0].items.every(x => x.level === 'AB_III'))
assert.equal(parseMathDemandMode('schwer'), 'mixed')
assert(!getTopicConfig(2, 'k2_zr100_orientierung').availableTaskTypes.includes(type))
assert.throws(() => generateUniversalMathArbeitsblatt({ grade: 2, thema: 'k2_zr100_orientierung', selectedTaskTypes: [type] }), /nur für Klasse 1/)
console.log(`AB checks passed: ${checked} exercises across 200 seeds; arithmetic, completeness, open solutions, rendering and scope`)
