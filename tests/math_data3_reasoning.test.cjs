const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { isCompositeSingleMathTask } = require('../lib/mathWorksheetPagination.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), topic = 'k3_daten_zufall', type = 'daten_entdecken_k3'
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
    if(item.variant==='varyRealExperiment') {
      assert([10,20].includes(d.draws));assert(item.prompt.includes(`${d.a} rote und ${d.b} blaue`));assert(item.prompt.includes('zusätzlich genau ein rotes'));assert(item.prompt.includes('lege jedes Stück zurück'));assert(item.prompt.includes('einem anderen Kind'))
      assert((d.a+1)/(d.a+d.b+1)>d.a/(d.a+d.b));assert(item.solution.includes(`je ${d.draws} Einträgen`));assert(item.solution.includes('entgegengesetzte Häufigkeit'))
    }
    if(item.variant==='realSurveyRepresentations') {
      assert(item.prompt.includes('tatsächlich durch'));assert(item.prompt.includes('keine Namen'));assert(item.prompt.includes('vier Sportarten'));assert(item.prompt.includes('Tabelle und Diagramm'));assert(item.solution.includes('keine erfundene Musterverteilung'));assert(item.solution.includes('einschließlich 0 und Gleichständen'));assert(item.space>=320)
    }
    if(item.variant==='frequency') { assert.equal(+answers[0],(d.a+d.b+1)*d.scale); assert.equal(+answers[1],(d.b+1)*d.scale) }
    if(item.variant==='classify') assert.deepEqual(answers,['möglich','unmöglich','sicher'])
    if(item.variant==='scaleError') { assert.equal(+answers[0],d.a*d.scale); assert.equal(d.a*d.scale/(2*d.scale),d.a/2) }
    if(item.variant==='bagError') {
     assert.equal(d.a/(2*d.a),(d.a+d.b)/(2*(d.a+d.b)))
     assert(item.solution.includes('keine abwechselnde Folge garantiert'))
    }
    if(item.variant==='allCodes') {
     const digits=[d.digit,d.digit+1,d.digit+2], expected=[]
     for(let n=10;n<100;n++) if(digits.includes(Math.floor(n/10)) && digits.includes(n%10) && Math.floor(n/10)!==n%10) expected.push(String(n))
     assert.deepEqual(item.solution.split(':')[0].split(', '),expected); assert.equal(+answers[0],3)
     assert.equal(new Set(expected).size,6)
    }
    if(item.variant==='ownSurvey') {
     assert(item.solution.includes(`Summe ${d.a+d.b+1}`)); assert(item.solution.includes('keine sichere Aussage'))
     assert(item.space>=224)
    }
    if(item.variant==='externalTimetables') {
     for(const text of ['zwei echte Fahrplanquellen','Gültigkeitstag','alle Abfahrtszeiten','gleicher Skala und Nullpunkt','in Minuten','anderen Team','ungeklärte Unterschiede']) assert(item.prompt.includes(text))
     for(const text of ['keine erfundenen Fahrplandaten','genau einmal je Quelle','vor 9:00','Randstunden','Stundengrenze','gleiche Ergebnisse','Originalquellen']) assert(item.solution.includes(text))
     const pupil=render(React.createElement(MathReasoningBlock,{task:{...task,items:[item]},measureItems:true}))
     assert(pupil.includes('zwei echte Fahrplanquellen'));assert(!pupil.includes('keine erfundenen Fahrplandaten'))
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
    assert(!/NaN|undefined/.test(item.solution)); assert(item.data.a>=2 && item.data.a<=8)
    assert(item.data.digit>=1 && item.data.digit<=7)
    checked++
   }
  }
 }
} finally { Math.random=original }
assert.equal(variants.size,9)
const config=getTopicConfig(3,topic)
assert.deepEqual(config.defaultTaskTypes,['balkendiagramm_k3','wahrscheinlichkeit_k3','kombinatorik_baumdiagramm'])
assert.throws(()=>gen({grade:2,thema:'k2_laengen_messen',selectedTaskTypes:[type]}),/nur für Klasse 3/)
const out=path.resolve(root,'output/math/k3-daten'); fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'), JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:3,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:3,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS data3: ${checked} items, independent complete code search, conversions, render modes, isolation and unchanged defaults`)

