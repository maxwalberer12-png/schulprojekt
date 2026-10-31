const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')


const {canAddWorkGrid,normalizeWorkGridRows,workGridRows,hasWorkGrid,workGridPrefix}=require('../lib/mathWorkGrid.ts')
const {renderMathTask}=require('../components/mathe/MathTaskDispatcher.tsx')
const {inspectMathWorksheetLayout,isScaleExemptMathTask,getMathTaskGridCols}=require('../lib/mathWorksheetPagination.ts')
for(const value of [NaN,Infinity,-3])assert.equal(normalizeWorkGridRows(value),0)
assert.equal(normalizeWorkGridRows(99),40);assert.equal(normalizeWorkGridRows(7.9),7)
const task=gen({grade:4,thema:'k4_sachaufgaben_komplex',selectedTaskTypes:['sachaufgaben_k4'],tasksPerLevel:4}).tasks[0]
assert.equal(task.items.length,4)
for(let i=0;i<4;i++)assert(canAddWorkGrid(task,i))
for(const type of ['schriftlich_addition','schriftlich_subtraktion','schriftlich_multiplikation','schriftlich_division','flaeche_umfang','uhrzeit_ablesen','tabellen','daten_entdecken_k4','geometrie_entdecken_k3','raum_entdecken_k4']){
 const excluded={...task,type,workGridRows:[8,8,8,8]};assert(!canAddWorkGrid(excluded,0));assert(!hasWorkGrid(excluded))
}
const mixed={...task,type:'sachaufgaben_entdecken_k4',items:[{variant:'tripCost',prefix:'a)'},{variant:'ownStory',prefix:'b)'},{variant:'packCompare',prefix:'c)'}],workGridRows:[4,4,4]}
assert.deepEqual(mixed.items.map((_,i)=>canAddWorkGrid(mixed,i)),[true,false,true]);assert.equal(workGridRows(mixed,1),0)
const edited={...task,workGridRows:[0,8,0,0]}
const pupil=render(renderMathTask(edited,'bw')),solution=render(renderMathTask(edited,'bw',true))
assert.equal((pupil.match(/data-work-grid-cell-mm="5"/g)||[]).length,1);assert(pupil.includes('height="40mm"'))
assert(!solution.includes('data-work-grid-rows'));assert(pupil.indexOf('data-work-grid-item="b)"')<pupil.indexOf('data-work-grid-cell-mm'))
assert(pupil.indexOf('data-work-grid-cell-mm')<pupil.indexOf('data-work-grid-item="c)"'))
assert.equal(getMathTaskGridCols(edited),1);assert(isScaleExemptMathTask(edited))
const large={...task,workGridRows:[12,8,16,10]}
const layout=inspectMathWorksheetLayout([large],{isTwoPageMode:true})
assert(layout.integrity.valid);assert(layout.pages.length>=2)
assert.deepEqual(layout.pages.flat().flatMap(t=>t.workGridRows),large.workGridRows)
assert.deepEqual(layout.pages.flat().flatMap(t=>t.items.map((_,i)=>workGridPrefix(t,i))),task.items.map((_,i)=>workGridPrefix(task,i)))
assert.deepEqual(layout.pages.flat().flatMap(t=>t.solutionItems),task.solutionItems)
assert(!hasWorkGrid({...task,workGridRows:[0,0,0,0]}))
console.log('PASS work grids: eligibility, mixed blocks, 5-mm SVG, per-item placement, no solution grid, ordered pagination and solution alignment')
