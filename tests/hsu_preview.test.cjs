require('./deutsch_ui_routing.test.cjs')
const assert=require('node:assert/strict'),React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server'),fs=require('node:fs')
const {generateHsuArbeitsblatt}=require('../lib/generators/sachunterricht/hsuGenerator.ts'),{getHsuTopics}=require('../lib/curriculum/sachunterricht/hsu.ts'),{renderMathTask}=require('../components/mathe/MathTaskDispatcher.tsx')
const {usesMeasuredWorksheetLayout,getMathTaskGridCols,measureMathTaskHeightWithSnapshot}=require('../lib/mathWorksheetPagination.ts')
for(let grade=1;grade<=4;grade++)for(const t of getHsuTopics(grade))for(const count of [1,6]){
 const w=generateHsuArbeitsblatt({grade,thema:t.id,taskCounts:Object.fromEntries(t.types.map(k=>[k,count]))})
 assert(usesMeasuredWorksheetLayout({fach:'Sachunterricht (HSU)'},w.tasks),'HSU must use shared measured A4 layout')
 for(const task of w.tasks){assert.equal(getMathTaskGridCols(task),1);for(const solution of [false,true]){const html=render(renderMathTask(task,'bw',solution));assert.equal((html.match(/data-hsu-exercise=/g)||[]).length,count,'All HSU exercises reach the real dispatcher');assert(!html.includes('[object Object]'));if(solution)assert(html.includes('data-hsu-answer='));else assert(!html.includes('data-hsu-answer='))}}
}
const task={id:1,type:'hsu_quiz',title:'Test',instruction:'Prüfe.',items:[{id:'short'},{id:'long'}]}
const snap={tasks:{'1':{totalHeightPx:680,headerHeightPx:30,bodyHeightPx:650,itemCount:2,gridCols:1,itemHeightsByPrefixPx:{short:100,long:550}}}}
assert.equal(measureMathTaskHeightWithSnapshot({...task,items:[task.items[1]]},snap),580,'Split HSU heights follow stable item IDs, not an average')
const src=fs.readFileSync(require('node:path').join(__dirname,'../components/dashboard/ToolDetailClient.tsx'),'utf8')
assert(!src.includes('data-hsu-generation-ready'),'Temporary non-preview status must be replaced with actual shared preview')
console.log('PASS TASK-041 actual HSU dispatch, both views, all entries, shared A4 and per-ID heights')
