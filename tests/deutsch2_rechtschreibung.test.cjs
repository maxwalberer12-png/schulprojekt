// LehrplanPLUS Grundschule Bayern - Deutsch Klasse 2
// Lernbereich 4: Sprache und Sprachgebrauch untersuchen
// Live checked 2026-11-03: D1/2 4.3 (word parts), 4.4 (syllabic/morphological/grammatical principles).
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/deutsch
// Official spelling rules: https://grammis.ids-mannheim.de/rechtschreibung/6214 and /6216 (§§84,86–88), /6161.
// Grade-2 assignment is a product choice within grades 1/2, not an annual official requirement.
//
// TASK-025 Prüfumfang:
// - Trennstellen nach Sprechsilben (DEUTSCH_WORTLISTE_KLASSE_2)
// - Wortbausteine: Vorsilben, Wortstamm, Nachsilben mit syntaktischer Konsistenz
// - Groß- und Kleinschreibung: Satzanfänge und Nomen systematisch korrigieren
// - SSR-Rendering von Silbentrennung2Section, Wortbausteine2Section, GrossKleinschreibung2Section in Farbe/SW/Lösung

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)

const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const {
  DEUTSCH_WORTLISTE_KLASSE_2,
  WORTBAUSTEINE_KLASSE_2,
  GROSS_KLEIN_KLASSE_2,
} = require('../lib/generators/deutsch/deutschWortliste2Klasse.ts')
const {
  generateSilbentrennung2Task,
  generateGrossKleinschreibung2Task,
  generateWortbausteine2Task,
} = require('../lib/generators/deutsch/deutschGenerator2Klasse.ts')
const { Silbentrennung2Section } = require('../components/deutsch/klasse2/Silbentrennung2Section.tsx')
const { Wortbausteine2Section } = require('../components/deutsch/klasse2/Wortbausteine2Section.tsx')
const { GrossKleinschreibung2Section } = require('../components/deutsch/klasse2/GrossKleinschreibung2Section.tsx')

// Regression: Abgewählte Hilfslinien dürfen die fachliche Lösung nicht entfernen.
// Die öffentliche Rendereroption useLineatur=false muss weiterhin Antworten zeigen.
for (const [Section, item, expected] of [
  [Silbentrennung2Section, { id: 'st-no-lines', wort: 'Banane', getrennt: 'Ba-na-ne', silbenAnzahl: 3 }, 'Ba-na-ne'],
  [Wortbausteine2Section, { id: 'wb-no-lines', stamm: 'spiel', vorsilbe: 'vor', nachsilbe: 'en', ergebnis: 'vorspielen' }, 'vorspielen'],
  [GrossKleinschreibung2Section, { id: 'gk-no-lines', satz: 'Der Hund bellt laut.', fehlerSatz: 'der hund bellt laut.', fehlerWort: 'der / hund' }, 'Der Hund bellt laut.'],
]) {
  const html = render(React.createElement(Section, { items: [item], isSolution: true, useLineatur: false }))
  assert(html.replace(/<[^>]+>/g, '').includes(expected), `${Section.name}: Lösung ohne Lineatur fehlt: ${expected}`)
  const pupil = render(React.createElement(Section, { items: [item], isSolution: false, useLineatur: false }))
  assert(pupil.includes('data-answer-space="true"'), `${Section.name}: Freier Schreibraum fehlt`)
  assert(!pupil.includes(expected), `${Section.name}: Schülerantwort muss leer bleiben`)
}

// 1. Wortmaterial & Trennstellen
const multiSyllableWords = DEUTSCH_WORTLISTE_KLASSE_2.filter(w => w.silben.length >= 2)
assert(multiSyllableWords.length >= 20, 'Mindestens 20 mehrsilbige Wörter in Klasse 2')
for (const w of multiSyllableWords) {
  assert(w.wort && w.wort.length > 0, 'Wort nicht leer')
  const joined = w.silben.join('').toLowerCase()
  assert.equal(joined, w.wort.toLowerCase(), `Silben für ${w.wort} müssen das Wort ergeben`)
  const hyphenated = w.silben.join('-')
  assert(hyphenated.includes('-'), 'Trennstrich vorhanden')
}

