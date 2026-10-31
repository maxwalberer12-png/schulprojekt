const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { generateMeasure4Reasoning } = require('../lib/generators/mathe/measure4Reasoning.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')


const original=Math.random, modes=['AB_I','AB_II','AB_III','mixed']
let checked=0
for(const [kind,topic,type,defaults] of [
 ['length','k4_groessen_laengen','laengen_entdecken_k4',['laengen_komma_k4','laengen_umrechnen_k4','rechnen_laengen_k4']],
 ['weight','k4_groessen_gewichte','gewichte_entdecken_k4',['gewichte_umrechnen_k4','bruchteile_groessen_k4','rechnen_gewichte_k4']],
 ['volume','k4_groessen_hohlmasse','hohlmasse_entdecken_k4',['gewichte_hohlmasse']],
]) {
 const variants=new Set(),bounds=new Set(),factors=new Set()
 function verify(task,mode) {
  task.items.forEach((item,i)=>{
   checked++;variants.add(item.variant);assert.equal(task.solutionItems[i],item.solution)
   if(mode!=='mixed')assert.equal(item.level,mode)
   const {big,small,factor,whole,part,value,numerator,denominator,second,pairs,low,high}=item.data
   assert.equal(item.data.kind,kind);factors.add(factor)
   const unitFactors={km:1000000,m:1000,dm:100,cm:10,mm:1,t:1000000,kg:1000,g:1,l:1000,ml:1}
   assert.equal(unitFactors[big]/unitFactors[small],factor)
   const n=x=>Number(x.replaceAll('.','').replace(',','.'))
   const answers=item.lines.flat().filter(x=>typeof x!=='string').map(x=>n(x.answer))
   if(item.variant==='convert') {assert.equal(value,whole*factor+part);assert.deepEqual(answers,[value,value/factor])}
   else if(item.variant==='fraction') {assert.deepEqual(answers,[value,value*numerator/denominator]);assert.equal(value,whole*factor);assert([2,4].includes(denominator));assert(Number.isInteger(answers[1]))}
   else if(item.variant==='decimalError') {assert(factor>=100);assert.deepEqual(answers,[value/factor]);assert.notEqual(whole+part/10,value/factor)}
   else if(item.variant==='mixedSum') {assert.equal(value+second,(whole+1)*factor);assert.deepEqual(answers,[value+second,whole+1])}
   else if(item.variant==='allCombinations') {
    const expected=[];for(let x=0;x<=20;x++)for(let y=0;y<=20;y++)if(x*factor/4+y*factor/2===value)expected.push([x,y])
    const key=p=>p.join(';');assert.deepEqual(pairs.map(key).sort(),expected.map(key).sort());expected.forEach(([x,y])=>assert(item.solution.includes(`(${x}; ${y})`)))
   } else {
    const expected=[];for(let v=0;v<=10*factor;v++)if(Math.round(v/factor)===whole)expected.push(v)
    assert.equal(low,expected[0]);assert.equal(high,expected.at(-1));assert.deepEqual(answers,[low,high,expected.length]);bounds.add(whole)
   }
  })
 }
 try {
  for(let seed=1;seed<=100;seed++) {
   let state=seed;Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
   for(const mode of modes) {
    const task=gen({grade:4,thema:topic,selectedTaskTypes:[type],tasksPerLevel:6,demandMode:mode}).tasks[0]
    assert.equal(task.items.length,6);verify(task,mode)
    if(seed===1)for(const colorMode of ['color','bw']){
     const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode,measureItems:true})),solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true,measureItems:true}))
     assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution));assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''));assert.equal((pupil.match(/data-math-measure-item=/g)||[]).length,6)
    }
   }
  }
  for(const value of [0,1-Number.EPSILON]) {Math.random=()=>value;for(const mode of modes) verify(generateMeasure4Reasoning(kind,24,mode),mode)}
 } finally {Math.random=original}
 assert.equal(variants.size,6);assert(bounds.has(0)&&bounds.has(10));assert(factors.has(1000))
 const config=getTopicConfig(4,topic);assert.deepEqual(config.defaultTaskTypes,defaults)
 assert.deepEqual(gen({grade:4,thema:topic,selectedTaskTypes:[type],tasksPerLevel:3}).tasks.map(t=>t.type),[type])
 for(const [grade,thema] of [[3,'k3_groessen_laengen'],[4,'k4_zr1m_orientierung']])assert.throws(()=>gen({grade,thema,selectedTaskTypes:[type]}),/nur für Klasse 4/)
 const out=path.resolve(root,'output/math/'+{length:'k4-laengen',weight:'k4-gewichte',volume:'k4-hohlmasse'}[kind]);fs.mkdirSync(out,{recursive:true})
 fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:4,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:4,topic,taskType,explicitCount:count})]))})),null,2))
 console.log(`PASS measure4 ${kind}: 2592 items, six variants, unit factors, decimal zeros, fractions, mixed sums, exhaustive combinations and rounding boundaries`)
}
assert.equal(checked,7776)
