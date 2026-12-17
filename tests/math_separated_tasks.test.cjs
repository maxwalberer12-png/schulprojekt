const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),resolve=Module._resolveFilename;Module._resolveFilename=function(n,...a){return resolve.call(this,n.startsWith('@/')?path.join(root,n.slice(2)):n,...a)};for(const e of ['.ts','.tsx'])require.extensions[e]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f);
const {MATH_TOPIC_ROUTES:routes}=require('../lib/curriculum/mathe/mathTopicRoutes.ts');const {MATHE_KEY_TO_LABEL:labels,MATHE_LABEL_TO_KEY:keys}=require('../lib/curriculum/mathe/mathTaskLabels.ts');const {generateUniversalMathArbeitsblatt:generate}=require('../lib/generators/mathe/universalMathGenerator.ts');const {renderMathTask}=require('../components/mathe/MathTaskDispatcher.tsx');const {renderToStaticMarkup:render}=require('react-dom/server');
const route=routes.find(r=>r.id==='k2_zr100_orientierung');
assert(route.types.includes('stellenwert_ze_einzeln'),'separate Zehner/Einer card is offered');assert(route.types.includes('ergaenzen100'),'separate complement card is offered');assert(!route.types.includes('stellenwert_ze'),'combined card is no longer offered');
for(const type of ['stellenwert_ze_einzeln','ergaenzen100']) {
 assert.equal(keys[labels[type]],type);
 const t=generate({grade:2,thema:route.id,selectedTaskTypes:[type],tasksPerLevel:12}).tasks[0];assert.equal(t.type,type);assert.equal(t.items.length,12);assert.equal(t.solutionItems.length,12);
 const student=render(renderMathTask(t,'bw')),solution=render(renderMathTask(t,'bw',true));
 assert(student.includes('data-separated-type'));assert(!student.includes('[object Object]'));assert(!solution.includes('___'));
 if(type==='stellenwert_ze_einzeln'){assert(!student.includes('100'));assert(!solution.includes('Ergänz'));}
 else {assert(!student.includes('Zehner'));assert(!student.includes('Einer'));}
}

if(!process.env.SPLIT_GROUP || process.env.SPLIT_GROUP==='double') {
 const route=routes.find(r=>r.id==='k1_zr20_verdoppeln_halbieren');
 for(const type of ['verdoppeln_einzeln','halbieren_einzeln']){
  assert(route.types.includes(type),'separate '+type+' offered');
  const t=generate({grade:1,thema:route.id,selectedTaskTypes:[type],tasksPerLevel:12}).tasks[0];assert.equal(t.type,type);assert.equal(t.items.length,12);
  assert(t.items.every(x=>x.mode===(type.startsWith('verdoppeln')?'verdoppeln':'halbieren')));
  const html=render(renderMathTask(t,'bw',true));assert(!html.includes('[object Object]'));assert(html.includes('data-separated-type'));
 }
}


