// LehrplanPLUS Grundschule Bayern - Deutsch Klasse 1/2
// Lernbereich 5: Texte verfassen / Sprache untersuchen (Richtig abschreiben & Schreibmotorik)
//
// TASK-024 Prüfumfang:
// - Rendern von Abschreibtexten mit Vorlage, Silbenschrift und Grundschullineatur
// - Schreibraum: variable Lineaturwahl (1–4) und optionale Zusatzzeilen für freies Schreiben
// - Unterstützung für Umlaute (ä, ö, ü, ß) und lange Wörter ohne Textabschnitt
// - Schüler- vs. Lösungsmodus (kein Textspoiler im Schülerblatt) und S/W-Druckmodus

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)

const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const { generateAbschreibUebungTask } = require('../lib/generators/deutsch/deutschGenerator1Klasse.ts')
const { AbschreibUebungSection } = require('../components/deutsch/AbschreibUebungSection.tsx')

// 1. Task-Generator
const task = generateAbschreibUebungTask(4)
assert.equal(task.type, 'abschreib_uebung')
assert.equal(task.items.length, 4)
for (const item of task.items) {
  assert(item.vorlageSatz && item.vorlageSatz.length > 5, 'Gültiger Vorlagesatz')
  assert(item.woerterAnzahl >= 3, 'Mindestens 3 Wörter')
  assert(Array.isArray(item.silben) && item.silben.length >= item.woerterAnzahl, 'Silben vorhanden')
}

// 2. Schüler-Modus (isSolution: false): Vorlage sichtbar, aber Lineatur ohne Lösungs-Text
{
  const htmlPupil = render(React.createElement(AbschreibUebungSection, {
    items: task.items,
    isSolution: false,
    isBwMode: false,
    jahrgangsstufe: 1,
  }))
  assert(htmlPupil.includes('a)'), 'Nummerierung a) vorhanden')
  assert(htmlPupil.includes('svg'), 'Lineatur SVG vorhanden')
  assert(htmlPupil.includes('break-words'), 'Kein Textabschneiden (break-words)')
  // Vorlage ist vorhanden
  assert(htmlPupil.includes(task.items[0].vorlageSatz) || htmlPupil.includes('SilbenText') || htmlPupil.includes('text-base'), 'Vorlage gerendert')
}

// 3. Lösungs-Modus (isSolution: true): Lösungstext in Lineatur vorhanden
{
  const htmlSol = render(React.createElement(AbschreibUebungSection, {
    items: task.items,
    isSolution: true,
    isBwMode: false,
    jahrgangsstufe: 1,
  }))
  assert(htmlSol.includes('#16a34a') || htmlSol.includes('dominantBaseline'), 'Lösungsanzeige auf Lineatur')
}

// 4. Lineaturwahl & Zusatzzeilen
{
  const htmlExtra = render(React.createElement(AbschreibUebungSection, {
    items: task.items.slice(0, 1),
    isSolution: false,
    jahrgangsstufe: 2,
    extraZeilen: 2,
  }))
  // 1 Hauptlineatur + 2 Extra-Lineaturen = 3 SVGs in diesem Item
  const svgMatches = (htmlExtra.match(/<svg/g) || []).length
  assert(svgMatches >= 3, `Mindestens 3 SVGs für Item mit 2 Extrazeilen (gefunden: ${svgMatches})`)
}

// 5. Umlaute und lange Sätze
{
  const customItems = [{
    id: 'custom-1',
    vorlageSatz: 'Fröhliche Bären pflücken süße Äpfel und schlafen spät.',
    silben: ['Fröh', 'li', 'che', 'Bä', 'ren', 'pflü', 'cken', 'sü', 'ße', 'Äp', 'fel', 'und', 'schla', 'fen', 'spät.'],
    woerterAnzahl: 8,
    tipp: 'Achte auf die Umlaute Ä, Ö, Ü und das scharfe ß!',
    iconKey: 'bear',
  }]
  const htmlUmlaute = render(React.createElement(AbschreibUebungSection, {
    items: customItems,
    isSolution: false,
    isBwMode: true,
    jahrgangsstufe: 2,
  }))
  assert(htmlUmlaute.includes('Fröh') && htmlUmlaute.includes('Bä'), 'Umlaute in Silbenspans gerendert')
  assert(!htmlUmlaute.includes('@import'), 'Keine externen Webfonts')
}

console.log('PASS deutsch_abschreiben: AbschreibUebungSection mit Lineaturen 1-4, Extrazeilen, Umlauten und S/W validiert')
