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

const k4a = loadTsModule('lib/generators/mathe/k4ArithmeticPlans.ts')
const LEVELS = ['AB_I', 'AB_II', 'AB_III']

let checked = 0

for (const type of k4a.K4_BATCH_A_TYPES) {
  for (let seed = 0; seed < 20; seed++) {
    const task = k4a.generateK4BatchAPlan(type, ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III'], seed)
    assert.equal(task.type, type)
    assert.equal(task.items.length, 5)
    assert.equal(task.solutionItems.length, 5)

    for (const item of task.items) {
      assert.equal(item.k4BatchAPlan, true)
      assert.ok(LEVELS.includes(item.plannedDemandLevel))
      assert.ok(item.prompt.length > 0)
      assert.ok(item.solution.length > 0)

      if (item.placeTable) {
        const [ht, zt, t, h, z, e] = item.placeTable.digits
        assert.equal(ht * 100000 + zt * 10000 + t * 1000 + h * 100 + z * 10 + e, item.placeTable.number)
      }
      if (item.rounding) {
        assert.equal(item.rounding.rounded, Math.round(item.rounding.value / item.rounding.targetPlace) * item.rounding.targetPlace)
      }
      if (item.writtenAddSub) {
        const { op, a, b, result } = item.writtenAddSub
        assert.equal(op === '+' ? a + b : a - b, result)
      }
      if (item.writtenMult) {
        assert.equal(item.writtenMult.a * item.writtenMult.b, item.writtenMult.result)
        assert.equal(item.writtenMult.partials.reduce((s, x) => s + x, 0), item.writtenMult.result)
      }
      if (item.writtenDiv) {
        const { dividend, divisor, quotient, remainder } = item.writtenDiv
        assert.equal(quotient * divisor + remainder, dividend)
        assert.ok(remainder >= 0 && remainder < divisor)
      }
      checked++
    }
  }
}

console.log(`PASS math_k4_batch_a_plan (${k4a.K4_BATCH_A_TYPES.length} cards, ${checked} verified items)`)
