// LehrplanPLUS Grundschule Bayern - Deutsch Klasse 1/2
// Live reference checked 2026-11-03: LehrplanPLUS Deutsch 1/2, D1/2 3.1 and 4.4.
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/deutsch
// Lineature sizing/class assignment is a product choice, not a yearly curriculum rule.
//
// TASK-024: SSR/content checks; --browser adds mounted React, resize, print geometry and PDF export.
// - Deterministische Fixtures: Vorlagentext-Wörter via HTML-Entschachtelung/Entity-Decoding verifiziert
// - Schüler-Modus: Kein Lösungs- oder Antwort-Text im gesamten Lineatur-SVG-Schreibbereich (<text> tags abwesend)
// - Lösungs-Modus: Vollständiger Lösungstext im Lineatur-SVG für Jahrgangsstufen 1-4, Farbe #16a34a / S/W #111111
// - Variable Lineaturwahl (1–4) und optionale Zusatzzeilen (extraLineaturen)
// - Umlaute (ä, ö, ü, ß) und Sonderzeichen fehlerfrei gerendert, keine externen Webfonts
// - TDD/Mutation-Check: Negativtest beweist, dass das Fehlen oder Verfälschen von Lösungstext sofort fehlschlägt
// HINWEIS zum Scope: SSR prüft HTML/SVG-Struktur, Textinhalte und CSS-Klassen; tatsächliches pixelgenaues visuelles Wrapping/Clipping erfordert einen Browser-Rendering-Kontext.

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)

const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const { generateAbschreibUebungTask } = require('../lib/generators/deutsch/deutschGenerator1Klasse.ts')
const { AbschreibUebungSection } = require('../components/deutsch/AbschreibUebungSection.tsx')

// Every solution must preserve the original case, including words wider than a line.
{
  const { wrapSentenceToLines } = require('../components/deutsch/AbschreibUebungSection.tsx')
  const sentence = 'Äpfel Frühlingsspaziergang Öfen Übermut Straße.'
  for (const width of [140, 300, 697]) {
    assert.equal(wrapSentenceToLines(sentence, width, 29).join(' '), sentence,
      'Word wrapping must preserve capitalization, punctuation and spelling exactly')
  }
}

// Hilfsfunktionen zur präzisen Inspektion
function decodeHtmlEntities(str) {
  return str
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;|\u00a0/g, ' ')
}

function extractTemplateSentences(html) {
  // Sucht den Vorlage-Container mit class='...break-words'
  const matches = []
  const regex = /<div[^>]*\bbreak-words\b[^>]*>([\s\S]*?)<\/div>/g
  let m
  while ((m = regex.exec(html)) !== null) {
    const stripped = decodeHtmlEntities(m[1].replace(/<[^>]*>/g, '')).replace(/\s+/g, ' ').trim()
    matches.push(stripped)
  }
  return matches
}

function extractSvgTextContents(html) {
  // Extrahiert alle <text ...>Inhalte</text> aus SVGs
  const texts = []
  const regex = /<text\b[^>]*>([\s\S]*?)<\/text>/gi
  let m
  while ((m = regex.exec(html)) !== null) {
    const content = decodeHtmlEntities(m[1].replace(/<[^>]*>/g, '')).trim()
    texts.push(content)
  }
  return texts
}

// Deterministische Test-Fixtures
const deterministicFixtures = [
  {
    id: 'fix-1',
    vorlageSatz: 'Das liebe Lama malt ein Bild.',
    silben: ['Das', 'lie', 'be', 'La', 'ma', 'malt', 'ein', 'Bild.'],
    woerterAnzahl: 6,
    tipp: 'Achte auf den Satzanfang!',
    iconKey: 'lama',
  },
  {
    id: 'fix-2',
    vorlageSatz: 'Fuchs und Hase sagen gute Nacht.',
    silben: ['Fuchs', 'und', 'Ha', 'se', 'sa', 'gen', 'gu', 'te', 'Nacht.'],
    woerterAnzahl: 6,
    tipp: 'Groß und klein beachten!',
    iconKey: 'fox',
  },
]

