// User contract: no empty/full counting frames or trivial zero-operand routine exercises.
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)

const {upsertMathTopicSelection,generateMixedMathWorksheet,primeMathTopicCache}=require('../lib/mathTopicWorksheet.ts');
const {generateUniversalMathArbeitsblatt}=require('../lib/generators/mathe/universalMathGenerator.ts');
const {MATH_TOPIC_ROUTES}=require('../lib/curriculum/mathe/mathTopicRoutes.ts');
const a={grade:1,thema:'k1_zr10_zerlegung',selectedTaskTypes:['kopfrechnen'],taskCounts:{kopfrechnen:6},demandMode:'AB_I'};
const b={grade:1,thema:'k1_zr20_ohne_uebergang',selectedTaskTypes:['kopfrechnen'],taskCounts:{kopfrechnen:2},demandMode:'AB_II'};
const cache=new Map(),first=generateUniversalMathArbeitsblatt(a);primeMathTopicCache(a,first,cache);
const selections=upsertMathTopicSelection(upsertMathTopicSelection([],a),b);
const sheet=generateMixedMathWorksheet(selections,cache);
assert.equal(sheet.tasks.length,2);assert.deepEqual(sheet.tasks[0].items,first.tasks[0].items);
assert.deepEqual(sheet.tasks.map(t=>t.items.length),[6,2]);assert.deepEqual(sheet.tasks.map(t=>t.id),[1,2]);
assert.notEqual(sheet.tasks[0].sourceTopicId,sheet.tasks[1].sourceTopicId);
const changed=generateMixedMathWorksheet(upsertMathTopicSelection(selections,{...b,taskCounts:{kopfrechnen:4}}),cache);
assert.deepEqual(changed.tasks[0].items,sheet.tasks[0].items);assert.deepEqual(changed.tasks[1].items.slice(0,2),sheet.tasks[1].items);
assert.equal(changed.tasks[1].items.length,4);assert.equal(selections.length,2);assert.equal(selections[1].taskCounts.kopfrechnen,2);
assert.equal(upsertMathTopicSelection(selections,a).length,2);
assert.throws(()=>upsertMathTopicSelection(selections,{...a,grade:2,thema:'k2_zr100_orientierung'}),/Klassenstufe/);
assert.throws(()=>generateMixedMathWorksheet([a,{...a,grade:2,thema:'k2_zr100_orientierung'}]),/Klassenstufe/);
assert.throws(()=>generateMixedMathWorksheet([{...a,thema:'not-a-topic'}]),/Thema/);
let covered=0;
for(let grade=1;grade<=4;grade++){
 const topics=MATH_TOPIC_ROUTES.filter(t=>t.grade===grade);
 for(let i=0;i<topics.length;i++){
  const pair=[topics[i],topics[(i+1)%topics.length]].map(t=>({grade,thema:t.id,selectedTaskTypes:[t.types[0]],tasksPerLevel:2,basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10}}));
  const oldRandom = Math.random;let state=1729;const seeded=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
  let baseline,s;const topicCache=new Map();try {Math.random=seeded;baseline=pair.map(generateUniversalMathArbeitsblatt);state=1729;s=generateMixedMathWorksheet(pair,topicCache);assert.deepEqual(generateMixedMathWorksheet(pair,topicCache),s,'Repeated composition must preserve all shared diagrams and their complete solution lists')}finally{Math.random=oldRandom}
  assert.equal(s.tasks.length,2);assert.equal(new Set(s.tasks.map(t=>t.sourceTopicId)).size,2);
  s.tasks.forEach((task,index)=>{assert.deepEqual(task.items,baseline[index].tasks[0].items);assert.deepEqual(task.solutionItems,baseline[index].tasks[0].solutionItems)});covered++;
 }
}
for(const topic of MATH_TOPIC_ROUTES){
 const selection={grade:topic.grade,thema:topic.id,selectedTaskTypes:[...topic.types],tasksPerLevel:2,basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10}}, local=new Map();
 const original=generateMixedMathWorksheet([selection],local);
 assert.deepEqual(generateMixedMathWorksheet([selection],local),original,'All task types retain complete source items and solutions on repeated edits: '+topic.id);
}
console.log(`PASS mixed generation: ${covered} same-grade topic pairs, stable caches, shared types with separate counts, updates/order, unique IDs, grade isolation`);
