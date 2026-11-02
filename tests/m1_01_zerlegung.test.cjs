const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript')
const assert=require('node:assert/strict'),resolve=Module._resolveFilename
Module._resolveFilename=function(name,...args){return resolve.call(this,name.startsWith('@/')?path.join(__dirname,'..',name.slice(2)):name,...args)}
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), {
  fileName: f,
  transformers: { before: [context => source => {
    const visit = node => ts.isJsxAttribute(node) && ['jsx', 'global'].includes(node.name.getText(source))
      ? undefined : ts.visitEachChild(node, visit, context)
    return ts.visitNode(source, visit)
  }] },
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 }
}).outputText, f)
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
// 1. Rigorous oracle check across 100 seeds with distinct AB modes
function verifyCompletePairs(solution, total) {
  const actual = [...solution.matchAll(/(\d+) \+ (\d+) = (\d+)/g)]
    .map(match => match.slice(1).map(Number)).sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const expected = Array.from({ length: total + 1 }, (_, left) => [left, total - left, total])
  assert.deepEqual(actual, expected, 'Every decomposition must occur exactly once with the correct sum, independent of listing order')
}
try {
let seenZero = false
const seenTotals = new Set()
const seenChanges = new Set()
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
      seenTotals.add(item.total)
      if (item.left === 0 || item.right === 0) seenZero = true
      if (item.level === 'AB_I') {
        assert.equal(task.solutionItems[idx], `${item.left} + ${item.right} = ${item.total}`, 'AB I solution must match direct addition')
      }
      if (item.level === 'AB_II') {
        assert(item.change >= 1 && item.change <= 2, 'Change must be 1 or 2')
        seenChanges.add(item.change)
        assert(item.right >= item.change, 'Shifted counters cannot exceed available right pile')
        assert.equal(item.left + item.change + (item.right - item.change), item.total, 'Sum invariance must hold')
        const expectedStart = `${item.left + item.change} + ${item.right - item.change} = ${item.total}.`
        assert(task.solutionItems[idx].startsWith(expectedStart), 'AB II solution must display transformed equation')
        const movement = item.change === 1
          ? 'Links kommt 1 Plättchen dazu, rechts geht 1 Plättchen weg.'
          : 'Links kommen 2 Plättchen dazu, rechts gehen 2 Plättchen weg.'
        assert(task.solutionItems[idx].includes(movement), 'Explanation must use singular/plural matching the number of counters')
      }
      if (item.level === 'AB_III') {
        verifyCompletePairs(task.solutionItems[idx], item.total)
        assert(task.solutionItems[idx].includes('Andere Reihenfolgen'), 'Correct alternative pupil orderings must remain explicitly accepted')
      }
    }
  }
}
assert(seenZero, 'Zero decomposition cases (Nullfälle) must occur in generated variants')
assert.deepEqual([...seenChanges].sort(), [1, 2], 'Both 1 and 2 counter shifts must occur in AB II')
assert.deepEqual([...seenTotals].sort((a, b) => a - b), [3, 4, 5, 6, 7], 'All target totals in the documented investigation range must actually occur')
const probe = generateDecompositionInvestigation(1, 'AB_III')
const probeSolution = probe.solutionItems[0], probeTotal = probe.items[0].total
verifyCompletePairs(probeSolution, probeTotal)
for (const replacement of ['', '99 + 99 = 99']) {
  const corrupted = probeSolution.replace(/\d+ \+ \d+ = \d+/, replacement)
  assert.notEqual(corrupted, probeSolution, 'Negative probe must change actual generated solution text')
  assert.throws(() => verifyCompletePairs(corrupted, probeTotal), /Every decomposition/, 'Missing or incorrect pair must fail the same completeness assertion')
}

// 2. Actual production boundary cases, not assertions about a locally built oracle.
// Totals 0/1 are not generated by the investigation's documented 3..7 scope;
// zero/one summands are already exercised through the real ShakeBoxSVG above.
for (const roof of [3, 5, 10, 20]) {
  const task = generateConsistentRechenhaeuser(1, roof, [{ roof }], true, false)
  const house = task.items[0]
  assert.equal(house.roof, roof, 'Seeded boundary roof must survive the real generator')
  assert(house.floors.length > 0, 'Boundary house must contain real exercise rows')
  for (const floor of house.floors) {
    assert.equal(floor.left + floor.right, roof, 'Independently recompute each generated row')
    assert(floor.left >= 0 && floor.right >= 0 && floor.left <= roof && floor.right <= roof)
  }
  assert.deepEqual(parseRechenhausData(house).floors, house.floors, 'Renderer parser must preserve boundary answers')
}
const systematic = generateConsistentRechenhaeuser(1, 10, undefined, true, true).items[0]
assert.deepEqual(systematic.floors.map(({ left, right }) => [left, right]),
  Array.from({ length: systematic.roof + 1 }, (_, left) => [left, systematic.roof - left]),
  'Real systematic house must enumerate every pair including both zero cases')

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

} finally { Math.random = originalRandom }

console.log('PASS M1-01: complete systematic decompositions incl. zero; 0..10 partner pools; visible dot counts; exploratory student prompt without solution')