// 2. Wortbausteine
assert(WORTBAUSTEINE_KLASSE_2.length >= 8, 'Mindestens 8 Wortbaustein-Aufgaben')
for (const b of WORTBAUSTEINE_KLASSE_2) {
  const constructed = `${b.vorsilbe || ''}${b.stamm}${b.nachsilbe || ''}`
  assert.equal(constructed, b.ergebnis, `Bausteine müssen Ergebnis ergeben: ${constructed} vs ${b.ergebnis}`)
}

// 3. Groß- und Kleinschreibung
assert(GROSS_KLEIN_KLASSE_2.length >= 5, 'Mindestens 5 Groß-/Kleinschreib-Sätze')
for (const gk of GROSS_KLEIN_KLASSE_2) {
  assert(gk.satz && gk.fehlerSatz && gk.fehlerWort, 'Alle Felder vorhanden')
  assert.notEqual(gk.satz, gk.fehlerSatz, 'Fehlersatz muss sich vom Zielsatz unterscheiden')
  assert(/^[A-ZÄÖÜ]/.test(gk.satz), 'Korrekter Satz beginnt mit Großbuchstaben')
}

// 4. Generator-Prüfungen (50 Durchläufe)
for (let i = 0; i < 50; i++) {
  const stTask = generateSilbentrennung2Task(3)
  assert.equal(stTask.type, 'silbentrennung_k2')
  assert(stTask.items.length >= 1 && stTask.items.length <= 3)
  assert.equal(stTask.items.length, stTask.solutionItems.length)
  for (let j = 0; j < stTask.items.length; j++) {
    assert.equal(stTask.items[j].getrennt, stTask.solutionItems[j].getrennt)
  }

  const wbTask = generateWortbausteine2Task(3)
  assert.equal(wbTask.type, 'wortbausteine_k2')
  assert.equal(wbTask.items.length, wbTask.solutionItems.length)
  for (let j = 0; j < wbTask.items.length; j++) {
    assert.equal(wbTask.items[j].ergebnis, wbTask.solutionItems[j].ergebnis)
  }

  const gkTask = generateGrossKleinschreibung2Task(2)
  assert.equal(gkTask.type, 'gross_kleinschreibung_k2')
  assert.equal(gkTask.items.length, gkTask.solutionItems.length)
  for (let j = 0; j < gkTask.items.length; j++) {
    assert.equal(gkTask.items[j].satz, gkTask.solutionItems[j].korrigierterSatz)
  }
}

// 5. SSR-Rendering Silbentrennung2Section (deterministische Fixture, Scoped Content, Farbe & S/W, Schüler & Lösung)
{
  // Unabhängige Fixture mit deterministischen Vorgaben
  const fixtures = [
    { id: 'st2-fix-1', wort: 'Fenster', getrennt: 'Fens-ter', silbenAnzahl: 2 },
    { id: 'st2-fix-2', wort: 'Banane', getrennt: 'Ba-na-ne', silbenAnzahl: 3 }
  ]
  const expectedSolutions = ['Fens-ter', 'Ba-na-ne']

  for (const isBwMode of [false, true]) {
    // Schüleransicht: Wort vorgegeben, Lineatur leer (solutionText=""), keine Trennungsstriche in Lineatur
    const htmlPupil = render(React.createElement(Silbentrennung2Section, { items: fixtures, isSolution: false, isBwMode }))
    assert(!htmlPupil.includes('undefined'), `Kein undefined im Schülerblatt (isBwMode=${isBwMode})`)
    assert(!htmlPupil.includes('@import'), 'Keine externen Webfonts')
    assert(htmlPupil.includes('Fens') && htmlPupil.includes('ter'), 'Silben von Fenster müssen im Schülerblatt gerendert sein')
    assert(htmlPupil.includes('Ba') && htmlPupil.includes('na') && htmlPupil.includes('ne'), 'Silben von Banane müssen im Schülerblatt gerendert sein')
    assert(htmlPupil.includes('2 Silben') && htmlPupil.includes('3 Silben'), 'Silbenanzahl-Labels müssen gerendert sein')
    // Schüler-Lineatur darf die getrennten Silben nicht enthalten
    assert(!htmlPupil.includes('Fens-ter') && !htmlPupil.includes('Ba-na-ne'), 'Schüler-Lineatur darf keine Lösungstexte enthalten')

    // Lösungsansicht: Exakte getrennte Wörter auf der Lineatur
    const htmlSol = render(React.createElement(Silbentrennung2Section, { items: fixtures, isSolution: true, isBwMode }))
    assert(!htmlSol.includes('undefined'), `Kein undefined im Lösungsblatt (isBwMode=${isBwMode})`)
    for (let idx = 0; idx < fixtures.length; idx++) {
      const exp = expectedSolutions[idx]
      assert(htmlSol.includes(`>${exp}</text>`), `Lösungsblatt muss auf Lineatur exakt '${exp}' mit Bindestrich rendern`)
    }

    if (!isBwMode) {
      assert(htmlSol.includes('fill="#16a34a"'), 'Farbmodus muss grüne Lösungsschrift rendern')
    } else {
      assert(htmlSol.includes('fill="#111111"'), 'S/W-Modus muss neutrale dunkle Lösungsschrift rendern')
    }
  }

  // Negativ-Probe: Falscher oder ungetrennter String wird detektiert
  const solHtml = render(React.createElement(Silbentrennung2Section, { items: fixtures, isSolution: true, isBwMode: false }))
  const verifyLineaturSolution = (html, text) => {
    assert(html.includes(`>${text}</text>`), `Lineatur muss Lösung '${text}' enthalten`)
  }
  verifyLineaturSolution(solHtml, 'Fens-ter')
  assert.throws(() => {
    verifyLineaturSolution(solHtml.replace('>Fens-ter</text>', '>Fenster</text>'), 'Fens-ter')
  }, /Lineatur muss Lösung 'Fens-ter' enthalten/, 'Negative Probe: Fehlen des Bindestrichs muss fehlschlagen')
}

