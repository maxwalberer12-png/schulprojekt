// LehrplanPLUS Grundschule Mathematik - Lernbereich 1: Zahlen und Operationen (Klasse 4)
// 1.2 Schriftliche Rechenverfahren verstehen und anwenden:
// "Die Schülerinnen und Schüler führen schriftliche Divisionen auch mit Rest und Zwischennullen im Quotienten sicher aus, überprüfen Ergebnisse mit der Multiplikationsprobe und wenden die Restbedingung an."
//
// TASK-019 Prüfumfang:
// - Division & Restprobe: Exakte Invarianz a = d * q + r, Restbedingung 0 <= r < d, Multiplikationsprobe q * d + r = a.
// - Nullen im Quotienten & Zehnerdivisoren: Erhaltung von Zwischennullen (Teildividend < Divisor) und Zehnerteiler (d = 10).
// - Anforderungsbereiche AB I–III: Schriftliche Division mit/ohne Rest (AB I), Null- und Restfehleranalyse (AB II), vollständige Dividenden- und Divisorensuche mit Restbedingung (AB III).
// - Unabhängige Quotienten- und Restberechnung; SSR in Farbe und S/W.

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { generateDivision4Reasoning } = require('../lib/generators/mathe/division4Reasoning.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), digits = new Set()
const topic = 'k4_schriftlich_division', type = 'division_entdecken_k4'
let checked = 0
function verify(task, mode) {
 task.items.forEach((item, i) => {
  checked++; variants.add(item.variant)
  assert.equal(task.solutionItems[i], item.solution)
  if (mode !== 'mixed') assert.equal(item.level, mode)
  const {a,d,q,r,values}=item.data
  assert(a>=0 && a<=1000000 && d>=1 && d<=10 && r>=0 && r<d)
  assert.equal(a,d*q+r);assert.equal(Math.floor(a/d),q);assert.equal(a%d,r)
  const answers=item.lines.flat().filter(x=>typeof x!=='string').map(x=>Number(x.answer))
  if(item.variant==='quotientZero') {assert.equal(Math.floor(q/10)%10,0);assert.deepEqual(answers,[q,0])}
  else if(item.variant==='withRemainder') {assert(r>0);assert.deepEqual(answers,[q,r,q*d,a]);digits.add(d)}
  else if(item.variant==='zeroError') {const wrong=Math.floor(q/100)*10+q%10;assert.notEqual(wrong*d,a);assert.deepEqual(answers,[q])}
  else if(item.variant==='remainderError') {assert.equal((q-1)*d+(d+r),a);assert(d+r>=d);assert.deepEqual(answers,[q,r]);digits.add(r)}
  else if(item.variant==='allDividends') {
   const expected=[];for(let n=(q-1)*d;n<=(q+1)*d;n++) if(Math.floor(n/d)===q) expected.push(n)
   assert.deepEqual(values,expected);assert.equal(values.length,d)
   values.forEach((n,j)=>assert(item.solution.includes(`${n.toLocaleString('de-DE')} (Rest ${j})`)))
  } else {
   const expected=[];for(let v=2;v<=10;v++) if(a%v===r) expected.push(v)
   assert.deepEqual(values,expected);assert(values.length>0)
   values.forEach(v=>assert(item.solution.includes(`${a.toLocaleString('de-DE')} : ${v} = ${Math.floor(a/v).toLocaleString('de-DE')} Rest ${r}`)))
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
 for(const value of [0,1-Number.EPSILON]) {Math.random=()=>value;for(const mode of ['AB_I','AB_II','AB_III','mixed']) verify(generateDivision4Reasoning(24,mode),mode)}
} finally {Math.random=original}
assert.equal(variants.size,6);assert(digits.has(0));assert(digits.has(10))
const config=getTopicConfig(4,topic)
assert.deepEqual(config.defaultTaskTypes,['schriftlich_division'])
const selected=[type,'schriftlich_division']
assert.deepEqual(gen({grade:4,thema:topic,selectedTaskTypes:selected,tasksPerLevel:3}).tasks.map(t=>t.type),[type,'schriftlich'])
for(const [grade,thema] of [[2,'k2_zr100_orientierung'],[3,'k3_zr1000_schriftlich'],[4,'k4_zr1m_orientierung']]) assert.throws(()=>gen({grade,thema,selectedTaskTypes:[type]}),/nur für Klasse 4/)
const out=path.resolve(root,'output/math/k4-division');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:4,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:4,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS division4: ${checked} items, 6 variants, complete dividend/divisor searches, quotient zeros, remainder conditions, render and isolation`)
