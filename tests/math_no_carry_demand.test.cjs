const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),resolve=Module._resolveFilename
Module._resolveFilename=function(n,...a){return resolve.call(this,n.startsWith('@/')?path.join(root,n.slice(2)):n,...a)}
for(const e of ['.ts','.tsx'])require.extensions[e]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f)
const {generateUniversalMathArbeitsblatt:generate,getTopicConfig}=require('../lib/generators/mathe/universalMathGenerator.ts')
const {generateRechendreiecke}=require('../lib/generators/mathe/rechendreieckGenerator.ts')
const {NoCarryInvestigationBlock}=require('../components/mathe/NoCarryInvestigation.tsx')
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server')
const original=Math.random,topic='k1_zr20_ohne_uebergang',type='ohne_uebergang_entdecken',variants=new Set(),holes=new Set(),claims=new Set()
const calc=(a,b,op)=>op==='+'?a+b:a-b
function valid(a,b,op,result){assert.equal(calc(a,b,op),result);assert([a,b,result].every(n=>Number.isInteger(n)&&n>=0&&n<=20));if(op==='+'){if(result>10){assert(a>=10||b>=10);assert(a%10+b%10<10)}}else if(a>10)assert(a%10>=b%10)}
let checked=0,proofs=0,highTriangle=false,boundary20=false
try{
 for(let seed=1;seed<=100;seed++){
  let state=seed;Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  for(const mode of ['AB_I','AB_II','AB_III','mixed'])for(const count of [1,3,6,12,24]){
   const task=generate({grade:1,thema:topic,selectedTaskTypes:[type],tasksPerLevel:count,demandMode:mode}).tasks[0]
   assert.equal(task.items.length,count);assert.equal(task.solutionItems.length,count)
   if(mode==='mixed'&&count>=3)assert.equal(new Set(task.items.map(x=>x.level)).size,3)
   for(const [i,x]of task.items.entries()){
    assert.equal(x.prefix,`${String.fromCharCode(97+i)})`)
    if(mode!=='mixed')assert.equal(x.level,mode)
    valid(x.a,x.b,x.operation,x.result);variants.add(x.variant);if(x.a===20||x.result===20)boundary20=true
    if(x.variant==='routine'){
     holes.add(`${x.operation}:${x.missing}`)
     const possible=Array.from({length:21},(_,n)=>n).filter(n=>calc(x.missing==='a'?n:x.a,x.missing==='b'?n:x.b,x.operation)===(x.missing==='result'?n:x.result))
     assert.deepEqual(possible,[x[x.missing]])
    }else if(x.variant==='claim'){
     const truth=x.claimedDelta===10;claims.add(`${x.operation}:${truth}`)
     assert.notDeepEqual(x.examples[0],x.examples[1]);assert(task.solutionItems[i].includes(truth?'ist richtig':'ist falsch'))
     for(const e of x.examples){valid(e.a,e.b,e.operation,e.result);valid(e.a+10,e.b,e.operation,e.result+10)}
     for(let a=0;a<=9;a++)for(let b=0;b<=9;b++){
      const result=calc(a,b,x.operation);if(result<0||result>9)continue
      valid(a+10,b,x.operation,result+10);assert.equal(calc(a+10,b,x.operation)-result,10);proofs++
     }
     assert(task.solutionItems[i].includes('Andere passende Beispiele'))
    }else{
     valid(x.smallA,x.b,x.operation,x.smallResult);assert.equal(x.a-x.smallA,10);assert.equal(x.result-x.smallResult,10)
     if(x.variant==='error'){assert.notEqual(x.wrongResult,x.result);assert.equal(x.wrongResult,x.smallResult);assert(task.solutionItems[i].includes('nicht eindeutig'))}
     if(x.variant==='ways'){valid(x.a,1,'+',x.a+1);valid(x.a+1,x.b-1,'+',x.result);valid(10,x.smallResult,'+',x.result);assert(task.solutionItems[i].includes('Wahl ist offen'))}
    }
    checked++
   }
   if(seed===1)for(const colorMode of ['color','bw']){
    const pupil=render(React.createElement(NoCarryInvestigationBlock,{task,colorMode})),solution=render(React.createElement(NoCarryInvestigationBlock,{task,colorMode,isSolution:true}))
    assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution));assert(!pupil.includes('Mögliche Beispiele:'))
    if(task.items.some(x=>x.variant!=='routine'))assert(pupil.includes('Platz zum Zeichnen'))
    if(count>=2){const continuation={...task,items:task.items.slice(1,2),solutionItems:task.solutionItems.slice(1,2)};assert(render(React.createElement(NoCarryInvestigationBlock,{task:continuation})).includes('b)'))}
   }
  }
  for(const t of generateRechendreiecke(6,20,false).items){if(t.outer.some(n=>n>10))highTriangle=true;for(const [a,b,c]of [[0,1,0],[1,2,1],[2,0,2]])valid(t.inner[a],t.inner[b],'+',t.outer[c])}
 }
 for(const value of [0,0.999999]){
  Math.random=()=>value
  for(const t of generateRechendreiecke(24,20,false).items)for(const [a,b,c]of [[0,1,0],[1,2,1],[2,0,2]])valid(t.inner[a],t.inner[b],'+',t.outer[c])
 }
}finally{Math.random=original}
assert.equal(variants.size,5);assert.equal(holes.size,6);assert.equal(claims.size,4);assert(highTriangle);assert(boundary20)
assert.deepEqual(getTopicConfig(1,topic).defaultTaskTypes,['kopfrechnen','analogieaufgaben','zahlenmauern'])
for(const wrong of ['k1_zr10_plusminus','k1_zr20_mit_uebergang'])assert.throws(()=>generate({grade:1,thema:wrong,selectedTaskTypes:[type]}),/nur für Klasse 1/)
console.log(`No-carry checks passed: ${checked} AB items, ${proofs} exhaustive analogy checks, triangle random/fallback regressions and original defaults`)
