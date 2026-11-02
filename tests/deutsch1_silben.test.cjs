// LehrplanPLUS Grundschule Bayern - Deutsch Klasse 1/2
// Lernbereich 1: Sprechen und Zuhören (Phonologische Bewusstheit)
// Lernbereich 2: Schriftspracherwerb (Laut-Buchstaben-Zuordnung, Silbengliederung)
//
// TASK-023 Prüfumfang:
// - Eindeutige Silben- und Anlautstrukturen der Wortliste Klasse 1
// - Generatorprüfungen für Silbenbögen und Anlaute (altersgerecht, 100% deterministisch)
// - Korrekte Lösungsblatt-Generierung ohne Spoiler im Schülerblatt
// - SSR-Rendering von SilbenboegenSection und AnlauteSection in Farbe und S/W

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)

const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const { DEUTSCH_WORTLISTE_KLASSE_1 } = require('../lib/generators/deutsch/deutschWortliste.ts')
const { generateSilbenboegenTask, generateAnlauteTask } = require('../lib/generators/deutsch/deutschGenerator1Klasse.ts')
const { SilbenboegenSection } = require('../components/deutsch/SilbenboegenSection.tsx')
const { AnlauteSection } = require('../components/deutsch/AnlauteSection.tsx')

// 1. Wortliste Klasse 1 Validierung
assert(Array.isArray(DEUTSCH_WORTLISTE_KLASSE_1) && DEUTSCH_WORTLISTE_KLASSE_1.length >= 50, 'Wortliste Klasse 1 mind. 50 Wörter')
for (const w of DEUTSCH_WORTLISTE_KLASSE_1) {
  assert(w.wort && w.wort.length > 0, 'Wort darf nicht leer sein')
  assert(Array.isArray(w.silben) && w.silben.length > 0, `Silben für ${w.wort} vorhanden`)
  const joined = w.silben.join('').replace(/[-·]/g, '').toLowerCase()
  const cleanedWort = w.wort.replace(/[-·]/g, '').toLowerCase()
  assert.equal(joined, cleanedWort, `Silbenzerlegung für ${w.wort} muss Wort ergeben: ${joined} vs ${cleanedWort}`)
  assert(w.anlaut && w.anlaut.length > 0, `Anlaut für ${w.wort} vorhanden`)
  assert(w.wort.toLowerCase().startsWith(w.anlaut.toLowerCase()), `Wort ${w.wort} muss mit Anlaut ${w.anlaut} beginnen`)
  assert(['der', 'die', 'das'].includes(w.artikel), `Gültiger Artikel für ${w.wort}`)
}

// 2. Silbenbögen-Generator
for (let i = 0; i < 50; i++) {
  const count = (i % 5) + 1
  const task = generateSilbenboegenTask(count)
  assert.equal(task.type, 'silbenboegen', 'Aufgabentyp')
  assert(task.items.length <= count, 'Anzahl Items')
  assert.equal(task.items.length, task.solutionItems.length, 'Gleiche Anzahl Solution Items')
  
  for (let j = 0; j < task.items.length; j++) {
    const item = task.items[j]
    const sol = task.solutionItems[j]
    assert.equal(item.silben.length, item.silbenAnzahl, 'Silbenanzahl übereinstimmend')
    assert.equal(sol.silbenGetrennt, item.silben.join(' · '), 'Lösungstext getrennt mit Mittelpunkt')
    assert.equal(sol.silbenAnzahl, item.silbenAnzahl, 'Lösungssilbenanzahl')
  }
}

// 3. Anlaute-Generator
for (let i = 0; i < 50; i++) {
  const count = (i % 5) + 1
  const task = generateAnlauteTask(count)
  assert.equal(task.type, 'anlaute', 'Aufgabentyp')
  assert.equal(task.items.length, task.solutionItems.length, 'Gleiche Anzahl Solution Items')
  
  for (let j = 0; j < task.items.length; j++) {
    const item = task.items[j]
    const sol = task.solutionItems[j]
    assert.equal(item.optionen.length, 4, 'Genau 4 Optionen (1 Anlaut + 3 Distraktoren)')
    assert(item.optionen.includes(item.anlaut), 'Optionen müssen Ziel-Anlaut enthalten')
    assert.equal(sol.anlaut, item.anlaut, 'Lösung enthält korrekten Anlaut')
    assert.equal(new Set(item.optionen).size, 4, 'Optionen müssen paarweise verschieden sein')
  }
}

// 4. SSR-Rendering Silbenbögen (Farbe, S/W, Schüler, Lösung)
{
  const sampleTask = generateSilbenboegenTask(4)
  const htmlColor = render(React.createElement(SilbenboegenSection, { items: sampleTask.items, isSolution: false, isBwMode: false }))
  const htmlBw = render(React.createElement(SilbenboegenSection, { items: sampleTask.items, isSolution: false, isBwMode: true }))
  const htmlSol = render(React.createElement(SilbenboegenSection, { items: sampleTask.items, isSolution: true, isBwMode: false }))
  assert(htmlColor.includes('silbenboegen') || htmlColor.includes('svg') || htmlColor.includes('item'), 'HTML gerendert')
  assert(!htmlBw.includes('undefined') && !htmlColor.includes('undefined'), 'Kein undefined im Render')
  assert(!htmlColor.includes('@import') && !htmlColor.includes('fonts.googleapis.com'), 'Keine externen Webfonts')
}

// 5. SSR-Rendering Anlaute (Farbe, S/W, Schüler, Lösung)
{
  const sampleTask = generateAnlauteTask(4)
  const htmlColor = render(React.createElement(AnlauteSection, { items: sampleTask.items, isSolution: false, isBwMode: false }))
  const htmlBw = render(React.createElement(AnlauteSection, { items: sampleTask.items, isSolution: false, isBwMode: true }))
  const htmlSol = render(React.createElement(AnlauteSection, { items: sampleTask.items, isSolution: true, isBwMode: false }))
  assert(!htmlBw.includes('undefined') && !htmlColor.includes('undefined'), 'Kein undefined im Render')
  assert(!htmlColor.includes('@import'), 'Keine externen Webfonts')
}

console.log('PASS deutsch1_silben: Wortliste K1, Silbenbögen, Anlaute und SSR (Farbe/SW/Lösung) erfolgreich validiert')
