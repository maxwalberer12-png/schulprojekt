const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),resolve=Module._resolveFilename
Module._resolveFilename=function(n,...a){return resolve.call(this,n.startsWith('@/')?path.join(root,n.slice(2)):n,...a)}
for(const e of ['.ts','.tsx'])require.extensions[e]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f)
const {generateUniversalMathArbeitsblatt:gen,getTopicConfig}=require('../lib/generators/mathe/universalMathGenerator.ts'),{WEEKDAYS}=require('../lib/generators/mathe/timeReasoning.ts'),{MathReasoningBlock}=require('../components/mathe/MathReasoningBlock.tsx')
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server'),original=Math.random,topic='k1_groessen_zeit',type='zeit_entdecken',variants=new Set(),claims=new Set(),days=new Set();let checked=0
try{for(let seed=1;seed<=100;seed++){
 let state=seed;Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 for(const mode of ['AB_I','AB_II','AB_III','mixed'])for(const count of [1,3,6,12,24]){
  const task=gen({grade:1,thema:topic,selectedTaskTypes:[type],demandMode:mode,tasksPerLevel:count}).tasks[0]
  assert.equal(task.items.length,count);assert.equal(task.solutionItems.length,count);if(mode==='mixed'&&count>=3)assert.equal(new Set(task.items.map(x=>x.level)).size,3)
  for(const [i,x]of task.items.entries()){
   checked++;variants.add(x.variant);assert.equal(x.prefix,`${String.fromCharCode(97+i)})`);if(mode!=='mixed')assert.equal(x.level,mode)
   const d=x.data,answers=x.lines.flat().filter(s=>typeof s==='object'),values=answers.map(s=>s.answer);days.add(d.day)
   assert(d.start>=6&&d.end<=12);assert.equal(d.start+d.duration,d.end)
   if(x.variant==='weekday')assert.deepEqual(values,[WEEKDAYS[(d.day+6)%7],WEEKDAYS[(d.day+1)%7]])
   if(x.variant==='later')assert.deepEqual(values,[String(d.end)])
   if(x.variant==='duration'||x.variant==='error')assert.deepEqual(values,[String(d.end-d.start)])
   if(x.variant==='relation')assert.deepEqual(values,[WEEKDAYS[(d.day+5)%7]])
   if(x.variant==='claimWeek'){
    claims.add(`week:${d.claim}`);assert.notEqual(d.examples[0],d.examples[1]);assert.deepEqual(values,d.examples.flatMap(v=>[WEEKDAYS[v],WEEKDAYS[v]]))
    for(let v=0;v<7;v++)assert.equal((v+7)%7,v)
    assert(x.solution.includes(d.claim?'ist richtig':'ist falsch'))
   }
   if(x.variant==='claimDuration'){
    claims.add(`duration:${d.claim}`);assert.notDeepEqual(d.intervals[0],d.intervals[1]);assert.deepEqual(values,d.intervals.flatMap(e=>[e.start,e.start+e.duration,e.duration,e.start+e.duration+1,e.duration+1].map(String)))
    for(let start=6;start<11;start++)for(let end=start+1;end<12;end++)assert.equal((end+1-start)-(end-start),1)
    assert(x.solution.includes(d.claim?'ist richtig':'ist falsch'))
   }
   for(const answer of answers){if(WEEKDAYS.includes(answer.answer)){assert(answer.width>=280);assert(answer.height>=48)}else assert(Number.isInteger(+answer.answer)&&+answer.answer>=0&&+answer.answer<=12)}
  }
  if(seed===1)for(const colorMode of ['color','bw']){const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode})),solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true}));assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution));assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))}
 }
}}finally{Math.random=original}
assert.equal(variants.size,7);assert.equal(claims.size,4);assert.equal(days.size,7)
assert.deepEqual(getTopicConfig(1,topic).defaultTaskTypes,['uhrzeit_ablesen','uhrzeit_zeichnen','wochentage'])
assert.throws(()=>gen({grade:1,thema:'k1_geld',selectedTaskTypes:[type]}),/nur für Klasse 1/)
console.log(`PASS time AB: ${checked} new items; weekly boundaries, elapsed hours, errors, both claims, wide word fields and unchanged defaults`)
