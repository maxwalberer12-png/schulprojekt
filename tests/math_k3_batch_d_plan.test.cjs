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

const k3d = loadTsModule('lib/generators/mathe/k3GeoDataStoryPlans.ts')
const LEVELS = ['AB_I', 'AB_II', 'AB_III']

let checked = 0

for (const type of k3d.K3_BATCH_D_TYPES) {
  for (let seed = 0; seed < 20; seed++) {
    const task = k3d.generateK3BatchDPlan(type, ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III'], seed)
    assert.equal(task.type, type)
    assert.equal(task.items.length, 5)
    assert.equal(task.solutionItems.length, 5)

    for (const item of task.items) {
      assert.equal(item.k3BatchDPlan, true)
      assert.ok(LEVELS.includes(item.plannedDemandLevel))
      assert.ok(item.prompt.length > 0)
      assert.ok(item.solution.length > 0)

      if (item.cubeNet) {
        assert.equal(item.cubeNet.cells.length, 6)
      }
      if (item.bauplan) {
        const sum = item.bauplan.solutionGrid.flat().reduce((a, b) => a + b, 0)
        assert.equal(sum, item.bauplan.totalCubes)
        if (item.bauplan.targetCuboid) {
          assert.equal(sum + item.bauplan.targetCuboid.missing, 27)
        }
      }
      if (item.symmetry) {
        assert.equal(item.symmetry.leftPoints.length, item.symmetry.rightPoints.length)
        for (let i = 0; i < item.symmetry.leftPoints.length; i++) {
          assert.equal(item.symmetry.leftPoints[i][0] + item.symmetry.rightPoints[i][0], item.symmetry.gridW)
          assert.equal(item.symmetry.leftPoints[i][1], item.symmetry.rightPoints[i][1])
        }
      }
      if (item.barChart) {
        for (const b of item.barChart.bars) {
          assert.ok(b.value >= 0 && b.value <= item.barChart.maxY)
        }
      }
      if (item.tree) {
        assert.equal(item.tree.groupA.length * item.tree.groupB.length, item.tree.total)
      }
      checked++
    }
  }
}

console.log(`PASS math_k3_batch_d_plan (${k3d.K3_BATCH_D_TYPES.length} cards, ${checked} verified items)`)
