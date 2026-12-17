require('./hsu_curriculum.test.cjs')
const assert = require('node:assert/strict')
const { HSU_TOPICS, getHsuTopics, HSU_LABELS } = require('../lib/curriculum/sachunterricht/hsu.ts')
const { generateHsuArbeitsblatt } = require('../lib/generators/sachunterricht/hsuGenerator.ts')
const { isGrade1IllustratedTaskType } = require('../lib/mathe/grade1IllustrationCatalog.ts')

// 1. All 11 HSU topics registered across K1-2 and K3-4
assert.equal(HSU_TOPICS.length, 11, 'Expected 11 LehrplanPLUS HSU topics')
assert.equal(getHsuTopics(1).length, 6, 'Expected 6 HSU topics in K1-2')
assert.equal(getHsuTopics(3).length, 7, 'Expected 7 HSU topics in K3-4 (incl. K1-4 Beschriftung)')

const newZuordnungIds = ['jahreszeiten12', 'ernaehrung12']
for (const topicId of newZuordnungIds) {
  const topic = HSU_TOPICS.find(t => t.id === topicId)
  assert.ok(topic, `Topic ${topicId} must exist`)
  assert.deepEqual(topic.grades, [1, 2])
  const label = HSU_LABELS.hsu_zuordnung
  const sheet = generateHsuArbeitsblatt({
    grade: 1,
    thema: topicId,
    selectedTaskTypes: [label],
    taskCounts: { [label]: 6 },
    seed: 42,
  })
  assert.equal(sheet.tasks.length, 1)
  assert.equal(sheet.tasks[0].type, 'hsu_zuordnung')
  assert.equal(sheet.tasks[0].items.length, 6)
  assert.equal(sheet.tasks[0].solutionItems.length, 6)
  for (let i = 0; i < sheet.tasks[0].items.length; i++) {
    const item = sheet.tasks[0].items[i]
    const sol = sheet.tasks[0].solutionItems[i]
    assert.equal(item.categories.length, 2, `${topicId}: 2 categories`)
    assert.ok(item.entries.length >= 4, `${topicId}: >=4 entries`)
    assert.equal(sol.answers.length, item.entries.length, `${topicId}: solution covers all entries`)
  }
}

const newQuizIds = [
  { id: 'sinne12', grade: 2, grades: [1, 2] },
  { id: 'wasser34', grade: 3, grades: [3, 4] },
  { id: 'verkehr34', grade: 4, grades: [3, 4] },
  { id: 'bayern34', grade: 4, grades: [3, 4] },
]
for (const { id, grade, grades } of newQuizIds) {
  const topic = HSU_TOPICS.find(t => t.id === id)
  assert.ok(topic, `Topic ${id} must exist`)
  assert.deepEqual(topic.grades, grades)
  const label = HSU_LABELS.hsu_quiz
  const sheet = generateHsuArbeitsblatt({
    grade,
    thema: id,
    selectedTaskTypes: [label],
    taskCounts: { [label]: 6 },
    seed: 101,
  })
  assert.equal(sheet.tasks.length, 1)
  assert.equal(sheet.tasks[0].type, 'hsu_quiz')
  assert.equal(sheet.tasks[0].items.length, 6)
  assert.equal(sheet.tasks[0].solutionItems.length, 6)
  for (let i = 0; i < sheet.tasks[0].items.length; i++) {
    const q = sheet.tasks[0].items[i]
    const sol = sheet.tasks[0].solutionItems[i]
    assert.ok(q.question && q.question.endsWith('?'), `${id}: question must end with ?`)
    assert.equal(q.options.length, 3, `${id}: 3 MC options`)
    assert.ok(q.options.some(o => o.id === sol.correctId), `${id}: correctId matches option`)
    assert.ok(sol.explanation && sol.explanation.length >= 10, `${id}: explanation present`)
  }
}

// 2. All 4 HSU task types registered for MOSS Objektstil
for (const type of ['hsu_zuordnung', 'hsu_beschriftung', 'hsu_quiz', 'hsu_zeitstrahl']) {
  assert.equal(isGrade1IllustratedTaskType(type), true, `${type} must support Objektstil`)
}

console.log('PASS HSU expanded topics (11 LehrplanPLUS topics, 6 new sets, MOSS Objektstil)')
