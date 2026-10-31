const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { isCompositeSingleMathTask } = require('../lib/mathWorksheetPagination.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), topic = 'k3_groessen_geld', type = 'geld_entdecken_k3'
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
    const cents = value => Math.round(Number(value.replace(',','.'))*100)
    if(item.variant==='mixedMoney') { assert.equal(cents(answers[0]),d.euros*100+d.cents); assert.equal(+answers[1],d.euros*100+d.cents) }
    if(item.variant==='change' || item.variant==='compareChange') assert.equal(cents(answers[0])+d.price,d.paid)
    if(item.variant==='decimalMoneyError') {
     assert.equal(cents(answers[0]),d.euros*100+d.cents)
     if(d.cents===0) assert(item.solution.includes('kein Wertfehler'))
     else assert(item.solution.includes(`${d.cents*10} Cent`))
    }
    if(item.variant==='allCoins') {
     const expected=[]
     for(let ones=0;ones<=8;ones++) for(let halves=0;halves<=8;halves++) if(50*halves+100*ones===d.target) expected.push([halves,ones])
     const found=[...item.solution.matchAll(/(\d+) · 50 ct \+ (\d+) · 1 €/g)].map(m=>[+m[1],+m[2]])
     assert.deepEqual(found,expected); assert(item.space>=224)
    }
    if(item.variant==='changeRule') {
     assert.equal((d.paid+d.target)-(d.price+d.target),d.paid-d.price)
     assert(item.solution.includes('Sonst fehlt Geld')); assert(item.solution.includes('Beispiele allein reichen nicht'))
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
    assert(!/NaN|undefined/.test(item.solution)); assert(item.data.cents>=0 && item.data.cents<=9)
    if(item.variant==='decimalMoneyError' && random===0) assert(item.solution.includes('kein Wertfehler'))
    checked++
   }
  }
 }
} finally { Math.random=original }
assert.equal(variants.size,6)
const config=getTopicConfig(3,topic)
assert.deepEqual(config.defaultTaskTypes,['geld_schriftlich'])
assert.throws(()=>gen({grade:2,thema:'k2_laengen_messen',selectedTaskTypes:[type]}),/nur für Klasse 3/)
const out=path.resolve(root,'output/math/k3-geld'); fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'), JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:3,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:3,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS money3: ${checked} items, independent complete coin search, conversions, render modes, isolation and unchanged defaults`)

