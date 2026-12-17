const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const ts = require('typescript')

const root = path.resolve(__dirname, '..')
const origResolve = Module._resolveFilename
Module._resolveFilename = function (name, ...args) {
  return origResolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args)
}
require.extensions['.ts'] = (mod, filename) =>
  mod._compile(
    ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
    }).outputText,
    filename
  )

const { generateUniversalMathArbeitsblatt } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { TIME_PLAN_TYPES, WEEKDAYS, wrapWeekdayIndex } = require('../lib/generators/mathe/timePlans.ts')
const { TALLY_PLAN_TYPES, formatTallyText } = require('../lib/generators/mathe/tallyPlans.ts')
const { demandSpan, mathTaskDemandLevel } = require('../lib/mathTaskDemandPlan.ts')

const plans = [
  ['AB_I', 'AB_II', 'AB_III'],
  ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II'], // Kurzübung
  ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III', 'AB_III'],
]

let timeChecked = 0
for (const cardType of TIME_PLAN_TYPES) {
  for (const plan of plans) {
    for (let round = 0; round < 20; round++) {
      const sheet = generateUniversalMathArbeitsblatt({
        grade: 1,
        thema: 'k1_groessen_zeit',
        selectedTaskTypes: [cardType],
        taskDemandPlans: { [cardType]: plan },
      })
      const task = sheet.tasks[0]
      assert.equal(task.type, cardType)
      assert.equal(task.items.length, plan.length)
      assert.deepEqual(task.items.map(mathTaskDemandLevel), plan)

      task.items.forEach((item, idx) => {
        timeChecked++
        assert.equal(item.prefix, `${String.fromCharCode(97 + idx)})`)
        assert.equal(item.timePlan, true)
        assert([1, 2, 4].includes(demandSpan(cardType, item)))

        if (item.variant === 'readClock' || item.variant === 'drawClock') {
          assert(Number.isInteger(item.hour) && item.hour >= 1 && item.hour <= 12)
          assert.equal(demandSpan(cardType, item), 1, 'Compact single clock stays 1-quarter width')
        } else if (item.variant === 'clockShift') {
          const expected = item.shiftOp === '+' ? item.hour + item.shiftHours : item.hour - item.shiftHours
          assert.equal(item.resultHour, expected)
          assert(item.resultHour >= 1 && item.resultHour <= 12)
        } else if (item.variant === 'clockClaim') {
          assert.notEqual(item.hour, item.claimedHour)
          assert.equal(item.resultHour, item.hour)
        } else if (item.variant === 'drawDuration') {
          assert(item.resultHour >= 1 && item.resultHour <= 12)
          assert.equal(item.hour, item.resultHour)
        } else if (item.variant === 'weekdayNeighbors') {
          assert.equal(item.today, WEEKDAYS[item.todayIndex])
          assert.equal(item.yesterday, WEEKDAYS[wrapWeekdayIndex(item.todayIndex - 1)])
          assert.equal(item.tomorrow, WEEKDAYS[wrapWeekdayIndex(item.todayIndex + 1)])
        } else if (item.variant === 'weekdayJump') {
          assert.equal(item.targetDay, WEEKDAYS[wrapWeekdayIndex(item.todayIndex + item.dayOffset)])
        } else if (item.variant === 'weekdayWeek') {
          assert(item.missingIndices.length === 3)
          assert(item.missingIndices.every(i => i >= 0 && i < 7))
        }
      })
    }
  }
}

let tallyChecked = 0
for (const cardType of TALLY_PLAN_TYPES) {
  for (const plan of plans) {
    for (let round = 0; round < 20; round++) {
      const sheet = generateUniversalMathArbeitsblatt({
        grade: 1,
        thema: 'k1_daten_strichlisten',
        selectedTaskTypes: [cardType],
        taskDemandPlans: { [cardType]: plan },
      })
      const task = sheet.tasks[0]
      assert.equal(task.type, cardType)
      assert.equal(task.items.length, plan.length)
      assert.deepEqual(task.items.map(mathTaskDemandLevel), plan)

      task.items.forEach((item, idx) => {
        tallyChecked++
        assert.equal(item.prefix, `${String.fromCharCode(97 + idx)})`)
        assert.equal(item.tallyPlan, true)
        assert([1, 2, 4].includes(demandSpan(cardType, item)))

        if (item.variant === 'readTally' || item.variant === 'drawTally') {
          assert(Number.isInteger(item.count) && item.count >= 4 && item.count <= 19)
          assert(formatTallyText(item.count).length > 0)
        } else if (item.variant === 'tallyCompare') {
          assert.equal(item.rows.length, 2)
          const [a, b] = item.rows.map(r => r.count)
          const expected = item.questionText.includes('zusammen') ? a + b : a - b
          assert.equal(item.answerNumber, expected)
          assert(expected >= 1 && expected <= 20)
        } else if (item.variant === 'tallyClaim') {
          assert.notEqual(item.claimedCount, item.count)
          assert.equal(item.answerNumber, item.count)
        } else if (item.variant === 'completeTally') {
          assert.equal(item.startCount + item.missingCount, item.count)
          assert(item.missingCount >= 1 && item.count <= 20)
        } else if (item.variant === 'ownSurvey') {
          assert.equal(item.rows.reduce((s, r) => s + r.count, 0), item.surveyTotal)
        } else if (item.variant === 'countShapesTally') {
          for (const row of item.rows) {
            const actual = item.shapes.filter(s => s === row.shape).length
            assert.equal(row.count, actual)
            assert(actual >= 1)
          }
        } else if (item.variant === 'evaluateTable') {
          const total = item.rows.reduce((s, r) => s + r.count, 0)
          const maxRow = item.rows.reduce((best, r) => (r.count > best.count ? r : best), item.rows[0])
          assert.equal(item.answerNumber, total)
          assert.equal(item.answerLabel, maxRow.label)
        } else if (item.variant === 'drawBoxFromTally') {
          const total = item.rows.reduce((s, r) => s + r.count, 0)
          assert.equal(item.answerNumber, total)
          assert.equal(item.shapes.length, total)
        }
      })
    }
  }
}

console.log(`PASS time & tally AB I–III plans: ${timeChecked} time entries + ${tallyChecked} tally entries independently verified across all 6 cards`)