// 6. SSR-Rendering Wortbausteine & Gross-/Kleinschreibung (deterministische Fixture, Scoped Content, Farbe & S/W, Schüler & Lösung)
{
  // 6a. Wortbausteine Fixture
  const wbFixtures = [
    { id: 'wb-fix-1', stamm: 'spiel', vorsilbe: 'vor', nachsilbe: 'en', ergebnis: 'vorspielen' },
    { id: 'wb-fix-2', stamm: 'les', vorsilbe: '', nachsilbe: 'bar', ergebnis: 'lesbar' }
  ]
  const expectedWbResults = ['vorspielen', 'lesbar']

  for (const isBwMode of [false, true]) {
    const htmlPupil = render(React.createElement(Wortbausteine2Section, { items: wbFixtures, isSolution: false, isBwMode }))
    assert(!htmlPupil.includes('undefined'), `Kein undefined im WB-Schülerblatt (isBwMode=${isBwMode})`)
    assert(!htmlPupil.includes('@import'), 'Keine externen Webfonts')
    // Schülerblatt zeigt Bausteine (+) und (=), aber Lineatur ist leer
    assert(htmlPupil.includes('+') && htmlPupil.includes('='), 'Baustein-Operatoren müssen gerendert sein')
    assert(htmlPupil.includes('spiel') && htmlPupil.includes('les'), 'Stamm muss gerendert sein')
    assert(!htmlPupil.includes('vorspielen') && !htmlPupil.includes('lesbar'), 'Schüler-Lineatur darf kein Ergebniswort enthalten')

    const htmlSol = render(React.createElement(Wortbausteine2Section, { items: wbFixtures, isSolution: true, isBwMode }))
    assert(!htmlSol.includes('undefined'), `Kein undefined im WB-Lösungsblatt (isBwMode=${isBwMode})`)
    for (let idx = 0; idx < wbFixtures.length; idx++) {
      const exp = expectedWbResults[idx]
      assert(htmlSol.includes(`>${exp}</text>`), `Lösungsblatt muss für Wortbausteine exakt '${exp}' auf Lineatur rendern`)
    }
    if (!isBwMode) {
      assert(htmlSol.includes('fill="#16a34a"'), 'Farbmodus WB grüne Schrift')
    } else {
      assert(htmlSol.includes('fill="#111111"'), 'S/W-Modus WB neutrale dunkle Schrift')
    }
  }

  // Negative Probe Wortbausteine
  const wbSolHtml = render(React.createElement(Wortbausteine2Section, { items: wbFixtures, isSolution: true, isBwMode: false }))
  const verifyWb = (html, text) => assert(html.includes(`>${text}</text>`), `Wortbaustein-Lösung '${text}' fehlt`)
  verifyWb(wbSolHtml, 'vorspielen')
  assert.throws(() => {
    verifyWb(wbSolHtml.replace('>vorspielen</text>', '>nachspielen</text>'), 'vorspielen')
  }, /Wortbaustein-Lösung 'vorspielen' fehlt/, 'Negative Probe: Falsche Morphemkombination muss fehlschlagen')

  // 6b. Groß-/Kleinschreibung Fixture
  const gkFixtures = [
    { id: 'gk-fix-1', satz: 'Der Hund bellt laut.', fehlerSatz: 'der hund bellt laut.', fehlerWort: 'der / hund' },
    { id: 'gk-fix-2', satz: 'Die Katze trinkt Milch.', fehlerSatz: 'die katze trinkt milch.', fehlerWort: 'die / katze / milch' }
  ]
  const expectedGkSatz = ['Der Hund bellt laut.', 'Die Katze trinkt Milch.']
  const expectedGkWords = ['der / hund', 'die / katze / milch']

  for (const isBwMode of [false, true]) {
    const htmlPupil = render(React.createElement(GrossKleinschreibung2Section, { items: gkFixtures, isSolution: false, isBwMode }))
    assert(!htmlPupil.includes('undefined'), `Kein undefined im GK-Schülerblatt (isBwMode=${isBwMode})`)
    assert(!htmlPupil.includes('@import'), 'Keine externen Webfonts')
    assert(htmlPupil.includes('der hund bellt laut.'), 'Schülerblatt muss Fehlersatz enthalten')
    assert(htmlPupil.includes('Finde die kleingeschriebenen Wörter und korrigiere sie:'), 'Schüler-Instruktionslabel')
    assert(!htmlPupil.includes('Groß: der / hund'), 'Schülerblatt darf keine Lösungs-Wortliste enthalten')
    assert(!htmlPupil.includes('Der Hund bellt laut.'), 'Schüler-Lineatur darf nicht gelöst sein')

    const htmlSol = render(React.createElement(GrossKleinschreibung2Section, { items: gkFixtures, isSolution: true, isBwMode }))
    assert(!htmlSol.includes('undefined'), `Kein undefined im GK-Lösungsblatt (isBwMode=${isBwMode})`)
    for (let idx = 0; idx < gkFixtures.length; idx++) {
      const expSatz = expectedGkSatz[idx]
      const expWort = expectedGkWords[idx]
      // Header zeigt exakt korrigierte Wörter
      assert(htmlSol.includes(`Groß: ${expWort}`), `Lösungs-Header muss 'Groß: ${expWort}' enthalten`)
      // Lineatur zeigt vollständigen korrigierten Satz
      assert(htmlSol.includes(`>${expSatz}</text>`), `Lineatur muss gelösten Satz '${expSatz}' enthalten`)
    }
    if (!isBwMode) {
      assert(htmlSol.includes('fill="#16a34a"'), 'Farbmodus GK grüne Lineaturschrift')
      assert(htmlSol.includes('text-emerald-700'), 'Farbmodus GK Lösungs-Header Styling')
    } else {
      assert(htmlSol.includes('fill="#111111"'), 'S/W-Modus GK neutrale dunkle Lineaturschrift')
    }
  }

  // Negative Probe Groß-/Kleinschreibung
  const gkSolHtml = render(React.createElement(GrossKleinschreibung2Section, { items: gkFixtures, isSolution: true, isBwMode: false }))
  const verifyGk = (html, text) => assert(html.includes(`>${text}</text>`), `GK-Lösungssatz '${text}' fehlt`)
  verifyGk(gkSolHtml, 'Der Hund bellt laut.')
  assert.throws(() => {
    verifyGk(gkSolHtml.replace('>Der Hund bellt laut.</text>', '>der hund bellt laut.</text>'), 'Der Hund bellt laut.')
  }, /GK-Lösungssatz 'Der Hund bellt laut.' fehlt/, 'Negative Probe: Unkorrigierter Satz auf Lineatur muss fehlschlagen')
}

