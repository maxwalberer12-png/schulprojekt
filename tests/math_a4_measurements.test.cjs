const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const assert = require('node:assert/strict');
const ts = require('typescript');

const root = path.resolve(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  return resolve.call(
    this,
    name.startsWith('@/') ? path.join(root, name.slice(2)) : name,
    ...args
  );
};

for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (mod, filename) =>
    mod._compile(
      ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
        compilerOptions: {
          module: ts.ModuleKind.CommonJS,
          jsx: ts.JsxEmit.ReactJSX,
          esModuleInterop: true,
          target: ts.ScriptTarget.ES2020,
        },
      }).outputText,
      filename
    );
}


const { updateMathMeasurementSafetyBuffer, getMathTaskGridCols, reflowMathPagesFromMeasurements, inspectMathWorksheetLayout, resolveMathBudgetsFromSnapshot, measureMathTaskHeightWithSnapshot,
  verifyMathPaginationIntegrity, isScaleExemptMathTask } = require('../lib/mathWorksheetPagination.ts');
const task = id => ({ id, type: 'kopfrechnen', title: 'Rechnen', instruction: '', items: ['2 + 3'], solutionItems: ['5'] });
const tasks = [task('a'), task('b')];
const snapshot = { printableHeightPx:1040, page1ChromeHeightPx:80, subsequentChromeHeightPx:80, footerHeightPx:40,
  safetyBufferPx:8, compactionStage:0, tasks:Object.fromEntries(tasks.map(t => [t.id, { taskId:t.id,totalHeightPx:451,headerHeightPx:30,bodyHeightPx:421,itemCount:1,gridCols:1 }])) };
for (const stage of [0,1,2]) {
  assert.equal(resolveMathBudgetsFromSnapshot(snapshot, {}, stage).page1Budget, 912, 'Compaction must not invent extra A4 height');
  assert.equal(measureMathTaskHeightWithSnapshot(tasks[0], snapshot, undefined, stage), 451, 'Compaction must not shrink unmodified task content');
}
const compact = inspectMathWorksheetLayout(tasks, {}, snapshot);
assert.equal(compact.pages.length, 1);
assert.equal(compact.compactionStage, 1, 'Only reducing real inter-task gaps makes these two tasks fit');
assert.equal(compact.integrity.valid, true);
const oversized = inspectMathWorksheetLayout([tasks[0]], {}, {...snapshot, tasks:{a:{...snapshot.tasks.a, totalHeightPx:1100,bodyHeightPx:1070}}});
assert.equal(oversized.oversizedTasks.length, 1);
assert.equal(oversized.singlePageOverflow, true);
assert.equal(oversized.integrity.valid, true, 'Oversize must remain present');
assert.equal(verifyMathPaginationIntegrity(tasks, [[tasks[0]]]).valid, false);
assert.equal(verifyMathPaginationIntegrity(tasks, [[tasks[0], {...tasks[1], solutionItems:['6']}]]).valid, false);
assert.equal(isScaleExemptMathTask({...tasks[0],type:'laengen_messen'}), true);

// A real measured free area must accept a complete row instead of wasting a page.
const denseTasks = [task('large'), {...task('rows'),items:['a','b','c','d'],solutionItems:['1','2','3','4']},task('last')];
const denseSnapshot = {printableHeightPx:1040,page1ChromeHeightPx:50,subsequentChromeHeightPx:50,footerHeightPx:32,safetyBufferPx:8,
 tasks:{large:{taskId:'large',totalHeightPx:650,itemCount:1,gridCols:1},
 rows:{taskId:'rows',totalHeightPx:400,headerHeightPx:40,continuationHeaderHeightPx:20,bodyHeightPx:360,itemCount:4,gridCols:2},
 last:{taskId:'last',totalHeightPx:700,itemCount:1,gridCols:1}}};
const densePages = reflowMathPagesFromMeasurements(denseTasks,denseSnapshot,{isTwoPageMode:true});
assert.equal(densePages.length,2,'Fill measured free space with a whole task row instead of requiring three pages');
assert.equal(densePages[0].at(-1).items.length,2);
assert.equal(verifyMathPaginationIntegrity(denseTasks,densePages).valid,true);

console.log('PASS: math_a4_measurements.test.cjs');

assert.equal(getMathTaskGridCols({...task('division'),type:'schriftlich',items:[{operation:':',num1:846,num2:3}]}),1,'The 18-cell division raster cannot fit two columns at A4 width');

const balanced = reflowMathPagesFromMeasurements(denseTasks.slice(0,2),denseSnapshot,{isTwoPageMode:true});
assert.equal(balanced.length,2);
assert.equal(balanced[0].length,1);
assert.equal(balanced[1][0].items.length,4,'Merge a split task on a near-empty last page when the complete task fits');
assert.equal(verifyMathPaginationIntegrity(denseTasks.slice(0,2),balanced).valid,true);

assert.equal(updateMathMeasurementSafetyBuffer(undefined,900,false),8,'A bad initial estimate must not permanently shrink the real page budget');
assert.equal(updateMathMeasurementSafetyBuffer(8,13,true),23,'A stable measured residual must trigger enough reserve for safe reflow');
assert.equal(updateMathMeasurementSafetyBuffer(23,0,true),23);
