// TASK-032: genuine DOM bounds, never infer printable completeness from A4 metadata.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const ts = require('typescript')
const root = path.resolve(__dirname, '..')
const origResolve = Module._resolveFilename
Module._resolveFilename = function (name, ...args) {
  return origResolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args)
}
require.extensions['.ts'] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { usesMeasuredWorksheetLayout, isMathWorksheet, getMathTaskGridCols } = require('../lib/mathWorksheetPagination.ts')
assert.equal(getMathTaskGridCols({ type: 'umstellprobe_3', items: [{}, {}, {}] }), 1, 'Full-width German writing tasks must split at individual exercises')
assert.equal(isMathWorksheet({ fach: 'Deutsch' }), false, 'Subject identity must remain German')
assert.equal(usesMeasuredWorksheetLayout({ fach: 'Deutsch' }), true, 'German sheets need the existing measured A4 pipeline')
assert.equal(usesMeasuredWorksheetLayout({ fach: 'Mathematik' }), true)
assert.equal(usesMeasuredWorksheetLayout({ fach: 'Englisch' }), false)
;(async () => {
 const { inspectDeutschPage } = await import('../scripts/check_deutsch_a4.mjs')
 const page = { width: 703, height: 1040, blocks: [{ id: '1', left: 0, top: 90, right: 700, bottom: 600 }], footerTop: 1010 }
 assert(inspectDeutschPage({ ...page, width: 1421, height: 1674 }).length, 'Expanded browser container is not a physical A4 content area')
 assert.deepEqual(inspectDeutschPage(page), [])
 assert(inspectDeutschPage({ ...page, blocks: [] }).length, 'Empty output cannot pass')
 assert(inspectDeutschPage({ ...page, blocks: [{ ...page.blocks[0], bottom: 1100 }] }).length, 'Overflow must fail even if PDF is A4')
 assert(inspectDeutschPage({ ...page, blocks: [{ ...page.blocks[0], right: 750 }] }).length, 'Horizontal clipping must fail')
 assert(inspectDeutschPage({ ...page, width: 0 }).length, 'Hidden/zero geometry is not evidence')
 console.log('PASS TASK-032: page-boundary validator and negative controls')
})().catch(e => { console.error(e); process.exitCode = 1 })
