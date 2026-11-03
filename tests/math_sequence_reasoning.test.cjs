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
const samples = new Map(), forwardSteps = new Set(), backwardSteps = new Set()

function validateRenderedSolution(html, task) {
  const decode = s => s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#x27;|&#39;/g,"'")
  const actual = [...html.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].map(m=>decode(m[1]))
  const expected = task.items.flatMap(it=>it.lines.flat().filter(x=>typeof x!=='string').map(x=>String(x.answer)))
  assert.deepEqual(actual, expected, 'Rendered answers must match exact order and values')
  const rationales = [...html.matchAll(/<p class="(?:text-emerald-800)?">([\s\S]*?)<\/p>/g)].map(m=>decode(m[1]))
  assert.deepEqual(rationales, task.items.map(it=>it.solution), 'Rendered rationales must be complete')
}

function validateSequenceItem(item, task, index) {
  variants.add(item.variant)
  if (!samples.has(item.variant)) samples.set(item.variant, JSON.parse(JSON.stringify(item)))
  if (item.variant === 'continue') forwardSteps.add(item.data.step)
  if (item.variant === 'backwardSequence') backwardSteps.add(item.data.step)
  assert.equal(task.solutionItems[index], item.solution, 'Paired solution text must match item')
  const { start, step, sequence, wrong } = item.data
  const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => Number(x.answer))
  assert(start >= 0 && start <= 100)
  if (item.variant === 'neighbours') {
    assert.deepEqual(answers, [start - 1, start + 1], 'Neighbour answers must be exact')
    answers.forEach(n => neighbours.add(n))
    assert(answers.every(n => n >= 0 && n <= 100))
    assert(item.prompt.includes(`vor und nach ${start}?`))
    assert(item.solution.startsWith(`Vorgänger: ${start - 1}; Nachfolger: ${start + 1}.`))
  }
  if (sequence) {
    assert.equal(sequence.length, 5)
    assert(sequence.every(n => n >= 0 && n <= 100))
    for (let j = 1; j < 5; j++) assert.equal(Math.abs(sequence[j] - sequence[j - 1]), step)
    if (item.variant === 'continue') {
      assert.deepEqual(answers, sequence.slice(3))
      for (let j = 1; j < 5; j++) assert.equal(sequence[j] - sequence[j - 1], step)
      assert(item.prompt.includes('wächst immer um dieselbe Zahl'))
      assert(item.solution.startsWith(sequence.join(', ')))
    }
    if (item.variant === 'backwardSequence') {
      assert.deepEqual(answers, sequence.slice(3))
      for (let j = 1; j < 5; j++) assert.equal(sequence[j - 1] - sequence[j], step)
      assert(item.prompt.includes(`− ${step}`))
      assert(item.solution.startsWith(sequence.join(', ')))
    }
    if (item.variant === 'sequenceError') {
      assert.deepEqual(answers, [sequence[2]])
      assert.equal(wrong.filter((n, j) => n !== sequence[j]).length, 1, 'Exactly one erroneous sequence entry required')
      assert.equal(wrong[2], sequence[2] + 1)
      assert(item.prompt.includes(`+ ${step}`))
      assert(item.solution.startsWith(`An die dritte Stelle gehört ${sequence[2]} statt ${wrong[2]}. Richtig: ${sequence.join(', ')}.`))
    }
  }
  if (item.variant === 'parityRelation') {
    const { even, odd } = item.data
    assert.equal(even % 2, 0); assert.equal(odd % 2, 1)
    assert.equal(even + odd, answers[0])
    assert.deepEqual(answers, [even + odd])
    assert(item.solution.startsWith(`${even} + ${odd} = ${even + odd}. Das Ergebnis ist ungerade.`), 'Parity verdict must match independent sum')
    assert(item.solution.includes('Plättchen'))
    assert(item.solution.includes('Andere schlüssige Erklärungen mit Material oder Skizze gelten.'))
  }
  if (item.variant === 'ownRules') {
    const exampleLists = [...item.solution.matchAll(/: ((?:\d+, ){5}\d+)/g)].map(m => m[1].split(', ').map(Number))
    assert.equal(exampleLists.length, 2)
    for (const list of exampleLists) {
      assert.equal(list[0], start); assert.equal(list[1], 2 * start)
      assert(list.every(n => n >= 0 && n <= 100))
    }
    assert.deepEqual(exampleLists[0], Array.from({length:6},(_,i)=>start*(i+1)), 'Additive model rule must hold at every step')
    assert.deepEqual(exampleLists[1], Array.from({length:6},(_,i)=>start*2**i), 'Doubling model rule must hold at every step')
    assert.notDeepEqual(exampleLists[0], exampleLists[1])
    assert(item.solution.includes('Andere zwei verschiedene'))
  }
  if (item.variant === 'allTargets') {
    let positions = new Set([start])
    for (let k = 0; k < 3; k++) positions = new Set([...positions].flatMap(n => [n + 1, n + 10]))
    const expected = [...positions].sort((a, b) => a - b)
    const actual = item.solution.split('. Geordnet')[0].match(/\d+/g).map(Number)
    assert.deepEqual(actual, expected)
    assert.equal(actual.length, 4)
    assert(actual.every(n => n <= 100))
    assert(item.solution.includes('Andere vollständige Ordnungen und verständliche Begründungen gelten.'))
  }
}

