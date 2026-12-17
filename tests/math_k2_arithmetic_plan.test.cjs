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

const { generateK2ArithmeticPlan, K2_ARITHMETIC_PLAN_TYPES } = require('../lib/generators/mathe/k2ArithmeticPlans.ts')
const { supportsTaskGraphicStyle } = require('../lib/taskGraphicStyle.ts')

const LEVEL_SETS = [
  ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II'],
  ['AB_I', 'AB_II', 'AB_III'],
  ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III', 'AB_III'],
]

let verified = 0
for (const type of K2_ARITHMETIC_PLAN_TYPES) {
  assert(supportsTaskGraphicStyle(type), `Expected Objektstil support for ${type}`)
  for (let run = 0; run < 20; run++) {
    for (const levels of LEVEL_SETS) {
      const task = generateK2ArithmeticPlan(type, levels)
      assert.equal(task.type, type)
      assert.equal(task.items.length, levels.length)
      assert.equal(task.solutionItems.length, levels.length)

      task.items.forEach((item, idx) => {
        assert.equal(item.plannedDemandLevel, levels[idx])
        assert.equal(item.k2ArithmeticPlan, true)
        verified++

        if (type === 'halbschriftlich_addition_k2') {
          assert.equal(item.a + item.b, item.c)
          assert(item.c <= 100)
          if (item.variant === 'semiAddError') assert.notEqual(item.wrongRes, item.c)
        } else if (type === 'halbschriftlich_subtraktion_k2') {
          assert.equal(item.a - item.b, item.c)
          assert(item.c >= 0)
          if (item.variant === 'semiSubError') assert.notEqual(item.wrongRes, item.c)
        } else if (type === 'kopfrechnen_k2') {
          assert.equal(item.op === '+' ? item.a + item.b : item.a - item.b, item.c)
          assert(item.c >= 0 && item.c <= 100)
        } else if (type === 'zahlenmauern') {
          const [b, m, t] = item.wallLayers
          assert.equal(b[0] + b[1], m[0])
          assert.equal(b[1] + b[2], m[1])
          assert.equal(m[0] + m[1], t[0])
          assert(t[0] <= 100)
        } else if (type === 'einmaleins_punktefeld') {
          assert.equal(item.rows * item.cols, item.c)
          if (item.variant === 'dotArraySplit') assert.equal(item.splitA + item.splitB, item.rows)
        } else if (type === 'einmaleins') {
          assert.equal(item.a * item.b, item.c)
          if (item.variant === 'multSameProduct') assert.equal(item.altA * item.altB, item.c)
        } else if (type === 'einmaleins_kernaufgaben') {
          assert.equal(item.a * item.b, item.c)
        } else if (type === 'einmaleins_quadratzahlen') {
          if (item.variant === 'squareDirect') assert.equal(item.a * item.a, item.c)
          if (item.variant === 'squareNeighbor') assert.equal(item.a * item.b, item.c)
          if (item.variant === 'squareIntruder') {
            const root = Math.sqrt(item.intruder)
            assert(!Number.isInteger(root))
          }
        } else if (type === 'einmaleins_tauschaufgaben') {
          assert.equal(item.a * item.b, item.c)
        } else if (type === 'division') {
          assert.equal(item.c * item.b, item.a)
          if (item.variant === 'divError') assert.notEqual(item.wrongQuotient, item.c)
        } else if (type === 'division_rest') {
          assert.equal(item.quotient * item.b + item.remainder, item.a)
          assert(item.remainder > 0 && item.remainder < item.b)
          if (item.variant === 'divRestError') assert(item.wrongRemainder >= item.b)
        } else if (type === 'einmaleins_umkehr') {
          assert.equal(item.a * item.b, item.c)
        }
      })
    }
  }
}

console.log(`PASS Grade 2 Batch A (Topics 5-7): ${verified} independently verified AB I–III entries across all 12 cards`)
