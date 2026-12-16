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
const { GEOMETRY_SPACE_PLAN_TYPES, stepNumberedGrid } = require('../lib/generators/mathe/geometrySpacePlans.ts')
const { demandSpan, mathTaskDemandLevel } = require('../lib/mathTaskDemandPlan.ts')

function directionFromCenter(row, col) {
  if (row === 0 && col === 1) return 'oben'
  if (row === 2 && col === 1) return 'unten'
  if (row === 1 && col === 0) return 'links'
  if (row === 1 && col === 2) return 'rechts'
  return 'other'
}

const plans = [
  ['AB_I', 'AB_II', 'AB_III'],
  ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II'], // Kurzübung
  ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III', 'AB_III'],
]

let checkedItems = 0
for (const cardType of GEOMETRY_SPACE_PLAN_TYPES) {
  for (const plan of plans) {
    for (let round = 0; round < 20; round++) {
      const sheet = generateUniversalMathArbeitsblatt({
        grade: 1,
        thema: 'k1_geometrie_lage',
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
        assert.equal(item.geometrySpacePlan, true)
        assert([1, 2, 4].includes(demandSpan(cardType, item)))

        if (item.variant === 'gridLocate') {
          const bySymbol = new Map(item.gridSymbols.map(s => [s.symbol, s]))
          assert.equal(bySymbol.get('star').row, 1)
          assert.equal(bySymbol.get('star').col, 1)
          assert.equal(item.orientQuestions.length, 2)
          for (const q of item.orientQuestions) {
            const placed = bySymbol.get(q.symbol)
            assert(placed, 'Question symbol must be placed in grid')
            assert.equal(q.answerDirection, directionFromCenter(placed.row, placed.col))
          }
        } else if (item.variant === 'gridClaim') {
          const placed = item.gridSymbols.find(s => s.symbol === item.claimSymbol)
          assert(placed)
          assert.equal(item.actualDirection, directionFromCenter(placed.row, placed.col))
          assert.notEqual(item.claimedDirection, item.actualDirection, 'Claim must genuinely be false to correct')
        } else if (item.variant === 'arrowCount') {
          assert(item.arrows.length >= 5 && item.arrows.length <= 12)
          assert.equal(item.arrowTargets.length, 2)
          for (const target of item.arrowTargets) {
            const actual = item.arrows.filter(d => d === target.direction).length
            assert.equal(target.count, actual)
            assert(actual >= 1)
          }
        } else if (item.variant === 'arrowPath') {
          let cur = item.pathStart
          const visited = [cur]
          for (const step of item.pathSteps) {
            cur = stepNumberedGrid(cur, step)
            visited.push(cur)
          }
          assert.equal(cur, item.pathEnd)
          assert.deepEqual(visited, item.pathVisited)
        } else if (item.variant === 'ownArrowPaths') {
          const [w1, w2] = item.altPathSteps
          assert.notDeepEqual(w1, w2, 'Two routes must differ')
          for (const way of [w1, w2]) {
            let cur = item.pathStart
            for (const step of way) cur = stepNumberedGrid(cur, step)
            assert.equal(cur, item.pathEnd)
          }
          let back = item.pathEnd
          for (const step of item.reversePathSteps) back = stepNumberedGrid(back, step)
          assert.equal(back, item.pathStart, 'Reverse route must return to start cell')
        } else if (item.variant === 'drawCardinal' || item.variant === 'drawCorners') {
          assert.equal(item.drawInstructions.length, 2)
          const seen = new Set(['1-1'])
          for (const inst of item.drawInstructions) {
            assert(inst.row >= 0 && inst.row <= 2 && inst.col >= 0 && inst.col <= 2)
            const key = `${inst.row}-${inst.col}`
            assert(!seen.has(key), 'Drawing instructions must not collide with center or each other')
            seen.add(key)
          }
        }
      })
    }
  }
}

// Verify balanced fullWidth on lone cards and 2-col pairing on Kurzübung.
const loneOrient = generateUniversalMathArbeitsblatt({
  grade: 1,
  thema: 'k1_geometrie_lage',
  selectedTaskTypes: ['raum_gitter_orientierung'],
  taskDemandPlans: { raum_gitter_orientierung: ['AB_I', 'AB_II', 'AB_III'] },
}).tasks[0].items
assert.equal(demandSpan('raum_gitter_orientierung', loneOrient[0]), 4)

const shortArrow = generateUniversalMathArbeitsblatt({
  grade: 1,
  thema: 'k1_geometrie_lage',
  selectedTaskTypes: ['raum_pfeile_zaehlen'],
  taskDemandPlans: { raum_pfeile_zaehlen: ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II'] },
}).tasks[0].items
for (let k = 0; k < 4; k++) assert.equal(demandSpan('raum_pfeile_zaehlen', shortArrow[k]), 2)
assert.equal(demandSpan('raum_pfeile_zaehlen', shortArrow[4]), 4, 'Lone 5th card in Kurzübung expands to full width')

console.log(`PASS geometry space AB I–III plans: ${checkedItems} independently verified workbook entries across all 3 cards (3x3 orientation, arrows & paths, drawing by instruction)`)
