const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),resolve=Module._resolveFilename
Module._resolveFilename=function(n,...a){return resolve.call(this,n.startsWith('@/')?path.join(root,n.slice(2)):n,...a)}
for(const e of ['.ts','.tsx'])require.extensions[e]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f)
const {generateUniversalMathArbeitsblatt:generate,getTopicConfig}=require('../lib/generators/mathe/universalMathGenerator.ts')
const {NumberLine20Block,OrientationInvestigationBlock}=require('../components/mathe/OrientationInvestigation.tsx')
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server')
const topic='k1_zr20_orientierung',type='orientierung_entdecken',original=Math.random,variants=new Set(),steps=new Set(),claims=new Set(),positions=new Set(),parities=new Set()
let checked=0,proofs=0
try{
 for(let seed=1;seed<=100;seed++){
  let state=seed;Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
  for(const mode of ['AB_I','AB_II','AB_III','mixed'])for(const count of [1,3,6,12,24]){
   const task=generate({grade:1,thema:topic,selectedTaskTypes:[type],tasksPerLevel:count,demandMode:mode}).tasks[0]
   assert.equal(task.items.length,count);assert.equal(task.solutionItems.length,count)
   if(mode==='mixed'&&count>=3)assert.equal(new Set(task.items.map(x=>x.level)).size,3)
   for(const [i,x]of task.items.entries()){
    if(mode!=='mixed')assert.equal(x.level,mode)
    variants.add(x.variant);assert(x.numbers.every(n=>Number.isInteger(n)&&n>=0&&n<=20))
    if(x.variant==='sequence'){
     steps.add(x.step);assert.equal(x.numbers.length,5)
     for(let i=1;i<5;i++)assert.equal(x.numbers[i]-x.numbers[i-1],x.step)
     assert.equal(task.solutionItems[i],x.numbers.join(', '))
    }else if(x.variant==='order'){
     assert.equal(new Set(x.numbers).size,4)
     assert.equal(task.solutionItems[i],[...x.numbers].sort((a,b)=>a-b).join(' < '))
    }else if(x.variant==='ordinal'){
     assert(x.position>=1&&x.position<=x.total&&x.total<=20);positions.add(x.position)
     assert(task.solutionItems[i].includes(`${x.position}. Zeichen`))
    }else if(x.variant==='estimateQuantity'){
     assert(x.total>=6&&x.total<=20)
     const one={...task,items:[x],solutionItems:[task.solutionItems[i]]},html=render(React.createElement(OrientationInvestigationBlock,{task:one}))
     assert.equal((html.match(/data-quantity-dot="scattered"/g)||[]).length,x.total);assert.equal((html.match(/data-quantity-dot="structured"/g)||[]).length,x.total)
     assert(html.includes('data-math-measure-item='),'Measure the actual height of each differently sized exercise')
     const circles=[...html.matchAll(/data-quantity-dot="scattered" cx="([\d.]+)" cy="([\d.]+)"/g)].map(m=>[Number(m[1]),Number(m[2])]);assert.equal(new Set(circles.map(p=>p.join(','))).size,x.total)
     for(let j=0;j<circles.length;j++)for(let k=0;k<j;k++)assert(Math.hypot(circles[j][0]-circles[k][0],circles[j][1]-circles[k][1])>14)
     assert(task.solutionItems[i].includes('Schätzung darf abweichen'));assert(!html.includes(`In beiden Darstellungen sind ${x.total} Punkte`))
    }else if(x.variant==='meanings'){
     assert(x.total>=3&&x.total<=20)
     const one={...task,items:[x],solutionItems:[task.solutionItems[i]]},html=render(React.createElement(OrientationInvestigationBlock,{task:one}))
     for(const phrase of [`${x.total} Äpfel`,`${x.total}. Platz`,`${x.total} cm`,`Buslinie ${x.total}`])assert(html.includes(phrase))
     assert(task.solutionItems[i].includes('Kennzeichnung'));assert(task.solutionItems[i].includes('Zählfolge'));assert(!html.includes('wie viele Busse fahren'))
    }else if(x.variant==='between'){
     assert(x.lower>=0&&x.upper<=20)
     const all=Array.from({length:21},(_,n)=>n).filter(n=>n>x.lower&&n<x.upper)
     assert.deepEqual(x.numbers,all);assert(task.solutionItems[i].startsWith(all.join(', ')))
    }else if(x.variant==='parity'){
     assert(x.total>=0&&x.total<=20);parities.add(x.total)
     assert.equal(2*Math.floor(x.total/2)+x.total%2,x.total)
     assert(task.solutionItems[i].startsWith(`${x.total} ist ${x.total%2?'ungerade':'gerade'}`))
    }else{
     const truth=x.startParity===x.claimedParity;claims.add(`${x.startParity}:${truth}`)
     assert.notEqual(x.examples[0][0],x.examples[1][0])
     for(const e of x.examples){assert(e.every(n=>n>=0&&n<=20));assert.equal(e[0]%2,x.startParity);assert.deepEqual(e,[e[0],e[0]+2,e[0]+4])}
     for(let start=x.startParity;start<=16;start+=2){for(let n=start;n<=20;n+=2){assert.equal(n%2,x.startParity);assert.equal(n%2===x.claimedParity,truth);proofs++}}
     assert(task.solutionItems[i].includes(truth?'ist richtig':'ist falsch'))
     assert(task.solutionItems[i].includes('Andere passende Startzahlen'))
    }
    checked++
   }
   if(seed===1)for(const colorMode of ['color','bw']){
    const pupil=render(React.createElement(OrientationInvestigationBlock,{task,colorMode})),solution=render(React.createElement(OrientationInvestigationBlock,{task,colorMode,isSolution:true}))
    assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution));assert(!pupil.includes('Mögliche eigene Beispiele:'))
    if(task.items.some(x=>x.level!=='AB_I'))assert(pupil.includes('Platz zum Zeichnen'))
   }
  }
  const line=generate({grade:1,thema:topic,selectedTaskTypes:['zahlenstrahl_20'],tasksPerLevel:24}).tasks[0]
  assert.equal(line.items.length,24);assert.equal(new Set(line.items.slice(0,21).map(x=>x.target)).size,21)
  for(const [i,x]of line.items.entries())assert.equal(line.solutionItems[i],String(x.target))
 }
}finally{Math.random=original}
for(const target of [0,5,10,15,20]){
 const task={id:1,instruction:'',title:'',items:[{target}],solutionItems:[String(target)]}
 const pupil=render(React.createElement(NumberLine20Block,{task})),solution=render(React.createElement(NumberLine20Block,{task,isSolution:true}))
 assert(pupil.includes('viewBox="0 0 640 90"'));assert(!pupil.includes(`>${target}</text>`),'Hide the target label even at a major tick')
 assert(solution.includes(`>${target}</text>`))
}
assert.equal(variants.size,8);assert.deepEqual([...steps].sort((a,b)=>a-b),[-2,-1,1,2]);assert.equal(claims.size,4);assert(positions.has(1)&&positions.has(20));assert.equal(parities.size,21)
assert.deepEqual(getTopicConfig(1,topic).defaultTaskTypes,['nachbarzahlen','groesser_kleiner_gleich'])
const defaults=generate({grade:1,thema:topic});assert.equal(defaults.tasks.length,2);assert(defaults.tasks.every(t=>t.items.length===12),'Retain original quantities')
for(const wrong of ['k1_zr10_plusminus','k1_zr20_ohne_uebergang'])for(const chip of [type,'zahlenstrahl_20'])assert.throws(()=>generate({grade:1,thema:wrong,selectedTaskTypes:[chip]}),/nur für Klasse 1/)
// Separate number lines are independent exercises, even though their title contains
// "Zahlenstrahl". They must split without restarting the exercise letters.
const {isCompositeSingleMathTask,paginateMathTasks,verifyMathPaginationIntegrity}=require('../lib/mathWorksheetPagination.ts')
for(const count of [12,18,24]){
 const task=generate({grade:1,thema:topic,selectedTaskTypes:['zahlenstrahl_20'],tasksPerLevel:count}).tasks[0]
 assert.equal(isCompositeSingleMathTask(task),false,'Independent number lines must not be treated as one shared diagram')
 const pages=paginateMathTasks([task],{isTwoPageMode:true})
 assert(pages.length>1,'Large number-line sets need multiple pages')
 assert(verifyMathPaginationIntegrity([task],pages).valid,'Keep all questions and corresponding solutions')
 const chunks=pages.flat()
 assert(chunks.every(chunk=>chunk.items.length<task.items.length),'Split oversized number-line sections')
 let offset=0
 for(const chunk of chunks){
  const html=render(React.createElement(NumberLine20Block,{task:chunk}))
  assert(html.includes(`${String.fromCharCode(97+offset)}) Zahl:`),'Continue exercise letters across pages')
  offset+=chunk.items.length
 }
}
const investigations=generate({grade:1,thema:topic,selectedTaskTypes:[type],tasksPerLevel:24,demandMode:'mixed'}).tasks[0]
const investigationPages=paginateMathTasks([investigations],{isTwoPageMode:true})
assert(investigationPages.length>1)
assert(verifyMathPaginationIntegrity([investigations],investigationPages).valid)
let investigationOffset=0
for(const chunk of investigationPages.flat()){
 for(const isSolution of [false,true]){
  const html=render(React.createElement(OrientationInvestigationBlock,{task:chunk,isSolution}))
  assert(html.includes(`${String.fromCharCode(97+investigationOffset)}) `),'Keep investigation letters in both views after a page split')
 }
 investigationOffset+=chunk.items.length
}
console.log(`Orientation checks passed: ${checked} AB items, ${proofs} parity checks, 2400 number-line items, all eight variants, original defaults and number-line page splits`)
