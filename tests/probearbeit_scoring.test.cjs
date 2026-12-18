require('./hsu_curriculum.test.cjs')
const assert = require('node:assert/strict')
const {
  estimateTaskPoints,
  computeWorksheetTotalPoints,
  buildBavarianGradeScale,
} = require('../lib/probearbeitScoring.ts')

assert.equal(estimateTaskPoints({ id: 1, title: 'Kopfrechnen', type: 'kopfrechnen', instruction: '', items: [1, 2, 3, 4] }), 4)
assert.equal(estimateTaskPoints({ id: 2, title: 'Rechenhäuser', type: 'rechenhaeuser', instruction: '', items: [1, 2, 3] }), 6)
assert.equal(estimateTaskPoints({ id: 3, title: 'Rechenhäuser (Fortsetzung)', type: 'rechenhaeuser', instruction: '', items: [1, 2] }), 0)

const total = computeWorksheetTotalPoints([
  { id: 1, title: 'Kopfrechnen', type: 'kopfrechnen', instruction: '', items: [1, 2, 3, 4, 5, 6] },
  { id: 2, title: 'Sachaufgaben', type: 'sachaufgaben', instruction: '', items: [1, 2, 3] },
  { id: 3, title: 'Sachaufgaben (Fortsetzung)', type: 'sachaufgaben', instruction: '', items: [1] },
])
assert.equal(total, 12)

const scale = buildBavarianGradeScale(20)
assert.equal(scale.length, 6)
assert.equal(scale[0].note, 1)
assert.equal(scale[0].maxPoints, 20)
assert.equal(scale[5].note, 6)
assert.equal(scale[5].minPoints, 0)
for (let i = 0; i < 5; i++) {
  assert.ok(scale[i].minPoints >= scale[i + 1].maxPoints, 'Grade bands are monotonically descending')
}

console.log('PASS probearbeit_scoring (per-task points, continuation dedup, Bavarian 1-6 grade scale)')
