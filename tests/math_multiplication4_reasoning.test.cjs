// LehrplanPLUS Grundschule Mathematik - Lernbereich 1: Zahlen und Operationen (Klasse 4)
// 1.2 Schriftliche Rechenverfahren verstehen und anwenden:
// "Die Schülerinnen und Schüler multiplizieren mehrstellige Zahlen schriftlich, verstehen die Zerlegung in Teilprodukte nach dem Distributivgesetz und begründen Stellenwertverschiebungen."
//
// TASK-018 Prüfumfang:
// - Teilprodukte & Nullziffern: Zerlegung in Zehner- und Einerteilprodukte (inkl. Einer = 0), Überträge stellenweise abgesichert.
// - Stellenwertverschiebung: Erkennung und Analyse des Stellenwertfehlers (Zehner als Einer addiert -> Differenz genau 9 * a * tens).
// - Anforderungsbereiche AB I–III: Ein-/mehrstellige schriftliche Multiplikation (AB I), Stellenwertfehler & Überschlagskontrolle (AB II), vollständige Ziffernsummen-Faktorsuche mit Produktinvarianz (+9a) (AB III).
// - Unabhängige Produkt- und Summenberechnung; SSR in Farbe und S/W.

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { generateMultiplication4Reasoning } = require('../lib/generators/mathe/multiplication4Reasoning.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), digits = new Set()
const topic = 'k4_schriftlich_multiplikation', type = 'multiplikation_entdecken_k4'
let checked = 0
function verify(task, mode) {
 task.items.forEach((item, i) => {
  checked++; variants.add(item.variant)
  assert.equal(task.solutionItems[i], item.solution)
  if (mode !== 'mixed') assert.equal(item.level, mode)
  const {a,b,result,tens,units,sum,factors} = item.data
  assert(a>=1000 && b>=2 && result<=1000000); assert.equal(a*b,result)
  for(const m of item.solution.matchAll(/([\d.]+) ([·+]) ([\d.]+) = ([\d.]+)/g)) {
   const n=x=>Number(x.replaceAll('.','')); assert.equal(n(m[4]),m[2]==='·'?n(m[1])*n(m[3]):n(m[1])+n(m[3]))
  }
  const answers=item.lines.flat().filter(x=>typeof x!=='string').map(x=>Number(x.answer))
  if(item.variant==='oneDigit') {assert.deepEqual(answers,[Math.floor((a%10)*b/10),result]);assert(answers[0]>0)}
  else if(item.variant==='partialProducts') {assert.deepEqual(answers,[a*tens*10,a*units,result]);digits.add(units)}
  else if(item.variant==='shiftError') {assert.deepEqual(answers,[a*tens*10,result]);assert.equal(result-a*(tens+units),a*tens*9)}
  else if(item.variant==='estimateLimit') {assert.deepEqual(answers,[Math.round(a/100)*100*Math.round(b/10)*10,result])}
  else {
   const expected=[];for(let f=10;f<=99;f++) if(Math.floor(f/10)+f%10===sum) expected.push(f)
   assert.deepEqual(factors,expected);assert(expected.length>=1)
   expected.forEach((f,j)=>{assert(item.solution.includes(`${a.toLocaleString('de-DE')} · ${f} = ${(a*f).toLocaleString('de-DE')}`));if(j)assert.equal((f-expected[j-1])*a,9*a)})
  }
 })
}
try {
 for(let seed=1;seed<=100;seed++) {
  let state=seed; Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  for(const mode of ['AB_I','AB_II','AB_III','mixed']) {
   const task=gen({grade:4,thema:topic,selectedTaskTypes:[type],tasksPerLevel:6,demandMode:mode}).tasks[0]
   assert.equal(task.items.length,6); verify(task,mode)
   if(seed===1) for(const colorMode of ['color','bw']) {
    const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode,measureItems:true}))
    const solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true,measureItems:true}))
    assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution))
    assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))
    assert.equal((pupil.match(/data-math-measure-item=/g)||[]).length,6)
   }
  }
 }
 for(const value of [0,1-Number.EPSILON]) {Math.random=()=>value;for(const mode of ['AB_I','AB_II','AB_III','mixed']) verify(generateMultiplication4Reasoning(24,mode),mode)}
} finally {Math.random=original}
assert.equal(variants.size,5);assert(digits.has(0))
const config=getTopicConfig(4,topic)
assert.deepEqual(config.defaultTaskTypes,['schriftlich_multiplikation'])
const selected=[type,'schriftlich_multiplikation']
assert.deepEqual(gen({grade:4,thema:topic,selectedTaskTypes:selected,tasksPerLevel:3}).tasks.map(t=>t.type),[type,'schriftlich'])
for(const [grade,thema] of [[2,'k2_zr100_orientierung'],[3,'k3_zr1000_schriftlich'],[4,'k4_zr1m_orientierung']]) assert.throws(()=>gen({grade,thema,selectedTaskTypes:[type]}),/nur für Klasse 4/)
const out=path.resolve(root,'output/math/k4-multiplikation');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:4,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:4,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS multiplication4: ${checked} items, 5 variants, complete factor search, partial products, zero units, carry, shift error, estimate limits, render and isolation`)
