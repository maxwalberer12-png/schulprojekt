const fs = require('node:fs'), path = require('node:path'), Module = require('node:module');
const assert = require('node:assert/strict'), ts = require('typescript');
const root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename;
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args); };
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (mod, filename) => mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText, filename);
const React = require('react'), {renderToStaticMarkup} = require('react-dom/server');
const Preview = require('../components/ArbeitsblattPreview.tsx').default;
const {MATH_TOPIC_ROUTES} = require('../lib/curriculum/mathe/mathTopicRoutes.ts');
const {getTopicConfig, generateUniversalMathArbeitsblatt} = require('../lib/generators/mathe/universalMathGenerator.ts');
const {LEHRPLANPLUS_MATHE_DATENBANK} = require('../lib/curriculum/mathe/lehrplanplus_mathe.ts');
const {MATH_UI_TOPICS} = require('../lib/curriculum/mathe/mathUiTopics.ts');
const {generateDiagrammTask} = require('../lib/generators/mathe/grade34Generator.ts');
function render(data, grade, solution) {
 const original = React.useState;
 try {
  React.useState = initial => original(initial === 'student' && solution ? 'solution' : initial);
  return renderToStaticMarkup(React.createElement(Preview,{rawContent:JSON.stringify(data),formValues:{klasse:String(grade),fach:'Mathematik'}}));
 } finally { React.useState = original; }
}
const types = (grade, topic) => getTopicConfig(grade, topic).defaultTaskTypes;
for (const [title, expected] of [
 ['1x1 Punktefelder', '1x1 Punktefelder'],
 ['1.000 Zahlen entdecken', '1.000 Zahlen entdecken'],
 ['24 Stunden', '24 Stunden'],
 ['Aufgabe 1: Kopfrechnen', 'Kopfrechnen'],
 ['1. Wie viel Geld ist es?', 'Wie viel Geld ist es?'],
]) {
 const html = render({titel:'Titeltest',tasks:[{id:1,type:'kopfrechnen',title,instruction:'Rechne.',items:['a) 1 + 1 = ___'],solutionItems:['a) 2']}]},2,false);
 const heading = html.match(/<h2[^>]*>(.*?)<\/h2>/)?.[1];
 assert.equal(heading,expected,`Preserve mathematical title: ${title}`);
}
// Exclude toolbar icons; only task-area SVGs can be dot-field regressions.
const taskArea = html => {
 const start=html.indexOf('class="task-block');
 const end=html.indexOf('class="arbeitsblatt-footer',start);
 return start < 0 ? '' : html.slice(start,end<0?undefined:end);
};
assert(types(1, 'Rechengeschichten & Sachaufgaben im ZR 20').includes('sachaufgaben'));
assert(types(2, 'Zahlenfolgen, Nachbarzahlen und Vergleiche bis 100').includes('zahlenfolgen'));
assert(types(3, 'Halbschriftliche Addition & Subtraktion').includes('halbschriftlich_addition_k3'));assert(types(3, 'Halbschriftliche Addition & Subtraktion').includes('halbschriftlich_subtraktion_k3'));
assert(!types(3, 'Halbschriftliche Addition & Subtraktion').includes('schriftlich_addition'));
assert(types(3, 'Multiplikation & Division (Zehner-1×1 & halbschriftlich)').includes('halbschriftlich_division'));
assert.deepEqual(types(3, 'Größen: Geld (schriftliches Rechnen mit Komma)'), ['geld_schriftlich']);
assert.deepEqual(types(4, 'Komplexe mehrschrittige Sachaufgaben'), ['sachaufgaben_k4']);
assert(!getTopicConfig(2, 'Kleines 1x1: Alle Reihen & Division (ohne Rest)').availableTaskTypes.includes('division_rest'));
assert(getTopicConfig(3, 'Größen: Gewichte (g, kg, t) & Hohlmaße (ml, l)').availableTaskTypes.includes('messbecher_fuellstand'));
assert(types(3, 'Größen: Zeitspannen, Zeitpunkt & Geld (Kommaschreibweise)').includes('geld_schriftlich'));
for(const topic of MATH_TOPIC_ROUTES) {
 assert(MATH_UI_TOPICS.some(t=>t.id===topic.id && t.klasse===topic.grade),'audit topics must be selectable in the normal UI');
 assert.deepEqual(types(topic.grade, topic.id), types(topic.grade, topic.title), topic.id);
 assert.equal(getTopicConfig(topic.grade,topic.id).grade,topic.grade);
}
for(const topic of MATH_UI_TOPICS) {
 assert.deepEqual(getTopicConfig(topic.klasse,topic.titel).availableTaskTypes,topic.erlaubteAufgabentypen,'UI types must agree with generation');
}
for(const topic of LEHRPLANPLUS_MATHE_DATENBANK) {
 const config = getTopicConfig(topic.klasse,topic.titel);
 assert(config.defaultTaskTypes.length>0,topic.id);
}
let seed=34719;
const originalRandom=Math.random;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
let rendered=0;
try {
 for(let run=0;run<25;run++) {
  const capacity=generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},grade:4,thema:'k4_groessen_hohlmasse',tasksPerLevel:6});
  assert(capacity.tasks[0].items.every(item=>item.category==='hohlmass'),'capacity topic must not generate weight exercises');
 }
 for(let run=0;run<100;run++) {
  const chart=generateDiagrammTask(4).items[0];
  const values=chart.categories.map(x=>x.value), total=values.reduce((a,b)=>a+b,0);
  assert(total>=20 && total<=30,'plausible class size');
  assert.equal(new Set(values).size,values.length,'unique extrema');
  assert(chart.title.includes(String(total)),'title agrees with chart');
 }
 for (const topic of MATH_TOPIC_ROUTES) for(let run=0;run<4;run++) {
  const data=generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},grade:topic.grade,thema:topic.id,selectedTaskTypes:topic.types,tasksPerLevel:4});
  for(const solution of [false,true]) {
   const html=render(data,topic.grade,solution);
   assert(!/\[object Object\]|\bundefined\b|\bNaN\b/.test(html),`${topic.id}, solution=${solution}`);
   rendered++;
  }
 }
 const wall = generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},grade:3,thema:'k3_zr1000_halbschriftlich',selectedTaskTypes:['zahlenmauern_k3'],tasksPerLevel:2});
 for(const solution of [false,true]) {
  const html=render(wall,3,solution);
  assert(html.includes('<svg'), 'Zahlenmauer must render as a diagram in both views');
  assert(!html.includes('Deckstein ='), 'Solution must use the wall rather than a technical list');
 }
 const kernels=generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},grade:2,thema:'k2_einmaleins_kern',selectedTaskTypes:['einmaleins_kernaufgaben'],tasksPerLevel:4});
 const kernelHtml=render(kernels,2,false);
 assert(!kernelHtml.includes('Umkehr 1:'),'core products must not silently add division tasks');
 assert(!kernelHtml.includes('Malfamilie ('),'core products must not use the crowded four-equation family');
 assert(!taskArea(kernelHtml).includes('<svg'),'core products must not render large dot-field SVGs');

 const squares=generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},grade:2,thema:'k2_einmaleins_reihen',selectedTaskTypes:['einmaleins_quadratzahlen','einmaleins'],tasksPerLevel:4});
 const squaresHtml=render(squares,2,false);
 assert(!taskArea(squaresHtml).includes('<svg'),'einmaleins_quadratzahlen and einmaleins must not render dot-field SVGs');
 assert(!squaresHtml.includes('Umkehr 1:'),'einmaleins_quadratzahlen and einmaleins must not render division rows');

 const tausch=generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},grade:2,thema:'k2_einmaleins_kern',selectedTaskTypes:['einmaleins_tauschaufgaben'],tasksPerLevel:4});
 assert.equal(tausch.tasks[0].type,'einmaleins_tauschaufgaben','Tauschaufgaben generator must preserve exact type identity');
 const tauschHtml=render(tausch,2,false);
 assert(tauschHtml.includes('Mal:') && tauschHtml.includes('Tausch:'),'einmaleins_tauschaufgaben must render Mal and Tausch equations');
 assert(!tauschHtml.includes('Umkehr 1:') && !tauschHtml.includes('Umkehr 2:'),'einmaleins_tauschaufgaben must not include unrequested division tasks');
 assert(!taskArea(tauschHtml).includes('<svg'),'einmaleins_tauschaufgaben must not render dot-field SVGs');

 const punktefeld=generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},grade:2,thema:'k2_einmaleins_kern',selectedTaskTypes:['einmaleins_punktefeld'],tasksPerLevel:4});
 const punktefeldHtml=render(punktefeld,2,false);
 assert(taskArea(punktefeldHtml).includes('<svg'),'einmaleins_punktefeld must render the explicit SVG dot array');
 assert(punktefeldHtml.includes('Plusaufgabe:') && punktefeldHtml.includes('Malaufgabe:'),'einmaleins_punktefeld must render Plusaufgabe and Malaufgabe');
 assert(punktefeldHtml.includes('print:grid-cols-2'),'einmaleins_punktefeld must use a 2-column print grid to prevent horizontal overflow');

 const fullKern=generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},
  grade:2,
  thema:'k2_einmaleins_kern',
  selectedTaskTypes:['einmaleins_punktefeld','einmaleins','einmaleins_kernaufgaben','einmaleins_tauschaufgaben'],
  tasksPerLevel:6,
 });
 assert.deepEqual(
  fullKern.tasks.map(t=>t.type),
  ['einmaleins_punktefeld','einmaleins','einmaleins_kernaufgaben','einmaleins_tauschaufgaben'],
  'k2_einmaleins_kern must preserve all 4 distinct task types without collision'
 );
} finally {Math.random=originalRandom;}
console.log(`PASS: topic identities, targeted learning-goal regressions and ${rendered} student/solution renders across 46 mathematics topics.`);
