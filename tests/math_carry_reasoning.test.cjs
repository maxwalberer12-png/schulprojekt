const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),resolve=Module._resolveFilename
Module._resolveFilename=function(n,...a){return resolve.call(this,n.startsWith('@/')?path.join(root,n.slice(2)):n,...a)}
for(const e of ['.ts','.tsx'])require.extensions[e]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f)
const {generateUniversalMathArbeitsblatt:gen}=require('../lib/generators/mathe/universalMathGenerator.ts'),{carryFacts}=require('../lib/generators/mathe/carryReasoning.ts'),{MathReasoningBlock}=require('../components/mathe/MathReasoningBlock.tsx')
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server'),original=Math.random
const topic='k1_zr20_mit_uebergang',type='zehneruebergang_entdecken',variants=new Set(),claims=new Set(),observed=new Set();let checked=0,primary=0
function verify(f){assert([f.a,f.b,f.result,f.first,f.rest].every(n=>Number.isInteger(n)&&n>=0&&n<=20));assert(f.b<=9&&f.first>0&&f.rest>0);assert.equal(f.first+f.rest,f.b);assert.equal(f.op==='+'?f.a+f.first:f.a-f.first,10);assert.equal(f.op==='+'?10+f.rest:10-f.rest,f.result);assert.equal(f.op==='+'?f.a+f.b:f.a-f.b,f.result);assert(f.op==='+'?f.a<10&&f.result>10:f.a>10&&f.result<10)}
for(const op of ['+','-']){
 const expected=[];for(let a=1;a<=18;a++)for(let b=1;b<=9;b++){const r=op==='+'?a+b:a-b;if(op==='+'?a<10&&r>10&&r<=20:a>10&&r>=0&&r<10)expected.push(`${a}${op}${b}`)}
 assert.deepEqual(carryFacts(op).map(f=>`${f.a}${op}${f.b}`).sort(),expected.sort());carryFacts(op).forEach(verify)
}
try{for(let seed=1;seed<=100;seed++){
 let state=seed;Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 for(const mode of ['AB_I','AB_II','AB_III','mixed'])for(const count of [1,3,6,12,24]){
  const task=gen({grade:1,thema:topic,selectedTaskTypes:[type],demandMode:mode,tasksPerLevel:count}).tasks[0]
  assert.equal(task.items.length,count);assert.equal(task.solutionItems.length,count);if(mode==='mixed'&&count>=3)assert.equal(new Set(task.items.map(x=>x.level)).size,3)
  for(const [i,x]of task.items.entries()){
   checked++;variants.add(x.variant);assert.equal(x.prefix,`${String.fromCharCode(97+i)})`);if(mode!=='mixed')assert.equal(x.level,mode)
   const d=x.data,f=d.fact;verify(f)
   if(x.variant==='routine')assert.deepEqual(x.lines.flat().filter(s=>typeof s==='object').map(s=>+s.answer),[f.result,f.first,f.rest,f.first,f.rest,f.result])
   if(x.variant==='error'){assert.notEqual(d.wrong,f.result);assert.equal(Math.abs(d.wrong-f.result),f.first);assert.equal(d.wrong,f.op==='+'?10+f.b:10-f.b)}
   if(x.variant==='compare'){assert(f.op==='+'?10+f.b-f.first===f.result:f.b+f.result===f.a)}
   if(x.variant==='choose'){assert.equal(new Set(d.choices).size,3);d.choices.forEach((v,j)=>{assert(v>=0&&v<=f.b);assert.equal((f.op==='+'?f.a+v:f.a-v)===10,j===d.correct)});assert.equal(x.lines.at(-1).at(-1).answer,String.fromCharCode(65+d.correct))}
   if(x.variant==='claim'){claims.add(`${f.op}:${d.useWhole}`);assert.notDeepEqual(d.examples[0],d.examples[1]);d.examples.forEach(verify);assert(x.solution.includes(d.useWhole?'ist falsch':'ist richtig'));assert(x.solution.includes('Andere zulässige Beispiele'))}
  }
  if(seed===1)for(const colorMode of ['color','bw']){const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode})),solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true}));assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution));assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''));assert(!pupil.includes('Die Behauptung ist falsch'))}
 }
 const primaryTask=gen({grade:1,thema:topic,selectedTaskTypes:['zehnerstopp'],tasksPerLevel:24}).tasks[0]
 assert.equal(new Set(primaryTask.items.map(x=>`${x.num1}${x.op}${x.num2}`)).size,24)
 for(const x of primaryTask.items){verify({a:x.num1,b:x.num2,op:x.op,result:x.result,first:x.step1Missing,rest:x.step2Missing});observed.add(`${x.num1}${x.op}${x.num2}`);primary++}
}}finally{Math.random=original}
assert.equal(observed.size,72);assert.equal(claims.size,4);assert.equal(variants.size,5)
assert.throws(()=>gen({grade:1,thema:'k1_zr20_ohne_uebergang',selectedTaskTypes:[type]}),/nur für Klasse 1/)
console.log(`PASS carry: ${checked} AB items, ${primary} Zehnerstopp items; all 72 crossing facts, decomposition, alternatives, errors, choices and claims`)

for(const card of ['zehnerstopp','aufgabenfamilien','zahlenmauern','rechendreiecke']){
 for(const level of ['AB_I','AB_II','AB_III']){
  const task=gen({grade:1,thema:topic,selectedTaskTypes:[card],taskDemandPlans:{[card]:Array(24).fill(level)}}).tasks[0]
  assert.equal(task.items.length,24)
  for(const [i,x] of task.items.entries()){
   assert.equal(x.plannedDemandLevel,level)
   assert(task.solutionItems[i])
   if(card==='zehnerstopp'){
    verify(x.data.fact)
    x.data.examples?.forEach(verify)
   }else if(card==='aufgabenfamilien'){
    if(level==='AB_III'){
     const target=Number(x.prompt.match(/Summe (\d+)/)[1])
     const expected=[]
     for(let a=1;a<=9;a++)for(let b=a+1;b<=9;b++)if(a+b===target)expected.push([a,b,a,b])
     assert.deepEqual(x.lines.map(line=>line.filter(s=>typeof s==='object').map(s=>Number(s.answer))),expected)
    }else for(const line of x.lines){
     const equation=line.map(s=>typeof s==='string'?s:s.answer).join(' ').split(' ')
     const [a,op,b,,result]=equation
     assert.equal(op==='+'?Number(a)+Number(b):a-b,Number(result))
     assert(op==='+'?Number(result)>10:Number(a)>10)
    }
   }else{
    for(const [j,row] of x.answers.entries()){
     const [a,b,c,d,e,f]=row
     assert(row.every(n=>Number.isInteger(n)&&n>=0&&n<=20))
     assert.equal(a+b,d);assert.equal(b+c,e)
     assert.equal(f,card==='zahlenmauern'?d+e:a+c)
     assert(card==='zahlenmauern'?d<10&&e<10&&f>10:a<10&&b<10&&d>10)
     const given=x.diagrams[j]||x.diagrams[0]
     given.forEach((v,k)=>{if(v!==null)assert.equal(v,row[k])})
    }
    if(card==='zahlenmauern'&&level==='AB_III'){
     const roof=x.answers[0][5]
     const expected=[]
     for(let a=0;a<9;a++)for(let b=0;b<9;b++)if(a+b+2===roof)expected.push(a)
     assert.deepEqual(x.answers.map(row=>row[0]),expected)
    }
   }
  }
 }
}
console.log('PASS 288 planned carry items including complete families and walls')
