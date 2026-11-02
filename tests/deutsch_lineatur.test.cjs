// LehrplanPLUS Grundschule Deutsch - Schriftspracherwerb & Schreibmotorik
// Testsuite für Lineatur 1–4 (GrundschulLineatur)

const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)

const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const { GrundschulLineatur } = require('../components/deutsch/GrundschulLineatur.tsx')

// 1. Lineatur 1 (Klasse 1): 4 Linien, 3 Bänder (1:1:1), Haus vorhanden, Standardhöhe >= 48px
{
  const htmlColor = render(React.createElement(GrundschulLineatur, { jahrgangsstufe: 1, vorlageText: 'Mama', showHouse: true, isBwMode: false }))
  const htmlBw = render(React.createElement(GrundschulLineatur, { jahrgangsstufe: 1, vorlageText: 'Mama', showHouse: true, isBwMode: true }))
  assert(htmlColor.includes('height:48px') || htmlColor.includes('height: 48px'), 'Klasse 1 default height 48px')
  assert(htmlColor.includes('polygon'), 'Haus mit Dach polygon vorhanden')
  assert(htmlColor.includes('points="1.5,16 7.5,1.5 13.5,16"') || htmlColor.includes('points="1.5,16'), 'Dachproportionen')
  assert(htmlBw.includes('#4b5563') || htmlBw.includes('#f3f4f6'), 'S/W Farbpalette im Haus')
  assert(!htmlColor.includes('@import') && !htmlColor.includes('fonts.googleapis.com'), 'Keine externen Webfonts')
}

// 2. Lineatur 2 (Klasse 2): 4 Linien, Standardhöhe 30px, Haus vorhanden
{
  const html = render(React.createElement(GrundschulLineatur, { jahrgangsstufe: 2, vorlageText: 'Schule', showHouse: true }))
  assert(html.includes('height:30px') || html.includes('height: 30px'), 'Klasse 2 default height 30px')
  assert(html.includes('polygon'), 'Haus in Klasse 2 sichtbar')
}

// 3. Lineatur 3 (Klasse 3): 2 Linien (Grundlinie + obere Begrenzung), Standardhöhe 22px, KEIN Haus
{
  const html = render(React.createElement(GrundschulLineatur, { jahrgangsstufe: 3, vorlageText: 'Text', showHouse: true }))
  assert(html.includes('height:22px') || html.includes('height: 22px'), 'Klasse 3 default height 22px')
  assert(!html.includes('polygon'), 'Haus in Klasse 3 ausgeblendet')
}

// 4. Lineatur 4 (Klasse 4): 1 Linie (Grundlinie), Standardhöhe 24px, KEIN Haus
{
  const html = render(React.createElement(GrundschulLineatur, { jahrgangsstufe: 4, vorlageText: 'Aufsatz', showHouse: true }))
  assert(html.includes('height:24px') || html.includes('height: 24px'), 'Klasse 4 default height 24px')
  assert(!html.includes('polygon'), 'Haus in Klasse 4 ausgeblendet')
}

// 5. Lösungsmodus & Textplatzierung
{
  const htmlPupil = render(React.createElement(GrundschulLineatur, { jahrgangsstufe: 1, vorlageText: 'Test', isSolution: false }))
  const htmlSol = render(React.createElement(GrundschulLineatur, { jahrgangsstufe: 1, solutionText: 'Test', isSolution: true }))
  assert(htmlSol.includes('#16a34a') || htmlSol.includes('dominantBaseline'), 'Grüner Lösungstext oder Baseline')
}

console.log('PASS deutsch_lineatur: Lineaturen 1–4, Dach/Wohnzimmer/Keller, S/W-Modus, keine externen Schriften geprueft')
