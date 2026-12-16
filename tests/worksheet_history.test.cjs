const fs = require('node:fs'), assert = require('node:assert/strict'), ts = require('typescript')
assert(fs.existsSync('lib/worksheetHistory.ts'), 'Worksheet undo history is not implemented')
const m = { exports: {} }
new Function('module', 'exports', ts.transpileModule(fs.readFileSync('lib/worksheetHistory.ts', 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText)(m, m.exports)
const { WorksheetHistory } = m.exports
const h = new WorksheetHistory(3)
let doc = { raw: 'original', cache: new Map([['a', { value: 7 }]]) }
h.attach('doc', doc, value => { doc = value })
assert.equal(h.canUndo, false)
h.observe('doc', { raw: 'changed', cache: new Map([['a', { value: 9 }]]) })
assert.equal(h.canUndo, true, 'Pending action can be undone immediately')
h.undo()
assert.equal(doc.raw, 'original'); assert.equal(doc.cache.get('a').value, 7)
h.finishRestore(); h.redo(); assert.equal(doc.raw, 'changed'); h.finishRestore()
h.observe('doc', { ...doc, raw: 'next' }); h.commit(); h.undo(); h.finishRestore()
h.observe('doc', { ...doc, raw: 'branch' }); h.commit(); assert.equal(h.canRedo, false)
// Many pointer/typing updates are one pending action, not one step per pixel/letter.
for (let i = 0; i < 50; i++) h.observe('doc', { ...doc, raw: String(i) })
h.undo(); assert.equal(doc.raw, 'branch'); h.finishRestore()
// Sources that mount later gain a baseline and restore after remount.
let image = []
const detach = h.attach('images', [], value => { image = value })
h.observe('images', [{ id: 'one', x: 40 }]); h.commit(); detach()
h.undo(); h.finishRestore(); h.attach('images', [], value => { image = value })
assert.deepEqual(image, [])
h.redo(); h.finishRestore(); assert.deepEqual(image, [{ id: 'one', x: 40 }])
// Clone snapshots: mutable generation caches must not corrupt earlier entries.
h.observe('doc', { raw: 'cache edit', cache: new Map([['a', { value: 77 }]]) }); h.commit()
doc.cache.get('a').value = 999
h.undo(); h.finishRestore(); assert.notEqual(doc.cache.get('a').value, 999)
assert(h.undoCount <= 3, 'Bounded history')
assert.equal(typeof h.snapshot,'function','Persistence needs a cloned current document, not the undo timeline')
const snap=h.snapshot();snap.get('doc').raw='outside mutation';assert.notEqual(h.snapshot().get('doc').raw,'outside mutation')
assert.equal(typeof h.load,'function','Restore saved projects through existing owners')
h.load(new Map([['doc',{raw:'saved file',cache:new Map()}]]));assert.equal(doc.raw,'saved file');assert.equal(h.canUndo,false);h.finishRestore()
console.log('PASS worksheet history: immediate undo, exact Map snapshots, redo, branch invalidation, grouped edits, late mounts, immutable snapshots, bounded memory')
