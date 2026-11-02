// LehrplanPLUS Grundschule Mathematik - Lernbereich 3/4: Größen und Messen / Sachbezogene Mathematik (Klasse 4)
// 3.3 Sachprobleme erschließen und lösen:
// "Die Schülerinnen und Schüler modellieren mehrschrittige Sachsituationen, wählen zwischen Überschlag und exakter Rechnung begründet aus, erkennen fehlende Angaben und reflektieren Restbedeutungen im Kontext."
//
// TASK-020 Prüfumfang:
// - Mehrschrittige Rechnungen & Einheiten: Geldwerte (€/Cent), Zeitpunkte (Uhrzeit, min, Bruchteile 1/4 h), Packungsvergleiche mit Stücküberschuss.
// - Modellierung & Restkontext: Bus-Aufrundung bei Personenbeförderung (Rest erfordert weiteren Bus), Erkennung unvollständiger Aufgabenstellungen.
// - Anforderungsbereiche AB I–III: Standardausflug/Fahrtzeit (AB I), Packungsvergleich/Fehlende Info/Busrest/Überschlag vs. Exakt (AB II), Picknick-Kombinatorik & Bezugsgrößenschätzung (AB III).
// - Unabhängige Rechen- und Antwortsatzvalidierung; SSR in Farbe und S/W.

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { generateWordProblem4Reasoning } = require('../lib/generators/mathe/wordProblem4Reasoning.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), digits = new Set()
const topic = 'k4_sachaufgaben_komplex', type = 'sachaufgaben_entdecken_k4'
let checked = 0
function verify(task, mode) {
 task.items.forEach((item, i) => {
  checked++; variants.add(item.variant)
  assert.equal(task.solutionItems[i], item.solution)
  if (mode !== 'mixed') assert.equal(item.level, mode)
  const {a,b,c,result,second,packs,costs}=item.data
  const answers=item.lines.flat().filter(x=>typeof x!=='string').map(x=>x.answer)
  const euro=n=>(n/100).toLocaleString('de-DE',{minimumFractionDigits:2,maximumFractionDigits:2})
  if(item.variant==='tripCost'||item.variant==='missingInformation') {assert.equal(result,a*b+c);assert.deepEqual(answers,[euro(result)]);if(item.variant==='missingInformation'){assert(item.solution.includes('Erwachsenen fehlt'));assert(item.solution.includes(euro(result+2*b)))}}
  else if(item.variant==='tripTime') {assert.equal(result,a+b+c+15);const [h,m]=answers[1].split(':').map(Number);assert.equal(h*60+m,result);assert.equal(answers[0],'15')}
  else if(item.variant==='packCompare') {
   const first=Array.from({length:a+1},(_,j)=>j).find(n=>n*b>=a),next=Array.from({length:a+1},(_,j)=>j).find(n=>n*c>=a)
   assert.equal(result,first*costs[0]);assert.equal(second,next*costs[1]);assert.deepEqual(answers,[euro(result),euro(second)])
  } else if(item.variant==='busRemainder') {assert.equal(result,Math.ceil(a/b));assert.deepEqual(answers,[String(result),String(result*b-a)]);assert((result-1)*b<a&&result*b>=a)}
  else if(item.variant==='allPicnicPlans') {
   assert(packs.length >= 2, `Didactic failure: allPicnicPlans must yield >= 2 plans to optimize, got ${packs.length}`);
   assert(packs.length <= 6, `Writing-space budget: at most 6 picnic plans, got ${packs.length}`);
   const expected=[];for(let x=0;x<=a;x++)for(let y=0;y<=a;y++)if(x*b+y*c===a)expected.push([x,y])
   assert.deepEqual(packs,expected);assert.equal(result,Math.min(...expected.map(([x,y])=>x*costs[0]+y*costs[1])))
   expected.forEach(([x,y])=>assert(item.solution.includes(`(${x} klein; ${y} groß): ${euro(x*costs[0]+y*costs[1])} €`)))
  } else if(item.variant==='exactVsEstimate') {
   assert.equal(result,a-(b+c));assert.equal(second,Math.round(b/100)*100+Math.round(c/100)*100)
   assert.deepEqual(answers,[euro(second),euro(result)])
   assert(item.solution.includes('Reicht das Geld?'));assert(item.solution.includes('Wechselgeld'))
  } else if(item.variant==='benchmarkEstimate') {
   assert.equal(result,a*b);assert.equal(c,Math.ceil(result/1000))
   assert.deepEqual(answers,[String(b),String(c)])
   assert(item.solution.includes('Bezugsgröße:'));assert(item.solution.includes('Pufferbegründung:'))
  } else {assert.equal(result,a*b-c);assert(item.solution.includes('nicht je Gruppe'));assert(item.solution.includes('Kriterien:'))}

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
 for(const value of [0,1-Number.EPSILON]) {Math.random=()=>value;for(const mode of ['AB_I','AB_II','AB_III','mixed']) verify(generateWordProblem4Reasoning(24,mode),mode)}
} finally {Math.random=original}
assert.equal(variants.size,9)
const config=getTopicConfig(4,topic)
assert.deepEqual(config.defaultTaskTypes,['sachaufgaben_k4'])
const selected=[type,'sachaufgaben_k4']
assert.deepEqual(gen({grade:4,thema:topic,selectedTaskTypes:selected,tasksPerLevel:3}).tasks.map(t=>t.type),[type,'sachaufgaben_k4'])
for(const [grade,thema] of [[2,'k2_zr100_orientierung'],[3,'k3_zr1000_schriftlich'],[4,'k4_zr1m_orientierung']]) assert.throws(()=>gen({grade,thema,selectedTaskTypes:[type]}),/nur für Klasse 4/)
const out=path.resolve(root,'output/math/k4-sachaufgaben');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:4,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:4,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS wordProblem4: ${checked} items, 9 variants, trip money/time, pack comparison, missing information, bus rounding, exact vs estimate, benchmark estimate, exhaustive optimal plans, open story criteria, render and isolation`)
