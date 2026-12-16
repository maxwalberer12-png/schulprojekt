const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)

const { generateNumberRiddles } = require('../lib/generators/mathe/numberRiddles.ts')
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const React=require('react'), {renderToStaticMarkup:render}=require('react-dom/server')
const original=Math.random, seen=new Set(), plans=[];let checked=0
try {
 for(const [grade,max,topic] of [[1,10,'k1_zr10_zahlenraetsel'],[1,20,'k1_zahlenraetsel'],[2,100,'k2_zahlenraetsel'],[3,1000,'k3_zahlenraetsel'],[4,1000000,'k4_zahlenraetsel']]) {
  assert.deepEqual(getTopicConfig(grade,topic).defaultTaskTypes,['zahlenraetsel'])
  for(let seed=0;seed<52;seed++) {
   let state=seed; Math.random=seed===0?()=>0:seed===51?()=>1-Number.EPSILON:()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
   for(const mode of ['AB_I','AB_II','AB_III','mixed']) {
    const task=gen({grade,thema:topic,selectedTaskTypes:['zahlenraetsel'],tasksPerLevel:24,demandMode:mode}).tasks[0]
    assert.equal(task.type,'zahlenraetsel');assert.equal(task.items.length,24)
    task.items.forEach((item,index)=>{
     checked++;seen.add(item.variant);const d=item.data
     assert.equal(d.max,max);assert.equal(task.solutionItems[index],item.solution)
     assert.equal(item.level,mode==='mixed'?['AB_I','AB_II','AB_III'][index%3]:mode)
     if(d.steps) {
      let n=d.start;assert(n>=0&&n<=max)
      for(const {op,value} of d.steps){assert(value>0);if(grade===1)assert(['+','-'].includes(op)||([':', '·'].includes(op)&&value===2)); n=op==='+'?n+value:op==='-'?n-value:op==='·'?n*value:n/value;assert(Number.isInteger(n)&&n>=0&&n<=max)}
      assert.equal(n,d.result)
      for(const {op,value} of [...d.steps].reverse())n=op==='+'?n-value:op==='-'?n+value:op==='·'?n/value:n*value
      assert.equal(n,d.start)
     }
     if(['conditions','square'].includes(d.kind)) {
      // Enumerate actual candidate interval, independently of construction.
      const candidates=[]
      for(let n=d.lower;n<=d.upper;n++)if(d.kind==='square' ? n%d.divisor===0&&Number.isInteger(Math.sqrt(n+1)) : n%d.divisor===d.remainder)candidates.push(n)
      assert.deepEqual(candidates,[d.answer]);assert(d.lower>=0&&d.upper<=max)
      if(grade<3)assert.notEqual(d.kind,'square')
     }
     if(d.kind==='own'){assert(d.answer>=0&&d.answer<=max);assert(item.prompt.includes('zweite Lösung'));assert(item.space>=208)}
     if(d.kind==='place'){assert.equal(grade,4);assert.equal(d.answer,d.digits.reduce((n,digit)=>n*10+digit,0));assert(d.digits[0]>0);assert(d.digits.every(digit=>Number.isInteger(digit)&&digit>=0&&digit<=9))}
     if(seed===1&&index<6)for(const colorMode of ['color','bw']) {
      const pupil=render(React.createElement(MathReasoningBlock,{task:{...task,items:[item]},colorMode,measureItems:true}))
      const solution=render(React.createElement(MathReasoningBlock,{task:{...task,items:[item]},colorMode,isSolution:true,measureItems:true}))
      assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution));assert(pupil.includes('data-math-measure-item'))
      assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))
     }
    })
   }
  }
  assert.deepEqual(gen({grade,thema:topic,selectedTaskTypes:['zahlenraetsel','kopfrechnen'],taskCounts:{zahlenraetsel:5,kopfrechnen:1}}).tasks.map(t=>t.type),['zahlenraetsel','kopfrechnen'])
  for(const count of [1,6,12,18,24]) plans.push({id:topic+'-n'+count,grade,topic,types:['zahlenraetsel'],count,taskCounts:{zahlenraetsel:count}})
 }
 assert.throws(()=>gen({grade:1,thema:'k1_geld',selectedTaskTypes:['zahlenraetsel']}),/nicht verfügbar/)
 for(const count of [0,-1,NaN,100])assert(generateNumberRiddles(count,'mixed',1,20).items.length>=1&&generateNumberRiddles(count,'mixed',1,20).items.length<=24)
}finally{Math.random=original}
assert.equal(seen.size,6)
const out=path.resolve(root,'output/math/zahlenraetsel');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify(plans,null,2))
console.log(`PASS Zahlenrätsel: ${checked} Aufgaben, 5 Zahlenräume, 4 AB-Modi; unabhängige Kandidatensuche, Rechenschritte, Grenzen, Render und Auswahl`)

const {renderMathTask}=require('../components/mathe/MathTaskDispatcher.tsx')
for(const [topic,max] of [['k1_zahlenraetsel',20],['k1_zr10_zahlenraetsel',10]]) {
 for(const card of ['kopfrechnen','zahlenraetsel']){
  for(const level of ['AB_I','AB_II','AB_III']){
   const task=gen({grade:1,thema:topic,selectedTaskTypes:[card],taskDemandPlans:{[card]:Array(24).fill(level)}}).tasks[0]
   assert.equal(task.items.length,24)
   for(const [i,item] of task.items.entries()){
    assert.equal(item.plannedDemandLevel,level)
    assert.equal(item.solution,task.solutionItems[i])
    const lines=item.lines.map(line=>line.map(x=>typeof x==='string'?x:x.answer).join(' '))
    const calc=(a,op,b)=>op==='+'?a+b:a-b
    for(const line of lines){
     const numbers=Array.from(line.matchAll(/\d+/g),m=>Number(m[0]))
     assert(numbers.every(n=>n>=0&&n<=max))
     if(item.variant==='chain'||item.variant==='backwards'){
      const [a,b,c,d,e]=numbers, signs=line.match(/[+−]/g)
      assert.equal(calc(a,signs[0],b),c)
      assert.equal(calc(c,signs[1],d),e)
     }else if(item.variant==='choose'){
      const matches=numbers.filter(n=>n%2===Number(item.prompt.includes('ungerade')))
      assert.equal(matches.length,1)
      assert(item.solution.startsWith(matches[0]+' passt'))
     }else assert.equal(calc(numbers[0],line.includes('+')?'+':'−',numbers[1]),numbers[2])
    }
    if(item.variant==='pairs'){
     const target=Number(item.prompt.match(/Ergebnis (\d+)/)[1])
     const expected=[]
     for(let a=0;a<=max;a++)for(let b=a;b<=max;b++)if(a+b===target)expected.push(a+' + '+b+' = '+target)
     assert.deepEqual(lines,expected)
    }
    if(item.variant==='own'){
     const n=Number(item.prompt.match(/ist (\d+)/)[1])
     assert(item.solution.includes('Nur '+n+' passt'))
     assert(item.space>=120)
    }
   }
   for(const solution of [true,false]){
    const html=render(renderMathTask(task,'bw',solution))
    assert.equal((html.match(/data-math-measure-item=/g)||[]).length,24)
    if(!solution)assert(!/data-reasoning-blank="true"[^>]*>\d/.test(html))
   }
  }
 }
}
console.log('PASS 288 individual puzzle items, ranges, inverse chains, pairs, clues and hidden answers')
