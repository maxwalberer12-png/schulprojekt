const fs = require('node:fs')
const path = require('node:path')
const ts = require('typescript')

// Use the same TypeScript installation as the project. Only load catalog data.
const previous = require.extensions['.ts']
require.extensions['.ts'] = (mod, filename) => mod._compile(ts.transpileModule(
  fs.readFileSync(filename, 'utf8'),
  { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }
).outputText, filename)
const { MATH_TASK_REGISTRY } = require('../lib/curriculum/mathe/mathTaskRegistry.ts')
const { MATH_COMPETENCIES } = require('../lib/curriculum/mathe/mathCompetencies.ts')
if (previous) require.extensions['.ts'] = previous
else delete require.extensions['.ts']

function report(registry = MATH_TASK_REGISTRY) {
  const topics = registry.map(topic => {
    const cards = topic.cards.filter(c => !c.legacyOnly)
    return {
      id: topic.id, grade: topic.grade, title: topic.title, cards,
      individual: cards.filter(c => c.individual).length,
      blocks: cards.filter(c => c.blockLabel).length,
      legacy: topic.cards.filter(c => c.legacyOnly).map(c => c.type),
    }
  })
  const grades = [1, 2, 3, 4].map(grade => {
    const rows = topics.filter(t => t.grade === grade)
    return { grade, topics: rows.length, cards: rows.flatMap(t => t.cards).length,
      individual: rows.reduce((sum, t) => sum + t.individual, 0),
      blockTopics: rows.filter(t => t.blocks).length }
  })
  const competencies = Object.entries(MATH_COMPETENCIES).map(([ref, label]) => ({
    ref, label, cards: topics.flatMap(t => t.cards.filter(c => c.competencies.includes(ref))
      .map(c => ({ topic: t.id, type: c.type, review: c.review }))),
  }))
  return { scope: 'Katalogzuordnungen für neue Blätter. Keine Fach-, UI- oder PDF-Freigabe.', grades, topics, competencies }
}

if (require.main === module) {
  const data = report()
  const dir = path.resolve(__dirname, '../output/math')
  fs.mkdirSync(dir, { recursive: true })
  const lines = ['# Mathematik – Katalogstand', '', data.scope, '',
    '| Klasse | Themen | Karten | Karten mit AB-Einzelwahl | Themen mit AB-Block |',
    '|---|---:|---:|---:|---:|',
    ...data.grades.map(g => `| ${g.grade} | ${g.topics} | ${g.cards} | ${g.individual} | ${g.blockTopics} |`),
    '', '## Kompetenzen ohne sichtbare Karte', '',
    ...data.competencies.filter(c => !c.cards.length).map(c => '- ' + c.ref + ' ' + c.label),
    '', '## Themen und Karten', '', 'Einzelwahl und Blockwahl sind getrennte Funktionen. Der Strich kennzeichnet Karten ohne diese Auswahl. Die Referenzen sind lokale Prüfziele.', '']
  for (const t of data.topics) {
    lines.push(`### Klasse ${t.grade} · ${t.title}`, '', '| Karte | AB-Auswahl | Kompetenzbezug |', '|---|---|---|')
    for (const c of t.cards) lines.push(`| ${c.label} | ${c.individual ? 'Einzeln' : c.blockLabel ? 'Block' : '–'} | ${c.competencies.join(', ')}${c.review ? ' (Wiederholung)' : ''} |`)
    lines.push('')
  }
  fs.writeFileSync(path.join(dir, 'registry.json'), JSON.stringify(data, null, 2) + '\n')
  fs.writeFileSync(path.join(dir, 'registry.md'), lines.join('\n'))
  console.table(data.grades)
  console.log(data.scope, dir)
}
module.exports = { report }
