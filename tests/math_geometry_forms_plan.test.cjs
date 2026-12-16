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
const { GEOMETRY_FORMS_PLAN_TYPES, mirrorGridPoint } = require('../lib/generators/mathe/geometryFormsPlans.ts')
const { demandSpan, mathTaskDemandLevel } = require('../lib/mathTaskDemandPlan.ts')

function distSq(a, b) {
  return (a.x - b.x) ** 2 + (a.y - b.y) ** 2
}

function dot(a, b, c) {
  return (a.x - b.x) * (c.x - b.x) + (a.y - b.y) * (c.y - b.y)
}

function verifyPolygon(target, pts) {
  for (const pt of pts) {
    assert(Number.isInteger(pt.x) && pt.x >= 0 && pt.x <= 4, `Invalid x=${pt.x}`)
    assert(Number.isInteger(pt.y) && pt.y >= 0 && pt.y <= 4, `Invalid y=${pt.y}`)
  }
  if (target === 'Dreieck') {
    assert.equal(pts.length, 3, 'Triangle must have 3 vertices')
    const area2 = Math.abs(
      pts[0].x * (pts[1].y - pts[2].y) +
        pts[1].x * (pts[2].y - pts[0].y) +
        pts[2].x * (pts[0].y - pts[1].y)
    )
    assert(area2 > 0, 'Triangle must be non-degenerate')
    return
  }
  assert.equal(pts.length, 4, `${target} must have 4 vertices`)
  const sides = [0, 1, 2, 3].map(i => distSq(pts[i], pts[(i + 1) % 4]))
  for (let i = 0; i < 4; i++) {
    assert(sides[i] > 0, 'Side must have positive length')
    assert.equal(dot(pts[(i + 3) % 4], pts[i], pts[(i + 1) % 4]) || 0, 0, `${target} must have right angles`)
  }
  assert.equal(sides[0], sides[2], 'Opposite sides equal')
  assert.equal(sides[1], sides[3], 'Opposite sides equal')
  if (target === 'Quadrat') {
    assert.equal(sides[0], sides[1], 'Square must have 4 equal sides')
  } else if (target === 'Rechteck') {
    assert.notEqual(sides[0], sides[1], 'Rectangle must have unequal adjacent sides for Grade 1 clarity')
  }
}

function verifyPatternRule(patternType, seq8) {
  assert.equal(seq8.length, 8)
  if (patternType === 'ABAB') {
    const [A, B] = seq8
    assert.notEqual(A, B)
    assert.deepEqual(seq8, [A, B, A, B, A, B, A, B])
  } else if (patternType === 'AABB') {
    const [A, , B] = seq8
    assert.notEqual(A, B)
    assert.deepEqual(seq8, [A, A, B, B, A, A, B, B])
  } else if (patternType === 'ABC') {
    const [A, B, C] = seq8
    assert.equal(new Set([A, B, C]).size, 3)
    assert.deepEqual(seq8, [A, B, C, A, B, C, A, B])
  } else if (patternType === 'ABB') {
    const [A, B] = seq8
    assert.notEqual(A, B)
    assert.deepEqual(seq8, [A, B, B, A, B, B, A, B])
  } else {
    assert.fail(`Unknown patternType ${patternType}`)
  }
}

const plans = [
  ['AB_I', 'AB_II', 'AB_III'],
  ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II'], // Kurzübung
  ['AB_I', 'AB_I', 'AB_II', 'AB_II', 'AB_III', 'AB_III'],
]