// Independent, manually reviewed answer corpus, not imported solution data.
const splits = 'Ta-sche Schu-le Fens-ter Blu-me Gar-ten Kat-ze Vo-gel Lam-pe Kü-che Ap-fel Bir-ne Ba-na-ne Was-ser Son-ne Wol-ke spie-len ma-len le-sen schrei-ben lau-fen sprin-gen es-sen trin-ken schla-fen se-hen hö-ren hel-fen kau-fen fah-ren bau-en dun-kel lang-sam lei-se trau-rig'.split(' ')
const splitKey = Object.fromEntries(splits.map(s => [s.replaceAll('-', ''), s]))
const buildingKey = [
  ['vor', 'spiel', 'en', 'vorspielen'], ['vor', 'les', 'en', 'vorlesen'],
  ['um', 'bau', 'en', 'umbauen'], ['an', 'mal', 'en', 'anmalen'],
  ['ab', 'fahr', 'en', 'abfahren'], ['ein', 'kauf', 'en', 'einkaufen'],
  ['', 'traur', 'ig', 'traurig'], ['', 'sonn', 'ig', 'sonnig'],
  ['', 'wind', 'ig', 'windig'], ['', 'kind', 'lich', 'kindlich'],
]
const sentenceKey = [
  'Der Hund bellt laut.', 'Die Katze trinkt Milch.', 'Lukas baut ein großes Haus.',
  'Die Sonne scheint warm.', 'Wir pflücken rote Äpfel.', 'Das Kind liest ein Buch.',
]
for (const word of multiSyllableWords) assert.equal(word.silben.join('-'), splitKey[word.wort])
assert.deepEqual(WORTBAUSTEINE_KLASSE_2.map(b => [b.vorsilbe, b.stamm, b.nachsilbe, b.ergebnis]), buildingKey)
assert.deepEqual(GROSS_KLEIN_KLASSE_2.map(s => s.satz), sentenceKey)
function validate(task, kind) {
  assert.equal(task.solutionItems.length, task.items.length)
  assert.equal(new Set(task.items.map(it => it.id)).size, task.items.length)
  assert.equal(new Set(task.items.map(it => it.wort || it.ergebnis || it.satz)).size, task.items.length, 'No duplicate exercises within a block')
  for (const [i, it] of task.items.entries()) {
    const solution = task.solutionItems[i]
    assert.equal(solution.id, it.id)
    if (kind === 0) {
      assert.equal(it.getrennt, splitKey[it.wort])
      assert.equal(solution.getrennt, splitKey[it.wort])
      assert.equal(solution.wort, it.wort)
      assert.equal(solution.silbenAnzahl, splitKey[it.wort].split('-').length)
      assert.equal(it.silbenAnzahl, splitKey[it.wort].split('-').length)
    } else if (kind === 1) {
      const expected = buildingKey.find(b => b[0] === (it.vorsilbe || '') && b[1] === it.stamm && b[2] === it.nachsilbe)
      assert(expected, 'Known, meaningful combination')
      assert.equal(it.ergebnis, expected[3])
      assert.equal(solution.ergebnis, expected[3])
    } else {
      const expected = sentenceKey.find(s => s.toLowerCase() === it.fehlerSatz)
      assert(expected, 'Only case errors; preserve spelling and punctuation')
      assert.equal(it.satz, expected)
      assert.equal(solution.korrigierterSatz, expected)
      const words = expected.split(' '), wrong = it.fehlerSatz.split(' ')
      const changed = wrong.filter((w, j) => w !== words[j]).map(w => w.replace(/[.!?]$/, '')).join(' / ')
      assert.equal(solution.fehlerWort, changed)
    }
  }
}
const generators = [generateSilbentrennung2Task, generateWortbausteine2Task, generateGrossKleinschreibung2Task]
assert(generateSilbentrennung2Task(1).instruction.includes('alle Trennstellen'), 'Mark all boundaries, not an unspecified single line-end split')
assert(!generateGrossKleinschreibung2Task(1).instruction.includes('Lineatur'), 'Instruction must also work without lineature')
const seen = [new Set(), new Set(), new Set()]
let seed = 25
const random = Math.random
try {
  Math.random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  for (let run = 0; run < 150; run++) for (const [kind, generate] of generators.entries()) {
    const count = 1 + run % 6, task = generate(count)
    assert.equal(task.items.length, count)
    validate(task, kind)
    task.items.forEach(it => seen[kind].add(it.wort || it.ergebnis || it.satz))
    const broken = structuredClone(task)
    broken.solutionItems[0][['getrennt', 'ergebnis', 'korrigierterSatz'][kind]] = 'falsch'
    assert.throws(() => validate(broken, kind))
    broken.solutionItems = []
    assert.throws(() => validate(broken, kind))
  }
  for (const edge of [0, 1 - Number.EPSILON]) {
    Math.random = () => edge
    for (const [kind, generate] of generators.entries()) for (const count of [1, 2, 3, 4, 5, 6]) {
      const task = generate(count)
      assert.equal(task.items.length, count)
      validate(task, kind)
    }
  }
} finally { Math.random = random }
assert.deepEqual(seen.map(s => s.size), [splits.length, buildingKey.length, sentenceKey.length])
for (const [kind, generate] of generators.entries()) {
  for (const [input, count] of [[0, 1], [-4, 1], [2.9, 2], [99, 6], [NaN, kind === 2 ? 2 : 3], [Infinity, kind === 2 ? 2 : 3], [-Infinity, kind === 2 ? 2 : 3]]) {
    const task = generate(input)
    assert.equal(task.items.length, count, `Finite bounded count for ${generate.name}(${input})`)
    validate(task, kind)
  }
}

