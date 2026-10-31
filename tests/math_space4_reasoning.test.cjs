const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { Space4ReasoningBlock: MathReasoningBlock } = require('../components/mathe/Space4ReasoningBlock.tsx')
const { generateSpace4Reasoning } = require('../lib/generators/mathe/space4Reasoning.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), digits = new Set()
const topic = 'k4_geometrie_koerper', type = 'raum_entdecken_k4'
let checked = 0
function verify(task, mode) {
 task.items.forEach((item, i) => {
  checked++; variants.add(item.variant)
  assert.equal(task.solutionItems[i], item.solution)
  if (mode !== 'mixed') assert.equal(item.level, mode)
  const {heights,second,pattern,front,total,plans}=item.data
  const answers=item.lines.flat().filter(x=>typeof x!=='string').map(x=>x.answer)
  const row=p=>`${p[0]},${p[1]} / ${p[2]},${p[3]}`
  if(item.variant==='views') {
   const projected=[0,0],side=[0,0];heights.forEach((h,j)=>{projected[j%2]=Math.max(projected[j%2],h);const depth=j<2?1:0;side[depth]=Math.max(side[depth],h)})
   assert.deepEqual(answers,[projected.join('; '),side.join('; '),String(heights.filter(h=>h>0).length)])
  } else if(item.variant==='quarterTurn') {
   const next=[0,0,0,0];pattern.forEach((v,j)=>{const x=j%2,y=Math.floor(j/2);next[x*2+1-y]=v})
   assert(item.solution.includes(row(next)))
   const taskOne={...task,items:[item]},pupil=render(React.createElement(MathReasoningBlock,{task:taskOne})),solution=render(React.createElement(MathReasoningBlock,{task:taskOne,isSolution:true}))
   assert.equal((pupil.match(/data-turn-mark=/g)||[]).length,1);assert.equal((solution.match(/data-turn-mark=/g)||[]).length,2)
  } else if(item.variant==='sameFront') {assert.deepEqual([Math.max(heights[0],heights[2]),Math.max(heights[1],heights[3])],[Math.max(second[0],second[2]),Math.max(second[1],second[3])]);assert.notDeepEqual(heights,second)}
  else if(item.variant==='symmetryError') {assert.deepEqual(pattern,[...pattern].reverse());assert.notDeepEqual(pattern,[pattern[2],pattern[0],pattern[3],pattern[1]])}
  else {
   const all=[];for(let a=0;a<=1;a++)for(let b=0;b<=1;b++)for(let c=0;c<=1;c++)for(let d=0;d<=1;d++) {
    const p=[a,b,c,d];if(item.variant==='allPlans'?Math.max(a,c)===front[0]&&Math.max(b,d)===front[1]:a+b+c+d===total&&a===d&&b===c) all.push(p)
   }
   assert.deepEqual(plans.map(row).sort(),all.map(row).sort());all.forEach(p=>assert(item.solution.includes(row(p))))
   if(!all.length) assert(item.solution.includes('Kein Muster'))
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
 for(const value of [0,1-Number.EPSILON]) {Math.random=()=>value;for(const mode of ['AB_I','AB_II','AB_III','mixed']) verify(generateSpace4Reasoning(24,mode),mode)}
} finally {Math.random=original}
assert.equal(variants.size,6)
const config=getTopicConfig(4,topic)
assert.deepEqual(config.defaultTaskTypes,['geometrie_koerper'])
const selected=[type,'geometrie_koerper']
assert.deepEqual(gen({grade:4,thema:topic,selectedTaskTypes:selected,tasksPerLevel:3}).tasks.map(t=>t.type),[type,'geometrie_koerper'])
for(const [grade,thema] of [[2,'k2_zr100_orientierung'],[3,'k3_zr1000_schriftlich'],[4,'k4_zr1m_orientierung']]) assert.throws(()=>gen({grade,thema,selectedTaskTypes:[type]}),/nur für Klasse 4/)
const out=path.resolve(root,'output/math/k4-raum');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:4,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:4,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS space4: ${checked} items, 6 variants, exhaustive plans and symmetry patterns, independent projections and clockwise rotation, render and isolation`)
