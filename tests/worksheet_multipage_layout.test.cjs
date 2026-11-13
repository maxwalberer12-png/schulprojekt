const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const assert = require('node:assert/strict')
const ts = require('typescript')
const root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name,...args){return resolve.call(this,name.startsWith('@/')?path.join(root,name.slice(2)):name,...args)}
for(const ext of ['.ts','.tsx'])require.extensions[ext]=(mod,file)=>mod._compile(ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,file)
const {inspectMathWorksheetLayout,verifyMathPaginationIntegrity,isCompositeSingleMathTask,getMathTaskGridCols}=require('../lib/mathWorksheetPagination.ts')
const {generateUniversalMathArbeitsblatt}=require('../lib/generators/mathe/universalMathGenerator.ts')
const request={isTwoPageMode:true}
const data=generateUniversalMathArbeitsblatt({grade:1,thema:'k1_zr10_zerlegung',selectedTaskTypes:['rechenhaus'],tasksPerLevel:6})
assert(data.tasks.length>0,'Real generator fixture must contain exercises')
const tasks=data.tasks
for(const snapshot of [undefined,{tasks:Object.fromEntries(tasks.map(t=>[String(t.id),{taskId:String(t.id),totalHeightPx:250,headerHeightPx:30,bodyHeightPx:220,itemCount:t.items.length,gridCols:getMathTaskGridCols(t)}]))}]){
 const original=JSON.stringify(tasks)
 const result=inspectMathWorksheetLayout(tasks,request,snapshot)
 assert.equal(result.pages.length,1,'A fitting block must stay on one page when overflow is enabled')
 assert(result.integrity.valid,JSON.stringify(result.integrity.mismatches))
 assert(verifyMathPaginationIntegrity(tasks,result.pages).valid)
 assert.equal(JSON.stringify(tasks),original,'Pagination must not mutate source exercises')
 assert(result.pages.every(p=>p.length&&p.every(t=>t.items.length)))
 assert(result.pageHeightsPx[0]<=result.page1BudgetPx)

 const compact=inspectMathWorksheetLayout(tasks,{isTwoPageMode:false},snapshot)
 assert.equal(compact.pages.length,1,'Compact mode remains compact')
}
const composite={id:1,type:'diagramm',title:'Diagramm',instruction:'Lies das Diagramm.',items:['A','B','C'],solutionItems:['1','2','3']}
assert(isCompositeSingleMathTask(composite),'Fixture is an indivisible shared graphic')
assert.equal(inspectMathWorksheetLayout([composite],request).pages.length,1,'Never split a shared diagram merely to force two pages')
const single={id:1,type:'kopfrechnen',title:'Eine Aufgabe',items:['1 + 1 = ____'],solutionItems:['2']}
assert.equal(inspectMathWorksheetLayout([single],request).pages.length,1,'Never invent a blank second page for one exercise')
const blocks=[single,{...single,id:2},{...single,id:3}]
const blockResult=inspectMathWorksheetLayout(blocks,request)
assert.equal(blockResult.pages.length,1)
assert.deepEqual(blockResult.pages.flat(),blocks,'Prefer whole block boundaries')
assert(blockResult.integrity.valid)
// Even densely filled but fitting pages must not be artificially balanced into two.
const denseSnapshot={tasks:Object.fromEntries(blocks.map(t=>[String(t.id),{taskId:String(t.id),totalHeightPx:280,itemCount:1}]))}
assert.equal(inspectMathWorksheetLayout(blocks,{...request,page1Budget:900,subsequentBudget:960,minMeaningfulPageHeight:300},denseSnapshot).pages.length,1)
const overflowSnapshot={tasks:Object.fromEntries(blocks.map(t=>[String(t.id),{taskId:String(t.id),totalHeightPx:500,itemCount:1}]))}
const overflow=inspectMathWorksheetLayout(blocks,request,overflowSnapshot)
assert(overflow.pages.length>=2,'Real overflow must create additional pages')
assert(overflow.integrity.valid)
const sequentialTasks=[
 {id:1,type:'kopfrechnen',title:'Erster Block',items:['A'],solutionItems:['a']},
 {id:2,type:'rechenhaus',title:'Fortlaufende Übungen',items:['B','C','D','E','F','G'],solutionItems:['b','c','d','e','f','g']},
]
const sequentialSnapshot={tasks:{
 '1':{taskId:'1',totalHeightPx:600,headerHeightPx:30,bodyHeightPx:570,itemCount:1,gridCols:1},
 '2':{taskId:'2',totalHeightPx:630,headerHeightPx:30,bodyHeightPx:600,itemCount:6,gridCols:1},
}}
const sequential=inspectMathWorksheetLayout(sequentialTasks,{isTwoPageMode:true,fillPagesSequentially:true,page1Budget:900,subsequentBudget:960},sequentialSnapshot)
assert.equal(sequential.pages.length,2)
assert.equal(sequential.pages[0].length,2,'First page must retain the rows of the next task that still fit')
assert.equal(sequential.pages[0][1].items.length,2,'Fill the first page with the two fitting rows')
assert.equal(sequential.pages[1][0].items.length,4,'Only the overflowing remainder moves to page two')
assert(sequential.integrity.valid)
console.log('PASS overflow-only and sequential filling: no premature redistribution, only overflowing rows continue, preserved solutions')
