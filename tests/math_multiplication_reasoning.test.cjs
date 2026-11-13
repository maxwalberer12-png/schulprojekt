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
function validateItem(item, task, index, division, type) {
  variants.add(item.variant)
  assert.equal(task.solutionItems[index], item.solution, 'Paired solution text mismatch')
  const { factor, groups, product, wrong, target, remainder, dividend } = item.data
  assert(factor >= 1 && factor <= 10 && groups >= 0 && groups <= 10, 'Factor/divisor must be positive and within domain'); assert.equal(factor * groups, product); assert(product <= 100)
  if (!division && item.variant!=='deriveFromCore') assert([2, 5, 10].includes(factor))
  const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => Number(x.answer))
  if(['multiply','divide','inverse','derive','multiplicativeError'].includes(item.variant)) {
    const equation=division?`${product} : ${factor} = ${groups}`:`${factor} · ${groups} = ${product}`
    assert(item.solution.includes(equation),'Model solution must include the correct equation')
  }
  if (item.variant === 'multiply' || item.variant === 'derive') assert.deepEqual(answers, [product], 'Independent answer mismatch')
  if(item.variant==='deriveFromCore') {
    const {baseFactor,correctionFactor,subtract,square}=item.data
    derivationKinds.add(square?'square':subtract?'subtract':'add');if(!square)derivedRows.add(factor)
    assert.equal(factor,baseFactor+(subtract?-correctionFactor:correctionFactor));assert.deepEqual(answers,[product], 'Independent answer mismatch')
    if(square)assert.equal(baseFactor,groups)
    else {assert([1,2,5,10].includes(baseFactor));assert([1,2,5,10].includes(correctionFactor));assert([3,4,6,7,8,9].includes(factor))}
    assert(item.prompt.includes('ohne neu abzuzählen'));assert(item.solution.includes('Plättchen'))
    assert(item.solution.startsWith(`${factor} · ${groups} = ${baseFactor*groups} ${subtract?'−':'+'} ${correctionFactor*groups} = ${product}.`), 'Derived solution must match both known products and correction direction')
  }
  if (item.variant === 'divide' || item.variant === 'inverse') assert.deepEqual(answers, [product / factor], 'Independent answer mismatch')
  if (product === 0) zero.add(type)
  if (item.variant === 'multiplicativeError') { assert.notEqual(wrong, division ? product / factor : product); assert.deepEqual(answers, [division ? product / factor : product], 'Independent answer mismatch') }
  if (item.variant === 'remainder') {
    assert.deepEqual(answers, [Math.floor(dividend / factor), dividend % factor], 'Independent answer mismatch')
    assert(remainder > 0 && remainder < factor, 'Remainder must be positive and smaller than divisor')
    assert.equal(dividend, factor*groups+remainder, 'Remainder reconstruction must match dividend')
    assert(dividend <= 100)
    assert(item.solution.startsWith(`${dividend} : ${factor} = ${groups} Rest ${remainder}.`), 'Remainder solution must match independently checked values')
  }
  if (item.variant === 'allFacts') {
    const expected = []
    for (let a = division ? 1 : 0; a <= 10; a++) for (let b = 0; b <= 10; b++) if (a * b === target && (division || [2, 5, 10].includes(a))) expected.push([a, b])
    const actual = division ? [...item.solution.matchAll(/\d+ : (\d+) = (\d+)/g)].map(m => [+m[1], +m[2]]) : [...item.solution.matchAll(/(\d+) · (\d+) = \d+/g)].map(m => [+m[1], +m[2]])
    const equations=[...item.solution.matchAll(/(\d+) ([·:]) (\d+) = (\d+)/g)]
    for(const e of equations) {
      const a=+e[1], b=+e[3], result=+e[4]
      assert.equal(e[2],division?':':'·')
      assert.equal(division?a:result,target,'Every listed equation must use the target')
      assert.equal(division?a/b:a*b,result,'Every listed equation must be arithmetically correct')
    }
    const sorted=xs=>xs.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])
    assert.deepEqual(sorted(actual),sorted(expected),'All factor pairs must occur exactly once'); assert(actual.length > 0)
  }
  if (item.variant === 'doubleClaim') {
    const equations = [...item.solution.matchAll(/(\d+) ([·:]) (\d+) = (\d+)/g)]
    assert.equal(equations.length, 4)
    for (const e of equations) { assert(+e[3] > 0); assert.equal(e[2] === '·' ? +e[1] * +e[3] : +e[1] / +e[3], +e[4]) }
    for (let j = 0; j < 4; j += 2) assert.equal(+equations[j + 1][4], +equations[j][4] * (division ? 1 : 2))
    assert(item.solution.startsWith('Die Regel gilt.'),'Claim verdict must be correct')
    for(let j=0;j<4;j+=2) {
      assert.equal(+equations[j+1][1],+equations[j][1]*(division?2:1),'Claim first operand transformation')
      assert.equal(+equations[j+1][3],+equations[j][3]*2,'Claim second operand transformation')
    }
    assert(item.solution.includes(division?'Doppelt so viele Plättchen auf doppelt so viele gleich große Gruppen verteilt ergeben gleich viele je Gruppe.':'Doppelt so viele gleich große Gruppen ergeben die doppelte Gesamtmenge.'),'Claim requires general causal explanation')
    assert(item.solution.includes('Andere zwei zulässige Beispiele gelten'))
    assert(item.solution.includes('Beispiele allein ersetzen'))
  }
}
function validateRenderedSolution(html,task) {
  const decode=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#x27;|&#39;/g,"'")
  const actual=[...html.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].map(m=>decode(m[1]))
  const expected=task.items.flatMap(it=>it.lines.flat().filter(x=>typeof x!=='string').map(x=>String(x.answer)))
  assert.deepEqual(actual,expected,'Rendered answer order or value mismatch')
  const rationales=[...html.matchAll(/<p class="(?:text-emerald-800)?">([\s\S]*?)<\/p>/g)].map(m=>decode(m[1]))
  assert.deepEqual(rationales,task.items.map(it=>it.solution),'Rendered rationale missing or altered')
}
let renderSample=null
const samples = new Map()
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
          if (mode !== 'mixed') assert.equal(item.level, mode)
          validateItem(item, task, index, division, type)
          const key = `${division}:${item.variant}`
          if (!samples.has(key)) samples.set(key, {item:JSON.parse(JSON.stringify(item)),division,type})
          checked++


        }
        if (seed === 1) for (const colorMode of ['color', 'bw']) {
          const pupil = render(React.createElement(MathReasoningBlock, { task, colorMode })), solution = render(React.createElement(MathReasoningBlock, { task, colorMode, isSolution: true }))
          assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution)); assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
          validateRenderedSolution(solution,task)
          if(!renderSample)renderSample={task,solution}
          assert(!pupil.includes('Alle Aufgaben:'))
        }
      }
      assert(!getTopicConfig(2, topic).defaultTaskTypes.includes(type))
      assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 2/)
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 9); assert.equal(zero.size, 0)
assert.deepEqual([...derivedRows].sort((a,b)=>a-b),[3,4,6,7,8,9]);assert.equal(derivationKinds.size,3)
const kernConfig=getTopicConfig(2,'k2_einmaleins_kern');assert(kernConfig.availableTaskTypes.includes('einmaleins_quadratzahlen'))
const squares=gen({grade:2,thema:'k2_einmaleins_kern',selectedTaskTypes:['einmaleins_quadratzahlen'],tasksPerLevel:6}).tasks[0]
assert.equal(squares.items.length,6);for(const item of squares.items){assert.equal(item.rows,item.cols);assert.equal(item.product,item.rows**2)}
// Actual production samples, mandatory fixtures, SAME positive validators.
const clone=x=>JSON.parse(JSON.stringify(x))
const taskOf=item=>({items:[item],solutionItems:[item.solution]})
for(const division of [false,true]) for(const variant of division
  ? ['divide','inverse','multiplicativeError','remainder','allFacts','doubleClaim']
  : ['multiply','deriveFromCore','derive','multiplicativeError','allFacts','doubleClaim']) {
  const sample=samples.get(`${division}:${variant}`)
  assert(sample,`Mandatory real sample missing: ${division}:${variant}`)
  const {item,type}=sample
  validateItem(item,taskOf(item),0,division,type)
  if(!['allFacts','doubleClaim'].includes(variant)) {
    const bad=clone(item), blank=bad.lines.flat().find(x=>typeof x!=='string')
    assert(blank,'Expected answer field must exist')
    const original=blank.answer;blank.answer=String(Number(original)+999)
    assert.notEqual(blank.answer,original)
    assert.throws(()=>validateItem(bad,taskOf(bad),0,division,type),/Independent answer mismatch/)
  }
  if(variant==='allFacts') {
    const removed=clone(item)
    removed.solution=removed.solution.replace(/\d+ [·:] \d+ = \d+/,'')
    assert.notEqual(removed.solution,item.solution)
    assert.throws(()=>validateItem(removed,taskOf(removed),0,division,type),/All factor pairs/)
    const wrong=clone(item)
    wrong.solution=wrong.solution.replace(/(\d+ [·:] \d+ = )\d+/,(_,prefix)=>prefix+'999')
    assert.notEqual(wrong.solution,item.solution)
    assert.throws(()=>validateItem(wrong,taskOf(wrong),0,division,type),/Every listed equation/)
  }
  if(variant==='doubleClaim') {
    const bad=clone(item)
    bad.solution=bad.solution.replace(/^Die Regel gilt\./,'Die Regel gilt nicht.')
    assert.notEqual(bad.solution,item.solution)
    assert.throws(()=>validateItem(bad,taskOf(bad),0,division,type),/Claim verdict/)
  }
  if(division && variant==='divide') {
    const bad=clone(item);bad.data.factor=0
    assert.notEqual(bad.data.factor,item.data.factor)
    assert.throws(()=>validateItem(bad,taskOf(bad),0,division,type),/Factor\/divisor must be positive/)
  }
  if(variant==='remainder') {
    const bad=clone(item);bad.data.remainder=0
    assert.notEqual(bad.data.remainder,item.data.remainder)
    assert.throws(()=>validateItem(bad,taskOf(bad),0,division,type),/Remainder must be positive/)
  }
}
assert(renderSample)
for(const bad of [
  renderSample.solution.replace(/<span data-reasoning-blank="true"[^>]*>.*?<\/span>/,''),
  renderSample.solution.replace(/(data-reasoning-blank="true"[^>]*>).*?(<\/span>)/,'$1SENTINEL$2')
]) {
  assert.notEqual(bad,renderSample.solution)
  assert.throws(()=>validateRenderedSolution(bad,renderSample.task),/Rendered answer/)
}
console.log(`PASS multiplicative AB: ${checked} items; core rows, positive factors, inverse relations, remainder bounds, complete facts and justified rules`)
