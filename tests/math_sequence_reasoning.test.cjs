// LehrplanPLUS Grundschule Mathematik - Lernbereich 1: Zahlen und Operationen (Klasse 2)
// 1.1 Zahlen strukturieren und Zahlbeziehungen verstehen:
// "Die Schülerinnen und Schüler orientieren sich im Zahlenraum bis 100, erfassen Nachbarbeziehungen und setzen Zahlenfolgen fort."
//
// TASK-012 Prüfumfang:
// - ZR100 & Randzahlen: Vollständige Randwertprüfung (Grenzen 0 und 100) bei Vorgänger/Nachfolger.
// - Eindeutige Folgenregeln & Fehlersuche: Vorwärts-/Rückwärtsschritte (2, 5, 10), Einzelpositionskorrektur.
// - Anforderungsbereiche AB I–III: Nachbarzahlen/Folgen (AB I), Fehlererkennung & Paritätsbegründung gerade+ungerade (AB II), alternative Bildungsregeln & vollständige Zielzahlsuche (AB III).
// - Unabhängige Lösungsprüfung und SSR-Verifikation in Farbe und S/W.

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { isCompositeSingleMathTask } = require('../lib/mathWorksheetPagination.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original = Math.random, variants = new Set(), neighbours = new Set(), topic = 'k2_zahlenfolgen_zahlenstrahl', type = 'zahlenfolgen_entdecken_k2'
let checked = 0
try {
  for (let seed = 1; seed <= 100; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
      const task = gen({ grade: 2, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
      assert.equal(task.type, type); assert.equal(task.items.length, 6)
      assert.equal(isCompositeSingleMathTask(task), false, 'Independent investigations must split even when instructions mention a number line')
      if (mode === 'mixed') assert.deepEqual([...new Set(task.items.map(x => x.level))], ['AB_I', 'AB_II', 'AB_III'])
      for (const [index, item] of task.items.entries()) {
        variants.add(item.variant); if (mode !== 'mixed') assert.equal(item.level, mode)
        assert.equal(task.solutionItems[index], item.solution)
        const { start, step, sequence, wrong } = item.data
        const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => Number(x.answer))
        assert(start >= 0 && start <= 100)
        if (item.variant === 'neighbours') { assert.deepEqual(answers, [start - 1, start + 1]); answers.forEach(n => neighbours.add(n)); assert(answers.every(n => n >= 0 && n <= 100)) }
        if (sequence) {
          assert.equal(sequence.length, 5); assert(sequence.every(n => n >= 0 && n <= 100))
          for (let j = 1; j < 5; j++) assert.equal(Math.abs(sequence[j] - sequence[j - 1]), step)
          if (item.variant === 'continue' || item.variant === 'backwardSequence') assert.deepEqual(answers, sequence.slice(3))
          if (item.variant === 'sequenceError') { assert.deepEqual(answers, [sequence[2]]); assert.equal(wrong.filter((n, j) => n !== sequence[j]).length, 1) }
        }
        if (item.variant === 'parityRelation') {
          const { even, odd } = item.data
          assert.deepEqual(answers, [even + odd]); assert(item.solution.includes('ungerade')); assert(item.solution.includes('Plättchen'))
        }
        if (item.variant === 'ownRules') {
          const exampleLists = [...item.solution.matchAll(/: ((?:\d+, ){5}\d+)/g)].map(m => m[1].split(', ').map(Number))
          assert.equal(exampleLists.length, 2)
          for (const list of exampleLists) { assert.equal(list[0], start); assert.equal(list[1], 2 * start); assert(list.every(n => n >= 0 && n <= 100)) }
          assert.notDeepEqual(exampleLists[0], exampleLists[1]); assert(item.solution.includes('Andere zwei verschiedene'))
        }
        if (item.variant === 'allTargets') {
          let positions = new Set([start])
          for (let k = 0; k < 3; k++) positions = new Set([...positions].flatMap(n => [n + 1, n + 10]))
          const expected = [...positions].sort((a, b) => a - b)
          const actual = item.solution.split('. Geordnet')[0].match(/\d+/g).map(Number)
          assert.deepEqual(actual, expected); assert.equal(actual.length, 4); assert(actual.every(n => n <= 100))
        }
        checked++
      }
      if (seed === 1) for (const colorMode of ['color', 'bw']) {
        const pupil = render(React.createElement(MathReasoningBlock, { task, colorMode })), solution = render(React.createElement(MathReasoningBlock, { task, colorMode, isSolution: true }))
        assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution)); assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
        assert(!pupil.includes('Alle Zielzahlen:'))
      }
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 7); assert(neighbours.has(0) && neighbours.has(100))
assert.deepEqual(getTopicConfig(2, topic).defaultTaskTypes, ['zahlenfolgen', 'nachbarzahlen_k2', 'groesser_kleiner_gleich'])
assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 2/)
console.log(`PASS sequences AB: ${checked} items; boundaries 0/100, steps, single errors, alternative rules and exhaustive target search`)