console.log('PASS deutsch2_rechtschreibung: independent corpus, boundaries, solution mutations and SSR')

if (process.argv.includes('--browser')) browserChecks().catch(e => { console.error(e); process.exitCode = 1 })
async function browserChecks() {
  const { spawn } = require('node:child_process')
  const { pathToFileURL } = require('node:url')
  const { CHROME_PATH, CDPClient, getFreePort } = await import('../scripts/export_audit_topic.mjs')
  assert(CHROME_PATH, 'Local Chrome required')
  const output = path.join(process.env.LOCALAPPDATA, 'hermes/cache/scratch/task025-rechtschreibung')
  fs.mkdirSync(output, { recursive: true })
  const files = ['Silbentrennung2Section', 'Wortbausteine2Section', 'GrossKleinschreibung2Section'].map(n => path.join(root, 'components/deutsch/klasse2', n + '.tsx'))
  const css = await require('postcss')([require('tailwindcss')({ content: [...files, path.join(root, 'components/deutsch/GrundschulLineatur.tsx'), path.join(root, 'components/deutsch/SilbenText.tsx')], corePlugins: { preflight: true } })]).process('@tailwind base; @tailwind utilities;', { from: undefined })
  const sections = [Silbentrennung2Section, Wortbausteine2Section, GrossKleinschreibung2Section]
  const items = [splits.map((getrennt, i) => ({ id: `st-${i}`, wort: getrennt.replaceAll('-', ''), getrennt, silbenAnzahl: getrennt.split('-').length })),
    buildingKey.map(([vorsilbe, stamm, nachsilbe, ergebnis], i) => ({ id: `wb-${i}`, vorsilbe, stamm, nachsilbe, ergebnis })),
    GROSS_KLEIN_KLASSE_2]
  const cases = []
  for (const [kind, Section] of sections.entries()) for (const useLineatur of [true, false]) for (const isBwMode of [false, true]) for (const isSolution of [false, true]) {
    // All selected material, in batches of at most the public maximum count.
    for (let start = 0; start < items[kind].length; start += 6) {
      const batch = items[kind].slice(start, start + 6)
      cases.push({ kind, useLineatur, isBwMode, isSolution, items: batch,
        html: render(React.createElement(Section, { items: batch, useLineatur, isBwMode, isSolution })) })
    }
  }
  for (const [kind, Section] of sections.entries()) for (const count of [1, 3, 5]) {
    const batch = items[kind].slice(0, count)
    cases.push({ kind, useLineatur: true, isBwMode: true, isSolution: true, items: batch,
      html: render(React.createElement(Section, { items: batch, isBwMode: true, isSolution: true })) })
  }
  const htmlPath = path.join(output, 'rechtschreibung.html')
  fs.writeFileSync(htmlPath, `<!doctype html><html lang="de"><meta charset="utf-8"><style>${css.css}
    @page{size:A4;margin:12mm}body{margin:0;background:white;color:black;font-family:Arial,sans-serif}
    article{width:186mm;break-after:page}article:last-child{break-after:auto}h1{font-size:18px;margin-bottom:12px}*{print-color-adjust:exact}
    </style><body>${cases.map((c, i) => `<article data-case="${i}"><h1>${generators[c.kind](1).title} – ${c.useLineatur ? 'Lineatur' : 'frei'} – ${c.isBwMode ? 'S/W' : 'Farbe'} – ${c.isSolution ? 'Lösung' : 'Schüler'}</h1><p>${generators[c.kind](1).instruction}</p>${c.html}</article>`).join('')}</body></html>`)
  const port = await getFreePort(9530)
  const chrome = spawn(CHROME_PATH, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(output, 'chrome-profile')}`, '--window-size=1440,1250', 'about:blank'], { stdio: 'ignore', windowsHide: true })
  const sleep = ms => new Promise(r => setTimeout(r, ms))
  let socket, cdp
  try {
    let target
    for (let i = 0; i < 100 && !target; i++) {
      try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page') } catch {}
      if (!target) await sleep(100)
    }
    assert(target, 'Browser started')
    socket = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
    cdp = new CDPClient(socket)
    await cdp.send('Page.enable')
    await cdp.send('Page.navigate', { url: pathToFileURL(htmlPath).href })
    for (let i = 0; i < 100; i++) {
      if (await cdp.eval(`document.querySelectorAll('article').length === ${cases.length}`)) break
      await sleep(100)
    }
    await cdp.eval('document.fonts.ready.then(()=>true)')
    const results = {}
    for (const media of ['screen', 'print']) {
      await cdp.send('Emulation.setEmulatedMedia', { media })
      const rows = await cdp.eval(`Array.from(document.querySelectorAll('article')).map(a=>({
        index:Number(a.dataset.case),height:a.getBoundingClientRect().height,
        texts:Array.from(a.querySelectorAll('text')).map(t=>({text:t.textContent,right:Number(t.getAttribute('x'))+t.getComputedTextLength(),width:t.ownerSVGElement.getBoundingClientRect().width})),
        free:Array.from(a.querySelectorAll('[data-answer-space]')).map(e=>({text:e.textContent,height:e.getBoundingClientRect().height})),
        paints:Array.from(a.querySelectorAll('span,div,line,rect,polygon,text')).flatMap(e=>{const s=getComputedStyle(e);return [s.color,s.backgroundColor,s.borderTopColor,s.textDecorationColor,...(e instanceof SVGElement?[s.fill,s.stroke]:[])];}),
        overflow:Array.from(a.querySelectorAll('*')).filter(e=>e.getBoundingClientRect().right>a.getBoundingClientRect().right+1).map(e=>e.tagName)
      }))`)
      assert.equal(rows.length, cases.length)
      for (const row of rows) {
        const c = cases[row.index]
        assert(row.height < 1031, 'One physical A4 page per case')
        assert.deepEqual(row.overflow, [], `No horizontal overflow, case ${row.index}`)
        const expected = c.items.map(it => it.getrennt || it.ergebnis || it.satz)
        assert.deepEqual(row.texts.map(t => t.text), c.useLineatur && c.isSolution ? expected : [])
        assert.deepEqual(row.free.map(e => e.text), c.useLineatur ? [] : expected.map(t => c.isSolution ? t : ''))
        for (const space of row.free) assert(space.height >= 30)
        for (const t of row.texts) assert(t.right < t.width, `Clipped SVG solution, case ${row.index}: ${JSON.stringify(t)}`)
        if (c.isBwMode) for (const paint of row.paints) {
          const rgb = /^rgba?\((\d+), (\d+), (\d+)(?:, ([\d.]+))?\)$/.exec(paint)
          if (rgb && rgb[4] !== '0') assert(rgb[1] === rgb[2] && rgb[2] === rgb[3], `Nonneutral S/W paint case ${row.index}: ${paint}`)
        }
        else if (c.isSolution) assert(row.paints.includes('rgb(22, 163, 74)'), 'Color solutions remain green')
      }
      results[media] = rows
    }
    fs.writeFileSync(path.join(output, 'measurements.json'), JSON.stringify(results, null, 2))
    await cdp.send('Emulation.setEmulatedMedia', { media: '' })
    const pdf = await cdp.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false })
    fs.writeFileSync(path.join(output, 'rechtschreibung.pdf'), Buffer.from(pdf.data, 'base64'))
    fs.writeFileSync(path.join(output, 'cases.json'), JSON.stringify(cases.map(({html, ...c}) => c), null, 2))
    console.log(`PASS browser screen/print and PDF export: ${cases.length} cases; ${output}`)
  } finally {
    if (cdp) await cdp.send('Browser.close').catch(() => {})
    if (socket) socket.close()
    chrome.kill()
  }
}