// Independent reviewed corpus: correct sentences, spacing, capitals, punctuation and word counts.
// Copying has a fixed text target, not a unique handwriting or mandatory line-break shape.
const expectedCorpus = new Map([
  ['Das Lama ist da.', 4], ['Die Katze schläft tief.', 4], ['Der Hund bellt laut.', 4],
  ['Mama malt ein Haus.', 4], ['Die Sonne scheint warm.', 4], ['Wir lesen ein Buch.', 4],
  ['Der Fisch schwimmt schnell.', 4], ['Der Apfel ist rot und süß.', 6],
  ['Papa fährt ein blaues Auto.', 5], ['Ein kleiner Frosch hüpft.', 4],
])
const seen = new Set(), originalRandom = Math.random
let seed = 24
try {
  Math.random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296)
  for (const count of [1, 2, 3, 4, 5, 6]) for (let run = 0; run < 20; run++) {
    const generated = generateAbschreibUebungTask(count)
    assert.equal(generated.items.length, count)
    assert.equal(generated.solutionItems.length, count)
    assert.equal(new Set(generated.items.map(item => item.vorlageSatz)).size, count)
    generated.items.forEach((item, index) => {
      assert(expectedCorpus.has(item.vorlageSatz), 'Output belongs to independently reviewed corpus')
      assert.equal(item.woerterAnzahl, expectedCorpus.get(item.vorlageSatz))
      assert.deepEqual(generated.solutionItems[index], {
        id: item.id, vorlageSatz: item.vorlageSatz, woerterAnzahl: expectedCorpus.get(item.vorlageSatz),
      }, 'Complete, ordered, exact answer key')
      seen.add(item.vorlageSatz)
    })
  }
} finally { Math.random = originalRandom }
assert.deepEqual([...seen].sort(), [...expectedCorpus.keys()].sort(), 'Entire selectable corpus exercised')
for (const sentence of seen) for (const grade of [1, 2, 3, 4]) for (const isBwMode of [false, true]) {
  const props = { items: [{ vorlageSatz: sentence }], jahrgangsstufe: grade, isBwMode }
  const pupil = render(React.createElement(AbschreibUebungSection, props))
  const solution = render(React.createElement(AbschreibUebungSection, { ...props, isSolution: true }))
  assert.deepEqual(extractTemplateSentences(pupil), [sentence])
  assert.equal(extractSvgTextContents(solution).join(' '), sentence)
  assert.equal(extractSvgTextContents(pupil).length, 0)
}

// 1. Task-Generator Grundprüfung
const task = generateAbschreibUebungTask(4)
assert.equal(task.type, 'abschreib_uebung')
assert.equal(task.items.length, 4)
for (const item of task.items) {
  assert(item.vorlageSatz && item.vorlageSatz.length > 5, 'Gültiger Vorlagesatz')
  assert(item.woerterAnzahl >= 3, 'Mindestens 3 Wörter')
  assert(Array.isArray(item.silben) && item.silben.length >= item.woerterAnzahl, 'Silben vorhanden')
}

