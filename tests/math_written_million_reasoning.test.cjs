const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { generateWrittenMillionReasoning } = require('../lib/generators/mathe/writtenMillionReasoning.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), digits = new Set()
const topic = 'k4_zr1m_schriftlich_add_sub', type = 'schriftlich_entdecken_k4'
let checked = 0
function verify(task, mode) {
 task.items.forEach((item, i) => {
  checked++; variants.add(item.variant)
  assert.equal(task.solutionItems[i], item.solution)
  if (mode !== 'mixed') assert.equal(item.level, mode)
  const {a,b,result,digit,pairs} = item.data
  assert(a >= 0 && b >= 0 && result <= 1000000 && result >= 0)
  assert.equal(result, item.variant === 'unbundleZeros' || item.data.operation==='−' ? a-b : a+b+(item.variant === 'allDigitPairs' ? digit*1000 : 0))
  const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => Number(x.answer))
  if(item.variant==='chooseCalculation') {
   assert(['+','−'].includes(item.data.operation));assert.deepEqual(answers,[result])
   assert(item.prompt.includes('im Kopf, halbschriftlich oder schriftlich'));assert(item.prompt.includes('Entscheide selbst'));assert(item.solution.includes('Andere korrekt ausgeführte Berechnungsarten'))
   if(item.data.easy){assert.equal(a%100000,0);assert.equal(b%1000,0)}
  } else if(item.variant === 'carryMillion') {
   let carry=0; for(let place=1;place<=100000;place*=10) { carry=Math.floor((Math.floor(a/place)%10+Math.floor(b/place)%10+carry)/10); assert.equal(carry,1) }
   assert.equal(result,1000000); assert.deepEqual(answers,[1,1,1,1,1,1,result])
  } else if(item.variant === 'unbundleZeros') {
   assert.deepEqual(answers,[a/100000-1,9,9,9,9,10,result]); assert.equal(answers[0]*100000+answers[1]*10000+answers[2]*1000+answers[3]*100+answers[4]*10+answers[5],a)
  } else if(item.variant === 'carryError') { assert.deepEqual(answers,[result]); assert(item.solution.includes('um 1.000 zu klein')) }
  else if(item.variant === 'estimateLimit') {
   assert.deepEqual(answers,[Math.round(a/1000)*1000+Math.round(b/1000)*1000,result]); assert(item.solution.includes('garantiert keine'))
  } else {
   digits.add(digit)
   const expected=[]
   for(let x=0;x<10;x++) for(let y=0;y<10;y++) if([a+b+digit*1000,a+b+(10+digit)*1000].includes(a+x*1000+b+y*1000)) expected.push([x,y])
   assert.deepEqual(pairs,expected)
   for(const target of [a+b+digit*1000,a+b+(10+digit)*1000]) {
    const valid=expected.filter(([x,y])=>a+b+(x+y)*1000===target)
    if(!valid.length) assert(item.solution.includes('keine Paare'))
    valid.forEach(([x,y])=>assert(item.solution.includes(`(${x}, ${y})`)))
   }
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
    assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))
    assert.equal((pupil.match(/data-math-measure-item=/g)||[]).length,6)
   }
  }
 }
 for(const value of [0,1-Number.EPSILON]) {Math.random=()=>value;for(const mode of ['AB_I','AB_II','AB_III','mixed']) verify(generateWrittenMillionReasoning(24,mode),mode)}
} finally {Math.random=original}
assert.equal(variants.size,6);assert.equal(digits.size,10)
const config=getTopicConfig(4,topic)
assert.deepEqual(config.defaultTaskTypes,['schriftlich_addition','schriftlich_subtraktion','ueberschlag_kontrolle'])
const selected=[type,'schriftlich_subtraktion']
assert.deepEqual(gen({grade:4,thema:topic,selectedTaskTypes:selected,tasksPerLevel:3}).tasks.map(t=>t.type),selected)
for(const [grade,thema] of [[2,'k2_zr100_orientierung'],[3,'k3_zr1000_schriftlich'],[4,'k4_zr1m_orientierung']]) assert.throws(()=>gen({grade,thema,selectedTaskTypes:[type]}),/nur für Klasse 4/)
const out=path.resolve(root,'output/math/k4-schriftlich');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:4,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:4,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS writtenMillion: ${checked} items, 6 variants including free method choice, all ten digit targets exhaustively checked, carries, zero unbundling, estimate limits, render and isolation`)
