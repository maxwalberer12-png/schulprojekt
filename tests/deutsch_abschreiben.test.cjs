// LehrplanPLUS Grundschule Bayern - Deutsch Klasse 1/2
// Lernbereich 5: Texte verfassen / Sprache untersuchen (Richtig abschreiben & Schreibmotorik)
//
// TASK-024 Prüfumfang (präziser SSR-Markup- & Struktur-Scope):
// - Deterministische Fixtures: Vorlagentext-Wörter via HTML-Entschachtelung/Entity-Decoding verifiziert
// - Schüler-Modus: Kein Lösungs- oder Antwort-Text im gesamten Lineatur-SVG-Schreibbereich (<text> tags abwesend)
// - Lösungs-Modus: Vollständiger Lösungstext im Lineatur-SVG (<text>...) für Jahrgangsstufen 1-4 sowie Farbe (#16a34a) und S/W (#111827)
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
    assert.equal(svgTexts.length, deterministicFixtures.length, `Jahrgangsstufe ${grade} (BW: ${isBw}) enthält exakt ${deterministicFixtures.length} Lösungs-SVG-Texte`)
    assert.equal(svgTexts[0], deterministicFixtures[0].vorlageSatz, `Klasse ${grade} SVG-Text 0 stimmt exakt überein`)
    assert.equal(svgTexts[1], deterministicFixtures[1].vorlageSatz, `Klasse ${grade} SVG-Text 1 stimmt exakt überein`)

    if (!isBw) {
      // Farb-Modus: Grüne Lösungsfarbe
      assert(htmlSol.includes('fill="#16a34a"'), `Klasse ${grade} Farb-Modus nutzt grüne Textfüllung #16a34a`)
    } else {
      // Schwarz-Weiß-Modus: Hoher Kontrast für Druck (#111827)
      assert(htmlSol.includes('fill="#111827"'), `Klasse ${grade} S/W-Modus nutzt druckoptimierte Füllung #111827`)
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
  assert.equal(solSvgTexts[0], umlauteItem.vorlageSatz, 'Umlaute-Satz im Lösungs-SVG exakt erhalten')
}

// 6. TDD / Mutations- & Negativtests: Sicherstellen, dass fehlender/verstümmelter Lösungstext detektiert wird
{
  // Testfunktion zur Validierung von Lösungs-Markup
  function verifySolutionMarkup(html, expectedSentence) {
    const texts = extractSvgTextContents(html)
    if (!texts.includes(expectedSentence)) {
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
  const mutatedHtmlTruncated = validSolHtml.replace(deterministicFixtures[0].vorlageSatz, 'Unvollstaendig...')
  assert.throws(
    () => verifySolutionMarkup(mutatedHtmlTruncated, deterministicFixtures[0].vorlageSatz),
    /Assertion failed: Expected solution text/,
    'Mutation (verfälschter Lösungstext) muss von Verifikationsassertion gefangen werden'
  )
}

console.log('PASS deutsch_abschreiben: Deterministic template word extraction, pupil SVG spoiler-freedom, solution text integrity across grades 1-4 & BW/color, and mutation tests verified successfully.')
