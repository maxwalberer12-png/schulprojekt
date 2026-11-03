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
const {formatMoney100}=require('../lib/generators/mathe/money100Reasoning.ts')
for(const [c,expected] of [[0,'0,00'],[1,'0,01'],[9,'0,09'],[10,'0,10'],[99,'0,99'],[100,'1,00'],[105,'1,05'],[999,'9,99'],[10000,'100,00']])assert.equal(formatMoney100(c),expected,'Production formatting at actual cent boundaries')
const original = Math.random, variants = new Set(), topic = 'k2_geld_komma', type = 'geld_entdecken_k2'

// Independent cent oracle (does not call production formatMoney100)
const formatCentOracle = c => {
  assert(Number.isInteger(c) && c >= 0, 'Cents must be non-negative integer')
  const digits = String(c).padStart(3,'0')
  return digits.slice(0,-2)+','+digits.slice(-2)
}
const toCents = value => {
  assert.match(value, /^\d+,\d{2}$/)
  const [e, c] = value.split(',').map(Number)
  return 100 * e + c
}

function decodeEntities(str) {
  return str.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;/g, "'").replace(/&#39;/g, "'")
}

function validateRenderedSolution(html, task) {
  const renderedAnswers = [...html.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].map(m => decodeEntities(m[1].trim()))
  const expectedAnswers = task.items.flatMap(it => it.lines.flat().filter(s => typeof s === 'object').map(s => String(s.answer)))
  assert.equal(renderedAnswers.length, expectedAnswers.length, `Rendered answers count mismatch: got ${renderedAnswers.length}, expected ${expectedAnswers.length}`)
  assert.deepEqual(renderedAnswers, expectedAnswers, 'Rendered answers do not match task items in exact order')

  const rationales = [...html.matchAll(/<p class="(?:text-emerald-800)?">([\s\S]*?)<\/p>/g)].map(m => decodeEntities(m[1].trim()))
  assert.equal(rationales.length, task.items.length, `Rendered rationales count mismatch: got ${rationales.length}, expected ${task.items.length}`)
  for (let i = 0; i < task.items.length; i++) {
    assert.equal(rationales[i], task.items[i].solution, `Solution rationale mismatch at item ${i}`)
  }
}

