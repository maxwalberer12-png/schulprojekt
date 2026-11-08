// TASK-031: normal UI labels must preserve selected types and local quantities.
// Live official references reviewed for this integration:
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/deutsch (3.1, 4.3, 4.4)
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/deutsch (3.1, 4.3, 4.4)
// https://grammis.ids-mannheim.de/rechtschreibung/6179 (audible final consonants != spelling)
// Grade assignments and the selected corpus are product decisions, not full curriculum coverage.
const fs = require('node:fs')
const path = require('node:path')
const Module = require('node:module')
const ts = require('typescript')
const assert = require('node:assert/strict')
const root = path.resolve(__dirname, '..')
const resolve = Module._resolveFilename
Module._resolveFilename = function (name, ...args) {
  return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args)
}
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 },
}).outputText, f)
const curriculum = require('../lib/curriculum/deutsch/deutsch.ts')
const generators = [
  require('../lib/generators/deutsch/deutschGenerator1Klasse.ts').generateDeutschArbeitsblatt,
  require('../lib/generators/deutsch/deutschGenerator2Klasse.ts').generateDeutsch2Arbeitsblatt,
  require('../lib/generators/deutsch/deutschGenerator3Klasse.ts').generateDeutsch3Arbeitsblatt,
  require('../lib/generators/deutsch/deutschGenerator4Klasse.ts').generateDeutsch4Arbeitsblatt,
]
for (let grade = 1; grade <= 4; grade++) {
  for (const topic of curriculum.getDeutschThemen(grade)) {
    for (const key of topic.erlaubteAufgabentypen) {
      const label = curriculum.DEUTSCH_KEY_TO_LABEL_MAP[key]
      assert(label, `Missing UI label: ${key}`)
      for (const count of [1, 3, 6]) {
        const selection = curriculum.resolveDeutschTaskSelection([label], { [label]: count })
        const worksheet = generators[grade - 1]({ thema: topic.label, ...selection })
        assert.equal(worksheet.tasks.length, 1, `${grade}/${key}: one selected block`)
        const task = worksheet.tasks[0]
        assert.equal(task.type, key === 'satzglieder_3' ? 'umstellprobe_3' : key, `${grade}/${key}: UI label selects its own generator`)
        assert.equal(task.items.length, count, `${grade}/${key}: requested ${count} items`)
      }
    }
  }
}
console.log('TASK-031: curriculum UI labels and quantities passed')
const clientSource = fs.readFileSync(path.join(root, 'components/dashboard/ToolDetailClient.tsx'), 'utf8')
assert.match(clientSource, /resolveDeutschTaskSelection\(finalSelectedTaskTypes, taskCounts\)/, 'Normal generate handler must resolve labels and quantities together')
// Execute the actual JSX count-prop expression: generation alone does not prove
// that the downstream preview receives canonical keys (silbenboegen used to be
// silently sliced from six items to the unrelated global default of three).
const clientAst = ts.createSourceFile('ToolDetailClient.tsx', clientSource, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
let previewCountExpression
function findPreview(node) {
 if ((ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) && node.tagName.getText(clientAst) === 'ArbeitsblattPreview') {
  previewCountExpression = node.attributes.properties.find(p => ts.isJsxAttribute(p) && p.name.text === 'taskCounts')?.initializer?.expression
 }
 ts.forEachChild(node, findPreview)
}
findPreview(clientAst)
assert(previewCountExpression, 'Normal client preview must receive explicit count props')
const getPreviewCounts = new Function('isDeutsch', 'subjectActiveTypes', 'taskCounts', 'resolveDeutschTaskSelection', 'isLocalEnglishPuzzle=false', 'resolveLocalLanguageSelection', `return (${previewCountExpression.getText(clientAst)})`)
const syllableLabel = curriculum.DEUTSCH_KEY_TO_LABEL_MAP.silbenboegen
const uiCounts = { [syllableLabel]: 6 }
assert.equal(getPreviewCounts(true, [syllableLabel], uiCounts, curriculum.resolveDeutschTaskSelection).silbenboegen, 6, 'Preview must not truncate a six-item German chip to the global three-item default')
assert.equal(getPreviewCounts(false, ['Other subject'], uiCounts, curriculum.resolveDeutschTaskSelection), uiCounts, 'Non-German preview count props remain unchanged')
const aliasLabel = curriculum.DEUTSCH_KEY_TO_LABEL_MAP.satzglieder_3
assert.equal(getPreviewCounts(true, [aliasLabel], { [aliasLabel]: 6 }, curriculum.resolveDeutschTaskSelection).umstellprobe_3, 6, 'Grade-three alias uses the emitted task key in preview too')
const React = require('react')
const { renderToStaticMarkup: render } = require('react-dom/server')
const { renderMathTask } = require('../components/mathe/MathTaskDispatcher.tsx')
// Independent auditory boundary: written final h in Buch/Fisch/froh is not an /h/ sound.
// Do not accept a spelling-position solution as a sound-position solution.
function assertAuditoryBoundary() {
 const initialGroups = {
  H: 'Heft Hund Haus hören helfen hell', Sch: 'Stift Schule Stuhl Stern spielen schreiben springen schlafen schön schnell',
  T: 'Tasche Tisch Tür trinken traurig', F: 'Fenster Vogel Fisch fahren froh', B: 'Blume Baum Buch Bett Birne Banane Brot bauen',
  G: 'Garten groß', K: 'Katze Küche kaufen klein kalt', L: 'Lampe lesen laufen langsam laut leise',
  M: 'Milch Mond malen', W: 'Wasser Wolke warm', A: 'Apfel alt', S: 'Sonne sehen', E: 'essen', N: 'neu', D: 'dunkel',
 }
 const initials = new Map(Object.entries(initialGroups).flatMap(([sound, words]) => words.split(' ').map(word => [word, sound])))
 const endings = { Heft: 'T', Stift: 'T', Baum: 'M', Hund: 'T', Fisch: 'Sch', Buch: 'Ch', Tisch: 'Sch', Stuhl: 'L', Haus: 'S', Bett: 'T', Brot: 'T', Milch: 'Ch', Mond: 'T', Stern: 'N', groß: 'S', klein: 'N', alt: 'T', neu: 'Eu', warm: 'M', kalt: 'T', hell: 'L', schnell: 'L', langsam: 'M', laut: 'T', froh: 'O' }
 const seen = new Set()
 const originalRandom = Math.random
 let seed = 31
 try {
  Math.random = () => { seed = (1664525 * seed + 1013904223) >>> 0; return seed / 4294967296 }
  for (let round = 0; round < 100; round++) {
    const task = generators[1]({ thema: 'k2_de_lautbuchstabe', selectedTaskTypes: ['lautbuchstabe_k2'], taskCounts: { lautbuchstabe_k2: 6 } }).tasks[0]
    for (const item of task.items) {
      seen.add(item.wort)
      assert(!(item.wort === 'Stift' && item.laut === 'T'), 'Stift has /t/ both inside and at the end: cannot demand exactly one position')
      assert.equal(item.laut, item.position === 'Ende' ? endings[item.wort] : initials.get(item.wort), `Independently reviewed sound: ${item.wort}/${item.position}`)
      assert(['Anfang', 'Ende'].includes(item.position))
      assert(!(item.position === 'Ende' && item.laut.toLowerCase() === 'h'),
        `Auditory task and solution are invalid: ${item.wort}, Laut ${item.laut}, ${item.position}; final written h is not an audible /h/`)
    }
    assert.deepEqual(task.solutionItems, task.items.map(({ id, wort, laut, position }) => ({ id, wort, laut, position })), 'Complete, associated auditory answer key')
  }
  assert.equal(seen.size, initials.size, 'No original word silently excluded from auditory exercises')
 } finally {
   Math.random = originalRandom
 }
}
const spelling = generators[1]({ thema: 'k2_de_silben_woerter', selectedTaskTypes: ['silbentrennung_k2'], taskCounts: { silbentrennung_k2: 1 } }).tasks[0]
const markup = render(renderMathTask(spelling, 'bw'))
const previewSource = fs.readFileSync(path.join(root, 'components/ArbeitsblattPreview.tsx'), 'utf8')
assert(previewSource.includes('renderMathTask(task, colorMode, false, deutschRenderOptions)'), 'Student preview forwards Deutsch options')
assert(previewSource.includes('renderMathTask(task, colorMode, true, deutschRenderOptions)'), 'Solution preview forwards the same Deutsch options')
assert(!markup.includes('[object Object]'), 'Structured Deutsch data must use its subject renderer, not the math string fallback')
assert(markup.replace(/<[^>]+>/g, '').includes(spelling.items[0].wort), 'The actual generated word must be visible')
for (let grade = 1; grade <= 4; grade++) {
  for (const key of curriculum[`DEUTSCH_TASK_TYPES_KLASSE_${grade}`]) {
    const task = generators[grade - 1]({ thema: curriculum.getDeutschThemen(grade)[0].label, selectedTaskTypes: [key], taskCounts: { [key]: 2 } }).tasks[0]
    for (const solution of [false, true]) {
      const html = render(renderMathTask(task, 'bw', solution))
      assert(html.length > 0 && !html.includes('[object Object]'), `${key}/${solution}: real structured subject output`)
    }
  }
}
console.log('TASK-031: structured renderer smoke checks and preview option wiring passed')
assertAuditoryBoundary()

// Acceptance IDs map to the existing generator contracts, not a second type system.
const normalTypes = [
 ['deutsch_anlaute', 1, 'anlaute', 'AnlauteSection', 'AnlauteSection'],
 ['deutsch_silbenboegen', 1, 'silbenboegen', 'SilbenboegenSection', 'SilbenboegenSection'],
 ['deutsch_koenigsbuchstaben', 1, 'lueckenwoerter', 'KoenigsbuchstabenSection', 'KoenigsbuchstabenSection'],
 ['deutsch_abschreiben', 1, 'abschreib_uebung', 'AbschreibUebungSection', 'AbschreibUebungSection'],
 ['deutsch2_silbentrennung', 2, 'silbentrennung_k2', 'klasse2/Silbentrennung2Section', 'Silbentrennung2Section'],
 ['deutsch2_wortbausteine', 2, 'wortbausteine_k2', 'klasse2/Wortbausteine2Section', 'Wortbausteine2Section'],
 ['deutsch2_gross_klein', 2, 'gross_kleinschreibung_k2', 'klasse2/GrossKleinschreibung2Section', 'GrossKleinschreibung2Section'],
 ['deutsch2_wortarten', 2, 'nomen_verb_adjektiv_k2', 'klasse2/NomenVerbAdjektiv2Section', 'NomenVerbAdjektiv2Section'],
 ['deutsch3_satzglieder', 3, 'subjekt_praedikat', 'klasse3/SubjektPraedikatSection', 'SubjektPraedikatSection'],
 ['deutsch3_umstellprobe', 3, 'umstellprobe_3', 'klasse3/Umstellprobe3Section', 'Umstellprobe3Section'],
 ['deutsch4_das_dass', 4, 'das_oder_dass', 'klasse4/DasOderDassSection', 'DasOderDassSection'],
]
assert.equal(normalTypes.length, 11)
for (const [id, grade, key, file, symbol] of normalTypes) {
 const topic = curriculum.getDeutschThemen(grade).find(t => t.erlaubteAufgabentypen.includes(key))
 assert(topic, `${id}: reachable via normal topic, not only developer view`)
 const Section = require(`../components/deutsch/${file}.tsx`)[symbol]
 for (const count of [1, 3, 6]) {
  const label = curriculum.DEUTSCH_KEY_TO_LABEL_MAP[key]
  const selection = curriculum.resolveDeutschTaskSelection([label], { [label]: count })
  const task = generators[grade - 1]({ thema: topic.label, ...selection }).tasks[0]
  assert.equal(task.type, key, `${id}: actual task type`)
  assert.equal(task.items.length, count, `${id}: quantity`)
  for (const mode of ['color', 'bw']) for (const solution of [false, true]) for (const enabled of [false, true]) {
   const element = renderMathTask(task, mode, solution, { useLineatur: enabled, silbenschriftAktiv: enabled })
   assert.equal(element.type, Section, `${id}: binds the unchanged section directly`)
   assert.equal(element.props.items, task.items, `${id}: no task mutation/conversion`)
   assert.deepEqual({ solution: element.props.isSolution, bw: element.props.isBwMode, lines: element.props.useLineatur, syllables: element.props.silbenschriftAktiv }, { solution, bw: mode === 'bw', lines: enabled, syllables: enabled })
   const html = render(element)
   assert(html.length > 0 && !html.includes('[object Object]'), `${id}: isolated SSR`)
   assert.equal(html, render(React.createElement(Section, { items: task.items, isSolution: solution, isBwMode: mode === 'bw', useLineatur: enabled, silbenschriftAktiv: enabled })), `${id}: complete direct renderer output`)
  }
 }
}
for (let grade = 1; grade <= 4; grade++) {
 for (const topic of curriculum.getDeutschThemen(grade)) {
  assert(!topic.erlaubteAufgabentypen.includes('rechtschreibstrategien_4'), 'Strategies remain generator-only')
  const keys = [...topic.erlaubteAufgabentypen].reverse()
  const labels = keys.map(k => curriculum.DEUTSCH_KEY_TO_LABEL_MAP[k])
  const counts = Object.fromEntries(labels.map((l, i) => [l, [6, 1, 3][i % 3]]))
  const originalCounts = { ...counts }
  const selection = curriculum.resolveDeutschTaskSelection(labels, counts)
  const tasks = generators[grade - 1]({ thema: topic.label, ...selection }).tasks
  assert.deepEqual(tasks.map(t => t.type), keys.map(k => k === 'satzglieder_3' ? 'umstellprobe_3' : k), 'Mixed chip order is retained')
  assert.deepEqual(tasks.map(t => t.items.length), labels.map(l => counts[l]), 'Mixed local quantities retained')
  assert.deepEqual(counts, originalCounts, 'UI count state is not mutated')
 }
}
assert(!curriculum.DEUTSCH_TASK_TYPES_KLASSE_4.includes('rechtschreibstrategien_4'))
assert(!('rechtschreibstrategien_4' in curriculum.DEUTSCH_KEY_TO_LABEL_MAP))
console.log('TASK-031: all 11 acceptance types, direct sections/options, isolated SSR and mixed selections passed')