// 2. Schüler-Modus: exakte Vorlage und leere Schreibbereiche in allen Modi.
for (const grade of [1, 2, 3, 4]) for (const isBw of [false, true]) {
  const htmlPupil = render(React.createElement(AbschreibUebungSection, {
    items: deterministicFixtures,
    isSolution: false,
    isBwMode: isBw,
    jahrgangsstufe: grade,
  }))

  // Strukturmerkmale
  assert(htmlPupil.includes('a)'), 'Nummerierung a) vorhanden')
  assert(htmlPupil.includes('b)'), 'Nummerierung b) vorhanden')

  // Vorlagentexte: Präzise Wortprüfung nach Markup-Stripping (keine losen CSS-Klassen als Fallback)
  const extractedTemplates = extractTemplateSentences(htmlPupil)
  assert.equal(extractedTemplates.length, deterministicFixtures.length, 'Alle Vorlagesätze in Vorlagebereichen gefunden')
  assert.equal(extractedTemplates[0], deterministicFixtures[0].vorlageSatz, 'Vorlage 1 entspricht exakt dem Satz')
  assert.equal(extractedTemplates[1], deterministicFixtures[1].vorlageSatz, 'Vorlage 2 entspricht exakt dem Satz')

  for (const fixture of deterministicFixtures) {
    const words = fixture.vorlageSatz.replace(/[.,!?]/g, '').split(' ')
    for (const w of words) {
      assert(extractedTemplates.some(t => t.includes(w)), `Wort "${w}" im decodierten Vorlagentext enthalten`)
    }
  }

  // Abwesenheit von Lösungstext im Schüler-Schreibraum: Im Schüler-Modus dürfen keine <text>-Tags im Lineatur-SVG existieren
  const svgTexts = extractSvgTextContents(htmlPupil)
  assert.equal(svgTexts.length, 0, 'Schüler-Lineatur enthält keinerlei <text>-Elemente (kein Textspoiler)')
  assert(!htmlPupil.includes(deterministicFixtures[0].vorlageSatz + '</text>'), 'Lösungssatz 1 nicht im SVG gerendert')
  assert(!htmlPupil.includes(deterministicFixtures[1].vorlageSatz + '</text>'), 'Lösungssatz 2 nicht im SVG gerendert')
}

// 3. Lösungs-Modus (isSolution: true): Vollständiger Lösungstext im Lineatur-SVG vorhanden
// Getestet für alle relevanten Grundschul-Jahrgangsstufen (1-4) sowie Farbmodus vs. S/W
for (const grade of [1, 2, 3, 4]) {
  for (const isBw of [false, true]) {
    const htmlSol = render(React.createElement(AbschreibUebungSection, {
      items: deterministicFixtures,
      isSolution: true,
      isBwMode: isBw,
      jahrgangsstufe: grade,
    }))

    const svgTexts = extractSvgTextContents(htmlSol)
    assert(svgTexts.length >= deterministicFixtures.length, `Jahrgangsstufe ${grade} (BW: ${isBw}) enthält mindestens ${deterministicFixtures.length} Lösungs-SVG-Texte`)
    assert.equal(svgTexts.join(' '), deterministicFixtures.map(f => f.vorlageSatz).join(' '),
      'All solution words must occur exactly once, in item order, with original spelling')

    if (!isBw) {
      // Farb-Modus: Grüne Lösungsfarbe
      assert(htmlSol.includes('fill="#16a34a"'), `Klasse ${grade} Farb-Modus nutzt grüne Textfüllung #16a34a`)
    } else {
      // Schwarz-Weiß-Modus: Neutraler hoher Kontrast für Druck
      const textTags = htmlSol.match(/<text\b[^>]*>/g) || []
      assert(textTags.every(tag => tag.includes('fill="#111111"')), 'Actual solution text is neutral black')
    }
  }
}

