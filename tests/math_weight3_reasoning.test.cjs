const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { isCompositeSingleMathTask } = require('../lib/mathWorksheetPagination.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), topic = 'k3_groessen_gewichte', type = 'gewichte_entdecken_k3'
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
    if(item.variant==='measureAndEstimateMass') {
      assert.equal(answers.length,6);assert(answers.every(a=>a==='individuell'));assert(item.prompt.includes('bevor du sie wiegst'));assert(item.prompt.includes('100 g und 1 kg'));assert(item.prompt.includes('Besprich mit einem anderen Kind'))
      assert(item.solution.includes('g-Anteil von 0 bis 999'));assert(item.solution.includes('nullen/tarieren'));assert(item.solution.includes('Keine festen'))
    }
    if(item.variant==='completeKilogram') assert.equal(+answers[0]+d.grams,1000)
    if(item.variant==='tonnes') assert.equal(+answers[0],d.target*10)
    if(item.variant==='balanceError') { assert.equal(+answers[0],d.target); assert(item.solution.includes(`${d.target} g + 200 g = ${d.target+200} g`)) }
    if(item.variant==='compareMass') assert.equal(+answers[0],(1000+d.grams)-(900+d.grams))
    if(item.variant==='allWeights') {
     const expected=[]
     for(let twos=0;twos<=8;twos++) for(let ones=0;ones<=8;ones++) if(100*ones+200*twos===d.target) expected.push([ones,twos])
     const found=[...item.solution.matchAll(/(\d+) · 100 g \+ (\d+) · 200 g/g)].map(m=>[+m[1],+m[2]])
     assert.deepEqual(found,expected); assert(item.space>=224)
    }
    if(item.variant==='balanceRule') { assert(item.solution.includes('Gleiche Stückzahl reicht nicht')); assert(item.solution.includes('Beispiele allein')) }
    checked++
   }
   if(seed===1) for(const colorMode of ['color','bw']) {
    const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode,measureItems:true})), solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true,measureItems:true}))
    assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution)); assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))
   }
  }
 }
} finally { Math.random=original }
// Force zero grams and maximum masses.
try {
 for (const random of [0, 1 - Number.EPSILON]) {
  Math.random = () => random
  for (const mode of ['AB_I','AB_II','AB_III','mixed']) {
   const task=gen({grade:3,thema:topic,selectedTaskTypes:[type],tasksPerLevel:24,demandMode:mode}).tasks[0]
   assert.equal(task.items.length,24)
   for(const item of task.items) {
    assert(!/NaN|undefined/.test(item.solution)); assert(item.data.grams>=0 && item.data.grams<=900)
    if(random===0 && item.variant==='completeKilogram') assert(item.solution.includes('1.000 g − 0 g = 1000 g'))
    checked++
   }
  }
 }
} finally { Math.random=original }
assert.equal(variants.size,7)
const config=getTopicConfig(3,topic)
assert.deepEqual(config.defaultTaskTypes,['gewichte_umrechnen_einzeln_k3','gewichte_ergaenzen_kg','waagen_gewicht'])
assert.throws(()=>gen({grade:2,thema:'k2_laengen_messen',selectedTaskTypes:[type]}),/nur für Klasse 3/)
const out=path.resolve(root,'output/math/k3-gewichte'); fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'), JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:3,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:3,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS weights3: ${checked} items, independent complete weight search, conversions, render modes, isolation and unchanged defaults`)

