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

const k3c = loadTsModule('lib/generators/mathe/k3MeasurePlans.ts')
const LEVELS = ['AB_I', 'AB_II', 'AB_III']

let checked = 0

for (const type of k3c.K3_BATCH_C_TYPES) {
  for (let seed = 0; seed < 20; seed++) {
    const task = k3c.generateK3BatchCPlan(type, ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III'], seed)
    assert.equal(task.type, type)
    assert.equal(task.items.length, 5)
    assert.equal(task.solutionItems.length, 5)

    for (const item of task.items) {
      assert.equal(item.k3BatchCPlan, true)
      assert.ok(LEVELS.includes(item.plannedDemandLevel))
      assert.ok(item.prompt.length > 0)
      assert.ok(item.solution.length > 0)

      if (item.scaleSvg) {
        assert.ok(item.scaleSvg.grams > 0 && item.scaleSvg.grams <= item.scaleSvg.maxGrams)
      }
      if (item.jugSvg) {
        assert.ok(item.jugSvg.ml > 0 && item.jugSvg.ml <= item.jugSvg.maxMl)
      }
      if (item.moneyGrid) {
        const { op, aCents, bCents, resCents } = item.moneyGrid
        assert.equal(op === '+' ? aCents + bCents : aCents - bCents, resCents)
        assert.ok(resCents > 0 && resCents < 10000)
      }
      if (item.timeSpan) {
        assert.ok(item.timeSpan.durationMin > 0 && item.timeSpan.durationMin <= 120)
      }
      checked++
    }
  }
}

console.log(`PASS math_k3_batch_c_plan (${k3c.K3_BATCH_C_TYPES.length} cards, ${checked} verified items)`)
