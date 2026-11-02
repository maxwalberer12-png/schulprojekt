// LehrplanPLUS Grundschule Mathematik - Lernbereich 1: Zahlen und Operationen (Klasse 2)
// 1.3 Multiplikation und Division verstehen und anwenden:
// "Die Schülerinnen und Schüler nutzen Kernaufgaben (mit 1, 2, 5, 10) und Quadratzahlaufgaben zum Ableiten weiterer Aufgaben, verstehen Umkehrungen und führen Divisionen mit und ohne Rest durch."
//
// TASK-013 Prüfumfang:
// - Kern-/Umkehr-/Tauschaufgaben: 2er-, 5er-, 10er-Reihen und Ableitung nicht-Kernaufgaben (+/- Gruppen, Quadrate).
// - Division & Rest: Ausschluss Division durch Null, Restbedingung 0 < Rest < Divisor, Dividend = Divisor * Quotient + Rest.
// - Anforderungsbereiche AB I–III: Grundrechenarten/Nullprodukt (AB I), Ableitungen/Fehlersuche/Rest (AB II), alle Aufgaben mit Zielwert & Verdopplungsregeln (AB III).
// - Unabhängige Lösungs- und Gleichungsprüfung; SSR in Farbe und S/W.

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original = Math.random, variants = new Set(), zero = new Set(), derivedRows = new Set(), derivationKinds = new Set()
let checked = 0
try {
  for (let seed = 1; seed <= 100; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const [topic, type, division] of [['k2_einmaleins_kern', 'einmaleins_entdecken_k2', false], ['k2_division_umkehr', 'division_entdecken_k2', true]]) {
      for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
        const task = gen({ grade: 2, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
        assert.equal(task.type, type); assert.equal(task.items.length, 6)
        if (mode === 'mixed') assert.deepEqual([...new Set(task.items.map(x => x.level))], ['AB_I', 'AB_II', 'AB_III'])
        for (const [index, item] of task.items.entries()) {
          variants.add(item.variant); if (mode !== 'mixed') assert.equal(item.level, mode)
          assert.equal(task.solutionItems[index], item.solution)
          const { factor, groups, product, wrong, target, remainder, dividend } = item.data
          assert(factor >= 1 && factor <= 10 && groups >= 0 && groups <= 10); assert.equal(factor * groups, product); assert(product <= 100)
          if (!division && item.variant!=='deriveFromCore') assert([2, 5, 10].includes(factor))
          const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => Number(x.answer))
          if (item.variant === 'multiply' || item.variant === 'derive') assert.deepEqual(answers, [product])
          if(item.variant==='deriveFromCore') {
            const {baseFactor,correctionFactor,subtract,square}=item.data
            derivationKinds.add(square?'square':subtract?'subtract':'add');if(!square)derivedRows.add(factor)
            assert.equal(factor,baseFactor+(subtract?-correctionFactor:correctionFactor));assert.deepEqual(answers,[product])
            if(square)assert.equal(baseFactor,groups)
            else {assert([1,2,5,10].includes(baseFactor));assert([1,2,5,10].includes(correctionFactor));assert([3,4,6,7,8,9].includes(factor))}
            assert(item.prompt.includes('ohne neu abzuzählen'));assert(item.solution.includes('Plättchen'))
          }
          if (item.variant === 'divide' || item.variant === 'inverse') assert.deepEqual(answers, [product / factor])
          if (product === 0) zero.add(type)
          if (item.variant === 'multiplicativeError') { assert.notEqual(wrong, division ? product / factor : product); assert.deepEqual(answers, [division ? product / factor : product]) }
          if (item.variant === 'remainder') { assert.deepEqual(answers, [Math.floor(dividend / factor), dividend % factor]); assert(remainder > 0 && remainder < factor); assert(dividend <= 100) }
          if (item.variant === 'allFacts') {
            const expected = []
            for (let a = division ? 1 : 0; a <= 10; a++) for (let b = 0; b <= 10; b++) if (a * b === target && (division || [2, 5, 10].includes(a))) expected.push([a, b])
            const actual = division ? [...item.solution.matchAll(/\d+ : (\d+) = (\d+)/g)].map(m => [+m[1], +m[2]]) : [...item.solution.matchAll(/(\d+) · (\d+) = \d+/g)].map(m => [+m[1], +m[2]])
            assert.deepEqual(actual, expected); assert(actual.length > 0)
          }
          if (item.variant === 'doubleClaim') {
            const equations = [...item.solution.matchAll(/(\d+) ([·:]) (\d+) = (\d+)/g)]
            assert.equal(equations.length, 4)
            for (const e of equations) { assert(+e[3] > 0); assert.equal(e[2] === '·' ? +e[1] * +e[3] : +e[1] / +e[3], +e[4]) }
            for (let j = 0; j < 4; j += 2) assert.equal(+equations[j + 1][4], +equations[j][4] * (division ? 1 : 2))
            assert(item.solution.includes('Beispiele allein ersetzen'))
          }
          checked++
        }
        if (seed === 1) for (const colorMode of ['color', 'bw']) {
          const pupil = render(React.createElement(MathReasoningBlock, { task, colorMode })), solution = render(React.createElement(MathReasoningBlock, { task, colorMode, isSolution: true }))
          assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution)); assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
          assert(!pupil.includes('Alle Aufgaben:'))
        }
      }
      assert(!getTopicConfig(2, topic).defaultTaskTypes.includes(type))
      assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 2/)
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 9); assert.equal(zero.size, 2)
assert.deepEqual([...derivedRows].sort((a,b)=>a-b),[3,4,6,7,8,9]);assert.equal(derivationKinds.size,3)
const kernConfig=getTopicConfig(2,'k2_einmaleins_kern');assert(kernConfig.availableTaskTypes.includes('einmaleins_quadratzahlen'))
const squares=gen({grade:2,thema:'k2_einmaleins_kern',selectedTaskTypes:['einmaleins_quadratzahlen'],tasksPerLevel:6}).tasks[0]
assert.equal(squares.items.length,6);for(const item of squares.items){assert.equal(item.rows,item.cols);assert.equal(item.product,item.rows**2)}
console.log(`PASS multiplicative AB: ${checked} items; core rows, zero, inverse relations, remainder bounds, complete facts and justified rules`)
