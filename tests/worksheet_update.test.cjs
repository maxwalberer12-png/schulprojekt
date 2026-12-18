const fs = require('node:fs'), path = require('node:path'), ts = require('typescript')
const assert = require('node:assert/strict'), Module = require('node:module')
const resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(__dirname, '..', name.slice(2)) : name, ...args) }
require.extensions['.ts'] = (mod, filename) => mod._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText, filename)
const {updateWorksheet} = require('../lib/worksheetUpdate.ts')
const {generateUniversalMathArbeitsblatt} = require('../lib/generators/mathe/universalMathGenerator.ts')
for (const grade of [1,2,3,4]) {
 const cache = new Map()
 const generate = n => generateUniversalMathArbeitsblatt({grade, selectedTaskTypes:['kopfrechnen','zahlenmauern'],tasksPerLevel:n})
 const original = updateWorksheet(generate(3),cache)
 const expanded = updateWorksheet(generate(6),cache)
 for(let i=0;i<2;i++) {
  assert.deepEqual(expanded.tasks[i].items.slice(0,3), original.tasks[i].items)
  assert.deepEqual(expanded.tasks[i].solutionItems.slice(0,3), original.tasks[i].solutionItems)
 }
 const reduced = updateWorksheet(generate(1),cache)
 assert.equal(reduced.tasks[0].items.length,1)
 const restored = updateWorksheet(generate(6),cache)
 assert.deepEqual(restored, expanded)
 const reordered = updateWorksheet({...generate(6),tasks:[{...generate(6).tasks[1],id:1}]},cache)
 assert.deepEqual(reordered.tasks[0].items,expanded.tasks[1].items)
 assert.deepEqual(reordered.tasks[0].solutionItems,expanded.tasks[1].solutionItems)
 cache.clear()
 const fresh=generate(6)
 assert.deepEqual(updateWorksheet(fresh,cache),fresh)
}
console.log('PASS: update preserves tasks and solutions, shrink/restore, removed/reordered blocks, restart; grades 1–4')

{
  const { generateEnglishDialogue } = require('../lib/generators/englisch/dialogueListening.ts');
  const cache = new Map();
  const update = count => updateWorksheet({ tasks: [{ ...generateEnglishDialogue({ grade: 4, count }), id: 1 }] }, cache).tasks[0];
  const initial = update(4);
  const expanded = update(6);
  const reduced = update(2);
  assert.deepEqual(expanded.items.slice(0, 4), initial.items);
  assert.deepEqual(reduced.items, expanded.items.slice(0, 2));
  for (const task of [expanded, reduced]) {
    assert.deepEqual([...task.dialogueWordBank].sort(), task.solutionItems.map(item => item.answer).sort());
  }
  assert.deepEqual(update(6), expanded);
}
