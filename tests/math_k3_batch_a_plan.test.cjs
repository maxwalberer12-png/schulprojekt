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
      if (fs.existsSync(resolved + '.tsx')) return loadTsModule(path.relative(ROOT, resolved + '.tsx'))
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

const k3a = loadTsModule('lib/generators/mathe/k3OrientationArithmeticPlans.ts')
const LEVELS = ['AB_I', 'AB_II', 'AB_III']

let checked = 0

for (const type of k3a.K3_BATCH_A_TYPES) {
  for (let seed = 0; seed < 20; seed++) {
    const task = k3a.generateK3BatchAPlan(type, ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III'], seed)
    assert.equal(task.type, type)
    assert.equal(task.items.length, 5)
    assert.equal(task.solutionItems.length, 5)

    for (const item of task.items) {
      assert.equal(item.k3BatchAPlan, true)
      assert.ok(LEVELS.includes(item.plannedDemandLevel))
      assert.ok(item.prompt.length > 0)
      assert.ok(item.solution.length > 0)

      if (item.hze) {
        assert.equal(item.hze.h * 100 + item.hze.z * 10 + item.hze.e, item.hze.number)
        assert.ok(item.hze.number >= 100 && item.hze.number <= 999)
      }
      if (item.dienes) {
        assert.equal(item.dienes.h * 100 + item.dienes.z * 10 + item.dienes.e, item.dienes.number)
      }
      if (item.neighbors) {
        const { mode, center, left, right } = item.neighbors
        if (mode === 'vn') {
          assert.equal(left, center - 1)
          assert.equal(right, center + 1)
        } else if (mode === 'nz') {
          assert.equal(left, Math.floor(center / 10) * 10)
          assert.equal(right, left + 10)
        } else if (mode === 'nh') {
          assert.equal(left, Math.floor(center / 100) * 100)
          assert.equal(right, left + 100)
        }
      }
      if (item.numberLine) {
        for (const m of item.numberLine.markers) {
          assert.ok(m.value >= item.numberLine.min && m.value <= item.numberLine.max)
        }
      }
      if (item.rounding) {
        const expected = Math.round(item.rounding.value / item.rounding.targetPlace) * item.rounding.targetPlace
        assert.equal(item.rounding.rounded, expected)
      }
      if (item.compare) {
        const evalSide = s => s.split('+').reduce((acc, part) => acc + Number(part.trim()), 0)
        const lv = evalSide(item.compare.left)
        const rv = evalSide(item.compare.right)
        const expected = lv < rv ? '<' : lv > rv ? '>' : '='
        assert.equal(item.compare.symbol, expected)
      }
      if (item.order) {
        const expected = [...item.order.numbers].sort((a, b) => (item.order.direction === 'asc' ? a - b : b - a))
        assert.deepEqual(item.order.sorted, expected)
      }
      if (item.semiWritten) {
        const expected = item.semiWritten.op === '+'
          ? item.semiWritten.a + item.semiWritten.b
          : item.semiWritten.a - item.semiWritten.b
        assert.equal(item.semiWritten.result, expected)
        assert.ok(item.semiWritten.result >= 0 && item.semiWritten.result <= 1000)
      }
      if (item.wall) {
        const [[top], [m0, m1], [b0, b1, b2]] = item.wall.solutionRows
        assert.equal(m0, b0 + b1)
        assert.equal(m1, b1 + b2)
        assert.equal(top, m0 + m1)
      }
      checked++
    }
  }
}

// Verify numberToGermanWord on key edge cases
assert.equal(k3a.numberToGermanWord(100), 'einhundert')
assert.equal(k3a.numberToGermanWord(307), 'dreihundertsieben')
assert.equal(k3a.numberToGermanWord(412), 'vierhundertzwölf')
assert.equal(k3a.numberToGermanWord(583), 'fünfhundertdreiundachtzig')
assert.equal(k3a.numberToGermanWord(1000), 'eintausend')

console.log(`PASS math_k3_batch_a_plan (${k3a.K3_BATCH_A_TYPES.length} cards, ${checked} verified items)`)
