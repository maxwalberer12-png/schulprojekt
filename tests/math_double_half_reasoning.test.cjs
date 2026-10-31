const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),resolve=Module._resolveFilename
Module._resolveFilename=function(n,...a){return resolve.call(this,n.startsWith('@/')?path.join(root,n.slice(2)):n,...a)}
for(const e of ['.ts','.tsx'])require.extensions[e]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f)
const {generateUniversalMathArbeitsblatt:gen}=require('../lib/generators/mathe/universalMathGenerator.ts'),{MathReasoningBlock}=require('../components/mathe/MathReasoningBlock.tsx')
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server')
const original=Math.random,topic='k1_zr20_verdoppeln_halbieren',type='verdoppeln_entdecken',claims=new Set(),variants=new Set();let count=0
try{for(let seed=1;seed<=100;seed++){
 let state=seed;Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 for(const mode of ['AB_I','AB_II','AB_III','mixed'])for(const quantity of [1,3,6,12,24]){
  const task=gen({grade:1,thema:topic,selectedTaskTypes:[type],demandMode:mode,tasksPerLevel:quantity}).tasks[0]
  assert.equal(task.items.length,quantity);assert.equal(task.solutionItems.length,quantity)
  if(mode==='mixed'&&quantity>=3)assert.equal(new Set(task.items.map(x=>x.level)).size,3)
  for(const [i,x]of task.items.entries()){
   count++;variants.add(x.variant);assert.equal(x.prefix,`${String.fromCharCode(97+i)})`);if(mode!=='mixed')assert.equal(x.level,mode)
   const d=x.data,answers=x.lines.flat().filter(s=>typeof s==='object').map(s=>Number(s.answer));assert(answers.every(n=>Number.isInteger(n)&&n>=0&&n<=20))
   if(x.variant==='routine')assert.deepEqual(answers,d.mode==='double'?[2*d.n]:[d.n,d.n,d.n])
   if(x.variant==='inverse')assert.deepEqual(answers,[d.n])
   if(x.variant==='near')assert.deepEqual(answers,[d.n+d.n+d.delta])
   if(x.variant==='error'){assert.notEqual(d.claimed,d.n);assert.deepEqual(answers,[d.n]);assert.notEqual(2*d.claimed,2*d.n)}
   if(x.variant==='claim'){
    assert.notEqual(d.examples[0],d.examples[1]);const actual=d.mode==='double'?2:1;claims.add(`${d.mode}:${d.claimed===actual}`)
    assert(x.solution.includes(d.claimed===actual?'ist richtig':'ist falsch'))
    for(let n=0;n<=9;n++){assert.equal(2*(n+1)-2*n,2);assert.equal((2*n+2)/2-(2*n)/2,1)}
    const expected=d.examples.flatMap(n=>d.mode==='double'?[n,n+1,2*n,2*n+2]:[2*n,2*n+2,n,n+1]);assert.deepEqual(answers,expected)
   }
  }
  if(seed===1)for(const colorMode of ['color','bw']){
   const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode})),solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true}))
   assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution));assert(!pupil.includes('Die Behauptung ist richtig'));assert(!pupil.includes('Die Behauptung ist falsch'))
   const blanks=[...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)];assert(blanks.length&&blanks.every(m=>m[1]===''))
  }
 }
 const defaults=gen({grade:1,thema:topic,tasksPerLevel:20});assert.equal(defaults.tasks.length,2)
 const cards=defaults.tasks[0].items;assert.equal(new Set(cards.filter(x=>x.mode==='verdoppeln').map(x=>x.n)).size,10);assert(cards.some(x=>x.mode==='verdoppeln'&&x.n===1));assert(cards.some(x=>x.mode==='halbieren'&&x.n===2))
 for(const solution of defaults.tasks[1].solutionItems){const m=solution.match(/(\d+) \+ (\d+) = (\d+)/);if(m){assert.equal(+m[1],+m[2]);assert.equal(+m[3],2*+m[1])}else{const h=solution.match(/Hälfte von (\d+) ist (\d+)/);assert(h);assert.equal(+h[1],2*+h[2])}}
}}finally{Math.random=original}
assert.equal(variants.size,5);assert.equal(claims.size,4)
assert.throws(()=>gen({grade:1,thema:'k1_zr20_mit_uebergang',selectedTaskTypes:[type]}),/nur für Klasse 1/)
console.log(`PASS doubling/halving: ${count} AB items; all variants, claims, answer hiding, boundary pools and topic-specific mental arithmetic`)
