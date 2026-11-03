// LehrplanPLUS M3/4 1.2, live geprüft am 03.11.2026:
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/mathematik
// Schriftliche Division: Divisoren bis einschließlich 10, auch mit Rest;
// Rechenwege erklären und Fehler korrigieren. Klasse 4 ist Produktzuordnung,
// Zwischennullen und Restprobe sind Konkretisierungen, kein Lehrplanzitat.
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
let checked = 0, negativeChecks = 0
const samples = new Map(), observed = new Set()
const number = text => Number(text.replaceAll('.', ''))
const fmt = n => n.toLocaleString('de-DE')
function divide(a,d) {
 assert(Number.isSafeInteger(a) && Number.isSafeInteger(d) && a>=0 && d>0,'ganzzahlige Division ohne Nullteiler')
 let remainder=BigInt(a), quotient=0n
 // Independent repeated subtraction, not the generator's division/modulo.
 while(remainder>=BigInt(d)) {remainder-=BigInt(d);quotient++}
 return [Number(quotient),Number(remainder)]
}
function verifySolution(item) {
 const {a,d,q,r,values}=item.data
 assert.deepEqual(divide(a,d),[q,r],'Quotient und Rest unabhängig')
 const question=[...item.prompt.matchAll(/([\d.]+) : (\d+)(?: = ([\d.]+) Rest (\d+))?/g)].map(m=>[number(m[1]),Number(m[2]),m[3]===undefined?null:number(m[3]),m[4]===undefined?null:Number(m[4])])
 if(item.variant==='quotientZero'||item.variant==='withRemainder') assert.deepEqual(question,[[a,d,null,null]],'Aufgabenoperanden')
 if(item.variant==='zeroError') assert.deepEqual(question,[[a,d,Number(String(q).replace('0','')),0]],'Nullfehler in Aufgabenstellung')
 if(item.variant==='remainderError') assert.deepEqual(question,[[a,d,q-1,d+r]],'Restfehler in Aufgabenstellung')
 if(item.variant==='allDividends') assert(item.prompt.includes(`durch ${d} den Quotienten ${fmt(q)}`),'Suchauftrag Dividenden')
 if(item.variant==='allDivisors') assert(item.prompt.includes(`von ${fmt(a)} genau Rest ${r}`),'Suchauftrag Divisoren')
 if(item.variant==='allDividends') {
  const pairs=[...item.solution.matchAll(/([\d.]+) \(Rest (\d+)\)/g)].map(m=>[number(m[1]),Number(m[2])])
  const expected=Array.from({length:d},(_,j)=>[a+j,j])
  assert.deepEqual(pairs.sort((x,y)=>x[0]-y[0]),expected,'vollständige ausgeschriebene Dividendenmenge')
  assert(item.solution.includes(`Es gibt ${d} Zahlen`),'Anzahl')
  assert(item.solution.includes('anderen Quotienten') && item.solution.includes(`0 ≤ Rest < ${d}`),'Vollständigkeitsbegründung')
 } else {
  const equations=[...item.solution.matchAll(/([\d.]+) : (\d+) = ([\d.]+)(?:,)?(?: Rest (\d+))?/g)].map(m=>[number(m[1]),Number(m[2]),number(m[3]),Number(m[4]||0)])
  const expected=item.variant==='allDivisors' ? values.map(v=>[a,v,...divide(a,v)]) : [[a,d,q,r]]
  assert.deepEqual(equations.sort((x,y)=>x[1]-y[1]),expected,'vollständige ausgeschriebene Divisionen')
  const probes=[...item.solution.split(' Rechenweg')[0].matchAll(/([\d.]+) · (\d+) = ([\d.]+)/g)].map(m=>m.slice(1).map(number))
  const restProbes=[...item.solution.matchAll(/([\d.]+) · (\d+) \+ (\d+) = ([\d.]+)/g)].map(m=>m.slice(1).map(number))
  for(const [left,right,total] of probes) assert.equal(BigInt(left)*BigInt(right),BigInt(total),'Multiplikationsprobe')
  for(const [left,right,rest,total] of restProbes) assert.equal(BigInt(left)*BigInt(right)+BigInt(rest),BigInt(total),'Restprobe')
  if(item.variant==='allDivisors') {
   assert.deepEqual(restProbes.map(p=>p[1]).sort((x,y)=>x-y),values,'jede Divisorprobe')
   assert(item.solution.includes('Divisoren 2 bis 10') && item.solution.includes(`größer als ${r}`) && item.solution.includes(`${fmt(a-r)} ohne Rest`),'Suchkriterien')
  } else if(item.variant==='remainderError') {
   assert.deepEqual(restProbes,[[q,d,r,a]],'korrigierte Restprobe')
   assert(item.solution.includes(`Rest ${d+r} ist mindestens ${d}`) && item.solution.includes('Quotient um 1 größer') && item.solution.includes(`Rest um ${d} kleiner`) && item.solution.includes(`0 ≤ Rest < ${d}`),'Restfehlerbegründung')
  } else if(item.variant==='withRemainder') {
   assert.deepEqual(probes,[[q,d,q*d]],'Produktprobe')
   assert(item.solution.includes(`${fmt(q*d)} + ${r} = ${fmt(a)}`) && item.solution.includes(`0 ≤ ${r} < ${d}`),'Restaddition und Schranke')
  } else if(item.variant==='zeroError') {
   const wrong=Number(String(q).replace('0',''))
   assert.deepEqual(probes,[[wrong,d,wrong*d],[q,d,a]],'falsche und richtige Nullstellenprobe')
   assert(item.solution.includes('Hunderterziffer zur Zehnerziffer') && item.solution.includes('Ergebnisstelle besetzt'),'Nullstellenbegründung')
  } else assert.deepEqual(probes,[[q,d,a]],'Nullquotientenprobe')
 }
}
function verifyWrittenSteps(item) {
 const {a,d,q,r}=item.data
 const steps=[...item.solution.matchAll(/(\d+) − (\d+) · (\d+) = (\d+)/g)].map(m=>m.slice(1).map(Number))
 let rest=0, started=false, quotient=''
 const expected=[]
 for(const digit of String(a)) {
  const partial=rest*10+Number(digit)
  let remaining=partial, digitQ=0
  while(remaining>=d) {remaining-=d;digitQ++}
  if(digitQ || started) {expected.push([partial,digitQ,d,remaining]);quotient+=digitQ;started=true}
  rest=remaining
 }
 assert.deepEqual(steps,expected,'schriftlicher Rechenweg mit allen Ergebnisstellen')
 assert.equal(Number(quotient),q);assert.equal(rest,r)
}
function verify(task, mode) {
 task.items.forEach((item, i) => {
  checked++; variants.add(item.variant)
  if(!samples.has(item.variant)) samples.set(item.variant,structuredClone(item))
  assert.equal(task.solutionItems[i], item.solution)
  if (mode !== 'mixed') assert.equal(item.level, mode)
  const {a,d,q,r,values}=item.data
  assert([a,d,q,r].every(Number.isSafeInteger),'ganzzahlige Metadaten')
  assert(a>=0 && a<=1000000 && d>=1 && d<=10 && r>=0 && r<d)
  verifySolution(item)
  observed.add(`${item.variant}:${d}:${r}`)
  assert.equal(a,d*q+r);assert.equal(Math.floor(a/d),q);assert.equal(a%d,r)
  const answers=item.lines.flat().filter(x=>typeof x!=='string').map(x=>Number(x.answer))
  if(item.level==='AB_I') verifyWrittenSteps(item)
  if(item.variant==='quotientZero') {assert.equal(Math.floor(q/10)%10,0);assert.deepEqual(answers,[q,0])}
  else if(item.variant==='withRemainder') {assert(r>0);assert.deepEqual(answers,[q,r,q*d,a]);digits.add(d)}
  else if(item.variant==='zeroError') {const wrong=Math.floor(q/100)*10+q%10;assert.notEqual(wrong*d,a);assert.deepEqual(answers,[q])}
  else if(item.variant==='remainderError') {assert.equal((q-1)*d+(d+r),a);assert(d+r>=d);assert.deepEqual(answers,[q,r]);digits.add(r)}
  else if(item.variant==='allDividends') {
   const expected=[];for(let n=(q-1)*d;n<=(q+1)*d;n++) if(Math.floor(n/d)===q) expected.push(n)
   assert.deepEqual(values,expected);assert.equal(values.length,d)
   values.forEach((n,j)=>assert(item.solution.includes(`${n.toLocaleString('de-DE')} (Rest ${j})`)))
  } else {
   assert.equal(item.variant,'allDivisors')
   const expected=[];for(let v=2;v<=10;v++) if(v>r && divide(a,v)[1]===r) expected.push(v)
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
    verifyRender(task,pupil,solution)
    assert.equal((pupil.match(/data-math-measure-item=/g)||[]).length,6)
   }
  }
 }
 for(const value of [0,1-Number.EPSILON]) {Math.random=()=>value;for(const mode of ['AB_I','AB_II','AB_III','mixed']) verify(generateDivision4Reasoning(24,mode),mode)}
} finally {Math.random=original}
assert.equal(variants.size,6);assert(digits.has(0));assert(digits.has(10))
assert(observed.has('allDividends:1:0'));assert(observed.has('allDividends:10:0'))
assert(observed.has('withRemainder:10:1'));assert(observed.has('withRemainder:10:9'))
assert([...observed].some(v=>/^remainderError:\d+:0$/.test(v)))
function verifyRender(task,pupil,solution) {
 const blanks=html=>[...html.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].map(m=>m[1])
 const expected=task.items.flatMap(item=>item.lines.flat().filter(x=>typeof x!=='string').map(x=>x.answer))
 assert.deepEqual(blanks(pupil),expected.map(()=>''),'leere Schülerfelder')
 assert.deepEqual(blanks(solution),expected,'exakte Renderantworten')
 const text=solution.replace(/<[^>]+>/g,'').replaceAll('&lt;','<').replaceAll('&gt;','>').replaceAll('&amp;','&')
 for(const item of task.items) assert(text.includes(item.solution),'vollständige gerenderte Lösung')
}
function reject(item,change,pattern,checker=verifySolution) {
 const bad=structuredClone(item);change(bad)
 assert.throws(()=>checker(bad),pattern);negativeChecks++
}
for(const item of samples.values()) {
 reject(item,b=>b.data.q++,/Quotient und Rest unabhängig/)
 if(item.level==='AB_I') reject(item,b=>b.solution=b.solution.replace(/\d+ − \d+ · \d+ = \d+;/,''),/schriftlicher Rechenweg/,verifyWrittenSteps)
 if(item.variant==='allDividends') {
  reject(item,b=>b.solution=b.solution.replace(/[^;]+; /,''),/Dividendenmenge/)
  reject(item,b=>b.solution+='; 1 (Rest 0)',/Dividendenmenge/)
 } else reject(item,b=>b.solution=b.solution.replace(/ : (\d+) = ([\d.]+)/, ' : $1 = 0'),/ausgeschriebene Divisionen/)
 const task={id:1,type,title:'Test',instruction:'Test',items:[item],solutionItems:[item.solution]}
 for(const colorMode of ['color','bw']) {
  const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode,measureItems:true}))
  const solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true,measureItems:true}))
  verifyRender(task,pupil,solution)
  if(item.lines.length) {assert.throws(()=>verifyRender(task,pupil,solution.replace(/(data-reasoning-blank="true"[^>]*>).*?<\/span>/,'$1</span>')),/Renderantworten/);negativeChecks++}
  assert.throws(()=>verifyRender(task,pupil,solution.replaceAll(item.variant==='allDividends'?'Es gibt':'Probe:','XXXXXX')),/gerenderte Lösung/);negativeChecks++
 }
}
reject(samples.get('withRemainder'),b=>b.solution=b.solution.replace(/ · (\d+) = ([\d.]+)/,' · $1 = 0'),/Multiplikationsprobe/)
reject(samples.get('remainderError'),b=>b.solution=b.solution.replace(/ \+ (\d+) = ([\d.]+)/,' + $1 = 0'),/Restprobe/)
reject(samples.get('remainderError'),b=>b.solution=b.solution.replace('Quotient um 1 größer','Quotient um 1 kleiner'),/Restfehlerbegründung/)
reject(samples.get('zeroError'),b=>b.solution=b.solution.replace('Hunderterziffer zur Zehnerziffer','Einerziffer zur Hunderterziffer'),/Nullstellenbegründung/)
reject(samples.get('quotientZero'),b=>b.prompt=b.prompt.replace(/ : \d+/,' : 0'),/Aufgabenoperanden/)
const config=getTopicConfig(4,topic)
assert.deepEqual(config.defaultTaskTypes,['schriftlich_division'])
const selected=[type,'schriftlich_division']
assert.deepEqual(gen({grade:4,thema:topic,selectedTaskTypes:selected,tasksPerLevel:3}).tasks.map(t=>t.type),[type,'schriftlich'])
for(const [grade,thema] of [[2,'k2_zr100_orientierung'],[3,'k3_zr1000_schriftlich'],[4,'k4_zr1m_orientierung']]) assert.throws(()=>gen({grade,thema,selectedTaskTypes:[type]}),/nur für Klasse 4/)
const out=path.resolve(root,'output/math/k4-division');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:4,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:4,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS division4: ${checked} production items, 6 variants, ${negativeChecks} negative checks, independent written steps, probes, complete searches, SSR and isolation`)
