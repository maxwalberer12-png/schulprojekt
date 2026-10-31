const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { Data4ReasoningBlock: MathReasoningBlock } = require('../components/mathe/Data4ReasoningBlock.tsx')
const { generateData4Reasoning } = require('../lib/generators/mathe/data4Reasoning.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), digits = new Set()
const topic = 'k4_daten_tabellen', type = 'daten_entdecken_k4'
let checked = 0
function verify(task, mode) {
 task.items.forEach((item, i) => {
  checked++; variants.add(item.variant)
  assert.equal(task.solutionItems[i], item.solution)
  if (mode !== 'mixed') assert.equal(item.level, mode)
  const {values,mean,sectors,total,steps,heights,pairs,patterns,countA}=item.data
  const answers=item.lines.flat().filter(x=>typeof x!=='string').map(x=>Number(x.answer))
  if(item.variant==='mean'||item.variant==='meanZeroError') {
   assert.equal(values.reduce((a,b)=>a+b,0)/values.length,mean)
   assert.deepEqual(answers,item.variant==='mean'?[values.reduce((a,b)=>a+b,0),mean]:[mean])
   if(item.variant==='meanZeroError')assert(values.includes(0))
  } else if(item.variant==='circleRead'||item.variant==='chanceError') {
   assert.equal(sectors.filter(x=>x==='A').length,2);assert.equal(sectors.filter(x=>x==='B').length,1);assert.equal(sectors.filter(x=>x==='C').length,1)
   if(total)assert.deepEqual(answers,[total*2/4,total/4,total/4])
   const html=render(React.createElement(MathReasoningBlock,{task:{...task,items:[item]}}));assert.equal((html.match(/data-wheel-sector=/g)||[]).length,4)
  } else if(item.variant==='scaleCompare') {
   assert.deepEqual(answers,[heights[0]*steps[0],heights[1]*steps[1],Math.abs(heights[0]*steps[0]-heights[1]*steps[1])])
   const html=render(React.createElement(MathReasoningBlock,{task:{...task,items:[item]}}))
   const bars=[...html.matchAll(/data-chart-step="(\d+)" data-chart-value="(\d+)"[^>]*height="(\d+)"/g)];assert.equal(bars.length,2);for(const m of bars) assert.equal(Number(m[2])/Number(m[1])*28,Number(m[3]))
  } else if(item.variant==='allMissingData') {
   const expected=[];for(let x=0;x<=mean*3;x++)for(let y=0;y<=mean*3;y++)if((values[0]+x+y)/3===mean)expected.push([x,y])
   assert.deepEqual(pairs,expected);expected.forEach(([x,y])=>assert(item.solution.includes(`(${x}; ${y})`)))
  } else {
   const expected=[];for(const a of ['A','B'])for(const b of ['A','B'])for(const c of ['A','B'])for(const d of ['A','B']){const p=[a,b,c,d];if(p.filter(x=>x==='A').length===countA)expected.push(p)}
   const key=p=>p.join('–');assert.deepEqual(patterns.map(key).sort(),expected.map(key).sort());expected.forEach(p=>assert(item.solution.includes(key(p))))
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
 for(const value of [0,1-Number.EPSILON]) {Math.random=()=>value;for(const mode of ['AB_I','AB_II','AB_III','mixed']) verify(generateData4Reasoning(24,mode),mode)}
} finally {Math.random=original}
assert.equal(variants.size,7)
const config=getTopicConfig(4,topic)
assert.deepEqual(config.defaultTaskTypes,['tabellen'])
const selected=[type,'tabellen']
assert.deepEqual(gen({grade:4,thema:topic,selectedTaskTypes:selected,tasksPerLevel:3}).tasks.map(t=>t.type),[type,'tabellen'])
for(const [grade,thema] of [[2,'k2_zr100_orientierung'],[3,'k3_zr1000_schriftlich'],[4,'k4_zr1m_orientierung']]) assert.throws(()=>gen({grade,thema,selectedTaskTypes:[type]}),/nur für Klasse 4/)
const out=path.resolve(root,'output/math/k4-daten');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:4,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:4,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS data4: ${checked} items, 7 variants, means including zero, equal sectors, chart scales, exhaustive data pairs and wheel layouts, render and isolation`)
