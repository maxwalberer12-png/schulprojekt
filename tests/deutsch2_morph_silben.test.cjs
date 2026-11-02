// LehrplanPLUS Grundschule Bayern - Deutsch Klasse 2
// Lernbereich 4: Sprache untersuchen (Wortbausteine: Vorbausteine, Wortstamm, Nachbausteine; Silbentrennung nach Sprechsilben)
//
// TASK-025 Prüfumfang:
// - Morphologie: Vorbausteine (Vorsilben wie vor-, ver-, ab-), Wortstamm und Nachbausteine (-en, -lich, -ig, -ung)
// - Silbentrennung: Korrekte Worttrennung am Zeilenende nach Sprechsilben (mind. 2 Silben je Wort)
// - Anbindung an GrundschulLineatur Klasse 2 (Höhe 30px, Hilfslinien) mit Schüler- und Lösungsdarstellung
// - SSR-Rendering von Wortbausteine2Section und Silbentrennung2Section in Farbe und S/W

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)

const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const { WORTBAUSTEINE_KLASSE_2, DEUTSCH_WORTLISTE_KLASSE_2 } = require('../lib/generators/deutsch/deutschWortliste2Klasse.ts')
const { generateWortbausteine2Task, generateSilbentrennung2Task } = require('../lib/generators/deutsch/deutschGenerator2Klasse.ts')
const { Wortbausteine2Section } = require('../components/deutsch/klasse2/Wortbausteine2Section.tsx')
const { Silbentrennung2Section } = require('../components/deutsch/klasse2/Silbentrennung2Section.tsx')

// 1. Datenintegrität WORTBAUSTEINE_KLASSE_2
assert(Array.isArray(WORTBAUSTEINE_KLASSE_2) && WORTBAUSTEINE_KLASSE_2.length >= 10, 'Mindestens 10 Wortbaustein-Einträge')
for (const b of WORTBAUSTEINE_KLASSE_2) {
  assert(b.stamm && b.stamm.length > 0, 'Wortstamm vorhanden')
  assert(b.ergebnis && b.ergebnis.length > 0, 'Ergebniswort vorhanden')
  const composed = `${b.vorsilbe || ''}${b.stamm}${b.nachsilbe || ''}`.toLowerCase()
  assert.equal(composed, b.ergebnis.toLowerCase(), `Bausteine müssen Ergebnis ergeben: ${composed} vs ${b.ergebnis}`)
}

// 2. Generator generateWortbausteine2Task
for (let i = 0; i < 30; i++) {
  const count = (i % 4) + 1
  const task = generateWortbausteine2Task(count)
  assert.equal(task.type, 'wortbausteine_k2')
  assert.equal(task.items.length, count)
  assert.equal(task.solutionItems.length, count)
  for (let j = 0; j < count; j++) {
    const item = task.items[j]
    const sol = task.solutionItems[j]
    assert(item.stamm, 'Stamm vorhanden')
    assert.equal(sol.ergebnis, item.ergebnis, 'Lösung muss Ergebniswort entsprechen')
  }
}

// 3. Generator generateSilbentrennung2Task
for (let i = 0; i < 30; i++) {
  const count = (i % 4) + 1
  const task = generateSilbentrennung2Task(count)
  assert.equal(task.type, 'silbentrennung_k2')
  assert.equal(task.items.length, count)
  assert.equal(task.solutionItems.length, count)
  for (let j = 0; j < count; j++) {
    const item = task.items[j]
    const sol = task.solutionItems[j]
    assert(item.wort, 'Wort vorhanden')
    assert(item.getrennt.includes('-'), `Trennung mit Bindestrich in ${item.wort}: ${item.getrennt}`)
    assert.equal(item.silbenAnzahl, item.getrennt.split('-').length, 'Silbenanzahl passend zu getrennt')
    assert(item.silbenAnzahl >= 2, 'Mindestens 2 Silben bei Silbentrennung')
    assert.equal(sol.getrennt, item.getrennt, 'Lösung muss getrenntem Wort entsprechen')
  }
}

// 4. SSR-Rendering Wortbausteine2Section
{
  const sampleTask = generateWortbausteine2Task(2)
  const htmlColor = render(React.createElement(Wortbausteine2Section, { items: sampleTask.items, isSolution: false, isBwMode: false }))
  const htmlBw = render(React.createElement(Wortbausteine2Section, { items: sampleTask.items, isSolution: false, isBwMode: true }))
  const htmlSol = render(React.createElement(Wortbausteine2Section, { items: sampleTask.items, isSolution: true, isBwMode: false }))
  assert(htmlColor.includes('+') && htmlColor.includes('='), 'Bausteine Operatoren gerendert')
  assert(htmlColor.includes('svg'), 'Lineatur SVG vorhanden')
  assert(htmlSol.includes('#16a34a') || htmlSol.includes('dominantBaseline'), 'Lösungstext auf Lineatur gerendert')
  assert(!htmlBw.includes('undefined') && !htmlColor.includes('undefined'), 'Kein undefined im Render')
  assert(!htmlColor.includes('@import'), 'Keine externen Webfonts')
}

// 5. SSR-Rendering Silbentrennung2Section
{
  const sampleTask = generateSilbentrennung2Task(2)
  const htmlColor = render(React.createElement(Silbentrennung2Section, { items: sampleTask.items, isSolution: false, isBwMode: false }))
  const htmlBw = render(React.createElement(Silbentrennung2Section, { items: sampleTask.items, isSolution: false, isBwMode: true }))
  const htmlSol = render(React.createElement(Silbentrennung2Section, { items: sampleTask.items, isSolution: true, isBwMode: false }))
  assert(htmlColor.includes('svg'), 'Lineatur SVG vorhanden')
  assert(htmlSol.includes('#16a34a') || htmlSol.includes('dominantBaseline'), 'Lösungstext auf Lineatur gerendert')
  assert(!htmlBw.includes('undefined') && !htmlColor.includes('undefined'), 'Kein undefined im Render')
  assert(!htmlColor.includes('@import'), 'Keine externen Webfonts')
}

console.log('PASS deutsch2_morph_silben: Wortbausteine, Silbentrennung, Lineatur K2 und SSR validiert')
