const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original = Math.random, variants = new Set(), topic = 'k2_zr100_plusminus', type = 'plusminus_entdecken_k2'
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
        const { a, b, result, operation, rounded, wrong, total, change } = item.data
        assert([a, b, result].every(n => n >= 0 && n <= 100))
        assert.equal(operation === '+' ? a + b : a - b, result)
        const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => Number(x.answer))
        if (item.variant === 'add' || item.variant === 'subtract') assert.deepEqual(answers, [result])
        if (item.variant === 'compareWays') { assert(rounded > b && rounded - b < 10); assert(a + rounded <= 100); assert.equal(a + rounded - (rounded - b), result) }
        if (item.variant === 'compareSubtractionWays') { assert(rounded > b && rounded - b < 10); assert(a - rounded >= 0); assert.equal(a - rounded + (rounded - b), result) }
        if (item.variant === 'arithmeticError') { assert.notEqual(wrong, result); assert.deepEqual(answers, [result]); assert(item.solution.includes('nicht sicher')) }
        for (const m of item.solution.matchAll(/(\d+) ([+−]) (\d+) = (\d+)/g)) assert.equal(m[2] === '+' ? +m[1] + +m[3] : +m[1] - +m[3], +m[4])
        if (item.variant === 'allTensPairs') {
          const expected = []
          for (let x = 10; x <= 100; x += 10) for (let y = 10; y <= 100; y += 10) if (x + y === total) expected.push([x, y])
          const actual = [...item.solution.matchAll(/(\d+) \+ (\d+) = (\d+)/g)].map(m => [+m[1], +m[2]])
          assert.deepEqual(actual, expected); assert(actual.every(pair => pair[0] > 0 && pair[1] > 0))
        }
        if (item.variant === 'compensateClaim') { assert(b >= change); assert(a + change <= 100); assert.equal((a + change) + (b - change), result); assert(item.solution.includes('Beispiele allein ersetzen')) }
        checked++
      }
      if (seed === 1) for (const colorMode of ['color', 'bw']) {
        const pupil = render(React.createElement(MathReasoningBlock, { task, colorMode })), solution = render(React.createElement(MathReasoningBlock, { task, colorMode, isSolution: true }))
        assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution)); assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
        assert(!pupil.includes('Alle Aufgaben:'))
      }
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 7)
const config = getTopicConfig(2, topic)
assert.deepEqual(config.defaultTaskTypes, ['halbschriftlich_addition_k2', 'halbschriftlich_subtraktion_k2', 'kopfrechnen_k2'])
assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 2/)
console.log(`PASS arithmetic100 AB: ${checked} items, 7 variants; independent arithmetic, addition/subtraction strategies, error evidence, complete pairs and general compensation`)