let sampleTask = null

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
        if (mode !== 'mixed') assert.equal(item.level, mode)
        validateSequenceItem(item, task, index)
        checked++
      }
      if (seed === 1 && mode === 'mixed') sampleTask = task
      if (seed === 1) for (const colorMode of ['color', 'bw']) {
        const pupil = render(React.createElement(MathReasoningBlock, { task, colorMode })), solution = render(React.createElement(MathReasoningBlock, { task, colorMode, isSolution: true }))
        assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution))
        const blanks = [...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].map(m => m[1])
        assert(blanks.every(txt => txt === ''))
        validateRenderedSolution(solution, task)
        assert(!pupil.includes('Alle Zielzahlen:'))
      }
    }
    if (seed === 1) for (const [mode, quantity] of [['AB_I', 12], ['AB_II', 9]]) {
      const task = gen({ grade: 2, thema: topic, selectedTaskTypes: [type], tasksPerLevel: quantity, demandMode: mode }).tasks[0]
      task.items.forEach((item, index) => { validateSequenceItem(item, task, index); checked++ })
    }
  }
} finally { Math.random = original }

assert.equal(variants.size, 7); assert(neighbours.has(0) && neighbours.has(100))
assert.deepEqual([...forwardSteps].sort((a,b)=>a-b), [2,5,10], 'Forward continuations must actually exercise steps 2/5/10')
assert.deepEqual([...backwardSteps].sort((a,b)=>a-b), [2,5,10], 'Backward continuations must actually exercise steps 2/5/10')
assert.deepEqual(getTopicConfig(2, topic).defaultTaskTypes, ['zahlenfolgen', 'nachbarzahlen_k2', 'groesser_kleiner_gleich'])
assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 2/)

// Mutation negative probes through the SAME positive validator
{
  assert(sampleTask, 'Sample task must be captured')
  const testTask = JSON.parse(JSON.stringify(sampleTask))
  validateSequenceItem(testTask.items[0], testTask, 0)

  // 1. Solution text corruption
  const corruptSolution = JSON.parse(JSON.stringify(testTask))
  corruptSolution.solutionItems[0] = 'Verfälschte Lösung'
  assert.notEqual(corruptSolution.solutionItems[0], testTask.solutionItems[0])
  assert.throws(() => validateSequenceItem(corruptSolution.items[0], corruptSolution, 0), /Paired solution text/)

  // 2. Answer blank corruption
  const corruptAnswer = JSON.parse(JSON.stringify(testTask))
  const firstBlank = corruptAnswer.items[0].lines.flat().find(x => typeof x !== 'string')
  assert(firstBlank, 'Must find blank')
  const originalAnswer = firstBlank.answer
  firstBlank.answer = String(Number(firstBlank.answer) + 999)
  assert.notEqual(firstBlank.answer, originalAnswer)
  assert.throws(() => validateSequenceItem(corruptAnswer.items[0], corruptAnswer, 0), /Neighbour answers/)

  // 3. Parity relation item mutation
  const parityItem = samples.get('parityRelation')
  assert(parityItem, 'Actual parity sample must exist; probe cannot skip')
  {
    const pTask = { ...testTask, items: [JSON.parse(JSON.stringify(parityItem))], solutionItems: [parityItem.solution] }
    pTask.items[0].solution = pTask.items[0].solution.replace('ungerade', 'gerade')
    assert.notEqual(pTask.items[0].solution, parityItem.solution)
    pTask.solutionItems[0] = pTask.items[0].solution
    assert.throws(() => validateSequenceItem(pTask.items[0], pTask, 0), /Parity verdict/)
  }

  // 4. Sequence error item mutation
  const errItem = samples.get('sequenceError')
  assert(errItem, 'Actual error sample must exist; probe cannot skip')
  {
    const eTask = { ...testTask, items: [JSON.parse(JSON.stringify(errItem))], solutionItems: [errItem.solution] }
    eTask.items[0].data.wrong[2] = eTask.items[0].data.sequence[2]
    assert.notEqual(eTask.items[0].data.wrong[2], errItem.data.wrong[2])
    assert.throws(() => validateSequenceItem(eTask.items[0], eTask, 0), /Exactly one erroneous/)
  }
}
const solutionHtml = render(React.createElement(MathReasoningBlock, {task:sampleTask,isSolution:true}))
validateRenderedSolution(solutionHtml,sampleTask)
for (const corrupted of [
  solutionHtml.replace(/<span data-reasoning-blank="true"[^>]*>.*?<\/span>/,''),
  solutionHtml.replace(/(data-reasoning-blank="true"[^>]*>).*?(<\/span>)/,'$1SENTINEL$2')
]) {
  assert.notEqual(corrupted,solutionHtml,'Rendered mutation must actually change output')
  assert.throws(()=>validateRenderedSolution(corrupted,sampleTask),/Rendered answers/)
}
console.log(`PASS sequences AB: ${checked} items; boundaries 0/100, steps, single errors, alternative rules and exhaustive target search`)