function validateItem(item, task) {
  const { cents, paid, change, budget, combinations } = item.data
  assert([cents,paid,change].every(n=>Number.isSafeInteger(n)&&n>=0),'Cent metadata must be non-negative safe integers')
  assert(Number.isInteger(cents) && cents >= 0 && cents <= 10000)
  assert(paid >= cents && paid <= 10000)
  assert.equal(cents + change, paid)
  const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => toCents(x.answer))

  if (item.variant === 'notation') {
    assert.deepEqual(answers, [cents])
    assert(item.prompt.startsWith(`Schreibe ${Math.floor(cents/100)} € und ${cents%100} ct`),'Notation prompt must match amount')
    const expectedStr = formatCentOracle(cents)
    assert(item.solution.includes(`${Math.floor(cents / 100)} € ${cents % 100} ct = ${expectedStr} €`), 'Notation: exakte Gleichung')
    assert(item.solution.includes('zwei Centstellen'), 'Notation: Begründung zwei Centstellen')
  } else if (item.variant === 'orderAmounts') {
    assert.equal(answers.length, 3)
    assert(answers[0] < answers[1] && answers[1] < answers[2], 'OrderAmounts: strikt aufsteigend')
    assert.equal(answers[2], cents)
    const given=[...item.prompt.matchAll(/(\d+,\d{2}) €/g)].map(m=>toCents(m[1])).sort((a,b)=>a-b)
    assert.deepEqual(answers,given,'Ordered answers must be exactly the given amounts')
    assert(item.solution.includes(`${formatCentOracle(answers[0])} € < ${formatCentOracle(answers[1])} € < ${formatCentOracle(answers[2])} €`), 'OrderAmounts: geordnete Kette')
    assert(item.solution.includes('Zuerst vergleicht man die vollen Eurobeträge'), 'OrderAmounts: Begründung Euro vor Cent')
  } else if (item.variant === 'change') {
    assert.deepEqual(answers, [paid - cents])
    assert.deepEqual([...item.prompt.matchAll(/(\d+,\d{2}) €/g)].map(m=>toCents(m[1])),[cents,paid],'Change prompt must match price and payment')
    const pStr = formatCentOracle(paid), cStr = formatCentOracle(cents), diffStr = formatCentOracle(paid - cents)
    assert(item.solution.includes(`${pStr} € − ${cStr} € = ${diffStr} €`), 'Change: Differenzgleichung')
    assert(item.solution.includes(`Probe: ${cStr} € + ${diffStr} € = ${pStr} €`), 'Change: Ergänzungsprobe')
  } else if (item.variant === 'centError') {
    assert.deepEqual(answers, [cents])
    assert(cents % 100 < 10 && cents % 100 > 0, 'CentError: einstellige Centstelle gefordert')
    const corrStr = formatCentOracle(cents)
    assert(item.solution.includes(`Richtig: ${corrStr} €`), 'CentError: korrekter Betrag')
    assert(item.solution.includes('Die 0 an der Zehnercentstelle darf nicht fehlen'), 'CentError: Zehnercent-Erklärung')
  } else if (item.variant === 'compareUnits') {
    assert.equal(answers.length, 0, 'CompareUnits: keine inline blanks, offene Begründung')
    const euroStr = formatCentOracle(cents)
    assert(item.solution.includes(`Beide sind gleich teuer: ${euroStr} € = ${cents} ct`), 'CompareUnits: Gleichheit beider Angaben')
    assert(item.solution.includes('1 € = 100 ct'), 'CompareUnits: Umrechnungsgrundsatz')
  } else if (item.variant === 'allBaskets') {
    const expected = []
    for (let pens = 0; pens * 120 <= budget; pens++) {
      const remainder=budget-pens*120
      if(remainder%80===0)expected.push([pens,remainder/80])
    }
    const sorted=pairs=>pairs.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])
    assert(Number.isSafeInteger(budget)&&budget>=0)
    assert.deepEqual(sorted(combinations), sorted(expected), 'AllBaskets: combinations mismatch')
    assert.deepEqual([...item.prompt.matchAll(/(\d+,\d{2}) €/g)].map(m=>toCents(m[1])),[120,80,budget],'Basket prompt must state the verified prices and budget')
    const printed=[...item.solution.matchAll(/(\d+) \| (\d+)/g)].map(m=>[+m[1],+m[2]])
    assert.deepEqual(sorted(printed),sorted(expected),'AllBaskets: printed table must be exact and complete')
    assert(expected.length > 1, 'AllBaskets: mindestens 2 Kombinationen')
    assert(item.solution.includes(`120 · Stifte + 80 · Hefte = ${budget}`), 'AllBaskets: Invarianzgleichung in Cent')
    for (const pair of expected) assert(item.solution.includes(pair.join(' | ')))
  } else if (item.variant === 'changeClaim') {
    const amounts = [...item.solution.matchAll(/(\d+,\d{2}) €/g)].map(m => toCents(m[1]))
    assert.equal(amounts.length, 12)
    for (let j = 0; j < 12; j += 6) {
      assert.equal(amounts[j + 1] - amounts[j], amounts[j + 2], 'ChangeClaim: Rueckgeld Beispiel 1')
      assert.equal(amounts[j + 4] - amounts[j + 3], amounts[j + 5], 'ChangeClaim: Rueckgeld Beispiel 2')
      assert.equal(amounts[j + 2], amounts[j + 5], 'ChangeClaim: Invarianz Rueckgeld')
      assert.equal(amounts[j + 3] - amounts[j], 10, 'ChangeClaim: Preis +10ct')
      assert.equal(amounts[j + 4] - amounts[j + 1], 10, 'ChangeClaim: Bezahlt +10ct')
    }
    assert(item.solution.startsWith('Die Regel gilt.'), 'ChangeClaim: Urteil bestätigt')
    assert(item.solution.includes('ihr Abstand bleibt gleich'), 'ChangeClaim: Begründung konstante Differenz')
    assert(item.solution.includes('Beispiele allein ersetzen die allgemeine Begründung nicht'), 'ChangeClaim: methodische Schranke')
  }
}

const capturedSamples = {}
let sampleTask = null, sampleHtml = null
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
        validateItem(item, task)
        if (!capturedSamples[item.variant]) {
          capturedSamples[item.variant] = JSON.parse(JSON.stringify(item))
        }
        checked++
      }
      if (seed === 1) {
        if(!sampleTask) {
          sampleTask = JSON.parse(JSON.stringify(task))
          sampleHtml = render(React.createElement(MathReasoningBlock, { task, colorMode: 'color', isSolution: true }))
        }
        for (const colorMode of ['color', 'bw']) {
          const pupil = render(React.createElement(MathReasoningBlock, { task, colorMode })), solution = render(React.createElement(MathReasoningBlock, { task, colorMode, isSolution: true }))
          assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution))
          assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
          validateRenderedSolution(solution,task)
          assert(!pupil.includes('Alle Möglichkeiten (Stifte'))
        }
      }
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 7)
for(const v of ['notation','orderAmounts','change','centError','compareUnits','allBaskets','changeClaim'])assert(capturedSamples[v],`Mandatory actual variant sample missing: ${v}`)
assert.deepEqual(getTopicConfig(2, topic).defaultTaskTypes, ['geld_komma', 'geld_rueckgeld', 'geld_vergleich_k2'])
assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 2/)

