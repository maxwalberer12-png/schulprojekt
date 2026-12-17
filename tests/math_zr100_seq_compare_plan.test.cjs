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

const { generateZr100SeqComparePlan, ZR100_SEQ_COMPARE_PLAN_TYPES } = require('../lib/generators/mathe/zr100SequencesComparePlans.ts')
const { supportsTaskGraphicStyle } = require('../lib/taskGraphicStyle.ts')

const LEVEL_SETS = [
  ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II'],
  ['AB_I', 'AB_II', 'AB_III'],
  ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III', 'AB_III'],
]

let verified = 0
for (const type of ZR100_SEQ_COMPARE_PLAN_TYPES) {
  assert(supportsTaskGraphicStyle(type), `Expected Objektstil support for ${type}`)
  for (let run = 0; run < 20; run++) {
    for (const levels of LEVEL_SETS) {
      const task = generateZr100SeqComparePlan(type, levels)
      assert.equal(task.type, type)
      assert.equal(task.items.length, levels.length)
      assert.equal(task.solutionItems.length, levels.length)

      task.items.forEach((item, idx) => {
        assert.equal(item.plannedDemandLevel, levels[idx])
        assert.equal(item.zr100SeqComparePlan, true)
        verified++

        if (type === 'zahlenfolgen') {
          assert.equal(item.sequence.length, 6)
          if (item.variant === 'seqContinue' || item.variant === 'seqMiddleRule') {
            for (let i = 1; i < item.sequence.length; i++) {
              assert.equal(item.sequence[i] - item.sequence[i - 1], item.step)
              assert(item.sequence[i] >= 0 && item.sequence[i] <= 100)
            }
          } else {
            assert.notEqual(item.wrongValue, item.correctValue)
            assert.equal(item.sequence[item.wrongIndex], item.wrongValue)
            assert.equal(item.correctValue - item.sequence[item.wrongIndex - 1], item.step)
            assert.equal(item.sequence[item.wrongIndex + 1] - item.correctValue, item.step)
          }
        } else {
          if (item.variant === 'compareNums100' || item.variant === 'compareExpr100') {
            const expectedSign = item.leftValue < item.rightValue ? '<' : item.leftValue > item.rightValue ? '>' : '='
            assert.equal(item.sign, expectedSign)
            assert(item.leftValue >= 0 && item.leftValue <= 100)
            assert(item.rightValue >= 0 && item.rightValue <= 100)
          } else {
            assert.equal(item.orderedNums.length, 4)
            for (let i = 1; i < item.orderedNums.length; i++) {
              assert(item.orderedNums[i - 1] < item.orderedNums[i])
            }
          }
        }
      })
    }
  }
}

console.log(`PASS Grade 2 Topic 2 (k2_zahlenfolgen_zahlenstrahl): ${verified} independently verified AB I–III entries across zahlenfolgen & groesser_kleiner_gleich`)
