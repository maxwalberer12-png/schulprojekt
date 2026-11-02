// LehrplanPLUS Grundschule Mathematik - Lernbereich 2: Größen und Messen (Klasse 2)
// 2.1 Geldwerte erschließen und anwenden:
// "Die Schülerinnen und Schüler verwenden die Einheiten € und ct, wechseln Beträge, nutzen Kommaschreibweise und berechnen Rückgeld sachgerecht."
//
// TASK-014 Prüfumfang:
// - Ganze Cent intern: Berechnungen ohne Gleitkomma-Rundungsfehler (integer cents).
// - Kommaschreibweise: Formatierung X,YY € mit führender Null bei einstelligen Centbeträgen.
// - Rückgeld & Gleichbeträge: Bezahlt - Preis = Rückgeld, 100 ct = 1,00 €, Invarianz bei Betragserhöhung.
// - Anforderungsbereiche AB I–III: Notation/Größenvergleich (AB I), Rückgeld/Stellenfehler/Einheitenvergleich (AB II), vollständige Warenkörbe & Rückgeldinvarianz (AB III).
// - Unabhängige Cent- und Gleichungsprüfung; SSR in Farbe und S/W.

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original = Math.random, variants = new Set(), topic = 'k2_geld_komma', type = 'geld_entdecken_k2'
const toCents = value => { assert.match(value, /^\d+,\d{2}$/); const [e, c] = value.split(',').map(Number); return 100 * e + c }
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
        const { cents, paid, change, budget, combinations } = item.data
        assert(Number.isInteger(cents) && cents >= 0 && cents <= 10000); assert(paid >= cents && paid <= 10000); assert.equal(cents + change, paid)
        const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => toCents(x.answer))
        if (item.variant === 'notation' || item.variant === 'centError') assert.deepEqual(answers, [cents])
        if (item.variant === 'orderAmounts') { assert.equal(answers.length, 3); assert(answers[0] < answers[1] && answers[1] < answers[2]); assert.equal(answers[2], cents); assert(item.solution.includes('Eurobeträge')) }
        if (item.variant === 'centError') assert(cents % 100 < 10 && cents % 100 > 0)
        if (item.variant === 'change') assert.deepEqual(answers, [paid - cents])
        if (item.variant === 'allBaskets') {
          const expected = []
          for (let pens = 0; pens <= 10; pens++) for (let books = 0; books <= 10; books++) if (pens * 120 + books * 80 === budget) expected.push([pens, books])
          assert.deepEqual(combinations, expected); assert(expected.length > 1)
          for (const pair of expected) assert(item.solution.includes(pair.join(' | ')))
        }
        if (item.variant === 'changeClaim') {
          const amounts = [...item.solution.matchAll(/(\d+,\d{2}) €/g)].map(m => toCents(m[1]))
          assert.equal(amounts.length, 12)
          for (let j = 0; j < 12; j += 6) { assert.equal(amounts[j + 1] - amounts[j], amounts[j + 2]); assert.equal(amounts[j + 4] - amounts[j + 3], amounts[j + 5]); assert.equal(amounts[j + 2], amounts[j + 5]); assert.equal(amounts[j + 3] - amounts[j], 10) }
          assert(item.solution.includes('Beispiele allein ersetzen'))
        }
        checked++
      }
      if (seed === 1) for (const colorMode of ['color', 'bw']) {
        const pupil = render(React.createElement(MathReasoningBlock, { task, colorMode })), solution = render(React.createElement(MathReasoningBlock, { task, colorMode, isSolution: true }))
        assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution)); assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
        assert(!pupil.includes('Alle Möglichkeiten (Stifte'))
      }
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 7)
assert.deepEqual(getTopicConfig(2, topic).defaultTaskTypes, ['geld_komma', 'geld_rueckgeld', 'geld_vergleich_k2'])
assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 2/)
console.log(`PASS money100 AB: ${checked} items; integer cents, leading zero, change, complete baskets and constant difference`)
