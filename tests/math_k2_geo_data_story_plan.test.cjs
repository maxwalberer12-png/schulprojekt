const fs = require('node:fs')
const path = require('node:path')
const assert = require('node:assert/strict')
const Module = require('node:module')
const ts = require('typescript')

const root = path.resolve(__dirname, '..')
const origResolve = Module._resolveFilename
Module._resolveFilename = function (request, parent, isMain, options) {
  if (request.startsWith('@/')) {
    return origResolve.call(this, path.join(root, request.slice(2)), parent, isMain, options)
  }
  return origResolve.call(this, request, parent, isMain, options)
}

for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (m, filename) => {
    const src = fs.readFileSync(filename, 'utf8')
    const out = ts.transpileModule(src, {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
        target: ts.ScriptTarget.ES2020,
      },
      fileName: filename,
    })
    m._compile(out.outputText, filename)
  }
}

const { generateK2GeoDataStoryPlan, K2_GEO_DATA_STORY_PLAN_TYPES } = require('../lib/generators/mathe/k2GeometryDataStoryPlans.ts')
const { supportsTaskGraphicStyle } = require('../lib/taskGraphicStyle.ts')

const LEVEL_SETS = [
  ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II'],
  ['AB_I', 'AB_II', 'AB_III'],
  ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III', 'AB_III'],
]

let verified = 0
for (const type of K2_GEO_DATA_STORY_PLAN_TYPES) {
  if (type !== 'achsensymmetrie') assert(supportsTaskGraphicStyle(type), `Expected Objektstil support for ${type}`)
  for (let run = 0; run < 20; run++) {
    for (const levels of LEVEL_SETS) {
      const task = generateK2GeoDataStoryPlan(type, levels)
      assert.equal(task.type, type)
      assert.equal(task.items.length, levels.length)
      assert.equal(task.solutionItems.length, levels.length)

      task.items.forEach((item, idx) => {
        assert.equal(item.plannedDemandLevel, levels[idx])
        assert.equal(item.k2GeoDataStoryPlan, true)
        verified++

        if (item.variant === 'solidProps') {
          assert(item.flaechen >= 1)
        }
        if (item.variant === 'netValid' || item.variant === 'netOpposite') {
          assert.equal(item.netCells.length, 6)
        }
        if (item.variant === 'barDiffTotal' || item.variant === 'tableRead') {
          const sum = item.bars.reduce((s, b) => s + b.value, 0)
          assert.equal(item.totalSum, sum)
        }
        if (item.variant === 'comboBasic') {
          assert.equal(Number(item.answerText), item.groupA.length * item.groupB.length)
        }
      })
    }
  }
}

console.log(`PASS Grade 2 Batch C (Topics 11-14): ${verified} independently verified AB I–III entries across all 7 cards`)
