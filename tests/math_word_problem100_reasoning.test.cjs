const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original=Math.random, variants=new Set(), topic='k2_sachaufgaben', type='sachaufgaben_entdecken_k2'
let checked=0, exactBudget=false, shortBudget=false, enoughBudget=false, zeroPurchase=false
try {
 for(let seed=1;seed<=100;seed++) {
  let state=seed
  Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  for(const mode of ['AB_I','AB_II','AB_III','mixed']) {
   const task=gen({grade:2,thema:topic,selectedTaskTypes:[type],tasksPerLevel:6,demandMode:mode}).tasks[0]
   assert.equal(task.type,type);assert.equal(task.items.length,6)
   if(mode==='mixed')assert.deepEqual([...new Set(task.items.map(x=>x.level))],['AB_I','AB_II','AB_III'])
   for(const [index,item] of task.items.entries()) {
    checked++;variants.add(item.variant);if(mode!=='mixed')assert.equal(item.level,mode)
    assert.equal(task.solutionItems[index],item.solution)
    const {a,b,groups,price,budget}=item.data
    assert(a-b>=0 && 2*a+b<=100 && groups*b<=100 && groups*price<=100)
    for(const m of item.solution.matchAll(/(\d+) ([+−·:]) (\d+) = (\d+)/g)) {
     const x=+m[1],y=+m[3],expected=m[2]==='+'?x+y:m[2]==='−'?x-y:m[2]==='·'?x*y:x/y
     assert.equal(+m[4],expected)
    }
    if(item.variant==='selectInformation')assert(item.solution.includes('4 Stühle nicht'))
    if(item.variant==='modelGroups')assert(item.solution.includes(`${groups} gleich große Gruppen`))
    if(item.variant==='compareStoryWays')assert.equal((a+b)-b,(a-b)+b)
    if(item.variant==='divisionStoryError') { assert.equal(groups*b/groups,b);assert.notEqual(groups*b-groups,b);assert(item.solution.includes('Probe')) }
    if(item.variant==='missingPrice') {
     exactBudget ||= groups*price===budget;shortBudget ||= groups*price>budget;enoughBudget ||= groups*price<budget
     assert(item.solution.includes(groups*price<=budget?'Budget reicht;':'Budget reicht nicht;'))
     assert(item.solution.includes('Andere ausdrückliche'))
    }
    if(item.variant==='allPurchases') {
     const expected=[]
     for(let h=0;h<=budget;h++)for(let s=0;s<=budget;s++)if(2*h+3*s===budget)expected.push([h,s])
     const actual=[...item.solution.matchAll(/(\d+) Hefte? und (\d+) Stifte?/g)].map(m=>[+m[1],+m[2]])
     assert.deepEqual(actual,expected);zeroPurchase ||= actual.some(pair=>pair.includes(0))
     assert(item.prompt.includes('auch 0'))
    }
    if(item.variant==='estimateStory') { assert(item.solution.includes('8 Flaschen'));assert(item.solution.includes('Aufrunden'));assert(item.solution.includes('Annahme')) }
   }
   if(seed===1)for(const colorMode of ['color','bw']) {
    const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode,measureItems:true})),solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true,measureItems:true}))
    assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution));assert.equal((pupil.match(/data-math-measure-item=/g)||[]).length,6)
    assert(!pupil.includes('Alle Möglichkeiten:'))
   }
  }
 }
}finally{Math.random=original}
assert.equal(variants.size,8);assert(exactBudget&&shortBudget&&enoughBudget&&zeroPurchase)
const config=getTopicConfig(2,topic);assert.deepEqual(config.defaultTaskTypes,['sachaufgaben_k2'])
assert.throws(()=>gen({grade:1,thema:'k1_geld',selectedTaskTypes:[type]}),/nur für Klasse 2/)
assert.throws(()=>gen({grade:2,thema:'k2_geld',selectedTaskTypes:[type]}),/nur für Klasse 2/)
const out=path.resolve(root,'output/math/k2-sachaufgaben');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:2,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:2,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS wordProblem100: ${checked} items; arithmetic, budgets, exhaustive purchases, alternatives, render and topic isolation`)
