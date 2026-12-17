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

const { balancedDemandSpans } = loadTsModule('lib/mathTaskDemandPlan.ts')
const { rowDensityChoices } = loadTsModule('lib/taskRowDensity.ts')

const fiveItems = Array.from({ length: 5 }, () => ({ k3BatchBPlan: true, plannedDemandLevel: 'AB_I' }))

// 1 per row -> every card fills all 12 cols
assert.deepEqual(balancedDemandSpans('schriftlich_addition', fiveItems, 1), [12, 12, 12, 12, 12])
// 2 per row -> [6, 6, 6, 6, 12] (remainder fills full width!)
assert.deepEqual(balancedDemandSpans('schriftlich_addition', fiveItems, 2), [6, 6, 6, 6, 12])
// 3 per row -> [4, 4, 4, 6, 6] (3 in row 1, 2 in row 2 filling full width!)
assert.deepEqual(balancedDemandSpans('schriftlich_addition', fiveItems, 3), [4, 4, 4, 6, 6])
// 4 per row -> [3, 3, 3, 3, 12]
assert.deepEqual(balancedDemandSpans('schriftlich_addition', fiveItems, 4), [3, 3, 3, 3, 12])

// Choices check
assert.deepEqual(rowDensityChoices('schriftlich_addition'), [1, 2, 3, 4])
assert.deepEqual(rowDensityChoices('bruchteile_groessen_k4'), [1, 2, 3, 4])
assert.deepEqual(rowDensityChoices('kopfrechnen_k3'), [1, 2, 3, 4])
assert.deepEqual(rowDensityChoices('laengen_messen'), [])
assert.deepEqual(rowDensityChoices('zahlenstrahl_1000'), [])

console.log('PASS row_density_full_width (1/2/3/4 per row full-width packing + choices)')
