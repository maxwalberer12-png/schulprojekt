require('./hsu_curriculum.test.cjs')
const assert = require('node:assert/strict')
const { HSU_TOPICS, HSU_BEREICHE, getHsuTopics, HSU_LABELS } = require('../lib/curriculum/sachunterricht/hsu.ts')
const { generateHsuArbeitsblatt } = require('../lib/generators/sachunterricht/hsuGenerator.ts')
const { isGrade1IllustratedTaskType } = require('../lib/mathe/grade1IllustrationCatalog.ts')

// 1. All 21 HSU topics cover ALL 6 official LehrplanPLUS Bayern learning areas!
assert.equal(HSU_TOPICS.length, 21, 'Expected 21 LehrplanPLUS HSU topics')
for (const bereich of HSU_BEREICHE) {
  const areaTopics = HSU_TOPICS.filter(t => t.area === bereich.id)
  assert.ok(areaTopics.length >= 2, `Lernbereich ${bereich.id} (${bereich.label}) must have >=2 topics`)
}
assert.equal(getHsuTopics(1).length, 10, 'Expected 10 HSU topics in K1-2')
assert.equal(getHsuTopics(3).length, 13, 'Expected 13 HSU topics in K3-4')

// 2. Test all Zuordnung topics (both K1-2 and K3-4 umwelt34)
for (const { id, grade } of [
  { id: 'jahreszeiten12', grade: 1 },
  { id: 'ernaehrung12', grade: 2 },
  { id: 'regeln12', grade: 1 },
  { id: 'umwelt34', grade: 3 },
]) {
  const label = HSU_LABELS.hsu_zuordnung
  const sheet = generateHsuArbeitsblatt({ grade, thema: id, selectedTaskTypes: [label], taskCounts: { [label]: 6 }, seed: 42 })
  assert.equal(sheet.tasks[0].type, 'hsu_zuordnung')
  assert.equal(sheet.tasks[0].items.length, 6)
  for (let i = 0; i < 6; i++) {
    assert.equal(sheet.tasks[0].items[i].categories.length, 2)
    assert.equal(sheet.tasks[0].solutionItems[i].answers.length, sheet.tasks[0].items[i].entries.length)
  }
}

// 3. Test all new Quiz topics across all 6 areas
for (const { id, grade } of [
  { id: 'sinne12', grade: 2 },
  { id: 'zaehne12', grade: 1 },
  { id: 'kalender12', grade: 2 },
  { id: 'schulweg12', grade: 1 },
  { id: 'kinderrechte34', grade: 4 },
  { id: 'wald_wiese34', grade: 3 },
  { id: 'wasser34', grade: 3 },
  { id: 'verkehr34', grade: 4 },
  { id: 'bayern34', grade: 4 },
  { id: 'karte_kompass34', grade: 4 },
  { id: 'strom_magnet34', grade: 4 },
  { id: 'feuer34', grade: 3 },
]) {
  const label = HSU_LABELS.hsu_quiz
  const sheet = generateHsuArbeitsblatt({ grade, thema: id, selectedTaskTypes: [label], taskCounts: { [label]: 6 }, seed: 101 })
  assert.equal(sheet.tasks[0].type, 'hsu_quiz')
  assert.equal(sheet.tasks[0].items.length, 6)
  for (let i = 0; i < 6; i++) {
    const q = sheet.tasks[0].items[i]
    const sol = sheet.tasks[0].solutionItems[i]
    assert.ok(q.question.endsWith('?'), `${id}: question ends with ?`)
    assert.equal(q.options.length, 3, `${id}: 3 MC options`)
    assert.ok(q.options.some(o => o.id === sol.correctId), `${id}: valid correctId`)
    assert.ok(sol.explanation.length >= 10, `${id}: explanation present`)
  }
}

// 4. Test all 14 Lueckentext topics
const lueckenTopics = HSU_TOPICS.filter(t => t.types.includes('hsu_lueckentext'))
assert.equal(lueckenTopics.length, 14, 'Expected 14 HSU topics with Sachtext-Lueckentext')
for (const t of lueckenTopics) {
  const grade = t.grades[0]
  const label = HSU_LABELS.hsu_lueckentext
  const sheet = generateHsuArbeitsblatt({ grade, thema: t.id, selectedTaskTypes: [label], taskCounts: { [label]: 6 }, seed: 7 })
  assert.equal(sheet.tasks[0].type, 'hsu_lueckentext')
  assert.equal(sheet.tasks[0].items.length, 6)
  assert.equal(sheet.tasks[0].solutionItems.length, 6)
  const wordBank = sheet.tasks[0].items[0].wordBank
  assert.equal(wordBank.length, 6, `${t.id}: 6 wordBank entries`)
  for (const sol of sheet.tasks[0].solutionItems) {
    assert.ok(wordBank.includes(sol.answer), `${t.id}: answer "${sol.answer}" in wordBank`)
  }
}

// 5. All 4 new SVG Fach-Schaubilder (wasserkreislauf, fahrrad, wald, stromkreis) generate valid targets & solutions
for (const { id, diagram, minTargets } of [
  { id: 'wasser34', diagram: 'wasserkreislauf', minTargets: 6 },
  { id: 'verkehr34', diagram: 'fahrrad', minTargets: 6 },
  { id: 'wald_wiese34', diagram: 'wald', minTargets: 5 },
  { id: 'strom_magnet34', diagram: 'stromkreis', minTargets: 4 },
]) {
  const label = HSU_LABELS.hsu_beschriftung
  const sheet = generateHsuArbeitsblatt({ grade: 4, thema: id, selectedTaskTypes: [label], taskCounts: { [label]: 1 }, seed: 5 })
  assert.equal(sheet.tasks[0].type, 'hsu_beschriftung')
  assert.equal(sheet.tasks[0].items[0].diagram, diagram)
  assert.equal(sheet.tasks[0].items[0].targets.length, minTargets)
  assert.equal(sheet.tasks[0].solutionItems[0].answers.length, minTargets)
}

// 6. All 5 HSU task types registered for MOSS Objektstil
for (const type of ['hsu_zuordnung', 'hsu_beschriftung', 'hsu_quiz', 'hsu_zeitstrahl', 'hsu_lueckentext']) {
  assert.equal(isGrade1IllustratedTaskType(type), true, `${type} must support Objektstil`)
}

console.log('PASS HSU Vollausbau (21 LehrplanPLUS topics, 6 areas, 6 SVG Fach-Schaubilder, 14 Lueckentexte, MOSS Objektstil)')
