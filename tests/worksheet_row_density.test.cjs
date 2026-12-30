// Explicit density must preserve worksheet content and obey format constraints.
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)

const {applyTaskRowDensity,rowDensityChoices}=require('../lib/taskRowDensity.ts');
const {getMathTaskGridCols}=require('../lib/mathWorksheetPagination.ts');
const task={id:1,type:'schuettelboxen',title:'Boxen',instruction:'',items:[1,2,3,4],solutionItems:[5,6,7,8],paginationGridCols:3};
const changed=applyTaskRowDensity(task,2);
assert.equal(changed.rowDensity,2);assert.equal(getMathTaskGridCols(changed),2);
assert.equal(changed.items,task.items);assert.equal(changed.solutionItems,task.solutionItems);
assert.equal(applyTaskRowDensity(changed,'auto').rowDensity,undefined);
assert.equal(applyTaskRowDensity(changed,'auto').paginationGridCols,undefined);
assert.deepEqual(rowDensityChoices('laengen_messen'),[]);
assert.deepEqual(rowDensityChoices('lesetext_3klasse'),[]);
assert.equal(applyTaskRowDensity(task,99).rowDensity,undefined);
console.log('row density: identity, Auto, geometry and safe constraints passed');

const React=require('react'),{renderToStaticMarkup}=require('react-dom/server');
const {renderMathTask}=require('../components/mathe/MathTaskDispatcher.tsx');
const {MATH_TOPIC_ROUTES}=require('../lib/curriculum/mathe/mathTopicRoutes.ts');
const {generateUniversalMathArbeitsblatt}=require('../lib/generators/mathe/universalMathGenerator.ts');
const {canAddWorkGrid}=require('../lib/mathWorkGrid.ts');
const {generateMixedMathWorksheet,upsertMathTopicSelection}=require('../lib/mathTopicWorksheet.ts');
const fixtures=[];let shared=0,grids=0;
for(const topic of MATH_TOPIC_ROUTES) for(const type of topic.types){
 const sheet=generateUniversalMathArbeitsblatt({basicTables:{rows:[7],factorMax:10},grade:topic.grade,thema:topic.id,selectedTaskTypes:[type],tasksPerLevel:2});
 for(const original of sheet.tasks){
  const choices=rowDensityChoices(original.type||'');
  if(!choices.length){const output=applyTaskRowDensity(original,2);assert.equal(output.rowDensity,undefined);shared++;continue}
  const task=applyTaskRowDensity(original,2);
  if(canAddWorkGrid(task,0)){task.workGridRows=task.items.map(()=>2);grids++}
  for(const solution of [false,true]){
   const html=renderToStaticMarkup(renderMathTask(task,'bw',solution));
   assert(html.includes('data-row-density="2"'),type);
   assert.equal((html.match(/data-density-item="true"/g)||[]).length,task.items.length,type);
   if(task.workGridRows)assert.equal((html.match(/data-work-grid-rows="2"/g)||[]).length,task.items.length,type+' work grids');
  }
  fixtures.push({label:topic.id+':'+type,task});
 }
}
const a={grade:1,thema:'k1_zr10_zerlegung',selectedTaskTypes:['kopfrechnen'],tasksPerLevel:2,taskRowDensities:{kopfrechnen:1}};
const b={...a,thema:'k1_zr20_ohne_uebergang',taskRowDensities:{kopfrechnen:2}};
const cache=new Map(),mixed=generateMixedMathWorksheet([a,b],cache);
const next=generateMixedMathWorksheet([a,{...b,taskRowDensities:{kopfrechnen:4}}],cache);
assert.deepEqual(next.tasks.map(t=>t.rowDensity),[1,4]);assert.deepEqual(next.tasks.map(t=>t.items),mixed.tasks.map(t=>t.items));
const saved=upsertMathTopicSelection([],a);a.taskRowDensities.kopfrechnen=4;assert.equal(saved[0].taskRowDensities.kopfrechnen,1);
fs.mkdirSync(path.join(root,'scratch/row-density'),{recursive:true});fs.writeFileSync(path.join(root,'scratch/row-density/format-fixtures.json'),JSON.stringify(fixtures));
console.log('PASS SSR density: '+fixtures.length+' independent topic/type cases, both views; '+grids+' work-grid cases; '+shared+' restricted cases; mixed topic independence');

const {measureMathTaskHeightWithSnapshot}=require('../lib/mathWorksheetPagination.ts');
const measuredTask={id:77,type:'zerlegung_entdecken',title:'Untersuchen',instruction:'',rowDensity:2,items:['a','b','c','d'].map(prefix=>({prefix}))};
const snapshot={tasks:{'77':{totalHeightPx:824,headerHeightPx:24,itemHeightsByPrefixPx:{a:200,b:200,c:200,d:200}}}};
assert.equal(measureMathTaskHeightWithSnapshot(measuredTask,snapshot),424,'Density estimates must use row maxima, including work grids, rather than sum every item');

const deutsch=require('../lib/curriculum/deutsch/deutsch.ts');
const extra=[];
for(let grade=1;grade<=4;grade++){
 const mod=require('../lib/generators/deutsch/deutschGenerator'+grade+'Klasse.ts');
 const generate=mod[grade===1?'generateDeutschArbeitsblatt':'generateDeutsch'+grade+'Arbeitsblatt'];
 for(const type of deutsch['DEUTSCH_TASK_TYPES_KLASSE_'+grade]){
  if(!rowDensityChoices(type).length)continue;
  const task=generate({thema:'',selectedTaskTypes:[type],taskCounts:{[type]:2}}).tasks[0];
  extra.push({label:'deutsch'+grade+':'+type,task:applyTaskRowDensity(task,2)});
 }
}
const {HSU_TOPICS}=require('../lib/curriculum/sachunterricht/hsu.ts');const {generateHsuArbeitsblatt}=require('../lib/generators/sachunterricht/hsuGenerator.ts');
for(const topic of HSU_TOPICS)for(const task of generateHsuArbeitsblatt({grade:topic.grades[0],thema:topic.id,taskCounts:Object.fromEntries(topic.types.map(type=>[type,2]))}).tasks)extra.push({label:'hsu:'+topic.id,task:applyTaskRowDensity(task,2)});
const {getLocalLanguageTopics,generateLocalLanguageArbeitsblatt}=require('../lib/generators/englisch/localLanguageGenerator.ts');
for(const subject of ['Englisch','Deutsch'])for(const topic of getLocalLanguageTopics(subject,3))for(const type of topic.types){
 if(!rowDensityChoices(type).length)continue;
 const task=generateLocalLanguageArbeitsblatt({subject,grade:3,thema:topic.id,selectedTaskTypes:[type],taskCounts:{[type]:2}}).tasks[0];extra.push({label:subject+':'+type,task:applyTaskRowDensity(task,2)});
}
for(const fixture of extra)for(const solution of [false,true]){
 const html=renderToStaticMarkup(renderMathTask(fixture.task,'bw',solution));assert(html.includes('data-row-density="2"'),fixture.label);assert.equal((html.match(/data-density-item="true"/g)||[]).length,fixture.task.items.length,fixture.label);assert(html.length>500,fixture.label+' real rendered content');
}
fs.writeFileSync(path.join(root,'scratch/row-density/format-fixtures.json'),JSON.stringify([...fixtures,...extra]));console.log('PASS other subjects: '+extra.length+' independent German, HSU, English and puzzle cases in both views');
