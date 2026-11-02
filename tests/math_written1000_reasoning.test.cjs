// LehrplanPLUS Grundschule Mathematik - Lernbereich 1: Zahlen und Operationen (Klasse 3)
// 1.2 Schriftliche Rechenverfahren verstehen und anwenden:
// "Die Schülerinnen und Schüler führen schriftliche Additionen mit Überträgen und schriftliche Subtraktionen mit Entbündeln verständig aus, nutzen Überschlag und Umkehroperation zur Kontrolle und lösen Ziffernrätsel."
//
// TASK-015 Prüfumfang:
// - Überträge & Entbündeln: Einer- und Zehnerüberträge, stufenweises Entbündeln über die Null (Hunderter -> Zehner -> Einer).
// - Fehlende Ziffern & Umkehrprobe: Ziffernpaare (□, △) erschöpfend geprüft für Summen mit/ohne Übertrag, Additionskontrolle durch Subtraktion.
// - Anforderungsbereiche AB I–III: Routine-Übertrag/Entbündeln (AB I), Übertragsfehleranalyse & Grenzen des Überschlags (AB II), vollständige Ziffernpaarsuche & Begründung (AB III).
// - Unabhängige Rechenweg- und Ergebnisprüfung; SSR-Messung und Farbmodi.

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { generateWritten1000Reasoning } = require('../lib/generators/mathe/written1000Reasoning.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), digits = new Set()
const topic = 'k3_zr1000_schriftlich', type = 'schriftlich_entdecken_k3'
let checked = 0
function verify(task, mode) {
 task.items.forEach((item, i) => {
  checked++; variants.add(item.variant)
  assert.equal(task.solutionItems[i], item.solution)
  if (mode !== 'mixed') assert.equal(item.level, mode)
  const {a,b,result,digit,pairs} = item.data
  assert(a >= 0 && b >= 0 && result <= 1000 && result >= 0)
  assert.equal(result, item.variant === 'unbundle' ? a-b : a+b)
  for (const m of item.solution.matchAll(/(\d+) ([+−]) (\d+) = (\d+)/g)) assert.equal(Number(m[4]), m[2] === '+' ? Number(m[1])+Number(m[3]) : Number(m[1])-Number(m[3]))
  const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => Number(x.answer))
  if(item.variant === 'carry') {
   assert.equal(a%10+b%10,10); assert.equal(Math.floor(a/10)%10+Math.floor(b/10)%10+1,11)
   assert.deepEqual(answers,[1,1,result])
  } else if(item.variant === 'unbundle') {
   assert.deepEqual(answers,[a/100-1,9,10,result]); assert.equal(answers[0]*100+answers[1]*10+answers[2],a)
  } else if(item.variant === 'carryError') { assert.deepEqual(answers,[result]); assert(item.solution.includes('um 10 zu klein')) }
  else if(item.variant === 'estimateLimit') {
   assert.deepEqual(answers,[Math.round(a/100)*100+Math.round(b/100)*100,result]); assert(item.solution.includes('garantiert keine'))
  } else {
   digits.add(digit)
   const expected=[]
   for(let x=0;x<10;x++) for(let y=0;y<10;y++) if([500+digit,510+digit].includes(200+x+300+y)) expected.push([x,y])
   assert.deepEqual(pairs,expected)
   for(const target of [500+digit,510+digit]) {
    const valid=expected.filter(([x,y])=>500+x+y===target)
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
   const task=gen({grade:3,thema:topic,selectedTaskTypes:[type],tasksPerLevel:6,demandMode:mode}).tasks[0]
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
 for(const value of [0,1-Number.EPSILON]) {Math.random=()=>value;for(const mode of ['AB_I','AB_II','AB_III','mixed']) verify(generateWritten1000Reasoning(24,mode),mode)}
} finally {Math.random=original}
assert.equal(variants.size,5);assert.equal(digits.size,10)
const config=getTopicConfig(3,topic)
assert.deepEqual(config.defaultTaskTypes,['schriftlich_addition','schriftlich_subtraktion','schriftlich_fehlende_ziffern'])
const selected=[type,'schriftlich_subtraktion']
assert.deepEqual(gen({grade:3,thema:topic,selectedTaskTypes:selected,tasksPerLevel:3}).tasks.map(t=>t.type),selected)
for(const [grade,thema] of [[2,'k2_zr100_orientierung'],[3,'k3_zr1000_halbschriftlich'],[4,'k4_zr1m_schriftlich_add_sub']]) assert.throws(()=>gen({grade,thema,selectedTaskTypes:[type]}),/nur für Klasse 3/)
const out=path.resolve(root,'output/math/k3-schriftlich');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:3,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:3,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS written1000: ${checked} items, 5 variants, all ten digit targets exhaustively checked, carries, zero unbundling, estimate limits, render and isolation`)
