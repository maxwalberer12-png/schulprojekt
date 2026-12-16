const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { generateArea4Reasoning } = require('../lib/generators/mathe/area4Reasoning.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), digits = new Set()
const topic = 'k4_flaeche_umfang', type = 'flaechen_entdecken_k4'
let checked = 0
function verify(task, mode) {
 task.items.forEach((item, i) => {
  checked++; variants.add(item.variant)
  assert.equal(task.solutionItems[i], item.solution)
  if (mode !== 'mixed') assert.equal(item.level, mode)
  const {a,b,scale,pairs}=item.data
  const answers=item.lines.flat().filter(x=>typeof x!=='string').map(x=>Number(x.answer))
  if(item.variant==='drawRectangle') {assert.deepEqual(answers,[2*(a+b),a*b]);assert(a<=7&&b<=3&&item.space>=260)}
  else if(item.variant==='drawCircle') {assert.deepEqual(answers,[a*2]);assert(a<=3&&item.space>=260)}
  else if(item.variant==='samePerimeter') {
   assert.deepEqual(answers,[2*(a+b),a*b,(a-1)*(b+1)])
   if(a*b===(a-1)*(b+1)) {assert(item.prompt.includes('Gegenbeispiel'));assert.notEqual(a+b-1,a*b)}
  } else if(item.variant==='scaleError') {
   assert.deepEqual(answers,[a,b]);assert([100,200].includes(scale));assert.equal(a*scale/100*100/scale,a)
   for(const text of ['vor Ort','Zusatzpapier','von oben','Legende','Start und Ziel','Richtet den Plan im Raum aus','folgt allein eurem Plan','prüft den Weg erneut']) assert(item.prompt.includes(text))
   for(const text of ['individuelle Lagepläne','gegenseitigen Lagen','zweier fester Bezugspunkte','tatsächlichen Versuch','keinen Maßstab']) assert(item.solution.includes(text))
   const single={...task,items:[item],solutionItems:[item.solution]}
   const pupil=render(React.createElement(MathReasoningBlock,{task:single,measureItems:true}))
   const solution=render(React.createElement(MathReasoningBlock,{task:single,isSolution:true,measureItems:true}))
   assert(pupil.includes('Lageplan'));assert(!pupil.includes('individuelle Lagepläne'));assert(solution.includes('individuelle Lagepläne'))
  }
  else if(item.variant==='radiusError') {assert.deepEqual(answers,[a,a*4]);assert(item.solution.includes(`${a*2} cm Durchmesser`))}
  else {
   const area=item.variant==='allAreaRectangles',expected=[]
   for(let x=1;x<=a;x++) for(let y=x;y<=a;y++) if(area?x*y===a:x+y===a) expected.push([x,y])
   assert.deepEqual(pairs,expected);assert(expected.length>0)
   expected.forEach(([x,y])=>assert(item.solution.includes(`${x} cm × ${y} cm: ${area?'u = '+(2*(x+y))+' cm':'A = '+(x*y)+' cm²'}`)))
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
 for(const value of [0,1-Number.EPSILON]) {Math.random=()=>value;for(const mode of ['AB_I','AB_II','AB_III','mixed']) verify(generateArea4Reasoning(24,mode),mode)}
} finally {Math.random=original}
assert.equal(variants.size,7)
const config=getTopicConfig(4,topic)
assert.deepEqual(config.defaultTaskTypes,['flaecheninhalt_einzeln','umfang_einzeln'])
const selected=[type,'flaeche_umfang']
assert.deepEqual(gen({grade:4,thema:topic,selectedTaskTypes:selected,tasksPerLevel:3}).tasks.map(t=>t.type),[type,'flaeche_umfang'])
for(const [grade,thema] of [[2,'k2_zr100_orientierung'],[3,'k3_zr1000_schriftlich'],[4,'k4_zr1m_orientierung']]) assert.throws(()=>gen({grade,thema,selectedTaskTypes:[type]}),/nur für Klasse 4/)
const out=path.resolve(root,'output/math/k4-flaechen');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:4,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:4,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS area4: ${checked} items, 7 variants, exhaustive rectangles, area/perimeter distinction, scale and circle drawing criteria, render and isolation`)
