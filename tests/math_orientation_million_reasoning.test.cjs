// LehrplanPLUS Grundschule Mathematik 3/4, M3/4 1.1 und 1.2 (geprüft 03.11.2026).
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/mathematik
// Bezug: Orientierung bis Million, Stellenwert/Zahlwort, Bündeln, begründete Zahlbeziehungen.
// Klasse 4 ist die Produktzuordnung, keine offizielle jährliche Pflicht.
// Rundungsintervalle sind eine Konkretisierung, kein wörtliches Lehrplanzitat.
//
// TASK-017 Prüfumfang:
// - Stellenwerte & Zahlenstrahl: M, HT, ZT, T, H, Z, E; Zahlenstrahl mit 10 äquidistanten Intervallen im ZR 1.000.000.
// - Rundungsgrenzen & Nachbarn: Direkte vs. schrittweise Rundungsfehler (kaskadiertes Runden), untere/obere T- und ZT-Nachbarn, Nachfolgerübertrag kaskadiert bis 1.000.000.
// - Anforderungsbereiche AB I–III: Stellenwerttafel/Zahlwörter/Zahlenstrahl (AB I), Rundungsfehler/Bündelungsbegründung/Schätzsammlung (AB II), Permutation aller Ziffernzahlen & Rundungsintervalle (AB III).
// - Unabhängige Zahlableitungen und Formatierungsprüfung (deutsche Tausendertrennung); SSR in Farbe und S/W.

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { OrientationMillionReasoningBlock: MathReasoningBlock } = require('../components/mathe/OrientationMillionReasoningBlock.tsx')
const { isCompositeSingleMathTask } = require('../lib/mathWorksheetPagination.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), topic = 'k4_zr1m_orientierung', type = 'orientierung_entdecken_k4'
let checked = 0
const neighbourBounds = new Set(), placeTargets = new Set(), roundingTargets = new Set()
const samples=new Map()
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.')
function parseNumber(s) {
 assert.match(s,/^(?:0|[1-9]\d{0,2}(?:\.\d{3})*)$/,'Canonical German number formatting required')
 const n=Number(s.replaceAll('.',''));assert(Number.isSafeInteger(n)&&n>=0&&n<=1000000,'Answer outside selected number space')
 assert.equal(s,fmt(n));return n
}
function verifyItem(item,task,index,mode,record=true) {
 if(record){variants.add(item.variant);if(!samples.has(item.variant))samples.set(item.variant,JSON.parse(JSON.stringify(item)))}; assert.equal(task.solutionItems[index], item.solution)
 if (mode !== 'mixed') assert.equal(item.level, mode)
 const d = item.data, answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => x.answer)
 const number=parseNumber, values=item.variant==='estimateCollection'?[]:answers.map(number)
 assert([d.n,d.target,d.base].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=1000000),'Metadata outside selected number space')
 if(item.variant==='estimateCollection') {
   assert([20,30,40,50].includes(d.sampleCount));assert.deepEqual(answers,['individuell','individuell'],'Individual estimate fields required')
   assert(item.prompt.includes(`Vergleichsmenge von ${d.sampleCount}`));assert(item.prompt.includes('zwei verschiedene Wege'));assert(item.prompt.includes('führe ihn aus'))
   assert(item.solution.includes('keine vorgegebene Musteranzahl'),'No invented estimate total allowed');assert(item.solution.includes('Rest kleiner als Gruppengröße'));assert(item.solution.includes('Abweichung ist erlaubt'))
 }
 if(item.variant==='numberLineMillion') {
   const start=d.lineStart,step=d.lineStep,index=d.lineIndex,value=start+step*index
   assert(start>=0&&start+10*step<=1000000);assert([100,1000,10000,100000].includes(step))
   assert.deepEqual(values,[step,value,value-step,value-2*step,value+step,value+2*step],'Number-line values mismatch')
   assert(item.solution.includes(`Pfeil: ${fmt(value)}. Rückwärts: ${fmt(value-step)}, ${fmt(value-2*step)}; vorwärts: ${fmt(value+step)}, ${fmt(value+2*step)}.`))
   const html=render(React.createElement(MathReasoningBlock,{task:{...task,items:[item]}}))
   const ticks=[...html.matchAll(/data-million-tick="\d+" x1="([\d.]+)"/g)].map(m=>+m[1]);assert.equal(ticks.length,11)
   for(let i=1;i<ticks.length;i++)assert.equal(ticks[i]-ticks[i-1],44)
   assert(html.includes(`M${45+index*44} 10V34`));assert(!html.includes(`>${fmt(value)}</text>`))
 }
 if(item.variant==='places') {
  if(record)placeTargets.add(d.target)
  assert.deepEqual(values,String(d.target).padStart(7,'0').split('').map(Number),'Place digits mismatch')
  assert(item.solution.startsWith(values.map((n,i)=>`${['M','HT','ZT','T','H','Z','E'][i]}: ${n}`).join('; ')+'.'))
  assert.equal(values.reduce((sum,n,i)=>sum+n*10**(6-i),0),d.target)
  assert(item.prompt.includes(fmt(d.target)))
 }
 if(item.variant==='word') {
  assert.equal(values[0],d.digit*100000+(d.digit+1)*1000,'Word number mismatch');assert.deepEqual(values.slice(1),[d.digit,0,d.digit+1])
  const words=['','einhundertzweitausend','zweihundertdreitausend','dreihundertviertausend','vierhundertfünftausend','fünfhundertsechstausend','sechshundertsiebentausend','siebenhundertachttausend']
  assert(item.prompt.includes(`„${words[d.digit]}“`),'Number word prompt mismatch')
  assert(item.solution.startsWith(`${words[d.digit]} = ${fmt(values[0])} = ${d.digit} HT + 0 ZT + ${d.digit+1} T.`))
 }
 if(item.variant==='neighbours') {
  assert.deepEqual(values,[d.n-d.n%1000,d.n-d.n%1000+1000,d.n-d.n%10000,d.n-d.n%10000+10000],'Neighbour values mismatch')
  assert(values[0]<d.n&&d.n<values[1]&&values[2]<d.n&&d.n<values[3])
  assert(item.prompt.includes(fmt(d.n)))
  assert(item.solution.startsWith(`${fmt(values[0])} < ${fmt(d.n)} < ${fmt(values[1])}. ${fmt(values[2])} < ${fmt(d.n)} < ${fmt(values[3])}.`))
  if(record)values.forEach(n=>neighbourBounds.add(n))
 }
 if(item.variant==='roundingError') {
  const round=(n,step)=>Math.floor((n+step/2)/step)*step
  assert.equal(values[0],round(d.n,100000),'Direct rounding mismatch')
  assert.equal(values[1],round(round(d.n,1000),100000),'Cascading rounding mismatch')
  assert(item.solution.startsWith(`Direkt: ${fmt(values[0])},`));assert(item.solution.includes(`auf Hunderttausender ${fmt(values[1])},`))
  assert(item.solution.includes('Der Auftrag verlangt direktes Runden'))
  assert.notEqual(values[0],values[1])
 }
 if(item.variant==='carry') {
  assert.equal(values[0],d.target,'Successor mismatch');assert(item.prompt.includes(fmt(d.target-1)))
  assert(item.solution.startsWith(`Nachfolger ist ${fmt(values[0])}.`))
  assert(item.solution.includes('Man addiert 1 statt eine Ziffer anzuhängen'))
  for(const [a,b] of [['E','Z'],['Z','H'],['H','T'],['T','ZT'],['ZT','HT']])assert(item.solution.includes(`10 ${a} werden 1 ${b}`),'Carry explanation mismatch')
  if(d.target===1000000)assert(item.solution.includes('10 HT zu 1 M'),'Million carry required')
 }
 if(item.variant==='allNumbers') {
  const digits=[d.digit,d.digit+1,d.digit+2], expected=[]
  for(let n=100;n<=999;n++) {
   const ds=String(n).split('').map(Number)
   if(new Set(ds).size===3 && ds.every(x=>digits.includes(x))) expected.push(n*1000)
  }
  const found=item.solution.split('. Drei Möglichkeiten')[0].split('; ').map(number)
  assert.deepEqual(found,expected,'Complete permutation list mismatch')
 }
 if(item.variant==='roundingRange') {
  if(record)roundingTargets.add(d.target)
  const [lo,hi,count]=values
  assert.equal(Math.round(lo/100000)*100000,d.target); assert.equal(Math.round(hi/100000)*100000,d.target)
  assert.equal(lo,Math.max(0,d.target-50000));assert.equal(hi,Math.min(1000000,d.target+49999))
  if(lo>0)assert.notEqual(Math.floor((lo-1+50000)/100000)*100000,d.target,'Rounding lower endpoint not minimal')
  if(hi<1000000) assert.notEqual(Math.floor((hi+1+50000)/100000)*100000,d.target,'Rounding upper endpoint not maximal')
  assert.equal(count,hi-lo+1); assert(hi<=1000000 && lo>=0)
  assert(item.solution.includes(`von ${fmt(lo)} bis ${fmt(hi)} einschließlich; Anzahl ${fmt(count)}`))
  if(d.target===0) {
   assert(item.solution.includes('Die untere Grenze des vorgegebenen Zahlenraums ist 0.'),'Zero needs number-space boundary explanation, not rounding midpoint')
   assert(!item.solution.includes('Die untere Mitte 0'))
  }
 }
}
try {
 for (let seed = 1; seed <= 100; seed++) {
  let state = seed
  Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
  for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
   const task = gen({ grade: 4, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
   assert.equal(task.type, type); assert.equal(task.items.length, 6); assert.equal(isCompositeSingleMathTask(task), false)
   for (const [index, item] of task.items.entries()) {
    verifyItem(item,task,index,mode)
    checked++
   }
   if(seed===1) for(const colorMode of ['color','bw']) {
    const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode,measureItems:true})), solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true,measureItems:true}))
    assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution)); assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))
   }
  }
 }
} finally { Math.random=original }
// Force minimum/maximum random draws; restore randomness even on failure.
try {
 for (const random of [0, 1 - Number.EPSILON]) {
  Math.random = () => random
  for (const mode of ['AB_I','AB_II','AB_III','mixed']) {
   const task=gen({grade:4,thema:topic,selectedTaskTypes:[type],tasksPerLevel:24,demandMode:mode}).tasks[0]
   assert.equal(task.items.length,24)
   for(const [index,item] of task.items.entries()) {
    verifyItem(item,task,index,mode)
    assert(!/NaN|undefined/.test(item.solution)); assert(item.data.target>=0 && item.data.target<=1000000)
    assert(item.data.n>=0 && item.data.n<=1000000)
    checked++
   }
  }
 }
} finally { Math.random=original }
assert.equal(variants.size,9)
// The same oracle must reject a corrupted real task.
for(const sample of samples.values()) {
 const item=structuredClone(sample), task={items:[item],solutionItems:[item.solution]}
 const answer=item.lines.flat().find(segment=>typeof segment!=='string')
 if(answer)answer.answer=answer.answer==='individuell'?'0':fmt(parseNumber(answer.answer)+1)
 else {item.solution=item.solution.replace(/; [^;]+/,'');task.solutionItems=[item.solution]}
 assert.throws(()=>verifyItem(item,task,0,item.level,false),assert.AssertionError,`${item.variant}: corrupted answer must fail`)
 const wrongText=structuredClone(sample);wrongText.solution='Falsche Musterlösung.'
 assert.throws(()=>verifyItem(wrongText,{solutionItems:[wrongText.solution]},0,wrongText.level,false),assert.AssertionError,`${item.variant}: corrupted solution text must fail`)
}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;')
for(const item of samples.values())for(const colorMode of ['color','bw']) {
 const task={items:[item],solutionItems:[item.solution]}
 const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode}))
 const solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true}))
 const expected=item.lines.flat().filter(s=>typeof s!=='string').map(s=>escape(s.answer))
 const blanks=html=>[...html.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].map(m=>m[1])
 assert.deepEqual(blanks(pupil),expected.map(()=>''));assert.deepEqual(blanks(solution),expected)
 assert(solution.includes(escape(item.solution)));assert(!pupil.includes(escape(item.solution)))
 assert(pupil.includes(`data-demand-variant="${item.variant}"`));assert(solution.includes(`data-demand-variant="${item.variant}"`))
}
for(const targets of [placeTargets,roundingTargets])assert(targets.has(0)&&targets.has(1000000),'Actual place/rounding tasks must include 0 and 1,000,000')
assert(neighbourBounds.has(0)&&neighbourBounds.has(1000000),'Actual neighbour answers must include both number-space boundaries 0 and 1,000,000')
const config=getTopicConfig(4,topic)
assert.deepEqual(config.defaultTaskTypes,['stellenwert_million','runden','groesser_kleiner_gleich'])
assert.throws(()=>gen({grade:2,thema:'k2_laengen_messen',selectedTaskTypes:[type]}),/nur für Klasse 4/)
const out=path.resolve(root,'output/math/k4-orientierung'); fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'), JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:4,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:4,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS orientation4: ${checked} items, independent complete permutation search and rounding boundaries, conversions, render modes, isolation and unchanged defaults`)

