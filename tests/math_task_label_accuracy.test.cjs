// User contract: no empty/full counting frames or trivial zero-operand routine exercises.
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const {MATHE_KEY_TO_LABEL:labels,MATHE_LABEL_TO_KEY:keys}=require('../lib/curriculum/mathe/mathTaskLabels.ts');
const {generateUniversalMathArbeitsblatt:generate}=require('../lib/generators/mathe/universalMathGenerator.ts');
for(const [grade,thema,type,label,old] of [
 [2,'k2_zahlenfolgen_zahlenstrahl','zahlenfolgen','Zahlenfolgen','Zahlenfolgen & Zahlen ordnen'],
 [3,'k3_zr1000_halbschriftlich','zahlenmauern_k3','Zahlenmauern (ZR 1.000)','Zahlenmauern & Rechendreiecke (ZR 1.000)'],
 [1,'k1_groessen_zeit','wochentage','Wochentage (gestern, heute, morgen)','Zeitspannen & Wochentage']
]) {
 assert.equal(labels[type],label);assert.equal(keys[label],type);assert.equal(keys[old],type,'legacy selection remains readable');
 const options={grade,thema,selectedTaskTypes:[type],tasksPerLevel:6};
 Math.random=()=>0.5;const task=generate(options).tasks[0];
 const baseline=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/task-label-baseline.json'),'utf8'))[type];
 assert.deepEqual({...task,title:undefined},{...baseline,title:undefined},'numbers, solutions, instructions and identity unchanged');
 if(type==='zahlenfolgen') assert.equal(task.title,'Zahlenfolgen');
}

for(const c of JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/mixed-label-baseline.json'),'utf8'))){
 assert.equal(labels[c.type],c.label,c.type+' accurate name');assert.equal(keys[c.label],c.type);assert.equal(keys[c.old],c.type,'old label remains readable');
 let seed=17;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);const t=generate({grade:c.grade,thema:c.topic,selectedTaskTypes:[c.label],tasksPerLevel:3}).tasks[0];
 assert.deepEqual({...t,title:undefined,instruction:undefined},{...c.baseline,title:undefined,instruction:undefined},'label correction preserves '+c.type+' exercise data');
}

console.log('PASS accurate labels, reverse mappings, legacy aliases and unchanged exercise data');
