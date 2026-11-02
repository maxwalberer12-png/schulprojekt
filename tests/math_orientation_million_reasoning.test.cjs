// LehrplanPLUS Grundschule Mathematik - Lernbereich 1: Zahlen und Operationen (Klasse 4)
// 1.1 Zahlen strukturieren und Zahlbeziehungen verstehen:
// "Die Schülerinnen und Schüler orientieren sich im Zahlenraum bis 1.000.000, lesen und schreiben große Zahlen stellenwertgerecht, runden sachangemessen und bestimmen Nachbarzahlen."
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
try {
 for (let seed = 1; seed <= 100; seed++) {
  let state = seed
  Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
  for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
   const task = gen({ grade: 4, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
   assert.equal(task.type, type); assert.equal(task.items.length, 6); assert.equal(isCompositeSingleMathTask(task), false)
   for (const [index, item] of task.items.entries()) {
    variants.add(item.variant); assert.equal(task.solutionItems[index], item.solution)
    if (mode !== 'mixed') assert.equal(item.level, mode)
    const d = item.data, answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => x.answer)
    const number=s=>Number(s.replaceAll('.','')), values=answers.map(number)
    if(item.variant==='estimateCollection') {
      assert([20,30,40,50].includes(d.sampleCount));assert.deepEqual(answers,['individuell','individuell'])
      assert(item.prompt.includes(`Vergleichsmenge von ${d.sampleCount}`));assert(item.prompt.includes('zwei verschiedene Wege'));assert(item.prompt.includes('führe ihn aus'))
      assert(item.solution.includes('keine vorgegebene Musteranzahl'));assert(item.solution.includes('Rest kleiner als Gruppengröße'));assert(item.solution.includes('Abweichung ist erlaubt'))
    }
    if(item.variant==='numberLineMillion') {
      const start=d.lineStart,step=d.lineStep,index=d.lineIndex,value=start+step*index
      assert(start>=0&&start+10*step<=1000000);assert([100,1000,10000,100000].includes(step))
      assert.deepEqual(values,[step,value,value-step,value-2*step,value+step,value+2*step])
      const html=render(React.createElement(MathReasoningBlock,{task:{...task,items:[item]}}))
      const ticks=[...html.matchAll(/data-million-tick="\d+" x1="([\d.]+)"/g)].map(m=>+m[1]);assert.equal(ticks.length,11)
      for(let i=1;i<ticks.length;i++)assert.equal(ticks[i]-ticks[i-1],44)
      assert(html.includes(`M${45+index*44} 10V34`));assert(!html.includes(`>${number(value.toLocaleString('de-DE'))}</text>`))
    }
    if(item.variant==='places') assert.equal(values.reduce((sum,n,i)=>sum+n*10**(6-i),0),d.target)
    if(item.variant==='word') { assert.equal(values[0],d.digit*100000+(d.digit+1)*1000); assert.deepEqual(values.slice(1),[d.digit,0,d.digit+1]) }
    if(item.variant==='neighbours') { assert(values[0]<d.n && values[1]>d.n); assert.equal(values[1]-values[0],1000); assert(values[2]<d.n && values[3]>d.n); assert.equal(values[3]-values[2],10000) }
    if(item.variant==='roundingError') {
     assert.equal(values[0],Math.round(d.n/100000)*100000)
     assert.equal(values[1],Math.round(Math.round(d.n/1000)*1000/100000)*100000)
     assert.notEqual(values[0],values[1])
    }
    if(item.variant==='carry') assert.equal(values[0],d.target)
    if(item.variant==='allNumbers') {
     const digits=[d.digit,d.digit+1,d.digit+2], expected=[]
     for(let n=100;n<=999;n++) {
      const ds=String(n).split('').map(Number)
      if(new Set(ds).size===3 && ds.every(x=>digits.includes(x))) expected.push(n*1000)
     }
     const found=item.solution.split('. Drei Möglichkeiten')[0].split('; ').map(number)
     assert.deepEqual(found,expected)
    }
    if(item.variant==='roundingRange') {
     const [lo,hi,count]=values
     assert.equal(Math.round(lo/100000)*100000,d.target); assert.equal(Math.round(hi/100000)*100000,d.target)
     assert.notEqual(Math.round((lo-1)/100000)*100000,d.target)
     if(hi<1000000) assert.notEqual(Math.round((hi+1)/100000)*100000,d.target)
     assert.equal(count,hi-lo+1); assert(hi<=1000000 && lo>=0)
    }
    checked++
   }
   if(seed===1) for(const colorMode of ['color','bw']) {
    const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode,measureItems:true})), solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true,measureItems:true}))
    assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution)); assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))
   }
  }
 }
} finally { Math.random=original }
// Force empty/full cups and minimum/maximum scales.
try {
 for (const random of [0, 1 - Number.EPSILON]) {
  Math.random = () => random
  for (const mode of ['AB_I','AB_II','AB_III','mixed']) {
   const task=gen({grade:4,thema:topic,selectedTaskTypes:[type],tasksPerLevel:24,demandMode:mode}).tasks[0]
   assert.equal(task.items.length,24)
   for(const item of task.items) {
    assert(!/NaN|undefined/.test(item.solution)); assert(item.data.target>=100000 && item.data.target<=1000000)
    assert(item.data.n>=0 && item.data.n<=1000000)
    checked++
   }
  }
 }
} finally { Math.random=original }
assert.equal(variants.size,9)
const config=getTopicConfig(4,topic)
assert.deepEqual(config.defaultTaskTypes,['stellenwert_million','runden','groesser_kleiner_gleich'])
assert.throws(()=>gen({grade:2,thema:'k2_laengen_messen',selectedTaskTypes:[type]}),/nur für Klasse 4/)
const out=path.resolve(root,'output/math/k4-orientierung'); fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'), JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:4,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:4,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS orientation4: ${checked} items, independent complete permutation search and rounding boundaries, conversions, render modes, isolation and unchanged defaults`)

