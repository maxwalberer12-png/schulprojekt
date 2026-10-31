const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { isCompositeSingleMathTask } = require('../lib/mathWorksheetPagination.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), topic = 'k3_sachaufgaben', type = 'sachaufgaben_entdecken_k3'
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
    if(item.variant==='selectData') assert.equal(+answers[0],d.a+d.b)
    if(item.variant==='modelGroups') assert.equal(+answers[0],d.groups*d.per)
    if(item.variant==='busRemainder') {
     const total=d.groups*d.per+d.rest, buses=Math.ceil(total/d.per)
     assert.equal(+answers[0],buses); assert.equal(+answers[1],buses*d.per-total)
     if(d.rest===0) assert(item.solution.includes('Die Aussage stimmt'))
    }
    if(item.variant==='missingInformation') { assert(item.solution.includes('Annahme:')); assert(d.groups*d.per<=1000) }
    if(item.variant==='allPackets') {
     const expected=[]
     for(let twenties=0;twenties<=15;twenties++) for(let thirties=0;thirties<=10;thirties++) if(20*twenties+30*thirties===d.target) expected.push([twenties,thirties])
     const found=[...item.solution.matchAll(/(\d+) · 20 \+ (\d+) · 30/g)].map(m=>[+m[1],+m[2]])
     assert.deepEqual(found,expected); assert(item.space>=224)
    }
    if(item.variant==='ownQuestions') { assert(2*d.a+d.b<=1000); assert(item.solution.includes('Restbestand ist nicht bestimmbar')) }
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
    assert(!/NaN|undefined/.test(item.solution)); assert(item.data.rest>=0 && item.data.rest<item.data.per)
    assert(item.data.a+item.data.b<=1000)
    checked++
   }
  }
 }
} finally { Math.random=original }
assert.equal(variants.size,6)
const config=getTopicConfig(3,topic)
assert.deepEqual(config.defaultTaskTypes,['sachaufgaben_k3'])
assert.throws(()=>gen({grade:2,thema:'k2_laengen_messen',selectedTaskTypes:[type]}),/nur für Klasse 3/)
const out=path.resolve(root,'output/math/k3-sachaufgaben'); fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'), JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:3,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:3,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS stories3: ${checked} items, independent complete packet search, conversions, render modes, isolation and unchanged defaults`)

