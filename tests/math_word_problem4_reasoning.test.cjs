// Offizielle Quelle live geprüft am 03.11.2026:
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/mathematik
// M3/4 1.3: Zusammenhänge mehrschrittiger Sachaufgaben, fehlende Informationen,
// eigene Lösungswege; 3.2: Bezugsgrößen und einfache Bruchteile;
// 3.3: Größen in Sachsituationen, Näherung/exaktes Ergebnis und Plausibilität.
// Paraphrasen, kein wörtliches Zitat. Doppeljahrgang 3/4; Klasse 4 ist Produktzuordnung.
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

const original = Math.random, variants = new Set()
const topic = 'k4_sachaufgaben_komplex', type = 'sachaufgaben_entdecken_k4'
let checked = 0
const fixtures = new Map(), seen = new Set()
// Separate integer-cent formatter, without the production locale/division formatter.
const euro = n => { const s=String(n).padStart(3,'0'); return `${s.slice(0,-2)},${s.slice(-2)}` }
const clock = n => `${String((n-n%60)/60).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`
const ceiling = (n,d) => { let count=0, capacity=0; while(capacity<n){capacity+=d;count++} return count }
function verifyContent(item) {
 const {a,b,c,result,costs}=item.data
 for(const n of [a,b,c,result]) assert(Number.isSafeInteger(n)&&n>=0,'Ganzzahlige plausible Größen')
 const has=(text,where='solution')=>assert(item[where].includes(text),`${item.variant} ${where}: ${text}`)
 switch(item.variant) {
  case 'tripCost':
  case 'missingInformation': {
   assert(a>=20&&a<=28&&b>=300&&b<=900&&c>=6000&&c<=15000,'Ausflugsgrößen')
   has(`${a} Kinder`,'prompt'); has(`${euro(b)} €`,'prompt'); has(`${euro(c)} €`,'prompt')
   has(`${a} · ${euro(b)} €`); has(`${euro(a*b+c)} €`)
   if(item.variant==='tripCost') {
    has(`Eintritte: ${a} · ${euro(b)} € = ${euro(a*b)} €`)
    has(`${euro(a*b)} € + ${euro(c)} € = ${euro(a*b+c)} €`)
    has(`Der Ausflug kostet insgesamt ${euro(a*b+c)} €.`)
   } else {
    has('2 Erwachsene','prompt'); has('Eintrittspreis für die beiden Erwachsenen fehlt')
    has(`Bei freiem Eintritt für Erwachsene wären es ${euro(a*b+c)} €`)
    has(`bei je ${euro(b)} € wären es ${euro(a*b+c+2*b)} €`)
    has('Andere plausible unterschiedliche Ergänzungen mit korrekter Rechnung gelten')
    has('kein eindeutiger Gesamtpreis')
   }
   break
  }
  case 'tripTime':
   assert(a>=480&&a<=705&&b>=25&&b<=55&&c>=5&&c<=15,'Zeitgrößen')
   has(`${clock(a)} Uhr`,'prompt');has(`${b} min`,'prompt');has(`${c} min`,'prompt');has('1/4 h','prompt')
   has('1/4 h = 60 min : 4 = 15 min')
   has(`${b} + ${c} + 15 = ${b+c+15} min`)
   for(const t of [a,a+b,a+b+c,a+b+c+15]) has(`${clock(t)} Uhr`)
   seen.add(a+b>=720?'noon':'morning'); break
  case 'packCompare': {
   assert(a>=20&&a<=28&&b>=4&&b<=6&&c>=7&&c<=10,'Heftgrößen')
   has(`mindestens ${a} Hefte`,'prompt');has(`${b} Hefte für ${euro(costs[0])} €`,'prompt');has(`${c} Hefte für ${euro(costs[1])} €`,'prompt')
   const x=ceiling(a,b), y=ceiling(a,c), ca=x*costs[0], cb=y*costs[1]
   has(`A: ${x} Packungen, ${x*b} Hefte, ${x*b-a} übrig, ${euro(ca)} €`)
   has(`B: ${y} Packungen, ${y*c} Hefte, ${y*c-a} übrig, ${euro(cb)} €`)
   has(ca===cb?'Beide kosten gleich viel.':`Nur ${ca<cb?'A':'B'} ist hier günstiger, um ${euro(Math.abs(ca-cb))} €.`)
   has('tatsächlichen Gesamtkosten entscheidend');has('Mischkäufe sind nicht Teil')
   seen.add(ca===cb?'equal':ca<cb?'A':'B');if(x*b===a||y*c===a)seen.add('exactPack');break
  }
  case 'busRemainder': {
   assert(b>=8&&b<=12&&c>0&&c<b,'Busgrößen')
   const buses=ceiling(a,b), full=buses-1
   assert.equal(a-full*b,c,'Rest zählt Personen')
   has(`${a} Personen`,'prompt');has(`${b} Fahrgastplätzen`,'prompt');has('Fahrer haben eigene Plätze','prompt')
   has(`${full} Busse haben ${full*b} Fahrgastplätze; ${c} Personen hätten keinen Platz`)
   has(`mindestens ${buses} Busse`);has(`${buses*b} Plätze vorhanden und ${buses*b-a} frei`)
   has('Rest zählt mitfahrende Personen');if(c===1)seen.add('rest1');if(c===b-1)seen.add('restMax');break
  }
  case 'exactVsEstimate': {
   const rounded=n=>n-n%100+(n%100>=50?100:0), estimate=rounded(b)+rounded(c)
   assert.equal(a,5000);assert(b>=1210&&b<=1890&&c>=1410&&c<=2290,'Einkaufsgrößen')
   // Even rounding both prices down leaves an error < 1 euro, safely below budget.
   assert(estimate+100<a,'Überschlag braucht ausreichenden Sicherheitsabstand')
   has(`${euro(b)} € und ${euro(c)} €`,'prompt')
   has(`ca. ${euro(rounded(b))} € + ${euro(rounded(c))} € = ${euro(estimate)} € < 50,00 €`)
   has(`50,00 € − ${euro(b+c)} € = ${euro(a-b-c)} €`)
   has('Das Geld reicht sicher');has('exakt auf den Cent');has('Andere plausible Rundungen');break
  }
  case 'allPicnicPlans': {
   assert(b>=2&&b<=4&&c>b&&c<=b+3,'Picknickgrößen')
   has(`genau ${a} Brötchen`,'prompt');has(`${b} Stück und kostet ${euro(costs[0])} €`,'prompt');has(`${c} Stück und kostet ${euro(costs[1])} €`,'prompt')
   const expected=[];for(let x=0;x<=a;x++)for(let y=0;y<=a;y++)if(x*b+y*c===a)expected.push([x,y,x*costs[0]+y*costs[1]])
   const rows=[...item.solution.matchAll(/\((\d+) klein; (\d+) groß\): (\d+,\d{2}) €/g)].map(m=>[+m[1],+m[2],Number(m[3].replace(',',''))])
   const sort=xs=>xs.map(x=>x.join(':')).sort()
   assert.deepEqual(sort(rows),sort(expected),'Vollständige ausgeschriebene Plan-Kosten-Menge')
   const best=Math.min(...expected.map(p=>p[2])), bestText=item.solution.split('Günstig: ')[1]?.split(' für ')[0]||''
   const winners=[...bestText.matchAll(/\((\d+); (\d+)\)/g)].map(m=>[+m[1],+m[2]])
   assert.deepEqual(sort(winners),sort(expected.filter(p=>p[2]===best).map(p=>p.slice(0,2))),'Alle günstigsten Pläne')
   has(`für ${euro(best)} €`);has(`von 0 bis ${Math.floor(a/b)}`);has(`ohne Rest durch ${c} teilbar`);has('Andere vollständige Suchordnungen')
   if(winners.length>1)seen.add('tiedPlans');break
  }
  case 'benchmarkEstimate':
   assert(a>=22&&a<=28);has(`${a} Kindern`,'prompt');has('keine genaue Verbrauchsangabe','prompt')
   has(`${a} · ${b} ml = ${a*b} ml = ${String(a*b/1000).replace('.',',')} l`)
   has(`mindestens ${ceiling(a*b,1000)} Flaschen`);has('Andere plausible Bezugsgrößen mit korrekter Rechnung und Puffererklärung gelten')
   has('mehr Durst');has('verschüttet');break
  case 'ownStory':
   assert(a>=3&&a<=8&&b>=4&&b<=9&&c>=1&&c<b,'Geschichtengrößen')
   has(`${a} · ${b} − ${c}`,'prompt');has(`${a} · ${b} = ${a*b}; ${a*b} − ${c} = ${a*b-c}`)
   has(`Es bleiben ${a*b-c} Stifte.`)
   for(const criterion of ['nicht je Gruppe','passende Einheiten','vollständige Angaben','eindeutige Frage','zwei korrekte Rechenschritte','passender Antwortsatz','Andere schlüssige Geschichten gelten'])has(criterion)
   break
  default: assert.fail(`Unbekannte Variante ${item.variant}`)
 }
}
function verifyRender(task,pupil,solution) {
 const text=html=>html.replace(/<[^>]+>/g,'').replace(/&amp;/g,'&').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&#x27;/g,"'").replace(/&quot;/g,'"')
 const blanks=html=>[...html.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].map(m=>text(m[1]))
 const expected=task.items.flatMap(i=>i.lines.flat().filter(x=>typeof x!=='string').map(x=>x.answer))
 assert.deepEqual(blanks(pupil),expected.map(()=>''),'Leere Schülerfelder')
 assert.deepEqual(blanks(solution),expected,'Geordnete Renderantworten')
 for(const item of task.items){assert(text(pupil).includes(item.prompt),'Vollständiger Schülerauftrag');assert(text(solution).includes(item.solution),'Vollständige Renderbegründung')}
}
function verify(task, mode, record = true) {
 task.items.forEach((item, i) => {
  if(record){checked++; variants.add(item.variant)}
  verifyContent(item)
  if(!fixtures.has(item.variant))fixtures.set(item.variant,structuredClone(item))
  assert.equal(task.solutionItems[i], item.solution)
  if (mode !== 'mixed') assert.equal(item.level, mode)
  const {a,b,c,result,second,packs,costs}=item.data
  const answers=item.lines.flat().filter(x=>typeof x!=='string').map(x=>x.answer)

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
   assert.deepEqual(answers,['individuell','individuell'], 'Offene Bezugsgrößen dürfen keine feste Musterantwort erzwingen')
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
    verifyRender(task,pupil,solution)
    assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution))
    assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))
    assert.equal((pupil.match(/data-math-measure-item=/g)||[]).length,6)
   }
  }
 }
 for(const value of [0,1-Number.EPSILON]) {Math.random=()=>value;for(const mode of ['AB_I','AB_II','AB_III','mixed']) verify(generateWordProblem4Reasoning(24,mode),mode)}
} finally {Math.random=original}
assert.equal(variants.size,9)
assert.equal(fixtures.size,9,'Jede Variante muss ein echtes Pflicht-Fixture haben')
for(const boundary of ['morning','noon','A','B','equal','exactPack','rest1','restMax','tiedPlans']) assert(seen.has(boundary),`Nicht beobachteter Randfall: ${boundary}`)
let mutations=0
function reject(variant,change,reason) {
 const item=structuredClone(fixtures.get(variant));assert(item,variant)
 change(item)
 assert.throws(()=>verify({items:[item],solutionItems:[item.solution]},item.level,false),reason)
 mutations++
}
for(const [variant,item] of fixtures) {
 verifyContent(item)
 reject(variant,i=>{i.solution='falsche Lösung'},/AssertionError/)
 reject(variant,i=>{i.data.result++},/AssertionError/)
 if(item.lines.length)reject(variant,i=>{i.lines.flat().find(x=>typeof x!=='string').answer='falsch'},/AssertionError/)
 const task={id:1,type,title:'Prüfung',instruction:'Prüfe.',items:[item],solutionItems:[item.solution]}
 for(const colorMode of ['color','bw']) {
  const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode}))
  const solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true}))
  verifyRender(task,pupil,solution)
  const encoded=item.solution.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#x27;')
  const damaged=solution.replace(encoded,'falsche Erklärung')
  assert.notEqual(damaged,solution,'Negativprobe muss wirklich verändern')
  assert.throws(()=>verifyRender(task,pupil,damaged),/Vollständige Renderbegründung/)
 }
}
reject('tripCost',i=>{i.solution=i.solution.replace('Der Ausflug kostet insgesamt','Kein Antwortsatz')},/Der Ausflug kostet insgesamt/)
reject('tripTime',i=>{i.solution=i.solution.replace('60 min : 4 = 15 min','60 min : 4 = 25 min')},/60 min : 4/)
reject('packCompare',i=>{i.solution=i.solution.replace(/A: \d+ Packungen/,'A: 999 Packungen')},/A:/)
reject('missingInformation',i=>{i.solution=i.solution.replace('Erwachsenen fehlt','Erwachsenen ist bekannt')},/Erwachsenen fehlt/)
reject('busRemainder',i=>{i.solution=i.solution.replace('Rest zählt mitfahrende Personen','Rest ist unwichtig')},/Rest zählt/)
reject('exactVsEstimate',i=>{i.solution=i.solution.replace('exakt auf den Cent','nur ungefähr')},/exakt auf den Cent/)
reject('allPicnicPlans',i=>{i.solution=i.solution.replace(/\(\d+ klein; \d+ groß\): \d+,\d{2} €; /,'')},/Plan-Kosten-Menge/)
reject('allPicnicPlans',i=>{i.solution=i.solution.replace('Günstig: ','Günstig: (999; 999), ')},/Alle günstigsten Pläne/)
reject('benchmarkEstimate',i=>{i.solution=i.solution.replace('Andere plausible Bezugsgrößen','Nur diese Bezugsgröße')},/Andere plausible Bezugsgrößen/)
reject('ownStory',i=>{i.solution=i.solution.replace('nicht je Gruppe','je Gruppe')},/nicht je Gruppe/)
const config=getTopicConfig(4,topic)
assert.deepEqual(config.defaultTaskTypes,['sachaufgaben_k4'])
const selected=[type,'sachaufgaben_k4']
assert.deepEqual(gen({grade:4,thema:topic,selectedTaskTypes:selected,tasksPerLevel:3}).tasks.map(t=>t.type),[type,'sachaufgaben_k4'])
for(const [grade,thema] of [[2,'k2_zr100_orientierung'],[3,'k3_zr1000_schriftlich'],[4,'k4_zr1m_orientierung']]) assert.throws(()=>gen({grade,thema,selectedTaskTypes:[type]}),/nur für Klasse 4/)
const out=path.resolve(root,'output/math/k4-sachaufgaben');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:4,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:4,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS wordProblem4: ${checked} production items, ${fixtures.size} variants, ${mutations} semantic mutations; independent intermediate steps, units, answer sentences, boundaries, open criteria, complete plan/cost/winner sets, SSR color/bw and isolation`)
