const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { isCompositeSingleMathTask } = require('../lib/mathWorksheetPagination.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), topic = 'k3_groessen_laengen', type = 'laengen_entdecken_k3'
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
    if(item.variant==='measureMillimetres') {
      assert(d.object);assert(answers.every(a=>a==='individuell'));assert(item.prompt.includes('ohne Lücken'));assert(item.solution.includes('Rest von 0 bis 9'));assert(item.solution.includes('Keine feste'))
    }
    if(item.variant==='estimateRealLength') {
      for(const text of ['zwei weitere Strecken','alle drei Strecken','Ordne zuerst die Schätzungen','dieselbe Einheit','kürzer als','länger als','gleich lang wie','Vergleicht zu zweit','messt bei Zweifeln erneut']) assert(item.prompt.includes(text))
      for(const text of ['drei eindeutig benannte Strecken','Gleichheit zulassen','Schätzreihenfolge darf','Ordnung korrigieren','keine feste Reihenfolge']) assert(item.solution.includes(text))
      assert(answers.every(a=>a==='individuell'));assert(item.prompt.includes('bevor du vollständig misst'));assert(item.prompt.includes('1 m'));assert(item.solution.includes('Zentimeteranteil von 0 bis 99'));assert(item.solution.includes('Unabhängige Prüfung'))
    }
    if (item.variant === 'notations') { assert.equal(Math.round(Number(answers[0].replace(',', '.')) * 1000), d.total * 10); assert.equal(+answers[1], d.total * 10) }
    if (item.variant === 'kilometre') {
      assert.equal(+answers[0] + d.centimetres * 100, 1000)
      for(const text of ['Lehrkraft','Meterzähler (Messrad)','10-m-Strecke','jeden Abschnitt in m','Rest bis 1.000 m gesondert messen','Prüft eure Aufzeichnungen zu zweit']) assert(item.prompt.includes(text))
      for(const text of ['keine erfundenen Messwerte','Rest kleiner als eine Runde','0 m','ersetzt die reale Messung nicht']) assert(item.solution.includes(text))
    }
    if (item.variant === 'decimalError') { assert.equal(answers[0], `${d.metres},05`); assert(item.solution.includes('50 cm')) }
    if (item.variant === 'mixedSum') assert.equal(+answers[0] * 100 + +answers[1], d.total + 95)
    if (item.variant === 'allBands') {
     const expected=[]; const target=(d.metres+2)*100
     for(let a=50;a<target;a+=50) for(let b=a;b<target;b+=50) if(a+b===target) expected.push([a,b])
     const found=[...item.solution.matchAll(/(\d+),(\d{2}) m \+ (\d+),(\d{2}) m/g)].map(m=>[+m[1]*100 + +m[2],+m[3]*100 + +m[4]])
     assert.deepEqual(found,expected); assert(item.solution.includes('vertauschte')); assert(item.space>=224)
    }
    if(item.variant==='unitRule') { assert(item.solution.includes('Faktor 100')); assert(item.solution.includes('Beispiele allein')) }
    checked++
   }
   if(seed===1) for(const colorMode of ['color','bw']) {
    const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode,measureItems:true})), solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true,measureItems:true}))
    assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution)); assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))
   }
  }
 }
} finally { Math.random=original }
// Force exact zero and maximum digits, including 0 cm and 0 m travelled.
try {
 for (const random of [0, 1 - Number.EPSILON]) {
  Math.random = () => random
  for (const mode of ['AB_I','AB_II','AB_III','mixed']) {
   const task=gen({grade:3,thema:topic,selectedTaskTypes:[type],tasksPerLevel:24,demandMode:mode}).tasks[0]
   assert.equal(task.items.length,24)
   for(const item of task.items) {
    assert(!/NaN|undefined/.test(item.solution)); assert(item.data.centimetres>=0 && item.data.centimetres<=9)
    if(random===0 && item.variant==='notations') assert(item.solution.includes('1,00 m'))
    checked++
   }
  }
 }
} finally { Math.random=original }
assert.equal(variants.size,8)
const config=getTopicConfig(3,topic)
assert.deepEqual(config.defaultTaskTypes,['laengen_umrechnen_einzeln_k3','laengen_ergaenzen_km','laengen_komma_k3'])
assert.throws(()=>gen({grade:2,thema:'k2_laengen_messen',selectedTaskTypes:[type]}),/nur für Klasse 3/)
const out=path.resolve(root,'output/math/k3-laengen'); fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'), JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:3,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:3,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS lengths3: ${checked} items, independent complete pair search, conversions, render modes, isolation and unchanged defaults`)

