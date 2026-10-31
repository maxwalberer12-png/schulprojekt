const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { PlusMinusInvestigationBlock } = require('../components/mathe/PlusMinusInvestigation.tsx')
const { updateWorksheet } = require('../lib/worksheetUpdate.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const type = 'plusminus_entdecken', topic = 'k1_zr10_plusminus'
const original = Math.random, variants = new Set(), claims = new Set(), errors = new Set(), holes = new Set()
const operandHoles = new Set()
const calc = (a, b, op) => op === '+' ? a + b : a - b
let checked = 0, allPairs = 0
try {
  for (let seed = 1; seed <= 200; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) for (const count of [1, 3, 6, 12, 24]) {
      const task = generateUniversalMathArbeitsblatt({ grade: 1, thema: topic, selectedTaskTypes: [type], tasksPerLevel: count, demandMode: mode }).tasks[0]
      assert.equal(task.type, type); assert.equal(task.items.length, count); assert.equal(task.solutionItems.length, count)
      if (mode === 'mixed' && count >= 3) assert.equal(new Set(task.items.map(x => x.level)).size, 3)
      task.items.forEach((item, index) => {
        assert([item.a, item.b, item.result].every(n => Number.isInteger(n) && n >= 0 && n <= 10))
        assert.equal(item.result, calc(item.a, item.b, item.operation))
        if (mode !== 'mixed') assert.equal(item.level, mode)
        variants.add(item.variant)
        if (item.variant === 'routine') {
          holes.add(item.missing)
          if (item.missing !== 'result') operandHoles.add(`${item.operation}:${item.missing}`)
          // Enumerate every candidate to prove the missing value is unique in ZR10.
          const valid = Array.from({ length: 11 }, (_, n) => n).filter(n => calc(item.missing === 'a' ? n : item.a, item.missing === 'b' ? n : item.b, item.operation) === (item.missing === 'result' ? n : item.result))
          assert.deepEqual(valid, [item[item.missing]])
        } else if (item.variant === 'inverse') {
          assert.equal(item.result - item.a, item.b)
          assert(task.solutionItems[index].includes('rückgängig'))
        } else if (item.variant === 'error') {
          assert.notEqual(item.wrongResult, item.result)
          assert(item.wrongResult >= 0 && item.wrongResult <= 10)
          assert.equal(Math.abs(item.wrongResult - item.result), 1)
          errors.add(item.operation)
          assert(task.solutionItems[index].includes('nicht eindeutig'))
        } else if (item.variant === 'compare') {
          assert.equal(item.a + 1 + item.b - 1, item.result)
          assert.equal(item.b + item.a, item.result)
          assert(item.a >= 3 && item.b >= 2)
          assert(task.solutionItems[index].includes('Die Wahl ist offen'))
        } else {
          const truth = item.claimedChange === item.actualChange
          claims.add(`${item.operation}:${truth}`)
          assert(task.solutionItems[index].includes(truth ? 'ist richtig' : 'ist falsch'))
          assert.notDeepEqual(item.examples[0], item.examples[1])
          for (const e of item.examples) {
            assert(Object.values(e).every(n => n >= 0 && n <= 10))
            assert.equal(e.result, calc(e.a, e.b, item.operation))
            assert.equal(e.changedA - e.a, item.change); assert.equal(e.changedB - e.b, item.change)
            assert.equal(e.changedResult, calc(e.changedA, e.changedB, item.operation))
          }
          for (let a = 0; a <= 10 - item.change; a++) for (let b = 0; b <= 10 - item.change; b++) {
            const before = calc(a, b, item.operation), after = calc(a + item.change, b + item.change, item.operation)
            if (before < 0 || before > 10 || after < 0 || after > 10) continue
            assert.equal(after - before, item.actualChange)
            assert.equal(after - before === item.claimedChange, truth); allPairs++
          }
          assert(task.solutionItems[index].includes('Andere richtige Beispiele'))
        }
        checked++
      })
      if (seed === 1) for (const colorMode of ['color', 'bw']) {
        const pupil = render(React.createElement(PlusMinusInvestigationBlock, { task, colorMode }))
        const solution = render(React.createElement(PlusMinusInvestigationBlock, { task, colorMode, isSolution: true }))
        assert(!/undefined|NaN|\[object Object\]/.test(pupil + solution))
        assert(!pupil.includes('Mögliche Beispiele:'))
        if (task.items.some(x => x.variant !== 'routine')) assert(pupil.includes('Platz zum Zeichnen'))
        if (task.items.some(x => x.variant === 'claim')) assert(solution.includes('Mögliche Beispiele:'))
      }
    }
    const mental = generateUniversalMathArbeitsblatt({ grade: 1, thema: topic, selectedTaskTypes: ['kopfrechnen'], tasksPerLevel: 6 }).tasks[0]
    assert(/(?:0 \+ \d+|\d+ \+ 0) =/.test(mental.solutionItems[2]))
    assert(/(\d+) - \1 = 0/.test(mental.solutionItems[3]))
    assert(/\d+ - 0 =/.test(mental.solutionItems[5]))
    for (const solution of mental.solutionItems) {
      const m = solution.match(/\) (\d+) ([+-]) (\d+) = (\d+)/)
      assert(m); assert.equal(calc(+m[1], +m[3], m[2]), +m[4])
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 5); assert.equal(holes.size, 3); assert.equal(errors.size, 2); assert.equal(claims.size, 4)
assert.deepEqual([...operandHoles].sort(), ['+:a', '+:b', '-:a', '-:b'])
assert(!getTopicConfig(1, 'k1_zr10_zerlegung').availableTaskTypes.includes(type))
assert.throws(() => generateUniversalMathArbeitsblatt({ grade: 1, thema: 'k1_zr20_orientierung', selectedTaskTypes: [type] }), /nur für Klasse 1/)
assert(!generateUniversalMathArbeitsblatt({ grade: 1, thema: topic }).tasks.some(t => t.type === type), 'Do not force extra blocks')
const cache = new Map(), sheet = mode => generateUniversalMathArbeitsblatt({ grade: 1, thema: topic, selectedTaskTypes: [type], demandMode: mode })
updateWorksheet(sheet('AB_III'), cache)
assert(updateWorksheet(sheet('AB_I'), cache).tasks[0].items.every(x => x.level === 'AB_I'))
console.log(`Plus/minus AB checks passed: ${checked} items, ${allPairs} exhaustive claim checks; 200 seeds, all modes/counts, zero cases and rendering`)
