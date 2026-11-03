// Official source checked 2026-11-03:
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/mathematik
// M3/4 1.2: written multiplication with one-/two-digit multipliers;
// explain strategies, correct errors, check plausibility by estimation,
// describe arithmetic patterns. Grade 4 is our product allocation within 3/4.
// Partial products / digit-sum searches below are our concretisations, not quotes.
//
// TASK-018 Prüfumfang:
// - Teilprodukte & Nullziffern: Zerlegung in Zehner- und Einerteilprodukte (inkl. Einer = 0), Überträge stellenweise abgesichert.
// - Stellenwertverschiebung: Erkennung und Analyse des Stellenwertfehlers (Zehner als Einer addiert -> Differenz genau 9 * a * tens).
// - Anforderungsbereiche AB I–III: Ein-/mehrstellige schriftliche Multiplikation (AB I), Stellenwertfehler & Überschlagskontrolle (AB II), vollständige Ziffernsummen-Faktorsuche mit Produktinvarianz (+9a) (AB III).
// - Unabhängige Produkt- und Summenberechnung; SSR in Farbe und S/W.

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { generateMultiplication4Reasoning } = require('../lib/generators/mathe/multiplication4Reasoning.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')

const original = Math.random, variants = new Set(), digits = new Set()
const fixtures = new Map(), zeroPlaces = new Set(), observedSums = new Set()
const topic = 'k4_schriftlich_multiplikation', type = 'multiplikation_entdecken_k4'
let checked = 0
// Independent oracle: repeated addition, not the generator's multiplication.
function product(a,b) {
 let total=0n
 for(let i=0;i<b;i++) total+=BigInt(a)
 return Number(total)
}
const number = text => Number(text.replaceAll('.',''))
const german = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g,'.')
const rounded = (n,step) => n-n%step+(n%step>=step/2?step:0)
const fields = item => item.lines.flat().filter(x=>typeof x!=='string').map(x=>x.answer)
function validateItem(item) {
 const {a,b,result,tens,units,sum,factors}=item.data
 assert(Number.isSafeInteger(a)&&a>=1001&&a<=9999,'multiplicand range')
 assert(Number.isSafeInteger(b)&&b>=2&&b<=99,'multiplier range')
 assert.equal(result,product(a,b),'exact product')
 assert(result<=1000000,'number space')
 assert(item.prompt.includes(german(a)),'prompt multiplicand')
 const expected=[]
 for(const m of item.solution.matchAll(/([\d.]+) ([·+]) ([\d.]+) = ([\d.]+)/g)) {
  assert.equal(number(m[4]),m[2]==='·'?product(number(m[1]),number(m[3])):number(m[1])+number(m[3]),'written equation')
 }
 if(item.variant==='oneDigit') {
  assert.equal(item.level,'AB_I');assert(b<=9)
  // Column-by-column multiplication, including incoming carries through zeros.
  let carry=0, reconstructed='', firstCarry
  for(const digit of String(a).split('').reverse()) {
   const column=product(Number(digit),b)+carry
   reconstructed=String(column%10)+reconstructed
   carry=(column-column%10)/10
   if(firstCarry===undefined) firstCarry=carry
  }
  if(carry) reconstructed=String(carry)+reconstructed
  assert.equal(Number(reconstructed),result,'column carry reconstruction')
  assert(firstCarry>0,'nonzero units carry')
  expected.push(firstCarry,result)
  const unitProduct=product(a%10,b)
  assert(item.solution.includes(`${a%10} · ${b} = ${unitProduct}: ${unitProduct%10} E und ${firstCarry} Z Übertrag.`),'written carry')
  assert(item.solution.includes(`${german(a)} · ${b} = ${german(result)}.`),'written final product')
  assert(item.prompt.includes(`${german(a)} · ${b}`),'prompt operation')
 } else if(['partialProducts','shiftError','estimateLimit'].includes(item.variant)) {
  assert.equal(tens,Number(String(b)[0]),'tens digit')
  assert.equal(units,Number(String(b)[1]),'units digit')
  const tenProduct=product(a,b-units), unitProduct=product(a,units)
  assert.equal(tenProduct+unitProduct,result,'partial product sum')
  assert.equal(tenProduct%10,0,'shifted zero')
  assert(item.prompt.includes(`${german(a)} · ${b}`),'prompt operation')
  if(item.variant==='partialProducts') {
   assert.equal(item.level,'AB_I');expected.push(tenProduct,unitProduct,result)
   assert(item.solution.includes(`${german(a)} · ${b-units} = ${german(tenProduct)}; ${german(a)} · ${units} = ${german(unitProduct)}. Summe: ${german(result)}.`),'written partial products')
   assert.match(item.solution,/zehnmal so groß.*0 Einer/, 'zero place explanation')
   if(units===0) assert.match(item.solution,/Einerfaktor 0.*kein zusätzliches Produkt/, 'zero factor explanation')
  } else if(item.variant==='shiftError') {
   assert.equal(item.level,'AB_II');expected.push(tenProduct,result)
   const wrong=product(a,tens)+unitProduct, difference=result-wrong
   assert(item.prompt.includes(`addiert ${german(product(a,tens))} und ${german(unitProduct)} und erhält ${german(wrong)}`),'displayed shift error')
   assert.equal(difference,product(a,9*tens),'shift error difference')
   assert(item.solution.includes(`${tens} steht für ${tens} Zehner, also ${b-units}.`),'place value explanation')
   assert(item.solution.includes(`${german(a)} · ${b-units} = ${german(tenProduct)} und ${german(a)} · ${units} = ${german(unitProduct)}. Zusammen ${german(result)}.`),'corrected partial products')
   assert(item.solution.includes(`um ${german(difference)} zu klein`),'written error difference')
   assert.match(item.solution,/neun weitere Produkte/, 'causal error explanation')
   assert.match(item.solution,/Andere schlüssige Stellenwertbegründungen gelten/, 'open shift criteria')
  } else {
   assert.equal(item.level,'AB_II')
   const ra=rounded(a,100), rb=rounded(b,10), estimate=product(ra,rb)
   expected.push(estimate,result)
   assert(item.prompt.includes(`${german(result)} und ${german(result+1)}`),'estimate candidates')
   assert(item.solution.includes(`Überschlag: ${german(ra)} · ${rb} = ${german(estimate)}.`),'written rounding')
   assert(item.solution.includes(`Genau: ${german(tenProduct)} + ${german(unitProduct)} = ${german(result)}.`),'exact estimate check')
   assert(item.solution.includes(`Teilprodukte sind ${german(a)} · ${b-units} und ${german(a)} · ${units}`),'estimate decomposition')
   assert.match(item.solution,/garantiert keine exakte Richtigkeit/, 'estimate limitation')
   assert(item.solution.includes(`${german(result+1)} ist um 1 zu groß.`),'candidate rejection')
   assert.match(item.solution,/Andere richtige genaue Prüfungen gelten/, 'open estimate criteria')
  }
 } else {
  assert.equal(item.variant,'allFactors');assert.equal(item.level,'AB_III')
  assert(Number.isInteger(sum)&&sum>=2&&sum<=17,'generated digit sum range')
  const candidates=Array.from({length:90},(_,i)=>i+10).filter(f=>[...String(f)].reduce((s,d)=>s+Number(d),0)===sum)
  assert.deepEqual(factors,candidates,'complete factor data')
  assert.equal(b,candidates[0],'first factor metadata')
  assert(item.prompt.includes(`Ziffernsumme ${sum}`),'prompt digit sum')
  const equations=[...item.solution.matchAll(/([\d.]+) · (\d+) = ([\d.]+)/g)].map(m=>[number(m[1]),number(m[2]),number(m[3])])
  assert.deepEqual(equations,candidates.map(f=>[a,f,product(a,f)]),'complete ordered factor equations')
  for(let i=1;i<candidates.length;i++) assert.equal(product(a,candidates[i])-product(a,candidates[i-1]),product(a,9),'adjacent product increase')
  assert.match(item.solution,/jede Zehnerziffer von 1 bis 9.*nur Einerziffern von 0 bis 9.*vollständig/, 'exhaustiveness criteria')
  assert.match(item.solution,/ein Zehner mehr und ein Einer weniger/, 'causal factor pattern')
  assert(item.solution.includes(`Produkte wachsen daher jeweils um ${german(product(a,9))}`),'written product increase')
  assert.match(item.solution,/Andere vollständige Ordnungen mit schlüssiger Begründung gelten/, 'open factor criteria')
 }
 assert.deepEqual(fields(item),expected.map(String),'ordered answer fields')
}
const escaped = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#x27;')
function validateRender(task,pupil,solution) {
 const expected=task.items.flatMap(fields)
 const read=html=>[...html.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].map(m=>m[1])
 assert.deepEqual(read(pupil),expected.map(()=>''),'empty pupil fields')
 assert.deepEqual(read(solution),expected,'rendered answer order')
 for(const item of task.items) {
  assert(solution.includes(escaped(item.solution)),'complete rendered explanation')
  assert(!pupil.includes(escaped(item.solution)),'no pupil solution leak')
 }
}
function verify(task, mode) {
 task.items.forEach((item, i) => {
  checked++; variants.add(item.variant)
  assert.equal(task.solutionItems[i], item.solution)
  if (mode !== 'mixed') assert.equal(item.level, mode)
  else assert.equal(item.level,['AB_I','AB_II','AB_III'][i%3])
  validateItem(item)
  if(!fixtures.has(item.variant)) fixtures.set(item.variant,structuredClone(item))
  if(item.variant==='oneDigit') for(const [index,digit] of [...String(item.data.a)].entries()) if(digit==='0') zeroPlaces.add(index)
  if(item.variant==='allFactors') observedSums.add(item.data.sum)
  const {a,b,result,tens,units,sum,factors} = item.data
  assert(a>=1000 && b>=2 && result<=1000000); assert.equal(a*b,result)
  for(const m of item.solution.matchAll(/([\d.]+) ([·+]) ([\d.]+) = ([\d.]+)/g)) {
   const n=x=>Number(x.replaceAll('.','')); assert.equal(n(m[4]),m[2]==='·'?n(m[1])*n(m[3]):n(m[1])+n(m[3]))
  }
  const answers=item.lines.flat().filter(x=>typeof x!=='string').map(x=>Number(x.answer))
  if(item.variant==='oneDigit') {assert.deepEqual(answers,[Math.floor((a%10)*b/10),result]);assert(answers[0]>0)}
  else if(item.variant==='partialProducts') {assert.deepEqual(answers,[a*tens*10,a*units,result]);digits.add(units)}
  else if(item.variant==='shiftError') {assert.deepEqual(answers,[a*tens*10,result]);assert.equal(result-a*(tens+units),a*tens*9)}
  else if(item.variant==='estimateLimit') {assert.deepEqual(answers,[Math.round(a/100)*100*Math.round(b/10)*10,result])}
  else {
   const expected=[];for(let f=10;f<=99;f++) if(Math.floor(f/10)+f%10===sum) expected.push(f)
   assert.deepEqual(factors,expected);assert(expected.length>=1)
   expected.forEach((f,j)=>{assert(item.solution.includes(`${a.toLocaleString('de-DE')} · ${f} = ${(a*f).toLocaleString('de-DE')}`));if(j)assert.equal((f-expected[j-1])*a,9*a)})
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
    validateRender(task,pupil,solution)
    assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution))
    assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))
    assert.equal((pupil.match(/data-math-measure-item=/g)||[]).length,6)
   }
  }
 }
 for(const value of [0,1-Number.EPSILON]) {Math.random=()=>value;for(const mode of ['AB_I','AB_II','AB_III','mixed']) verify(generateMultiplication4Reasoning(24,mode),mode)}
} finally {Math.random=original}
assert.equal(variants.size,5);assert(digits.has(0))
// Null digits must also occur in the multiplicand of the one-digit procedure,
// not only as a zero units factor in the partial-product exercise.
try {
 Math.random=()=>0
 const item=generateMultiplication4Reasoning(1,'AB_I').items[0]
 assert.match(String(item.data.a), /0/, 'oneDigit must support internal zero digits')
 verify({items:[item],solutionItems:[item.solution]},'AB_I')
} finally {Math.random=original}
assert.deepEqual([...zeroPlaces].sort(),[1,2],'zero hundreds and tens in real oneDigit outputs')
assert.deepEqual([...observedSums].sort((a,b)=>a-b),Array.from({length:16},(_,i)=>i+2),'all generated digit sums observed')
// Real generator calls immediately below/at/above both rounding midpoints.
try {
 for(const [a,b] of [[1049,14],[1050,15],[1051,16]]) {
  const draws=[0,0,0,(a-1001+0.25)/8999,0,(b-11+0.25)/9]
  let index=0
  Math.random=()=>{assert(index<draws.length,'unexpected random draw');return draws[index++]}
  const task=generateMultiplication4Reasoning(2,'AB_II')
  assert.deepEqual([task.items[1].data.a,task.items[1].data.b],[a,b])
  verify(task,'AB_II')
 }
} finally {Math.random=original}
// Corrupt mandatory real fixtures; the SAME positive validator must reject
// each mutation at its named mathematical/criteria assertion.
let negatives=0
function rejects(variant,change,reason) {
 assert(fixtures.has(variant),`required fixture ${variant}`)
 const item=structuredClone(fixtures.get(variant));change(item)
 assert.throws(()=>validateItem(item),reason);negatives++
}
for(const variant of ['oneDigit','partialProducts','shiftError','estimateLimit']) {
 rejects(variant,item=>{item.lines[0].find(x=>typeof x!=='string').answer='-1'},/ordered answer fields/)
}
rejects('oneDigit',item=>{item.solution=item.solution.replace(/\d+ Z Übertrag/, '99 Z Übertrag')},/written carry/)
rejects('partialProducts',item=>{item.solution=item.solution.replace(/Summe: [\d.]+/, 'Summe: 0')},/written partial products/)
rejects('partialProducts',item=>{item.solution=item.solution.replace('zehnmal so groß','gleich groß')},/zero place explanation/)
rejects('shiftError',item=>{item.solution=item.solution.replace(/um [\d.]+ zu klein/,'um 1 zu klein')},/written error difference/)
rejects('shiftError',item=>{item.solution=item.solution.replace('neun weitere Produkte','ein weiteres Produkt')},/causal error explanation/)
rejects('estimateLimit',item=>{item.solution=item.solution.replace('garantiert keine exakte Richtigkeit','garantiert exakte Richtigkeit')},/estimate limitation/)
rejects('estimateLimit',item=>{item.prompt=item.prompt.replace(german(item.data.result+1),'0')},/estimate candidates/)
rejects('allFactors',item=>{item.data.factors.pop()},/complete factor data/)
rejects('allFactors',item=>{item.solution=item.solution.replace(/^[^;]+; /,'')},/complete ordered factor equations/)
rejects('allFactors',item=>{item.solution=`${item.data.a} · 1 = ${german(item.data.a)}; `+item.solution},/complete ordered factor equations/)
rejects('allFactors',item=>{item.solution=item.solution.replace('nur Einerziffern von 0 bis 9 gelten','auch negative Einerziffern gelten')},/exhaustiveness criteria/)
rejects('allFactors',item=>{item.solution=item.solution.replace(/wachsen daher jeweils um [\d.]+/,'wachsen daher jeweils um 1')},/written product increase/)
// Every variant is separately rendered, even if a mixed six-item sample
// contains only the first AB-I/AB-II variants.
for(const item of fixtures.values()) for(const colorMode of ['color','bw']) {
 const task={items:[item]}, props={task,colorMode,measureItems:true}
 const pupil=render(React.createElement(MathReasoningBlock,props))
 const solution=render(React.createElement(MathReasoningBlock,{...props,isSolution:true}))
 validateRender(task,pupil,solution)
 assert.throws(()=>validateRender(task,pupil,solution.replace(escaped(item.solution),'')),/complete rendered explanation/);negatives++
 if(fields(item).length) {
  const removed=solution.replace(/(<span[^>]*data-reasoning-blank="true"[^>]*>).*?<\/span>/,'$1</span>')
  assert.throws(()=>validateRender(task,pupil,removed),/rendered answer order/);negatives++
 }
}
const config=getTopicConfig(4,topic)
assert.deepEqual(config.defaultTaskTypes,['schriftlich_multiplikation'])
const selected=[type,'schriftlich_multiplikation']
assert.deepEqual(gen({grade:4,thema:topic,selectedTaskTypes:selected,tasksPerLevel:3}).tasks.map(t=>t.type),[type,'schriftlich'])
for(const [grade,thema] of [[2,'k2_zr100_orientierung'],[3,'k3_zr1000_schriftlich'],[4,'k4_zr1m_orientierung']]) assert.throws(()=>gen({grade,thema,selectedTaskTypes:[type]}),/nur für Klasse 4/)
const out=path.resolve(root,'output/math/k4-multiplikation');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:4,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:4,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS multiplication4: ${checked} production items, ${variants.size} variants, ${negatives} rejected mutations; independent products, partial products, internal zeros, carry, shift error, rounding boundaries, complete factor search, SSR and isolation`)