const {getMathTaskGridCols,measureMathTaskHeightWithSnapshot}=require('../lib/mathWorksheetPagination.ts');
const measureTask={id:99,type:'stellenwert_hze_einzeln',title:'Stellenwerte',instruction:'Trage ein.',items:[1,2,3,4].map(n=>({prefix:n+')'}))};
assert.equal(measureMathTaskHeightWithSnapshot(measureTask,{tasks:{'99':{totalHeightPx:500,itemCount:4,headerHeightPx:20,itemHeightsByPrefixPx:{'1)':100,'2)':100,'3)':100,'4)':100}}}}),244,'automatic separated grid measures row maxima and actual gaps, not four full rows');
assert.equal(getMathTaskGridCols(generate({grade:2,thema:'k2_zr100_plusminus',selectedTaskTypes:['halbschriftlich_addition_k2'],tasksPerLevel:12}).tasks[0]),2,'pagination matches the rendered two-column arithmetic grid');
const {canAddWorkGrid}=require('../lib/mathWorkGrid.ts');
const workTask=generate({grade:2,thema:'k2_zr100_plusminus',selectedTaskTypes:['halbschriftlich_addition_k2'],tasksPerLevel:1}).tasks[0];
assert(canAddWorkGrid(workTask,0),'separated arithmetic retains work-grid editing');assert(render(renderMathTask({...workTask,workGridRows:[3]},'bw')).includes('data-work-grid'),'separated arithmetic renders its work grid');
const cases=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures/separated-math-cases.json'),'utf8'));
for(const c of cases){
 const r=routes.find(r=>r.id===c.topic);assert(!r.types.includes(c.source),'combined card removed: '+c.source);
 for(const [type,expected] of Object.entries(c.types)){
  assert(r.types.includes(type),'separate '+type+' offered');assert.equal(keys[labels[type]],type);
  for(const rng of [()=>0,()=>0.5,()=>1-Number.EPSILON])for(const count of [1,12,24]){
   const oldRandom=Math.random;Math.random=rng;let task;try{task=generate({grade:r.grade,thema:r.id,selectedTaskTypes:[type],tasksPerLevel:count}).tasks[0]}finally{Math.random=oldRandom}
   assert.equal(task.type,type);assert.equal(task.items.length,Math.min(count,expected.max||24),type+' count');assert.equal(task.solutionItems.length,task.items.length);
   if(expected.field)assert(task.items.every(x=>String(x[expected.field])===expected.value),type+' pure variant');
   if(expected.contains)assert(task.items.every(x=>String(x).includes(expected.contains)),type+' expected exercise');
   if(expected.excludes)assert(task.items.every(x=>!String(x).includes(expected.excludes)),type+' no other exercise');
   for(const solution of [false,true]){const html=render(renderMathTask(task,'bw',solution));assert(html.includes('data-separated-type'),type);assert(!html.includes('[object Object]'),type);if(!solution&&expected.studentExcludes)assert(!html.includes(expected.studentExcludes),type+' only requested part');if(solution)assert(!html.includes('___'),type+' all answers rendered');}
  }
 }
}

