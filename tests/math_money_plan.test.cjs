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
const { MONEY_PLAN_TYPES, isValidMoneyDenomination } = require('../lib/generators/mathe/moneyPlans.ts')
const { demandSpan, mathTaskDemandLevel } = require('../lib/mathTaskDemandPlan.ts')

const sum = arr => arr.reduce((a, b) => a + b, 0)

const plans = [
  ['AB_I', 'AB_II', 'AB_III'],
  ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II'], // Kurzübung
  ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III', 'AB_III'],
]

let checkedItems = 0
for (const cardType of MONEY_PLAN_TYPES) {
  for (const plan of plans) {
    for (let round = 0; round < 20; round++) {
      const sheet = generateUniversalMathArbeitsblatt({
        grade: 1,
        thema: 'k1_geld',
        selectedTaskTypes: [cardType],
        taskDemandPlans: { [cardType]: plan },
      })
      assert.equal(sheet.tasks.length, 1)
      const task = sheet.tasks[0]
      assert.equal(task.type, cardType)
      assert.equal(task.items.length, plan.length)
      assert.equal(task.solutionItems.length, plan.length)
      assert.deepEqual(task.items.map(mathTaskDemandLevel), plan)

      task.items.forEach((item, idx) => {
        checkedItems++
        assert.equal(item.prefix, `${String.fromCharCode(97 + idx)})`)
        assert.equal(item.moneyPlan, true)
        assert(['€', 'ct'].includes(item.unit))
        assert([1, 2, 4].includes(demandSpan(cardType, item)))
        // Strict single-unit rule per item (never mix € and ct)
        const otherUnit = item.unit === '€' ? /\bct\b/ : /€/
        assert(!otherUnit.test(item.prompt), `Mixed units in prompt: ${item.prompt}`)
        assert(!otherUnit.test(item.solution), `Mixed units in solution: ${item.solution}`)

        if (item.variant === 'countPieces') {
          assert(item.denominations.every(isValidMoneyDenomination))
          assert.equal(sum(item.denominations), item.total)
          assert(item.total >= 1 && item.total <= 20)
        } else if (item.variant === 'payExact') {
          assert(item.trayPieces.every(isValidMoneyDenomination))
          assert(sum(item.trayPieces) > item.targetAmount, 'Tray must require selection')
          const chosenSum = sum(item.selectedIndices.map(i => item.trayPieces[i]))
          assert.equal(chosenSum, item.targetAmount)
          assert(item.targetAmount >= 1 && item.targetAmount <= 20)
        } else if (item.variant === 'twoWays') {
          assert(item.exampleWay1.every(isValidMoneyDenomination))
          assert(item.exampleWay2.every(isValidMoneyDenomination))
          assert.equal(sum(item.exampleWay1), item.targetAmount)
          assert.equal(sum(item.exampleWay2), item.targetAmount)
          assert.notDeepEqual(item.exampleWay1, item.exampleWay2)
        } else if (item.variant === 'moneyCalc') {
          const expected = item.op === '+' ? item.num1 + item.num2 : item.num1 - item.num2
          assert.equal(item.result, expected)
          assert(item.num1 >= 1 && item.num1 <= 20 && item.num2 >= 1 && item.num2 <= 20)
          assert(item.result >= 1 && item.result <= 20)
        } else if (item.variant === 'makeChange') {
          assert(item.paidPieces.every(isValidMoneyDenomination))
          assert.equal(sum(item.paidPieces), item.paidTotal)
          assert.equal(item.paidTotal - item.itemPrice, item.change)
          assert(item.change >= 1 && item.paidTotal <= 20)
        } else if (item.variant === 'budgetShop') {
          assert(item.budget >= 1 && item.budget <= 20)
          assert(item.shopItems.length >= 4)
          assert(item.shopItems[0].price + item.shopItems[1].price <= item.budget)
        } else if (item.variant === 'compareAmounts') {
          const expectedOp = item.leftVal < item.rightVal ? '<' : item.leftVal > item.rightVal ? '>' : '='
          assert.equal(item.operator, expectedOp)
          if (item.leftPieces) assert.equal(sum(item.leftPieces), item.leftVal)
          if (item.rightPieces) assert.equal(sum(item.rightPieces), item.rightVal)
        } else if (item.variant === 'whoHasMore') {
          assert(item.leftPieces.every(isValidMoneyDenomination))
          assert(item.rightPieces.every(isValidMoneyDenomination))
          assert.equal(sum(item.leftPieces), item.leftVal)
          assert.equal(sum(item.rightPieces), item.rightVal)
          const expectedWinner = item.leftVal > item.rightVal ? 'A' : item.rightVal > item.leftVal ? 'B' : 'gleich'
          assert.equal(item.winner, expectedWinner)
        } else if (item.variant === 'orderPouches') {
          assert.equal(item.pouches.length, 3)
          for (const pouch of item.pouches) {
            assert(pouch.pieces.every(isValidMoneyDenomination))
            assert.equal(sum(pouch.pieces), pouch.total)
            assert(pouch.total >= 1 && pouch.total <= 20)
          }
          assert.deepEqual(
            item.orderedTotals,
            [...item.pouches.map(p => p.total)].sort((a, b) => a - b)
          )
          assert(item.orderedTotals[0] < item.orderedTotals[1] && item.orderedTotals[1] < item.orderedTotals[2])
        }
      })
    }
  }
}

console.log(`PASS money AB I–III plans: ${checkedItems} independently verified workbook entries across all 3 cards (counting/paying, arithmetic/change/shop, comparing/ordering up to 20)`)
