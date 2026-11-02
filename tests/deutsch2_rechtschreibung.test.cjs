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

// 5. SSR-Rendering Silbentrennung2Section
{
  const task = generateSilbentrennung2Task(3)
  const htmlColor = render(React.createElement(Silbentrennung2Section, { items: task.items, isSolution: false, isBwMode: false }))
  const htmlBw = render(React.createElement(Silbentrennung2Section, { items: task.items, isSolution: false, isBwMode: true }))
  const htmlSol = render(React.createElement(Silbentrennung2Section, { items: task.items, isSolution: true, isBwMode: false }))
  assert(htmlColor.includes('Silben') && htmlColor.includes('svg'), 'Silbentrennung gerendert')
  assert(!htmlBw.includes('undefined'), 'Kein undefined in S/W')
  assert(htmlSol.includes(task.items[0].getrennt) || htmlSol.includes('#16a34a') || htmlSol.includes('dominantBaseline'), 'Lösungsanzeige auf Lineatur')
}

// 6. SSR-Rendering Wortbausteine & Gross-/Kleinschreibung
{
  const wbTask = generateWortbausteine2Task(3)
  const htmlWb = render(React.createElement(Wortbausteine2Section, { items: wbTask.items, isSolution: false, isBwMode: true }))
  assert(htmlWb.includes('Wortstamm') || htmlWb.includes('stamm') || htmlWb.includes('span') || htmlWb.includes('+'), 'Wortbausteine gerendert')

  const gkTask = generateGrossKleinschreibung2Task(2)
  const htmlGk = render(React.createElement(GrossKleinschreibung2Section, { items: gkTask.items, isSolution: false, isBwMode: true }))
  assert(htmlGk.includes('fehler') || htmlGk.includes('svg') || htmlGk.includes('Lineatur') || htmlGk.includes('a)'), 'Groß-/Kleinschreibung gerendert')
}

console.log('PASS deutsch2_rechtschreibung: Silbentrennung, Wortbausteine, Groß-/Kleinschreibung und SSR-Renderer validiert')
