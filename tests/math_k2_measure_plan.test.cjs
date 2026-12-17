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

const { generateK2MeasurePlan, K2_MEASURE_PLAN_TYPES, formatEuroCents } = require('../lib/generators/mathe/k2MeasurePlans.ts')
const { supportsTaskGraphicStyle } = require('../lib/taskGraphicStyle.ts')

const LEVEL_SETS = [
  ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II'],
  ['AB_I', 'AB_II', 'AB_III'],
  ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III', 'AB_III'],
]

let verified = 0
for (const type of K2_MEASURE_PLAN_TYPES) {
  if (type !== 'laengen_messen') assert(supportsTaskGraphicStyle(type), `Expected Objektstil support for ${type}`)
  for (let run = 0; run < 20; run++) {
    for (const levels of LEVEL_SETS) {
      const task = generateK2MeasurePlan(type, levels)
      assert.equal(task.type, type)
      assert.equal(task.items.length, levels.length)
      assert.equal(task.solutionItems.length, levels.length)

      task.items.forEach((item, idx) => {
        assert.equal(item.plannedDemandLevel, levels[idx])
        assert.equal(item.k2MeasurePlan, true)
        verified++

        if (item.variant === 'moneyCommaAdd') {
          assert.equal(item.centsA + item.centsB, item.centsResult)
          assert.equal(item.answerText, formatEuroCents(item.centsResult))
        }
        if (item.variant === 'moneyChangeSingle' || item.variant === 'moneyChangeTwo') {
          assert.equal(item.paidCents - item.centsA, item.centsResult)
        }
        if (item.variant === 'moneyCompareK2' || item.variant === 'moneyCompareSumK2') {
          const expected = item.centsA < item.centsB ? '<' : item.centsA > item.centsB ? '>' : '='
          assert.equal(item.sign, expected)
        }
        if (item.variant === 'lengthCompare') {
          const expected = item.cmA < item.cmB ? '<' : item.cmA > item.cmB ? '>' : '='
          assert.equal(item.sign, expected)
        }
        if (item.variant === 'lengthToMeter') {
          assert.equal(item.cmA + item.cmResult, 100)
        }
        if (item.variant === 'durationReadK2' || item.variant === 'durationEndK2') {
          assert.equal((item.endHour * 60 + item.endMinute) - (item.hour * 60 + item.minute), item.durationMin)
        }
        if (item.variant === 'clockReadK2' || item.variant === 'clockDrawK2') {
          assert([0, 15, 30, 45].includes(item.minute))
        }
      })
    }
  }
}

console.log(`PASS Grade 2 Batch B (Topics 8-10): ${verified} independently verified AB I–III entries across all 10 cards`)