let checkedItems = 0
for (const cardType of GEOMETRY_FORMS_PLAN_TYPES) {
  for (const plan of plans) {
    for (let round = 0; round < 20; round++) {
      const sheet = generateUniversalMathArbeitsblatt({
        grade: 1,
        thema: 'k1_geometrie_formen',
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
        assert.equal(item.geometryFormsPlan, true)
        assert(!/rote\s+linie/i.test(`${item.prompt} ${item.solution}`), 'Must not rely on color-only "rote Linie" cue')
        assert([1, 2, 4].includes(demandSpan(cardType, item)))

        if (item.variant === 'countBox') {
          assert(item.miniShapes.length >= 4 && item.miniShapes.length <= 12)
          assert.equal(item.targets.length, 2)
          for (const target of item.targets) {
            const actual = item.miniShapes.filter(s => s.shape === target.shape).length
            assert.equal(target.count, actual, 'Independent count must match target.count')
            assert(actual >= 1)
          }
        } else if (item.variant === 'oddShapeOut') {
          assert.equal(item.compareShapes.length, 4)
          const odd = item.compareShapes[item.oddIndex]
          if (item.prompt.includes('keine Ecken')) assert.equal(odd, 'circle')
          if (item.prompt.includes('genau 3 Ecken')) assert.equal(odd, 'triangle')
        } else if (item.variant === 'patternContinue' || item.variant === 'patternCore') {
          const full8 = [...item.patternData.sequence, ...item.patternData.solution]
          verifyPatternRule(item.patternData.patternType, full8)
        } else if (item.variant === 'patternError') {
          const broken = [...item.patternData.sequence]
          assert.notEqual(broken[item.errorIndex], item.errorCorrectedShape, 'Broken slot must differ from expected shape')
          broken[item.errorIndex] = item.errorCorrectedShape
          verifyPatternRule(item.patternData.patternType, [...broken, ...item.patternData.solution])
        } else if (item.variant === 'ownPattern') {
          assert.equal(item.ownPatternStart.length, 2)
          assert.notEqual(item.ownPatternStart[0], item.ownPatternStart[1])
        } else if (item.variant === 'gridDraw') {
          verifyPolygon(item.gridTarget, item.solutionGridPoints)
        } else if (item.variant === 'gridComplete') {
          verifyPolygon(item.gridTarget, item.solutionGridPoints)
          assert(item.givenGridPoints.length >= 2)
          for (const pt of item.givenGridPoints) {
            assert(
              item.solutionGridPoints.some(s => s.x === pt.x && s.y === pt.y),
              'Given partial points must belong to solution polygon'
            )
          }
        } else if (item.variant === 'gridTwoFigures') {
          verifyPolygon(item.gridTarget, item.solutionGridPoints)
          verifyPolygon(item.gridTarget, item.secondSolutionGridPoints)
          assert.notDeepEqual(item.solutionGridPoints, item.secondSolutionGridPoints)
        } else if (item.variant === 'mirrorDraw' || item.variant === 'mirrorCheck') {
          assert(item.givenGridPoints.length >= 3)
          for (const pt of item.givenGridPoints) {
            assert(pt.x >= 0 && pt.x <= 2 && pt.y >= 0 && pt.y <= 4, 'Left mirror points must stay in left half')
          }
          assert.deepEqual(item.solutionGridPoints, item.givenGridPoints.map(mirrorGridPoint))
          if (item.variant === 'mirrorCheck') {
            assert.equal(item.proposedGridPoints.length, item.solutionGridPoints.length)
            let diffs = 0
            item.proposedGridPoints.forEach((pt, i) => {
              assert(pt.x >= 3 && pt.x <= 5 && pt.y >= 0 && pt.y <= 4, 'Proposed right points must stay in right half')
              if (pt.x !== item.solutionGridPoints[i].x || pt.y !== item.solutionGridPoints[i].y) diffs++
            })
            assert.equal(diffs, 1, 'Mirror error check must have exactly 1 faulty vertex')
          }
        } else if (item.variant === 'ownMirror') {
          assert.deepEqual(item.solutionGridPoints, item.secondSolutionGridPoints.map(mirrorGridPoint))
        }
      })
    }
  }
}

console.log(`PASS geometry forms AB I–III plans: ${checkedItems} independently verified workbook entries across all 4 cards (counting, patterns, dot-grid figures, mirror symmetry)`)

// Verify polish contracts: distinct mirror shapes in 1/1/1 mix & fullWidth lone counting box (paired in Kurzübung).
for (let r = 0; r < 10; r++) {
  const mirrorMix = generateUniversalMathArbeitsblatt({
    grade: 1,
    thema: 'k1_geometrie_formen',
    selectedTaskTypes: ['punktgitter_spiegeln'],
    taskDemandPlans: { punktgitter_spiegeln: ['AB_I', 'AB_II', 'AB_III'] },
  }).tasks[0].items
  const sigs = mirrorMix.map(it => JSON.stringify(it.solutionGridPoints))
  assert.equal(new Set(sigs).size, 3, '1/1/1 mirror tasks must use 3 distinct base figures')

  const loneCount = generateUniversalMathArbeitsblatt({
    grade: 1,
    thema: 'k1_geometrie_formen',
    selectedTaskTypes: ['geometrie_formen_zaehlen'],
    taskDemandPlans: { geometrie_formen_zaehlen: ['AB_I', 'AB_II', 'AB_III'] },
  }).tasks[0].items
  assert.equal(demandSpan('geometrie_formen_zaehlen', loneCount[0]), 4, 'Lone AB_I counting box spans full width')

  const shortCount = generateUniversalMathArbeitsblatt({
    grade: 1,
    thema: 'k1_geometrie_formen',
    selectedTaskTypes: ['geometrie_formen_zaehlen'],
    taskDemandPlans: { geometrie_formen_zaehlen: ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II'] },
  }).tasks[0].items
  for (let k = 0; k < 4; k++) {
    assert.equal(demandSpan('geometrie_formen_zaehlen', shortCount[k]), 2, 'Paired AB_I counting boxes stay 2-column')
  }
}
console.log('PASS geometry polish: distinct mirror figures across AB I-III and balanced lone/paired counting box widths')
