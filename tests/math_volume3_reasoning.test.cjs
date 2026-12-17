const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { isCompositeSingleMathTask } = require('../lib/mathWorksheetPagination.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), topic = 'k3_groessen_hohlmasse', type = 'hohlmasse_entdecken_k3'
let checked = 0
try {
 for (let seed = 1; seed <= 100; seed++) {
  let state = seed
  Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
  for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
   const task = gen({ grade: 3, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
   assert.equal(task.type, type); assert.equal(task.items.length, 6); assert.equal(isCompositeSingleMathTask(task), false)
   for (const [index, item] of task.items.entries()) {
    variants.add(item.variant); assert.equal(task.solutionItems[index], item.solution)
    if (mode !== 'mixed') assert.equal(item.level, mode)
    const d = item.data, answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => x.answer)
    if(item.variant==='measureAndEstimateCapacity') {
      assert.equal(answers.length,6);assert(answers.every(a=>a==='individuell'));assert(item.prompt.includes('500 ml und 1 l'));assert(item.prompt.includes('vor dem Messen'));assert(item.prompt.includes('auf Augenhöhe'));assert(item.prompt.includes('einem anderen Kind'))
      assert(item.solution.includes('ml-Anteil von 0 bis 999'));assert(item.solution.includes('Teilmenge'));assert(item.solution.includes('keine erfundenen'))
    }
    if(item.variant==='litresToMl') assert.equal(+answers[0],d.litres*1000+d.ml)
    if(item.variant==='completeLitre') assert.equal(+answers[0]+d.ml,1000)
    if(item.variant==='scaleError') {
     assert.equal(+answers[0],d.step); assert.equal(+answers[1],2*d.step)
     assert(item.prompt.includes(`${d.intervals} gleich große Abstände`)); assert(item.solution.includes(`${d.intervals+1} Striche`))
    }
    if(item.variant==='compareVolumes') assert.equal(+answers[0],100)
    if(item.variant==='allFillings') {
     const expected=[]
     for(let twos=0;twos<=8;twos++) for(let ones=0;ones<=8;ones++) if(100*ones+200*twos===d.target) expected.push([ones,twos])
     const found=[...item.solution.matchAll(/(\d+) · 100 ml \+ (\d+) · 200 ml/g)].map(m=>[+m[1],+m[2]])
     assert.deepEqual(found,expected); assert(item.space>=224)
    }
    if(item.variant==='ownScale') {
     for(const step of [50,100]) { assert.equal(d.ml%step,0); assert.equal(1000%step,0) }
     assert.notEqual(1000%300,0); assert(item.solution.includes('Andere zwei verschiedene')); assert(item.space>=224)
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
   const task=gen({grade:3,thema:topic,selectedTaskTypes:[type],tasksPerLevel:24,demandMode:mode}).tasks[0]
   assert.equal(task.items.length,24)
   for(const item of task.items) {
    assert(!/NaN|undefined/.test(item.solution)); assert(item.data.ml>=0 && item.data.ml<=1000)
    if(item.variant==='completeLitre') assert(item.solution.includes(`${1000-item.data.ml} ml`))
    checked++
   }
  }
 }
} finally { Math.random=original }
assert.equal(variants.size,7)
const config=getTopicConfig(3,topic)
assert.deepEqual(config.defaultTaskTypes,['messbecher_fuellstand','hohlmasse_ergaenzen_liter'])
assert.throws(()=>gen({grade:2,thema:'k2_laengen_messen',selectedTaskTypes:[type]}),/nur für Klasse 3/)
const out=path.resolve(root,'output/math/k3-hohlmasse'); fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'), JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:3,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:3,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS volumes3: ${checked} items, independent complete filling search, conversions, render modes, isolation and unchanged defaults`)

