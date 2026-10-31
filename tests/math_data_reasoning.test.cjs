const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original = Math.random, variants = new Set(), topic = 'k1_daten_strichlisten', type = 'daten_entdecken'
let checked = 0
try {
  for (let seed = 1; seed <= 100; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
      const task = gen({ grade: 1, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
      assert.equal(task.type, type); assert.equal(task.items.length, 6); assert.equal(task.solutionItems.length, 6)
      if (mode === 'mixed') assert.deepEqual([...new Set(task.items.map(x => x.level))], ['AB_I', 'AB_II', 'AB_III'])
      for (const [index, item] of task.items.entries()) {
        if (mode !== 'mixed') assert.equal(item.level, mode)
        variants.add(item.variant)
        const { counts, total, change } = item.data
        assert.equal(counts.reduce((a, b) => a + b, 0), total)
        assert(total <= 20); assert(counts.every(n => n >= 1 && n <= 5))
        assert.equal(task.solutionItems[index], item.solution)
        const rawAnswers = item.lines.flat().filter(x => typeof x !== 'string').map(x => x.answer)
        const answers = rawAnswers.map(Number)
        if (item.variant === 'read') assert.deepEqual(answers, [counts[1], total])
        if (item.variant === 'transfer') {
          assert(counts[0] >= change)
          assert.deepEqual(answers, [counts[0] - change, counts[1] + change, total])
          assert.equal(answers[0] + answers[1] + counts[2], total)
        }
        if (item.variant === 'error') { assert.deepEqual(answers, [total]); assert(item.solution.includes(`${counts[2]} Puppen`)) }
        if (item.variant === 'construct') {
          assert.equal(answers.length, 6)
          for (const row of [answers.slice(0, 3), answers.slice(3)]) { assert(row.every(n => n >= 1)); assert.equal(row.reduce((a, b) => a + b), 10) }
          assert.notDeepEqual(answers.slice(0, 3), answers.slice(3))
          assert(item.solution.includes('Andere richtige Verteilungen gelten'))
          assert(item.space >= 144)
        }
        if (item.variant === 'survey') { assert.equal(answers.length, 0); assert(item.space >= 192); assert(item.solution.includes('genau einmal')) }
        if (item.variant === 'certainty') { assert(counts[0] > 0 && counts[1] > 0); assert.deepEqual(rawAnswers, ['möglich', 'sicher', 'unmöglich']); assert(item.lines.flat().filter(x => typeof x !== 'string').every(x => x.width >= 220)) }
        if (item.variant === 'experiment') { assert.equal(answers.length, 0); assert(item.space >= 208); assert(item.prompt.includes('zurück')); assert(item.solution.includes('Keine feste Häufigkeit')); assert(item.solution.includes('insgesamt zehn Einträge')) }
        checked++
      }
      if (seed === 1) for (const colorMode of ['color', 'bw']) {
        const pupil = render(React.createElement(MathReasoningBlock, { task, colorMode }))
        const solution = render(React.createElement(MathReasoningBlock, { task, colorMode, isSolution: true }))
        assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution))
        assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
        assert(!pupil.includes('Andere richtige Verteilungen gelten'))
      }
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 7)
assert.deepEqual(getTopicConfig(1, topic).defaultTaskTypes, ['strichliste_ablesen', 'strichliste_zeichnen', 'strichliste_zaehlen'])
assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 1/)
console.log(`PASS data AB: ${checked} items, independent totals, transfers, open answers, survey criteria and hidden pupil answers`)
