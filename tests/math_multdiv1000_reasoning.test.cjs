const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { generateMultDiv1000Reasoning } = require('../lib/generators/mathe/multDiv1000Reasoning.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')


const original = Math.random, variants = new Set(), rests = new Set(), divisors = new Set()
const topic = 'k3_mult_div', type = 'mult_div_entdecken_k3'
let checked = 0
function verify(task, mode) {
 task.items.forEach((item, i) => {
  checked++; variants.add(item.variant)
  assert.equal(task.solutionItems[i], item.solution)
  if (mode !== 'mixed') assert.equal(item.level, mode)
  const {factor,other,product,divisor,quotient,remainder,dividend} = item.data
  assert.equal(product,factor*other);assert.equal(dividend,divisor*quotient+remainder)
  assert(divisor>=2 && divisor<=9 && remainder>=0 && remainder<divisor)
  assert(product<=1000 && dividend<=1000)
  for (const m of item.solution.matchAll(/(\d+) ([+−·:]) (\d+) = (\d+)(?!\d| Rest)/g)) {
   const a=Number(m[1]),b=Number(m[3]),r=Number(m[4]);assert.equal(r,m[2]==='+'?a+b:m[2]==='−'?a-b:m[2]==='·'?a*b:a/b)
   assert(a<=1000 && b<=1000 && r<=1000 && r>=0)
  }
  const answers=item.lines.flat().filter(x=>typeof x!=='string').map(x=>Number(x.answer))
  if(item.variant==='multiplyParts') assert.deepEqual(answers,[factor*Math.floor(other/10)*10,factor*(other%10),product])
  if(item.variant==='divideProbe') {assert.deepEqual(answers,[quotient,remainder,quotient,remainder,dividend]);rests.add(remainder)}
  if(item.variant==='compareProducts') {assert.equal(other%10,9);assert.deepEqual(answers,[product]);assert(item.solution.includes('zu viel'))}
  if(item.variant==='compareDivisions') {assert.equal(remainder,0);assert.deepEqual(answers,[quotient]);assert(item.solution.includes('denselben Teiler'))}
  if(item.variant==='remainderError') {
   assert.equal(divisor*(quotient-1)+(remainder+divisor),dividend)
   assert(remainder+divisor>=divisor);assert.deepEqual(answers,[quotient,remainder]);assert(item.solution.includes('nicht negativ'))
  }
  if(item.variant==='allDividends') {
   divisors.add(divisor)
   const expected=[];for(let n=0;n<=1000;n++)if(Math.floor(n/divisor)===quotient)expected.push(n)
   const found=[...item.solution.matchAll(/(\d+) \(Rest (\d+)\)/g)].map(m=>{assert.equal(Number(m[2]),Number(m[1])%divisor);return Number(m[1])})
   assert.deepEqual(found,expected);assert(item.solution.includes('alle'))
  }
  if(item.variant==='productRule') {assert.equal(other%2,0);assert.equal(factor*2*(other/2),product);assert(item.solution.includes('verdoppelt sich das Produkt'));assert(item.solution.includes('Beispiele allein reichen'))}
 })
}
try {
 for(let seed=1;seed<=100;seed++) {
  let state=seed;Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  for(const mode of ['AB_I','AB_II','AB_III','mixed']) {
   const task=gen({grade:3,thema:topic,selectedTaskTypes:[type],tasksPerLevel:6,demandMode:mode}).tasks[0]
   assert.equal(task.items.length,6);verify(task,mode)
   if(seed===1)for(const colorMode of ['color','bw']) {
    const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode,measureItems:true}))
    const solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true,measureItems:true}))
    assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution))
    assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))
    assert.equal((pupil.match(/data-math-measure-item=/g)||[]).length,6)
    assert(!pupil.includes('Alle Ausgangszahlen:'))
   }
  }
 }
 for(const value of [0,1-Number.EPSILON]) {Math.random=()=>value;for(const mode of ['AB_I','AB_II','AB_III','mixed'])verify(generateMultDiv1000Reasoning(24,mode),mode)}
}finally{Math.random=original}
assert.equal(variants.size,7);assert.equal(divisors.size,8);assert(rests.has(0));assert(rests.has(8))
const config=getTopicConfig(3,topic)
assert.deepEqual(config.defaultTaskTypes,['zehner_einmaleins','halbschriftlich_multiplikation','halbschriftlich_division'])
const selected=[type,'halbschriftlich_division']
assert.deepEqual(gen({grade:3,thema:topic,selectedTaskTypes:selected,tasksPerLevel:3}).tasks.map(t=>t.type),selected)
for(const [grade,thema] of [[2,'k2_zr100_orientierung'],[3,'k3_zr1000_schriftlich'],[4,'k4_zr1m_schriftlich_add_sub']])assert.throws(()=>gen({grade,thema,selectedTaskTypes:[type]}),/nur für Klasse 3/)
const out=path.resolve(root,'output/math/k3-multdiv');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:3,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:3,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS multdiv1000: ${checked} items, 7 variants, full dividend searches, zero/max rests, strategies, probes, product rule, render and isolation`)
