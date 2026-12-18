require('./deutsch_ui_routing.test.cjs')
const assert = require('node:assert/strict')
const { getDeutschThemen, DEUTSCH_KEY_TO_LABEL_MAP } = require('../lib/curriculum/deutsch/deutsch.ts')
const { generateDeutschAusbauTask } = require('../lib/generators/deutsch/deutschAusbauGenerator.ts')
const { isGrade1IllustratedTaskType } = require('../lib/mathe/grade1IllustrationCatalog.ts')
const { usesMeasuredWorksheetLayout } = require('../lib/mathWorksheetPagination.ts')

const newModules = [
  { grade: 2, topicId: 'k2_de_woerterbuch_abc', type: 'woerterbuch_abc_k2' },
  { grade: 3, topicId: 'k3_de_rechtschreib_strategien', type: 'rechtschreib_strategien_3' },
  { grade: 3, topicId: 'k3_de_aufsatz_vorgang', type: 'aufsatz_vorgang_3' },
  { grade: 3, topicId: 'k3_de_literatur_gedicht', type: 'literatur_gedicht_3' },
  { grade: 3, topicId: 'k3_de_text_ueberarbeiten', type: 'text_ueberarbeiten_3' },
  { grade: 4, topicId: 'k4_de_aufsatz_brief', type: 'aufsatz_brief_4' },
  { grade: 4, topicId: 'k4_de_woerterbuch_profi', type: 'woerterbuch_profi_4' },
  { grade: 4, topicId: 'k4_de_literatur_maerchen', type: 'literatur_maerchen_4' },
]

for (const mod of newModules) {
  const topics = getDeutschThemen(mod.grade)
  assert.ok(topics.some(t => t.id === mod.topicId), `Topic ${mod.topicId} must exist in K${mod.grade}`)
  assert.ok(DEUTSCH_KEY_TO_LABEL_MAP[mod.type], `Label for ${mod.type} must exist`)
  assert.equal(isGrade1IllustratedTaskType(mod.type), true, `${mod.type} must support MOSS Objektstil`)

  const task = generateDeutschAusbauTask(mod.type, 6, 0)
  assert.equal(task.items.length, 6)
  assert.equal(task.solutionItems.length, 6)
  assert.equal(usesMeasuredWorksheetLayout({ fach: 'Deutsch' }, [task]), true, `${mod.type} must use measured A4 layout`)

  const levels = new Set(task.items.map(i => i.demandLevel))
  assert.deepEqual([...levels].sort(), ['AB I', 'AB II', 'AB III'], `${mod.type} must cover AB I, AB II, AB III`)
  for (const item of task.items) {
    assert.ok(item.prompt && item.prompt.length >= 10)
    assert.ok(item.answer && item.answer.length >= 2)
  }
}

console.log('PASS Deutsch Vollausbau (5 LehrplanPLUS K2-K4 modules, AB I-III levels, A4 pagination & MOSS Objektstil)')