const {SEPARATED_MATH_TASKS:specs}=require('../lib/separatedMathTasks.ts');
const {generateMixedMathWorksheet}=require('../lib/mathTopicWorksheet.ts');
for(const [type,spec] of Object.entries(specs)){
 const route=routes.find(r=>r.types.includes(type));assert(route,type+' reachable');
 let seed=31;const old=Math.random;Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2**32);
 let task;try{task=generate({grade:route.grade,thema:route.id,selectedTaskTypes:[type],tasksPerLevel:24}).tasks[0]}finally{Math.random=old}
 for(let i=0;i<task.items.length;i++){
  const x=task.items[i],sol=task.solutionItems[i],body=sol.replace(/^\d+\) /,'');
  assert(!/undefined|NaN/.test(JSON.stringify(x)+sol),type);
  if(spec.mode==='ze'){assert.equal(x.num,x.zehner*10+x.einer);assert.equal(body,`${x.num} = ${Math.floor(x.num/10)} Z + ${x.num%10} E`)}
  if(['complement100','scaleComplement','cupComplement'].includes(spec.mode)){const ns=[...body.matchAll(/\d+/g)].map(m=>+m[0]);const target=spec.mode==='complement100'?100:1000;assert.equal(ns[0]+ns[1],target);assert(ns[1]>0)}
  if(spec.mode==='dotCount')assert.equal(body,`Anzahl der Punkte: ${x.count}`);
  if(spec.mode==='dotComplement')assert.equal(body,`Bis 100 fehlen: ${100-x.count}`);
  if(spec.mode==='scaleRead'){assert.equal(x.totalGrams,x.weights.reduce((a,b)=>a+b,0));assert.equal(body,`Gewicht: ${x.totalGrams} g`)}
  if(spec.mode==='cupRead')assert.equal(body,`Füllstand: ${x.fillMl} ml`);
  if(spec.mode==='hze'){assert.equal(x.num,x.h*100+x.z*10+x.e);assert(!body.includes('Wort:'))}
  if(spec.mode==='word'){assert.equal(body,`${x.num}: ${x.zahlwort}`);assert(x.zahlwort.length>5)}
  if(spec.mode==='cross'){assert.equal(x.top,x.center-10);assert.equal(x.bottom,x.center+10);assert.equal(x.left,x.center-1);assert.equal(x.right,x.center+1);assert(!sol.includes('Z +'))}
  if(spec.mode==='area'){assert.equal(x.flaeche,x.a*x.b);assert.equal(body,`A = ${x.a*x.b} ${x.unit}²`)}
  if(spec.mode==='perimeter'){assert.equal(x.umfang,2*(x.a+x.b));assert.equal(body,`u = ${2*(x.a+x.b)} ${x.unit}`)}
  if(spec.mode==='round10'||spec.mode==='round100'){const m=body.match(/^(\d+) ≈ (\d+)/);assert(m);const unit=spec.mode==='round10'?10:100;const n=+m[1];const remainder=n%unit;const expected=n-remainder+(remainder>=unit/2?unit:0);assert.equal(+m[2],expected);assert(!body.includes('|'))}
  if(type==='zahlen_vergleichen_k3'){const m=body.match(/^(\d+) ([<>=]) (\d+)$/);assert(m,body);assert.equal(m[2],+m[1]<+m[3]?'<':+m[1]>+m[3]?'>':'=')}
  if(type==='zahlen_ordnen_k3'){const ns=body.split(' < ').map(Number);assert(ns.every(Number.isFinite));assert(ns.every((n,j)=>j===0||ns[j-1]<n))}
  if(type==='laengen_ergaenzen_km'||type==='gewichte_ergaenzen_kg'){const ns=[...body.matchAll(/\d+/g)].map(m=>+m[0]);assert.equal(ns[0]+ns[1],1000)}
  if(type.includes('halbschriftlich_')&&x.op){const a=x.num1??x.n1,b=x.num2??x.n2;assert.equal(x.result,x.op==='+'?a+b:a-b);assert(x.result>0)}
 }
 const selection={grade:route.grade,thema:route.id,selectedTaskTypes:[type],taskCounts:{[type]:3}};const cache=new Map();const first=generateMixedMathWorksheet([selection],cache);assert.deepEqual(generateMixedMathWorksheet([selection],cache),first,type+' cache stability');
 const labelTask=generate({...selection,selectedTaskTypes:[spec.label]}).tasks[0];assert.equal(labelTask.type,type,'visible label selects exact identity');
}

for(const source of new Set(Object.values(specs).map(s=>s.source))){
 const entries=Object.entries(specs).filter(([,s])=>s.source===source),r=routes.find(r=>r.types.includes(entries[0][0]));
 const types=entries.map(([key])=>key),counts=Object.fromEntries(entries.map(([key,s],i)=>[key,Math.min(i+1,s.maxCount||24)]));
 const selection={grade:r.grade,thema:r.id,selectedTaskTypes:types,taskCounts:counts},cache=new Map();
 const first=generateMixedMathWorksheet([selection],cache);assert.deepEqual(first.tasks.map(t=>t.type),types);
 for(const task of first.tasks)assert.equal(task.items.length,counts[task.type]);
 const changed=generateMixedMathWorksheet([{...selection,taskCounts:{...counts,[types[0]]:Math.min(4,entries[0][1].maxCount||24)}}],cache);
 for(let i=1;i<types.length;i++)assert.deepEqual(changed.tasks[i],first.tasks[i],source+' changing one count preserves the other card');
}
console.log('PASS independent per-card quantities and unchanged sibling tasks in every split family');

console.log('PASS independent arithmetic, requested-only answers, label routing and cache for '+Object.keys(specs).length+' cards');

console.log('PASS '+cases.length+' separated families plus ZE/doubling, extreme RNG, exact quantities and rendered views');