// SSR and Semantic negative assertion harness
{
  assert(sampleTask && sampleHtml, 'Sample task and rendered HTML must exist')
  validateRenderedSolution(sampleHtml, sampleTask)

  // 1. Solution text corruption
  const corruptRationale=sampleHtml.replace(/(<p class="text-emerald-800">)[\s\S]*?(<\/p>)/,'$1SENTINEL$2')
  assert.notEqual(corruptRationale,sampleHtml)
  assert.throws(()=>validateRenderedSolution(corruptRationale,sampleTask),/Solution rationale mismatch/)

  // 2. Rendered answer removed
  const htmlRemovedAnswer = sampleHtml.replace(/<span data-reasoning-blank="true"[^>]*>(.*?)<\/span>/, '')
  assert.notEqual(htmlRemovedAnswer, sampleHtml)
  assert.throws(() => validateRenderedSolution(htmlRemovedAnswer, sampleTask), /Rendered answers count mismatch/)

  // 3. Rendered answer value corrupted
  const htmlCorruptAnswer = sampleHtml.replace(/(data-reasoning-blank="true"[^>]*>)(.*?)(<\/span>)/, '$1SENTINEL$3')
  assert.notEqual(htmlCorruptAnswer, sampleHtml)
  assert.throws(() => validateRenderedSolution(htmlCorruptAnswer, sampleTask), /Rendered answers do not match/)

  // 4. Semantic negative checks through validateItem using captured real variant fixtures
  // 4a. Notation corrupted equation
  const badNotation = JSON.parse(JSON.stringify(capturedSamples.notation))
  badNotation.solution = badNotation.solution.replace(/= \d+,\d{2} €/, '= 99,99 €')
  assert.notDeepEqual(badNotation,capturedSamples.notation,'Mutation must change actual output')
  assert.throws(() => validateItem(badNotation, sampleTask), /Notation: exakte Gleichung/)

  // 4b. OrderAmounts non-ascending answer
  const badOrder = JSON.parse(JSON.stringify(capturedSamples.orderAmounts))
  badOrder.lines[0][1].answer = '50,00'
  badOrder.lines[0][3].answer = '10,00'
  assert.notDeepEqual(badOrder,capturedSamples.orderAmounts,'Mutation must change actual output')
  assert.throws(() => validateItem(badOrder, sampleTask), /OrderAmounts: strikt aufsteigend/)

  // 4c. Change probe failure
  const badChange = JSON.parse(JSON.stringify(capturedSamples.change))
  badChange.solution = badChange.solution.replace(/Probe: [^.]+\./, 'Probe: falsch.')
  assert.notDeepEqual(badChange,capturedSamples.change,'Mutation must change actual output')
  assert.throws(() => validateItem(badChange, sampleTask), /Change: Ergänzungsprobe/)

  // 4d. CentError missing zero warning
  const badCentError = JSON.parse(JSON.stringify(capturedSamples.centError))
  badCentError.solution = badCentError.solution.replace('Die 0 an der Zehnercentstelle darf nicht fehlen', 'Alles in Ordnung')
  assert.notDeepEqual(badCentError,capturedSamples.centError,'Mutation must change actual output')
  assert.throws(() => validateItem(badCentError, sampleTask), /CentError: Zehnercent-Erklärung/)

  // 4e. CompareUnits broken equality
  const badCompare = JSON.parse(JSON.stringify(capturedSamples.compareUnits))
  badCompare.solution = badCompare.solution.replace('1 € = 100 ct', '1 € = 10 ct')
  assert.notDeepEqual(badCompare,capturedSamples.compareUnits,'Mutation must change actual output')
  assert.throws(() => validateItem(badCompare, sampleTask), /CompareUnits: Umrechnungsgrundsatz/)

  // 4f. AllBaskets broken combinations list
  const badBaskets = JSON.parse(JSON.stringify(capturedSamples.allBaskets))
  badBaskets.data.combinations = [[0, 0]]
  assert.notDeepEqual(badBaskets,capturedSamples.allBaskets,'Mutation must change actual output')
  assert.throws(() => validateItem(badBaskets, sampleTask), /AllBaskets: combinations mismatch/)

  // 4g. ChangeClaim inverted verdict
  const badClaim = JSON.parse(JSON.stringify(capturedSamples.changeClaim))
  badClaim.solution = badClaim.solution.replace('Die Regel gilt.', 'Die Regel gilt nicht.')
  assert.notDeepEqual(badClaim,capturedSamples.changeClaim,'Mutation must change actual output')
  assert.throws(() => validateItem(badClaim, sampleTask), /ChangeClaim: Urteil bestätigt/)
}
const fractional=JSON.parse(JSON.stringify(capturedSamples.notation))
fractional.data.cents+=0.5;fractional.data.change-=0.5
assert(fractional.data.cents<10000&&fractional.data.change>=0&&fractional.data.cents+fractional.data.change===fractional.data.paid)
assert.throws(()=>validateItem(fractional,sampleTask),/Cent metadata must be non-negative safe integers/)
const extraBasket=JSON.parse(JSON.stringify(capturedSamples.allBaskets))
extraBasket.solution=extraBasket.solution.replace(/(\d+ \| \d+)/,'$1; 99 | 99')
assert.notEqual(extraBasket.solution,capturedSamples.allBaskets.solution)
assert.throws(()=>validateItem(extraBasket,sampleTask),/printed table must be exact and complete/)
console.log(`PASS money100 AB: ${checked} items; integer cents, leading zero, change, complete baskets, SSR and semantic guards verified`)
