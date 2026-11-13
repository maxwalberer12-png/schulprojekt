// User contract: no empty/full counting frames or trivial zero-operand routine exercises.
const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const {composeWorksheetDocument,inspectDocumentLayout}=require('../lib/worksheetDocument.ts');
const {generateUniversalMathArbeitsblatt}=require('../lib/generators/mathe/universalMathGenerator.ts');
const {MATH_TOPIC_ROUTES}=require('../lib/curriculum/mathe/mathTopicRoutes.ts');
let count=0;
for(const topic of MATH_TOPIC_ROUTES)for(const type of topic.types){
 const doc=generateUniversalMathArbeitsblatt({basicTables:{rows:[1,2,3,4,5,6,7,8,9,10],factorMax:10},grade:topic.grade,thema:topic.id,selectedTaskTypes:[type],taskCounts:{[type]:3},demandMode:'AB_I'});
 const raw=JSON.stringify(doc),canonical=JSON.parse(raw);assert.equal(composeWorksheetDocument(['0'],{'0':raw},'Fallback'),raw);
 const combined=JSON.parse(composeWorksheetDocument(['0','2','3'],{'0':raw,'2':raw},'Fallback'));
 assert.equal(combined.titel,doc.titel);assert.deepEqual(combined.documentPages,['0','2','3']);assert.equal(combined.tasks.length,doc.tasks.length*2);
 assert.equal(new Set(combined.tasks.map(t=>t.id)).size,combined.tasks.length);
 assert.deepEqual(combined.tasks.filter(t=>t.documentPageId==='0').map(t=>t.items),canonical.tasks.map(t=>t.items));
 assert.deepEqual(combined.tasks.filter(t=>t.documentPageId==='2').map(t=>t.solutionItems),canonical.tasks.map(t=>t.solutionItems));
 const layout=inspectDocumentLayout(combined.tasks,combined.documentPages,{isTwoPageMode:true,fillPagesSequentially:true});
 assert(layout.integrity.valid,`${topic.id}/${type}: ${layout.integrity.mismatches}`);assert.deepEqual(layout.pages.at(-1),[]);
 assert(layout.pages.length>=3);assert.equal(layout.pageOwners.at(-1),'3');assert(layout.pages.every(p=>new Set(p.map(t=>t.documentPageId)).size<=1));
 assert.equal(JSON.stringify(doc),raw,'Composition is immutable');count++;
}
const blank=JSON.parse(composeWorksheetDocument(['0','1'],{},'Mein Blatt'));
assert.equal(inspectDocumentLayout(blank.tasks,blank.documentPages,{isTwoPageMode:true}).pages.length,2);
assert.equal(JSON.parse(composeWorksheetDocument(['0'],{},'Default','Eigener Titel')).titel,'Eigener Titel');
console.log(`PASS shared document: ${count} topic/type combinations, stable contents, separate page starts, explicit blank pages, solutions, unique task IDs`);
