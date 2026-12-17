const assert = require('node:assert/strict')
const path = require('node:path')
const ts = require('typescript')
const fs = require('node:fs')

const ROOT = path.resolve(__dirname, '..')

function loadTsModule(relPath) {
  const fullPath = path.join(ROOT, relPath)
  const src = fs.readFileSync(fullPath, 'utf8')
  const { outputText } = ts.transpileModule(src, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020,
      esModuleInterop: true,
    },
    fileName: fullPath,
  })
  const mod = { exports: {} }
  const customRequire = id => {
    if (id.startsWith('./') || id.startsWith('../')) {
      const resolved = path.resolve(path.dirname(fullPath), id)
      if (fs.existsSync(resolved + '.ts')) return loadTsModule(path.relative(ROOT, resolved + '.ts'))
    }
    if (id.startsWith('@/')) {
      const resolved = path.join(ROOT, id.slice(2))
      if (fs.existsSync(resolved + '.ts')) return loadTsModule(path.relative(ROOT, resolved + '.ts'))
    }
    return require(id)
  }
  const fn = new Function('require', 'module', 'exports', outputText)
  fn(customRequire, mod, mod.exports)
  return mod.exports
}

const k4b = loadTsModule('lib/generators/mathe/k4MeasureGeoDataPlans.ts')
const LEVELS = ['AB_I', 'AB_II', 'AB_III']

let checked = 0

for (const type of k4b.K4_BATCH_B_TYPES) {
  for (let seed = 0; seed < 20; seed++) {
    const task = k4b.generateK4BatchBPlan(type, ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III'], seed)
    assert.equal(task.type, type)
    assert.equal(task.items.length, 5)
    assert.equal(task.solutionItems.length, 5)

    for (const item of task.items) {
      assert.equal(item.k4BatchBPlan, true)
      assert.ok(LEVELS.includes(item.plannedDemandLevel))
      assert.ok(item.prompt.length > 0)
      assert.ok(item.solution.length > 0)

      if (item.rectSvg) {
        assert.equal(item.rectSvg.a * item.rectSvg.b, item.rectSvg.area)
        assert.equal(2 * (item.rectSvg.a + item.rectSvg.b), item.rectSvg.perimeter)
      }
      if (item.table) {
        assert.ok(item.table.headers.length >= 2)
        assert.ok(item.table.rows.length >= 2)
      }
      checked++
    }
  }
}

console.log(`PASS math_k4_batch_b_plan (${k4b.K4_BATCH_B_TYPES.length} cards, ${checked} verified items)`)
