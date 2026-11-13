const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const assert = require('node:assert/strict');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
const reportDir = path.resolve(root, process.env.QA_REPORT_DIR || 'output/math');
fs.mkdirSync(reportDir, { recursive: true });
const resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  return resolve.call(
    this,
    name.startsWith('@/') ? path.join(root, name.slice(2)) : name,
    ...args
  );
};

for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (mod, filename) =>
    mod._compile(
      ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
          esModuleInterop: true,
          target: ts.ScriptTarget.ES2020,
        },
      }).outputText,
      filename
    );
}


const {MATH_TOPIC_ROUTES}=require('../lib/curriculum/mathe/mathTopicRoutes.ts');
const {generateUniversalMathArbeitsblatt,normalizeUniversalTaskType}=require('../lib/generators/mathe/universalMathGenerator.ts');
const {MATHE_KEY_TO_LABEL,MATHE_LABEL_TO_KEY}=require('../lib/curriculum/mathe/mathTaskLabels.ts');
const {getMathTaskMaxCount,resolveMathTaskCount}=require('../lib/mathTaskCountPolicy.ts');
const {inspectMathWorksheetLayout,verifyMathPaginationIntegrity}=require('../lib/mathWorksheetPagination.ts');
const fixedBlocks=new Set(['strichliste_zaehlen','geometrie_formen_zaehlen','raum_gitter_orientierung','raum_pfeile_zaehlen','raum_gitter_zeichnen','diagramm_k2','diagramm','tabelle_k2','tabellen','kombinatorik_k2','balkendiagramm_k3']);
function valid(value,label){
 if(typeof value==='number')assert(Number.isFinite(value),label+' finite number');
 if(typeof value==='string')assert(!/undefined|NaN|\[object Object\]/.test(value),label+' bad text');
 if(Array.isArray(value))value.forEach(v=>{assert.notEqual(v,undefined,label+' missing item');valid(v,label)});
 else if(value&&typeof value==='object')Object.values(value).forEach(v=>valid(v,label));
}
let generated=0,items=0,paginationChecks=0;
const originalRandom=Math.random;let seed=493831;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
try {
 for(const topic of MATH_TOPIC_ROUTES) for(const key of topic.types) {
  const max=getMathTaskMaxCount(topic.grade,key,'ui',topic.id);
  assert(max>=1&&max<=24);
  const label=MATHE_KEY_TO_LABEL[key]||key;
  assert.equal(getMathTaskMaxCount(topic.grade,MATHE_LABEL_TO_KEY[label]||normalizeUniversalTaskType(label),'ui',topic.id),max,'The visible chip must have the same quantity limit as its real type: '+topic.id+'/'+key+' ('+label+')');
  const savedSeed=seed;seed=93115;
  const byKey=generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},grade:topic.grade,thema:topic.id,selectedTaskTypes:[key],taskCounts:{[key]:max}});
  seed=93115;
  const byLabel=generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},grade:topic.grade,thema:topic.id,selectedTaskTypes:[label],taskCounts:{[label]:max}});
  seed=savedSeed;
  assert.deepEqual(byLabel.tasks,byKey.tasks,'The clicked label must generate its actual topic type: '+topic.id+'/'+key);
  assert.equal(getMathTaskMaxCount(topic.grade,key,'generator',topic.id),max,'UI and generator must agree');
  for(let count=1;count<=max;count++)for(let variant=0;variant<2;variant++) {
   const data=generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},grade:topic.grade,thema:topic.id,selectedTaskTypes:[key],taskCounts:{[key]:count}});
   assert.equal(data.tasks.length,1);const task=data.tasks[0];const label=topic.id+'/'+key+'/'+count;
   valid(task,label);generated++;items+=task.items.length;
   if(key==='zahlenstrahl_1000')assert.equal(task.items[0].markers.length,count,label);
   else if(!fixedBlocks.has(key))assert.equal(task.items.length,count,label+' exact chosen amount');
   if([1,6,12,18,24,max].includes(count))for(const isTwoPageMode of [false,true]) {
    const pages=inspectMathWorksheetLayout(data.tasks,{isTwoPageMode}).pages;
    const integrity=verifyMathPaginationIntegrity(data.tasks,pages);
    assert(integrity.valid,label+' '+integrity.mismatches.join('; '));paginationChecks++;
   }
  }
 }
} finally {Math.random=originalRandom;}
const coverage={topics:MATH_TOPIC_ROUTES.length,topicTypePairs:MATH_TOPIC_ROUTES.reduce((n,t)=>n+t.types.length,0),generated,items,paginationChecks,counts:'Every integer 1..supported maximum, two seeded variants each'};
fs.writeFileSync(path.join(reportDir,'quantity-coverage.json'),JSON.stringify(coverage,null,2));
const plan=MATH_TOPIC_ROUTES.flatMap(topic=>[1,6,12,18,24].map(count=>({id:topic.id+'-n'+count,grade:topic.grade,topic:topic.id,types:topic.types,count,
 taskCounts:Object.fromEntries(topic.types.map(key=>[key,resolveMathTaskCount({grade:topic.grade,topic:topic.id,taskType:key,explicitCount:count})]))})));
fs.writeFileSync(path.join(reportDir,'catalog-a4-plan.json'),JSON.stringify(plan));
console.log('PASS quantities:',JSON.stringify(coverage));
