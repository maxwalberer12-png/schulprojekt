// LehrplanPLUS Grundschule Bayern - Deutsch Klasse 2
// Lernbereich 4: Sprache und Sprachgebrauch untersuchen
// 4.2 Sprachliche Strukturen untersuchen: Silbentrennung, Wortbausteine, Groß-/Kleinschreibung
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
      assert(htmlSol.includes('fill="#111827"'), 'S/W-Modus muss dunkle Lösungsschrift rendern')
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
      assert(htmlSol.includes('fill="#111827"'), 'S/W-Modus WB dunkle Schrift')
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
      assert(htmlSol.includes('fill="#111827"'), 'S/W-Modus GK dunkle Lineaturschrift')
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

console.log('PASS deutsch2_rechtschreibung: Silbentrennung, Wortbausteine, Groß-/Kleinschreibung und SSR-Renderer validiert')
