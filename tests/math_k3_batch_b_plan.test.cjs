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

const k3b = loadTsModule('lib/generators/mathe/k3WrittenMultDivPlans.ts')
const LEVELS = ['AB_I', 'AB_II', 'AB_III']

let checked = 0

for (const type of k3b.K3_BATCH_B_TYPES) {
  for (let seed = 0; seed < 20; seed++) {
    const task = k3b.generateK3BatchBPlan(type, ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III'], seed)
    assert.equal(task.type, type)
    assert.equal(task.items.length, 5)
    assert.equal(task.solutionItems.length, 5)

    for (const item of task.items) {
      assert.equal(item.k3BatchBPlan, true)
      assert.ok(LEVELS.includes(item.plannedDemandLevel))
      assert.ok(item.prompt.length > 0)
      assert.ok(item.solution.length > 0)

      if (item.writtenGrid) {
        const g = item.writtenGrid
        const toNum = arr => arr[0] * 100 + arr[1] * 10 + arr[2]
        const n1 = toNum(g.solutionRows[0])
        const n2 = toNum(g.solutionRows[1])
        const res = toNum(g.solutionResult)
        if (g.op === '+') {
          assert.equal(n1 + n2, res, `${n1} + ${n2} != ${res}`)
        } else {
          assert.equal(n1 - n2, res, `${n1} - ${n2} != ${res}`)
          assert.ok(res >= 0 && res <= 999)
        }
      }
      if (item.estimate) {
        const e = item.estimate
        assert.equal(e.roundA, Math.round(e.a / 100) * 100)
        assert.equal(e.roundB, Math.round(e.b / 100) * 100)
        assert.equal(e.estimateVal, e.op === '+' ? e.roundA + e.roundB : e.roundA - e.roundB)
        assert.equal(e.exactVal, e.op === '+' ? e.a + e.b : e.a - e.b)
      }
      if (item.stepCalc && item.kind === 'halbschriftlich_multiplikation') {
        const [fStr, bStr] = item.stepCalc.expr.split('·').map(s => s.trim())
        assert.equal(Number(fStr) * Number(bStr), Number(item.stepCalc.result))
      }
      if (item.stepCalc && item.kind === 'halbschriftlich_division') {
        const [aStr, dStr] = item.stepCalc.expr.split(':').map(s => s.trim())
        const a = Number(aStr)
        const d = Number(dStr)
        const rem = item.stepCalc.remainder || 0
        const q = Number(item.stepCalc.result.split(' ')[0])
        assert.equal(q * d + rem, a)
        assert.ok(rem >= 0 && rem < d)
      }
      checked++
    }
  }
}

console.log(`PASS math_k3_batch_b_plan (${k3b.K3_BATCH_B_TYPES.length} cards, ${checked} verified items)`)
