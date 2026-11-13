const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const {renderToStaticMarkup}=require('react-dom/server')
const {renderMathTask}=require('../components/mathe/MathTaskDispatcher.tsx')
const {generateBasicTablesTask}=require('../lib/generators/mathe/basicTimesTables.ts')
const {rowDensityChoices,applyTaskRowDensity}=require('../lib/taskRowDensity.ts')
const {MATHE_KEY_TO_LABEL}=require('../lib/curriculum/mathe/mathTaskLabels.ts')
for (const type of ['basic_multiply','basic_multiply_missing','basic_divide','basic_divide_missing']) {
 assert.deepEqual(rowDensityChoices(type),[1,2,3,4],type+' offers one to four columns')
 assert.deepEqual(rowDensityChoices(MATHE_KEY_TO_LABEL[type]),[1,2,3,4],'visible label offers same columns')
 const task=generateBasicTablesTask(type,24,{rows:[10],factorMax:10})
 for(const columns of [1,2,3,4])for(const solution of [false,true]){
  const dense=applyTaskRowDensity(task,columns)
  assert.equal(dense.rowDensity,columns)
  assert.deepEqual(dense.items,task.items)
  const html=renderToStaticMarkup(renderMathTask(dense,'bw',solution))
  assert(html.includes(`grid-template-columns:repeat(${columns}, minmax(0, 1fr))`),'actual requested columns')
  assert.equal((html.match(/aria-label="Antwortfeld"/g)||[]).length,solution?0:24)
 }
}
console.log('PASS basic tables density 1–4 for all four types, labels and both views')
