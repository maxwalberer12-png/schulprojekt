const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript')
const assert=require('node:assert/strict'),resolve=Module._resolveFilename
Module._resolveFilename=function(name,...args){return resolve.call(this,name.startsWith('@/')?path.join(__dirname,'..',name.slice(2)):name,...args)}
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f)
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server')
const {generateUniversalMathArbeitsblatt}=require('../lib/generators/mathe/universalMathGenerator.ts')
const {generateDecompositionInvestigation}=require('../lib/generators/mathe/zerlegungAnforderungsbereiche.ts')
const {generateZehnerstoppTask}=require('../lib/generators/mathe/zehnerstoppGenerator.ts')
const {generateConsistentRechenhaeuser}=require('../lib/rechenhaeuser.ts')
const {ShakeBoxSVG,parseRechenhausData,ZahlenmauerSVG}=require('../components/ArbeitsblattPreview.tsx')
const Preview=require('../components/ArbeitsblattPreview.tsx').default
const {measureMathTaskHeightWithSnapshot}=require('../lib/mathWorksheetPagination.ts')
const topic='Zahlzerlegung & Verliebte Zahlen zur 10 (ZR 10)'
const originalRandom=Math.random
try {
 const generate=thema=>{let seed=42;Math.random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);return generateUniversalMathArbeitsblatt({grade:1,thema,selectedTaskTypes:['rechenhaeuser','schuettelboxen','zwanzigerfeld'],tasksPerLevel:11})}
 const named=generate(topic),byId=generate('k1_zr10_zerlegung')
 assert.deepEqual(byId.tasks,named.tasks,'Topic IDs and UI titles must select the same educational variants')
} finally {Math.random=originalRandom}
for(const count of [1,3,6,11,24]){
 const data=generateUniversalMathArbeitsblatt({grade:1,thema:topic,selectedTaskTypes:['rechenhaeuser','schuettelboxen','zwanzigerfeld'],tasksPerLevel:count})
 const house=data.tasks[0].items[0]
 assert(!house.systematic, 'Standard rechenhaeuser are compact practice houses')
 assert(house.floors.length >= 3 && house.floors.length <= 4)
 assert(house.floors.every(f=>f.left+f.right===house.roof))
 assert.deepEqual(parseRechenhausData(house).floors,house.floors,'Parser must not change the valid zero decompositions')
 for(const task of data.tasks){assert.equal(task.items.length,count);assert.equal(task.solutionItems.length,count)}
 if(count>=11){
  assert.deepEqual([...new Set(data.tasks[1].items.slice(0,11).map(i=>i.leftCount))].sort((a,b)=>a-b),Array.from({length:11},(_,i)=>i))
  assert.deepEqual([...new Set(data.tasks[2].items.slice(0,11).map(i=>i.num1))].sort((a,b)=>a-b),Array.from({length:11},(_,i)=>i))
 }
 const html=render(React.createElement(Preview,{rawContent:JSON.stringify(data),formValues:{fach:'Mathematik',klasse:'1',thema:topic,seitenumfang:'2 Seiten (Ausführlich)'}}))
 assert(html.includes('Rechenhäuser'),'Rechenhaeuser survive the worksheet parser')
}
assert(generateConsistentRechenhaeuser(1,10,undefined,true,true).items[0].systematic,'Explicit systematic option retains discovery house'); assert(!generateConsistentRechenhaeuser(1,10).items[0].systematic,'Standard uses retain compact house')
const measuredTask={id:2,type:'rechenhaeuser',title:'Rechenhäuser',instruction:'Ergänze.',items:[{systematic:true},{},{},{},{},{}]}
const snapshot={tasks:{'2':{taskId:'2',totalHeightPx:600,headerHeightPx:50,continuationHeaderHeightPx:25,bodyHeightPx:550,itemCount:6,gridCols:3,systematicRowExtraPx:150}}}
assert.equal(measureMathTaskHeightWithSnapshot(measuredTask,snapshot,3),400,'First slice must include the entire taller discovery row')
assert.equal(measureMathTaskHeightWithSnapshot({...measuredTask,title:'Rechenhäuser (Fortsetzung)',instruction:'',items:measuredTask.items.slice(3)},snapshot),225,'Continuation must not inherit the discovery row height')
for(let left=0;left<=10;left++){
 const student=render(React.createElement(ShakeBoxSVG,{total:10,leftCount:left,rightCount:10-left}))
 assert.equal((student.match(/<circle/g)||[]).length,left,`Visible student dots for ${left}`)
 const solution=render(React.createElement(ShakeBoxSVG,{total:10,leftCount:left,rightCount:10-left,isSolution:true}))
 assert.equal((solution.match(/<circle/g)||[]).length,10,`Solution dots for ${left}+${10-left}`)
}
const wall=render(React.createElement(ZahlenmauerSVG,{data:{rows:3,layers:[[1,2,1],[3,3],[6]],missing:[{row:2,col:0}]}}))
const wallFields=[...wall.matchAll(/<rect[^>]*stroke-dasharray[^>]*>/g)]
assert.equal(wallFields.length,1)
assert(wallFields.every(m=>Number(m[0].match(/height="([\d.]+)"/)[1])>=24),'Wall digit fields need at least 24 CSS-px of writing height')

