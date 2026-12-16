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

const { generateZr100OrientationPlan, ZR100_ORIENTATION_PLAN_TYPES } = require('../lib/generators/mathe/zr100OrientationPlans.ts')
const { supportsTaskGraphicStyle } = require('../lib/taskGraphicStyle.ts')

const LEVEL_SETS = [
  ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II'], // Kurzübung
  ['AB_I', 'AB_II', 'AB_III'],
  ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III', 'AB_III'],
]

let verified = 0
for (const type of ZR100_ORIENTATION_PLAN_TYPES) {
  assert(supportsTaskGraphicStyle(type), `Expected Objektstil support for ${type}`)
  for (let run = 0; run < 20; run++) {
    for (const levels of LEVEL_SETS) {
      const task = generateZr100OrientationPlan(type, levels)
      assert.equal(task.type, type)
      assert.equal(task.items.length, levels.length)
      assert.equal(task.solutionItems.length, levels.length)

      task.items.forEach((item, idx) => {
        assert.equal(item.plannedDemandLevel, levels[idx])
        assert.equal(item.zr100OrientationPlan, true)
        assert.equal(item.cardType, type)
        verified++

        if (type === 'zahlenkreuz_k2') {
          assert.equal(item.top, item.center - 10)
          assert.equal(item.bottom, item.center + 10)
          assert.equal(item.left, item.center - 1)
          assert.equal(item.right, item.center + 1)
          assert(item.top >= 1 && item.bottom <= 100)
          if (item.variant === 'crossError') {
            assert.notEqual(item.wrongValue, item.answerNumber)
            assert.equal(item.answerNumber, item.wrongSlot === 'bottom' ? item.bottom : item.top)
          }
        } else if (type === 'stellenwertraetsel_k2') {
          if (item.variant === 'riddleDirect' || item.variant === 'riddleRelation') {
            assert.equal(item.answerNumber, item.zehner * 10 + item.einer)
            assert(item.answerNumber >= 10 && item.answerNumber <= 99)
          } else {
            assert(item.answerList.length >= 3)
            for (const n of item.answerList) {
              assert.equal(Math.floor(n / 10) + (n % 10), item.digitSum)
            }
          }
        } else if (type === 'nachbarzehner_einzeln_k2') {
          assert.equal(item.nextTen - item.prevTen, 10)
          if (item.variant === 'neighborTens' || item.variant === 'closerTen') {
            assert(item.num > item.prevTen && item.num < item.nextTen)
          }
          if (item.variant === 'closerTen') {
            const dPrev = item.num - item.prevTen
            const dNext = item.nextTen - item.num
            assert.notEqual(dPrev, dNext, 'closerTen must avoid ambiguous x5 midpoint')
            assert.equal(item.closerTenValue, dPrev < dNext ? item.prevTen : item.nextTen)
            assert.equal(item.distanceToCloser, Math.min(dPrev, dNext))
          }
        } else if (type === 'hunderterfeld_zaehlen') {
          assert.equal(item.zehner * 10 + item.einer, item.num)
          if (item.variant === 'hundredFieldCompare') {
            assert.equal(item.answerNumber, item.num + 10)
            assert.equal(item.answerNumber2, item.num - 1)
          }
          if (item.variant === 'hundredFieldClaim') {
            assert.notEqual(item.claimedNumber, item.num)
          }
        } else if (type === 'hunderterfeld_ergaenzen100') {
          if (item.variant === 'hundredFieldTo100') {
            assert.equal(item.num + item.answerNumber, 100)
          } else if (item.variant === 'hundredFieldStep100') {
            assert.equal(item.num + item.answerNumber, item.nextTen)
            assert.equal(item.nextTen + item.answerNumber2, 100)
            assert.equal(item.answerNumber + item.answerNumber2, item.diff)
          } else {
            assert.equal(item.answerNumber, Math.abs(50 - item.num))
          }
        } else if (type === 'zehnerstangen_einer') {
          if (item.variant === 'dienesRead') {
            assert.equal(item.zehner * 10 + item.einer, item.num)
          } else if (item.variant === 'dienesAddTenOne') {
            assert.equal(item.answerNumber, item.deltaText === '+ 10' ? item.num + 10 : item.num - 1)
          } else {
            assert.equal(item.answerNumber, item.zehner * 10 + item.extraEiner)
          }
        } else if (type === 'stellenwert_ze_einzeln') {
          if (item.variant === 'placeTableRead') {
            assert.equal(item.zehner * 10 + item.einer, item.num)
          } else if (item.variant === 'placeTableSwap') {
            assert.equal(item.swappedNum, item.einer * 10 + item.zehner)
            assert.equal(item.diff, Math.abs(item.swappedNum - item.num))
          } else {
            for (const n of item.answerList) {
              assert.equal(Math.floor(n / 10) + (n % 10), item.digitSum)
            }
          }
        } else if (type === 'ergaenzen100') {
          if (item.variant === 'complement100') {
            assert.equal(item.num + item.answerNumber, 100)
          } else if (item.variant === 'complement100Steps') {
            assert.equal(item.num + item.answerNumber, item.nextTen)
            assert.equal(item.nextTen + item.answerNumber2, 100)
            assert.equal(item.num + item.diff, 100)
          } else {
            assert.equal(item.num + item.wrongAddend, item.wrongSum)
            assert.notEqual(item.wrongSum, 100)
            assert.equal(item.num + item.answerNumber, 100)
          }
        } else if (type === 'nachbarzahlen_k2') {
          if (item.variant === 'neighbors100') {
            assert.equal(item.prevNum, item.num - 1)
            assert.equal(item.nextNum, item.num + 1)
          } else if (item.variant === 'neighborsJump10') {
            assert.equal(item.prevNum, item.num - 1)
            assert.equal(item.nextNum, item.num + 1)
            assert.equal(item.top, item.num - 10)
            assert.equal(item.bottom, item.num + 10)
          } else {
            assert.equal(item.answerNumber, item.num)
            assert.equal(Math.abs(item.answerNumber2 - item.num), 1)
          }
        }
      })
    }
  }
}

console.log(`PASS Grade 2 Topic 1 (k2_zr100_orientierung): ${verified} independently verified AB I–III entries across all 9 cards`)
