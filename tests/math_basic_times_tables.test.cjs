// User contract: no empty/full counting frames or trivial zero-operand routine exercises.
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)


const {generateUniversalMathArbeitsblatt: generate}=require('../lib/generators/mathe/universalMathGenerator.ts');
const {MATH_TOPIC_ROUTES}=require('../lib/curriculum/mathe/mathTopicRoutes.ts');
assert(MATH_TOPIC_ROUTES.some(t=>t.id==='k2_basic_multiply'),'separate basic multiplication route');
const sheet=generate({grade:2,thema:'k2_basic_multiply',selectedTaskTypes:['basic_multiply'],tasksPerLevel:24,basicTables:{rows:[7],factorMax:9,order:'ascending'}});
assert.equal(sheet.tasks[0].items.length,24);
assert.match(sheet.tasks[0].items[0],/7 \u00b7 1 =/);
console.log('PASS basic first slice');
const big=generate({grade:2,thema:'k2_basic_multiply',selectedTaskTypes:['basic_multiply'],tasksPerLevel:137,basicTables:{rows:[2,7,10],factorMax:10}});
assert.equal(big.tasks[0].items.length,137,'exact counts beyond a complete pool');
const {generateMixedMathWorksheet}=require('../lib/mathTopicWorksheet.ts');
const {renderMathTask}=require('../components/mathe/MathTaskDispatcher.tsx');
const {renderToStaticMarkup}=require('react-dom/server');
const originalRandom=Math.random;
let cases=0;
try {
 for(const rng of [()=>0,()=>1-Number.EPSILON,()=>0.5]) for(const factorMax of [9,10]) for(const rows of [[7],[10],[1,3,7,10],Array.from({length:10},(_,i)=>i+1)]) for(const order of ['mixed','ascending']) for(const type of ['basic_multiply','basic_divide','basic_multiply_missing','basic_divide_missing']) {
  Math.random=rng;
  const division=type.startsWith('basic_divide'), pool=rows.length*factorMax, count=pool*2+5;
  const options={grade:2,thema:division?'k2_basic_divide':'k2_basic_multiply',selectedTaskTypes:[type],tasksPerLevel:count,basicTables:{rows,factorMax,order}};
  const task=generate(options).tasks[0];assert.equal(task.items.length,count);assert.equal(task.solutionItems.length,count);
  const seen=[];
  task.solutionItems.forEach((line,i)=>{
   const m=line.match(/^\d+\) (\d+) ([·:]) (\d+) = (\d+)$/);assert(m,line);
   const [,a,op,b,result]=m, x=+a,y=+b,z=+result;
   assert.equal(op,division?':':'·');assert.equal(division?x/y:x*y,z);assert(x>0&&y>0&&z>0);
   const row=division?y:x,factor=division?z:y;assert(rows.includes(row));assert(factor>=1&&factor<=factorMax);
   assert.equal((String(task.items[i]).match(/___/g)||[]).length,1);
   const completed=String(task.items[i]).replace('___',String(type.endsWith('_missing')?(division?x:y):z));assert.equal(completed,line);
   seen.push([row,factor]);
   const counts=rows.map(r=>seen.filter(p=>p[0]===r).length);assert(Math.max(...counts)-Math.min(...counts)<=1,'balanced every prefix');
  });
  for(let i=0;i+pool<=count;i+=pool) assert.equal(new Set(seen.slice(i,i+pool).map(p=>p.join(','))).size,pool,'exhaust pool before repeating');
  if(order==='ascending') for(const row of rows) assert.deepEqual(seen.slice(0,pool).filter(p=>p[0]===row).map(p=>p[1]),Array.from({length:factorMax},(_,i)=>i+1));
  const student=renderToStaticMarkup(renderMathTask(task,'bw',false)),solution=renderToStaticMarkup(renderMathTask(task,'bw',true));
  assert.equal((student.match(/aria-label="Antwortfeld"/g)||[]).length,count);assert(!solution.includes('Antwortfeld'));assert(!solution.includes('___'));
  cases++;
 }
} finally {Math.random=originalRandom}
for(const topic of ['k2_basic_multiply','k2_basic_divide']) {
 assert.deepEqual(generate({grade:2,thema:topic,selectedTaskTypes:[]}).tasks,[]);
 assert.deepEqual(generate({grade:2,thema:topic}).tasks,[]);
 assert.throws(()=>generate({grade:2,thema:topic,selectedTaskTypes:[topic.endsWith('divide')?'basic_divide':'basic_multiply'],basicTables:{rows:[]}}),/Reihe/);
}
const selection={grade:2,thema:'k2_basic_multiply',selectedTaskTypes:['basic_multiply'],tasksPerLevel:10,basicTables:{rows:[7],factorMax:9,order:'ascending'}};
const cache=new Map();const first=generateMixedMathWorksheet([selection],cache);
const changed=generateMixedMathWorksheet([{...selection,basicTables:{rows:[10],factorMax:10,order:'ascending'}}],cache);
assert(changed.tasks[0].items.every(x=>/10 ·/.test(x)),'settings invalidate topic cache');
assert.deepEqual(generateMixedMathWorksheet([selection],cache),first,'restoring settings restores cached tasks');
const swap=generate({...selection,basicTables:{...selection.basicTables,swap:true}}).tasks[0];assert.match(swap.items[1],/2 · 7/);
assert(generate({grade:3,thema:'k3_mult_div',selectedTaskTypes:['zehner_einmaleins'],tasksPerLevel:12}).tasks[0].items.length===12);
console.log(`PASS ${cases} arithmetic/count/pool/balance/order/extreme-RNG/SSR cases; empty selection, swap, cache, Zehner regression`);

