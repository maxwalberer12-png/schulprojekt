const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { isCompositeSingleMathTask } = require('../lib/mathWorksheetPagination.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), topic = 'k3_groessen_zeit', type = 'zeit_entdecken_k3'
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
    if(item.variant==='measureAndEstimateTime') {
      assert.equal(answers.length,8);assert(answers.every(a=>a==='individuell'));assert(item.prompt.includes('10 s und 1 min'));assert(item.prompt.includes('bevor du misst'));assert(item.prompt.includes('einem anderen Kind'));assert(item.solution.includes('Rest von 0 bis 59'));assert(item.solution.includes('keine feste'))
    }
    if(item.variant==='findStartTime') {
      assert.equal(answers[0],`${String(Math.floor(d.start/60)).padStart(2,'0')}:${String(d.start%60).padStart(2,'0')}`)
      assert.equal(+answers[1],d.duration);assert.equal(+answers[2]*60 + +answers[3],d.duration);assert(d.start<1440&&d.start+d.duration>=1440);assert(item.solution.includes('am nächsten Tag'))
    }
    if(item.variant==='convertMinutes' || item.variant==='convertSeconds' || item.variant==='decimalTimeError') assert.equal(+answers[0],d.hours*60+d.minutes)
    if(item.variant==='midnight') {
     const [h,m]=answers[0].split(':').map(Number)
     assert.equal(1440+h*60+m-d.start,d.duration)
     assert(item.solution.includes('am nächsten Tag'))
    }
    if(item.variant==='allDurations') {
     const expected=[]
     for(let tens=0;tens<=8;tens++) for(let fives=0;fives<=8;fives++) if(5*fives+10*tens===d.target) expected.push([fives,tens])
     const found=[...item.solution.matchAll(/(\d+) · 5 min \+ (\d+) · 10 min/g)].map(m=>[+m[1],+m[2]])
     assert.deepEqual(found,expected); assert(item.space>=224)
    }
    if(item.variant==='durationRule') {
     assert.equal((1460+d.target)-(1430+d.target),30)
     assert(1430+d.target>=1440); assert(item.solution.includes('beide Zeitpunkte am nächsten Tag'))
     assert(item.solution.includes('Beispiele allein reichen nicht'))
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
    assert(!/NaN|undefined/.test(item.solution)); assert(item.data.minutes>=0 && item.data.minutes<=55)
    if(item.variant==='midnight') assert(item.data.start+item.data.duration>=1440)
    checked++
   }
  }
 }
} finally { Math.random=original }
assert.equal(variants.size,8)
const config=getTopicConfig(3,topic)
assert.deepEqual(config.defaultTaskTypes,['zeitpunkt_zeitdauer','zeiteinheiten_k3'])
assert.throws(()=>gen({grade:2,thema:'k2_laengen_messen',selectedTaskTypes:[type]}),/nur für Klasse 3/)
const out=path.resolve(root,'output/math/k3-zeit'); fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'), JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:3,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:3,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS time3: ${checked} items, independent complete duration search, conversions, render modes, isolation and unchanged defaults`)