// 4. Lineaturwahl & Zusatzzeilen
{
  const htmlExtra = render(React.createElement(AbschreibUebungSection, {
    items: deterministicFixtures.slice(0, 1),
    isSolution: false,
    jahrgangsstufe: 2,
    extraZeilen: 2,
  }))
  // 1 Hauptlineatur + 2 Extra-Lineaturen = mindestens 3 Lineatur-SVGs
  const svgMatches = (htmlExtra.match(/<svg\b/g) || []).length
  assert(svgMatches >= 3, `Mindestens 3 SVGs für Item mit 2 Extrazeilen (gefunden: ${svgMatches})`)
  // Auch Zusatzzeilen im Schülermodus enthalten keinen Lösungstext
  const extraSvgTexts = extractSvgTextContents(htmlExtra)
  assert.equal(extraSvgTexts.length, 0, 'Zusatzzeilen enthalten keinen Textspoiler')
  const base = render(React.createElement(AbschreibUebungSection, {
    items: deterministicFixtures.slice(0, 1), jahrgangsstufe: 2,
  }))
  const countLines = html => (html.match(/class="grundschul-lineatur\b/g) || []).length
  assert.equal(countLines(htmlExtra), countLines(base) + 2, 'Exactly two additional writing lines, not icon SVGs')
  for (const extraZeilen of [NaN, Infinity, -Infinity, -2, 2.8]) {
    const html = render(React.createElement(AbschreibUebungSection, {
      items: deterministicFixtures.slice(0, 1), jahrgangsstufe: 2, isSolution: true, extraZeilen,
    }))
    assert.equal(countLines(html), countLines(base) + (extraZeilen === 2.8 ? 2 : 0))
    assert.equal(extractSvgTextContents(html).join(' '), deterministicFixtures[0].vorlageSatz, 'Extra solution lines remain blank')
  }
}

// 5. Umlaute und Sonderzeichen (ä, ö, ü, ß)
{
  const umlauteItem = {
    id: 'umlaute-1',
    vorlageSatz: 'Fröhliche Bären pflücken süße Äpfel und schlafen spät.',
    silben: ['Fröh', 'li', 'che', 'Bä', 'ren', 'pflü', 'cken', 'sü', 'ße', 'Äp', 'fel', 'und', 'schla', 'fen', 'spät.'],
    woerterAnzahl: 8,
    tipp: 'Achte auf die Umlaute Ä, Ö, Ü und das scharfe ß!',
    iconKey: 'bear',
  }

  // Schüler-Ansicht: Umlaute in Vorlage vollständig
  const htmlUmlautePupil = render(React.createElement(AbschreibUebungSection, {
    items: [umlauteItem],
    isSolution: false,
    isBwMode: true,
    jahrgangsstufe: 2,
  }))
  const pupilTemplates = extractTemplateSentences(htmlUmlautePupil)
  assert.equal(pupilTemplates[0], umlauteItem.vorlageSatz, 'Umlaute-Satz in Vorlage vollständig erhalten')
  assert(htmlUmlautePupil.includes('Fröh') && htmlUmlautePupil.includes('Bä') && htmlUmlautePupil.includes('sü') && htmlUmlautePupil.includes('ße'), 'Umlaute und ß in Silben-Spans gerendert')
  assert(!htmlUmlautePupil.includes('@import'), 'Keine externen Webfonts')

  // Lösungs-Ansicht: Umlaute im SVG-Lösungstext vollständig
  const htmlUmlauteSol = render(React.createElement(AbschreibUebungSection, {
    items: [umlauteItem],
    isSolution: true,
    jahrgangsstufe: 2,
  }))
  const solSvgTexts = extractSvgTextContents(htmlUmlauteSol)
  assert.equal(solSvgTexts.join(' '), umlauteItem.vorlageSatz, 'Umlaute-Satz im Lösungs-SVG exakt erhalten')
}

// 6. TDD / Mutations- & Negativtests: Sicherstellen, dass fehlender/verstümmelter Lösungstext detektiert wird
{
  // Testfunktion zur Validierung von Lösungs-Markup
  function verifySolutionMarkup(html, expectedSentence) {
    const texts = extractSvgTextContents(html)
    if (texts.join(' ') !== expectedSentence) {
      throw new Error(`Assertion failed: Expected solution text "${expectedSentence}" not found in SVG writing area.`)
    }
  }

  const validSolHtml = render(React.createElement(AbschreibUebungSection, {
    items: [deterministicFixtures[0]],
    isSolution: true,
    jahrgangsstufe: 1,
  }))
  // Positivfall muss bestehen
  verifySolutionMarkup(validSolHtml, deterministicFixtures[0].vorlageSatz)

  // Negativfall 1: Lösungstext komplett aus dem SVG gelöscht / weggelassen
  const mutatedHtmlDeleted = validSolHtml.replace(/<text\b[\s\S]*?<\/text>/g, '')
  assert.throws(
    () => verifySolutionMarkup(mutatedHtmlDeleted, deterministicFixtures[0].vorlageSatz),
    /Assertion failed: Expected solution text/,
    'Mutation (gelöschter Lösungstext) muss von Verifikationsassertion gefangen werden'
  )

  // Negativfall 2: Verfälschter/unvollständiger Lösungstext
  const mutatedHtmlTruncated = validSolHtml.replace(/(<text\b[^>]*>)[\s\S]*?(<\/text>)/, '$1Unvollstaendig...$2')
  assert.throws(
    () => verifySolutionMarkup(mutatedHtmlTruncated, deterministicFixtures[0].vorlageSatz),
    /Assertion failed: Expected solution text/,
    'Mutation (verfälschter Lösungstext) muss von Verifikationsassertion gefangen werden'
  )
}

// 7. Regression: Natural-Size Word Wrapping & Zeilen-Konsistenz (TASK-024)
// Bei langen Sätzen müssen Schüler- und Lösungsmodus dieselbe Anzahl an Zeilen haben
// und der Lösungstext darf nicht über die Schreibfläche hinausragen, sondern muss umgebrochen werden.
{
  const longSentence = 'Fröhliche Bären pflücken süße Äpfel und schlafen danach tief und fest im warmen Wald.'
  const longItem = { vorlageSatz: longSentence, iconKey: 'bear' }

  for (const grade of [1, 2, 3, 4]) {
    const pupilHtml = render(React.createElement(AbschreibUebungSection, {
      items: [longItem],
      isSolution: false,
      jahrgangsstufe: grade,
    }))
    const solHtml = render(React.createElement(AbschreibUebungSection, {
      items: [longItem],
      isSolution: true,
      jahrgangsstufe: grade,
    }))

    const pupilSvgLines = (pupilHtml.match(/<svg[^>]*class="grundschul-lineatur/g) || []).length
    const solSvgLines = (solHtml.match(/<svg[^>]*class="grundschul-lineatur/g) || []).length

    assert.equal(pupilSvgLines, solSvgLines, `Klasse ${grade}: Schüler- und Lösungsansicht müssen exakt dieselbe Zeilenanzahl haben`)
    assert(pupilSvgLines >= 2, `Klasse ${grade}: Ein langer Satz muss auf mehrere Zeilen umbrechen (erhalten: ${pupilSvgLines})`)

    // No invented hyphens or spelling changes, including across line boundaries.
    const solTexts = extractSvgTextContents(solHtml)
    const joinedSolText = solTexts.join(' ')
    assert.equal(joinedSolText, longSentence, `Klasse ${grade}: Zusammengesetzter Lösungstext muss exakt dem Vorlagesatz entsprechen`)
  }
}

// Unknown long words must never acquire invented spelling or disappear silently.
{
  const { wrapSentenceToLines } = require('../components/deutsch/AbschreibUebungSection.tsx')
  const sentence = 'Donaudampfschifffahrtsgesellschaftskapitänswitwe bleibt unverändert.'
  assert.equal(wrapSentenceToLines(sentence, 140, 34).join(' '), sentence, 'Umbruch darf keine Trennstriche oder Schreibweisen erfinden')
  for (const isSolution of [false, true]) {
    const html = render(React.createElement(AbschreibUebungSection, { items: [{ vorlageSatz: sentence }], defaultWritingWidth: 140, isSolution }))
    assert(html.includes('data-writing-overflow="true"'), 'Nicht passende Wörter müssen als Layoutproblem erkennbar sein')
    assert.deepEqual(extractTemplateSentences(html), [sentence], 'Even the overflow template is complete')
    assert.equal(extractSvgTextContents(html).length, 0, 'No clipped SVG solution in overflow case')
    const fallback = /<p data-overflow-solution="true">([^<]*)<\/p>/.exec(html)
    assert.equal(fallback ? decodeHtmlEntities(fallback[1]) : null, isSolution ? sentence : null)
    assert(html.includes('zusätzliche Schreibseite'), 'Overflow has a visible action, not merely a data flag')
  }
}

// Lineatur can be disabled without removing the writing space or the solution.
{
  const props = { items: [deterministicFixtures[0]], isSolution: true }
  const normal = extractSvgTextContents(render(React.createElement(AbschreibUebungSection, props)))
  for (const defaultWritingWidth of [0, -1, NaN, Infinity, -Infinity]) {
    assert.deepEqual(extractSvgTextContents(render(React.createElement(AbschreibUebungSection,
      { ...props, defaultWritingWidth }))), normal, 'Invalid width falls back to usable A4 width')
  }
}

for (const isSolution of [false, true]) {
  const html = render(React.createElement(AbschreibUebungSection, {
    items: [deterministicFixtures[0]], useLineatur: false, isSolution, extraZeilen: NaN,
  }))
  assert(!html.includes('grundschul-lineatur'), 'Abgewählte Lineatur darf nicht erscheinen')
  assert(html.includes('data-writing-line="true"'), 'Freier Schreibraum bleibt erhalten')
  assert.equal(extractSvgTextContents(html).length, 0)
  if (isSolution) assert(html.includes(deterministicFixtures[0].vorlageSatz))
}

console.log('PASS deutsch_abschreiben: Deterministic template word extraction, pupil SVG spoiler-freedom, solution text integrity across grades 1-4 & BW/color, and mutation tests verified successfully.')

if (process.argv.includes('--browser')) runBrowserChecks().catch(error => { console.error(error); process.exitCode = 1 })

async function runBrowserChecks() {
  const { spawn } = require('node:child_process')
  const { pathToFileURL } = require('node:url')
  const { CHROME_PATH, CDPClient, getFreePort } = await import('../scripts/export_audit_topic.mjs')
  assert(CHROME_PATH, 'Local Chrome/Edge required')
  const output = path.join(process.env.LOCALAPPDATA, 'hermes/cache/scratch/task024-abschreiben')
  fs.mkdirSync(output, { recursive: true })
  // Compile the actual component and its local dependencies, with real React effects.
  const factories = {}, mappings = {}
  function collect(file) {
    if (factories[file]) return
    const code = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: {
      module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React, esModuleInterop: true, target: ts.ScriptTarget.ES2020,
    } }).outputText
    factories[file] = code
    mappings[file] = {}
    for (const [, name] of code.matchAll(/require\("([^"]+)"\)/g)) {
      if (['react', 'react-dom'].includes(name)) continue
      const target = require.resolve(name.startsWith('@/') ? path.join(root, name.slice(2)) : path.resolve(path.dirname(file), name))
      mappings[file][name] = target
      collect(target)
    }
  }
  const entry = require.resolve('../components/deutsch/AbschreibUebungSection.tsx')
  collect(entry)
  const css = await require('postcss')([require('tailwindcss')({
    content: Object.keys(factories), corePlugins: { preflight: true },
  })]).process('@tailwind base; @tailwind utilities;', { from: undefined })
  const sentences = [
    'Das Lama ist da.',
    'Fröhliche Bären pflücken süße Äpfel und schlafen danach tief und fest im warmen Wald.',
    'Ein Frühlingsspaziergang macht Spaß.',
  ]
  const cases = []
  for (const jahrgangsstufe of [1, 2, 3, 4]) for (const isBwMode of [false, true]) for (const isSolution of [false, true]) {
    cases.push({ jahrgangsstufe, isBwMode, isSolution, extraZeilen: 1,
      items: sentences.map((vorlageSatz, i) => ({ id: `case-${i}`, vorlageSatz, iconKey: 'lama' })) })
  }
  cases.push({ jahrgangsstufe: 1, isBwMode: true, isSolution: true, useLineatur: false,
    items: [{ vorlageSatz: sentences[1] }] })
  cases.push({ jahrgangsstufe: 1, isBwMode: true, isSolution: true, defaultWritingWidth: 140,
    items: [{ vorlageSatz: 'Donaudampfschifffahrtsgesellschaftskapitänswitwe bleibt unverändert.' }] })
  const bundle = `const factories={${Object.entries(factories).map(([id, code]) => JSON.stringify(id) + ':function(module,exports,require){' + code + '\n}').join(',')}};
    const mappings=${JSON.stringify(mappings)},cache={};
    function load(id){if(id==='react')return React;if(id==='react-dom')return ReactDOM;
      if(cache[id])return cache[id].exports;const m={exports:{}};cache[id]=m;
      factories[id](m,m.exports,name=>load(mappings[id][name]||name));return m.exports;}
    const Component=load(${JSON.stringify(entry)}).AbschreibUebungSection;
    const cases=${JSON.stringify(cases)};
    window.draw=(index,override={})=>{const props={...cases[index],...override};
      ReactDOM.flushSync(()=>window.roots[index].render(React.createElement(Component,props)));};
    window.roots=cases.map((props,index)=>ReactDOM.createRoot(document.getElementById('case-'+index)));
    cases.forEach((_,i)=>draw(i));window.ready=true;`
  const html = `<!doctype html><html lang="de"><meta charset="utf-8"><style>${css.css}
    @page{size:A4;margin:12mm}body{margin:0;background:white;color:black;font-family:Arial,sans-serif}
    article{width:186mm;break-after:page}article:last-child{break-after:auto}
    h1{font-size:18px;margin:0 0 12px}*{print-color-adjust:exact}
    </style><body>${cases.map((c, i) => `<article data-case="${i}"><h1>Lineatur ${c.jahrgangsstufe} – ${c.isBwMode ? 'S/W' : 'Farbe'} – ${c.isSolution ? 'Lösung' : 'Schüler'}</h1><div id="case-${i}" style="${i === cases.length - 1 ? 'width:140px' : ''}"></div></article>`).join('')}
    <script>${fs.readFileSync(path.join(root, 'node_modules/react/umd/react.development.js'), 'utf8')}</script>
    <script>${fs.readFileSync(path.join(root, 'node_modules/react-dom/umd/react-dom.development.js'), 'utf8')}</script>
    <script>${bundle.replace(/<\/script/gi, '<\\/script')}</script></body></html>`
  const htmlPath = path.join(output, 'abschreiben.html')
  fs.writeFileSync(htmlPath, html)
  const port = await getFreePort(9520)
  const chrome = spawn(CHROME_PATH, ['--headless=new', '--no-sandbox', '--disable-gpu', `--remote-debugging-port=${port}`, `--user-data-dir=${path.join(output, 'chrome-profile')}`, '--window-size=850,1250', 'about:blank'], { stdio: 'ignore', windowsHide: true })
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
  let socket, cdp
  try {
    let target
    for (let i = 0; i < 100 && !target; i++) {
      try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page') } catch {}
      if (!target) await sleep(100)
    }
    assert(target, 'Browser must start')
    socket = new WebSocket(target.webSocketDebuggerUrl)
    await new Promise((resolve, reject) => { socket.onopen = resolve; socket.onerror = reject })
    cdp = new CDPClient(socket)
    await cdp.send('Page.enable')
    await cdp.send('Page.navigate', { url: pathToFileURL(htmlPath).href })
    for (let i = 0; i < 100; i++) {
      if (await cdp.eval('window.ready && document.querySelectorAll(".grundschul-lineatur").length > 0')) break
      await sleep(100)
    }
    await cdp.eval('document.fonts.ready.then(()=>true)')
    await sleep(500)
    assert.equal(await cdp.eval('performance.getEntriesByType("resource").length'), 0, 'No font downloads or external resources')
    const results = {}
    for (const media of ['screen', 'print']) {
      await cdp.send('Emulation.setEmulatedMedia', { media })
      await cdp.eval('window.dispatchEvent(new Event("beforeprint"))')
      await sleep(200)
      const rows = await cdp.eval(`Array.from(document.querySelectorAll('article')).map(article=>({
        index:Number(article.dataset.case), height:article.getBoundingClientRect().height,
        lines:article.querySelectorAll('.grundschul-lineatur').length,
        texts:Array.from(article.querySelectorAll('text')).map(t=>({text:t.textContent,
          right:Number(t.getAttribute('x'))+t.getComputedTextLength(),width:t.ownerSVGElement.getBoundingClientRect().width})),
        overflow:Array.from(article.querySelector('[id^="case-"]').querySelectorAll('*')).filter(e=>e.getBoundingClientRect().right>article.querySelector('[id^="case-"]').getBoundingClientRect().right+1).map(e=>e.tagName+':'+e.className),
        fullText:article.textContent,
        spanColors:Array.from(article.querySelectorAll('span')).map(span=>getComputedStyle(span).color),
        warning:!!article.querySelector('[data-writing-overflow="true"]')
      }))`)
      assert.equal(rows.length, cases.length)
      for (const row of rows) {
        assert(row.height <= 1031, 'Fixture must fit a single physical A4 page')
        assert.deepEqual(row.overflow, [], `No horizontal clipping: ${JSON.stringify(row)}`)
        if (cases[row.index].isBwMode) assert(row.spanColors.every(color => color === 'rgb(0, 0, 0)'), 'Actual S/W text is black, including nested syllable spans')
        for (const t of row.texts) assert(t.right <= t.width - 1, `Text exceeds its SVG: ${JSON.stringify(t)}`)
        if (row.index < 16) {
          assert.equal(row.warning, false, 'Representative A4 text must fit')
          assert.equal(row.texts.map(t => t.text).join(' '), cases[row.index].isSolution ? sentences.join(' ') : '')
          if (cases[row.index].isSolution) assert.equal(row.lines, rows[row.index - 1].lines, 'Pupil and solution have identical writing space')
        }
      }
      assert(rows.at(-1).warning, 'Unbreakable overlong words get an actionable diagnostic')
      results[media] = rows
    }
    // A real resize must update the mounted component, not just the SSR estimate.
    await cdp.eval('document.getElementById("case-1").style.width="360px"')
    await sleep(300)
    const narrowLines = await cdp.eval('document.getElementById("case-1").querySelectorAll(".grundschul-lineatur").length')
    assert(narrowLines > results.print[1].lines, 'Narrower writing area gets additional lines')
    await cdp.eval('document.getElementById("case-1").style.width=""')
    await sleep(300)
    await cdp.eval('window.draw(1,{items:[]})')
    await cdp.eval('document.getElementById("case-1").style.width="360px"')
    await sleep(100)
    await cdp.eval('window.draw(1)')
    await sleep(300)
    assert.equal(await cdp.eval('document.getElementById("case-1").querySelectorAll(".grundschul-lineatur").length'), narrowLines,
      'Empty-to-filled component measures its new container and restores resize observation')
    await cdp.eval('document.getElementById("case-1").style.width=""')
    await sleep(300)
    fs.writeFileSync(path.join(output, 'measurements.json'), JSON.stringify(results, null, 2))
    const pdf = await cdp.send('Page.printToPDF', { preferCSSPageSize: true, printBackground: true, displayHeaderFooter: false })
    fs.writeFileSync(path.join(output, 'abschreiben.pdf'), Buffer.from(pdf.data, 'base64'))
    console.log('PASS real mounted React screen/print, resize and PDF: ' + output)
  } finally {
    if (cdp) await cdp.send('Browser.close').catch(() => {})
    if (socket) socket.close()
    chrome.kill()
  }
}
