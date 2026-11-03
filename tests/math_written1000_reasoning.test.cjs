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
const samples=new Map();let renderSample=null
function verifyRendered(html,task) {
 const decode=s=>s.replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#x27;|&#39;/g,"'")
 const actual=[...html.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].map(m=>decode(m[1]))
 const expected=task.items.flatMap(it=>it.lines.flat().filter(x=>typeof x!=='string').map(x=>String(x.answer)))
 assert.deepEqual(actual,expected,'Rendered answer order or value mismatch')
 const rationales=[...html.matchAll(/<p class="(?:text-emerald-800)?">([\s\S]*?)<\/p>/g)].map(m=>decode(m[1]))
 assert.deepEqual(rationales,task.items.map(it=>it.solution),'Rendered rationale missing or altered')
}
function verify(task, mode, record=true) {
 task.items.forEach((item, i) => {
  if(record) {checked++; variants.add(item.variant);if(!samples.has(item.variant))samples.set(item.variant,JSON.parse(JSON.stringify(item)))}
  assert.equal(task.solutionItems[i], item.solution,'Paired solution mismatch')
  if (mode !== 'mixed') assert.equal(item.level, mode)
  const {a,b,result,digit,pairs} = item.data
  assert(a >= 0 && b >= 0 && result <= 1000 && result >= 0)
  assert.equal(result, item.variant === 'unbundle' ? a-b : a+b)
  for (const m of item.solution.matchAll(/(\d+) ([+−]) (\d+) = (\d+)/g)) assert.equal(Number(m[4]), m[2] === '+' ? Number(m[1])+Number(m[3]) : Number(m[1])-Number(m[3]))
  const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => Number(x.answer))
  if(item.variant === 'carry') {
   assert.equal(a%10+b%10,10); assert.equal(Math.floor(a/10)%10+Math.floor(b/10)%10+1,11)
   let incoming=0;const carries=[]
   for(const weight of [1,10,100]) {const sum=Math.floor(a/weight)%10+Math.floor(b/weight)%10+incoming;incoming=Math.floor(sum/10);carries.push(incoming)}
   assert.deepEqual(answers,[carries[0],carries[1],a+b],'Independent answer mismatch')
   assert(item.solution.includes(`0 Einer, ${carries[0]} Zehner Übertrag`))
   assert(item.solution.includes(`1 Zehner, ${carries[1]} Hunderter Übertrag`))
  } else if(item.variant === 'unbundle') {
   assert(a>=b&&a%100===0&&b>=1&&b<=9,'Zero unbundling operands must fit the stated algorithm')
   assert.deepEqual(answers,[a/100-1,9,10,a-b],'Independent answer mismatch'); assert.equal(answers[0]*100+answers[1]*10+answers[2],a)
   assert(item.solution.startsWith(`${a} sind nach dem Entbündeln ${a/100-1} Hunderter, 9 Zehner und 10 Einer.`),'Unbundling explanation must preserve original value')
  } else if(item.variant === 'carryError') {
   assert.deepEqual(answers,[a+b],'Independent answer mismatch')
   assert(item.solution.includes(`fehlerhafte Ergebnis ${a+b-10} ist um 10 zu klein`),'Forgotten carry must change result by exactly ten')
   assert(item.solution.includes(`${a%10+b%10} Einer werden zu ${Math.floor((a%10+b%10)/10)} Zehner`),'Carry explanation must preserve place value')
   assert(item.solution.includes(`Probe: ${a+b} − ${b} = ${a}.`),'Inverse probe is required')
  }
  else if(item.variant === 'estimateLimit') {
   const round100=n=>Math.floor((n+50)/100)*100
   assert.deepEqual(answers,[round100(a)+round100(b),a+b],'Independent answer mismatch')
   assert.equal(round100(a+b),round100(a+b+1),'Both candidates must remain indistinguishable at hundred precision')
   assert(item.solution.includes('garantiert keine exakte Richtigkeit'))
   assert(item.solution.includes(`Probe: ${a+b} − ${b} = ${a}.`),'Inverse probe is required')
   assert(item.solution.includes(`${a+b+1} ist um 1 zu groß`))
  } else {
   if(record)digits.add(digit)
   const expected=[]
   for(let x=0;x<10;x++) for(let y=0;y<10;y++) if([500+digit,510+digit].includes(200+x+300+y)) expected.push([x,y])
   const sorted=xs=>xs.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1])
   assert.deepEqual(sorted(pairs),sorted(expected),'Digit-pair data must be complete')
   assert(item.solution.includes('Andere vollständige Ordnungen mit schlüssiger Begründung gelten'))
   assert(item.solution.includes('einzelne Beispiele reichen nicht'))
   const sections=item.solution.match(new RegExp(`^Für ${500+digit}: (.*?)\\. Für ${510+digit}: (.*?)\\.`))
   assert(sections,'Both printed target sections must exist')
   for(const target of [500+digit,510+digit]) {
    const valid=expected.filter(([x,y])=>500+x+y===target)
    const section=sections[target===500+digit?1:2]
    const printed=[...section.matchAll(/\((\d+), (\d+)\)/g)].map(m=>[+m[1],+m[2]])
    assert.deepEqual(sorted(printed),sorted(valid),'Printed digit-pair section must be exact and complete')
    if(!valid.length)assert.equal(section,'keine Paare')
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
    verifyRendered(solution,task)
    if(!renderSample)renderSample={task,solution}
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
const clone=x=>JSON.parse(JSON.stringify(x)),taskOf=item=>({items:[item],solutionItems:[item.solution]})
for(const variant of ['carry','unbundle','carryError','estimateLimit','allDigitPairs']) {
 const sample=samples.get(variant);assert(sample,`Mandatory actual sample missing: ${variant}`)
 verify(taskOf(sample),sample.level,false)
 if(variant!=='allDigitPairs') {
  const bad=clone(sample),blank=bad.lines.flat().find(x=>typeof x!=='string')
  assert(blank);const originalAnswer=blank.answer;blank.answer=String(Number(originalAnswer)+999)
  assert.notEqual(blank.answer,originalAnswer)
  assert.throws(()=>verify(taskOf(bad),bad.level,false),/Independent answer mismatch/)
 }
 if(['carryError','estimateLimit'].includes(variant)) {
  const bad=clone(sample)
  bad.solution=bad.solution.replace(/Probe: \d+ − \d+ = \d+\./,'')
  assert.notEqual(bad.solution,sample.solution)
  assert.throws(()=>verify(taskOf(bad),bad.level,false),/Inverse probe is required/)
 }
 if(variant==='allDigitPairs') {
  const missing=clone(sample);missing.data.pairs.pop()
  assert.notDeepEqual(missing.data.pairs,sample.data.pairs)
  assert.throws(()=>verify(taskOf(missing),missing.level,false),/Digit-pair data must be complete/)
  const extra=clone(sample);extra.solution=extra.solution.replace(/^(Für \d+: )/,'$1(99, 99), ')
  assert.notEqual(extra.solution,sample.solution)
  assert.throws(()=>verify(taskOf(extra),extra.level,false),/Printed digit-pair section must be exact/)
 }
}
assert(renderSample)
for(const bad of [
 renderSample.solution.replace(/<span data-reasoning-blank="true"[^>]*>.*?<\/span>/,''),
 renderSample.solution.replace(/(data-reasoning-blank="true"[^>]*>).*?(<\/span>)/,'$1SENTINEL$2')
]) {
 assert.notEqual(bad,renderSample.solution)
 assert.throws(()=>verifyRendered(bad,renderSample.task),/Rendered answer/)
}
console.log(`PASS written1000: ${checked} items, 5 variants, all ten digit targets exhaustively checked, carries, zero unbundling, estimate limits, render and isolation`)