// TASK-009: Verify decomposition investigation across AB I-III, zero decompositions, completeness, and ZR20 step decompositions
let seenZero = false
for (let run = 1; run <= 100; run++) {
  let seed = run
  Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
    const task = generateDecompositionInvestigation(6, mode)
    assert.equal(task.items.length, 6)
    assert.equal(task.solutionItems.length, 6)
    for (const [idx, item] of task.items.entries()) {
      assert.equal(item.left + item.right, item.total, 'Left + right must equal total')
      assert(item.left >= 0 && item.right >= 0 && item.total <= 10, 'Numbers must be in valid range')
      if (item.left === 0 || item.right === 0) seenZero = true
      if (item.level === 'AB_II') {
        assert(item.change >= 1 && item.change <= 2, 'Change must be 1 or 2')
        assert.equal(item.left + item.change + (item.right - item.change), item.total, 'Sum invariance must hold')
      }
      if (item.level === 'AB_III') {
        const pairs = [...task.solutionItems[idx].matchAll(/(\d+) \+ (\d+) = (\d+)/g)]
        assert.equal(pairs.length, item.total + 1, 'All total + 1 pairs must be listed')
        assert.equal(new Set(pairs.map(p => p[1])).size, item.total + 1, 'All first summands must be unique')
        for (const pair of pairs) {
          assert.equal(Number(pair[1]) + Number(pair[2]), item.total)
        }
      }
    }
  }
}
assert(seenZero, 'Zero decomposition cases (Nullfälle) must occur in generated variants')

// ZR20 Zehnerstopp step decompositions
for (let run = 1; run <= 50; run++) {
  const count = (run % 6) + 1
  const stepTask = generateZehnerstoppTask({ count })
  assert.equal(stepTask.items.length, count)
  for (const item of stepTask.items) {
    assert(item.num1 > 0 && item.num1 <= 20, 'num1 in ZR 20')
    assert(item.num2 > 0 && item.num2 <= 20, 'num2 in ZR 20')
    assert(item.result > 0 && item.result <= 20, 'result in ZR 20')
    assert.equal(item.step1Missing + item.step2Missing, item.num2, 'step1 + step2 must decompose num2')
    if (item.op === '+') {
      assert.equal(item.num1 + item.step1Missing, 10, 'Zehnerstopp reaches 10')
      assert.equal(10 + item.step2Missing, item.result, 'Second step reaches result')
    } else {
      assert.equal(item.num1 - item.step1Missing, 10, 'Zehnerstopp reaches 10 backwards')
      assert.equal(10 - item.step2Missing, item.result, 'Second step reaches subtraction result')
    }
  }
}

console.log('PASS M1-01: complete systematic decompositions incl. zero; 0..10 partner pools; visible dot counts; exploratory student prompt without solution')
