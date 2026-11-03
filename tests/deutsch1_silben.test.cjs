// LehrplanPLUS Grundschule Bayern - Deutsch Klasse 1/2
// Live geprüft 03.11.2026: https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/deutsch
// D1/2 4.3: Vokale/Konsonanten und Silbenaufbau; 4.4: phonologisches/silbisches
// Prinzip, natürliche Betonung, Endsilben, Verschiedenheit von Schreibung/Aussprache.
// Doppeljahrgang 1/2; Klassenverteilung ist Produktentscheidung, keine jährliche Pflicht.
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
const { DEUTSCH_WORTLISTE_KLASSE_1, hasDeutschIcon } = require('../lib/generators/deutsch/deutschWortliste.ts')
const { generateSilbenboegenTask, generateAnlauteTask, generateDeutschArbeitsblatt } = require('../lib/generators/deutsch/deutschGenerator1Klasse.ts')
const { SilbenboegenSection } = require('../components/deutsch/SilbenboegenSection.tsx')
const { AnlauteSection } = require('../components/deutsch/AnlauteSection.tsx')

// Testeigenes, manuell geprüftes Soll: keine Ableitung aus Produktions-Silben.
// Sprechsilben, nicht Zeilenumbruchregeln: O-ma ist hier ausdrücklich zulässig.
// Doppelte Konsonanten markieren die Schreibsilben (Kat-ze, Son-ne).
const syllableOracle = new Map(`O|ma O|pa Ma|ma Pa|pa Ba|by La|ma E|sel I|gel Hund Kat|ze Maus Fisch En|te Frosch Ze|bra Af|fe E|le|fant Wal Ha|se Fuchs Vo|gel Lö|we Bär Pferd Di|no Son|ne Mond Stern Wol|ke Blu|me Baum Ro|se Fe|der Ast Ap|fel Bir|ne Ba|na|ne Me|lo|ne To|ma|te Sup|pe Brot Kä|se Sa|lat Buch Heft Stift Pin|sel Sche|re Ta|fel Lu|pe Ball Pup|pe Au|to Rol|ler Zug Schiff Ra|ke|te U|fo Haus So|fa Bett Tisch Stuhl Lam|pe Tas|se Glas Kan|ne Be|sen Kof|fer Kro|ne Hut Na|se Au|ge Arm`.split(' ').map(value => [value.replaceAll('|', ''), value.split('|')]))
for (const word of DEUTSCH_WORTLISTE_KLASSE_1) {
  assert.deepEqual(word.silben, syllableOracle.get(word.wort), `Unabhängige Silbenprüfung ${word.wort}`)
}

function validateGenerated(task, count) {
  assert.equal(task.items.length, count, 'Exakte Aufgabenmenge')
  assert.equal(task.solutionItems.length, count, 'Vollständiger Lösungsschlüssel')
  assert.equal(new Set(task.items.map(item => item.wort)).size, count, 'Keine Wortdubletten')
  assert.equal(new Set(task.items.map(item => item.id)).size, count, 'Eindeutige IDs')
  if (task.type === 'silbenboegen' && count >= 3) {
    assert.deepEqual(new Set(task.items.map(item => item.silbenAnzahl)), new Set([1, 2, 3]))
  }
  if (task.type === 'anlaute') assert.equal(new Set(task.items.map(item => item.anlaut)).size, count)
  for (const [index, item] of task.items.entries()) {
    const solution = task.solutionItems[index]
    assert(hasDeutschIcon(item.iconKey), 'Bildimpuls vorhanden')
    assert.equal(solution.id, item.id)
    assert.equal(solution.wort, item.wort)
    const expected = syllableOracle.get(item.wort)
    assert(expected, `Geprüftes Alltagswort: ${item.wort}`)
    if (task.type === 'silbenboegen') {
      assert.deepEqual(item.silben, expected)
      assert.equal(item.silbenAnzahl, expected.length)
      assert.equal(solution.silbenAnzahl, expected.length)
      assert.equal(solution.silbenGetrennt, expected.join(' · '))
      assert.equal(item.zeigeSilbenTrenner, false)
    } else {
      // Diese Einbuchstaben-Aufgabe darf V=/f/, Au, Sch, St, Pf nicht als
      // vermeintlich einfache Anlaute anbieten. Dafür gibt es Lautverbindungen.
      assert(!/^(V|Au|Sch|St|Pf)/.test(item.wort), `Kein mehrdeutiger/einfach verkürzter Anlaut: ${item.wort}`)
      const expectedAnlaut = item.wort[0].toUpperCase()
      assert.equal(item.anlaut, expectedAnlaut)
      assert.equal(solution.anlaut, expectedAnlaut)
      assert.equal(item.restWort, item.wort.slice(1))
      assert.equal(item.optionen.length, 4)
      assert.equal(new Set(item.optionen).size, 4)
      assert.equal(item.optionen.filter(option => option === expectedAnlaut).length, 1)
    }
  }
}

// Feste Zufallsfolge + beide Randwerte; beobachtete Wortmengen ausdrücklich prüfen.
const seen = { silbenboegen: new Set(), anlaute: new Set() }
const samples = { silbenboegen: new Map(), anlaute: new Map() }
let generatedBlocks = 0
const random = Math.random
try {
  let seed = 23
  const seeded = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296)
  for (const draw of [() => 0, () => 0.999999999, seeded]) {
    Math.random = draw
    for (let run = 0; run < 600; run++) {
      const count = run % 6 + 1
      const sheet = generateDeutschArbeitsblatt({ thema: 'Silben und Anlaute', selectedTaskTypes: ['anlaute', 'silbenboegen'], taskCounts: { anlaute: count, silbenboegen: count } })
      assert.deepEqual(sheet.tasks.map(task => task.type), ['anlaute', 'silbenboegen'])
      for (const task of sheet.tasks) {
        generatedBlocks++
        validateGenerated(task, count)
        for (const item of task.items) {
          seen[task.type].add(item.wort)
          samples[task.type].set(item.wort, item)
        }
      }
    }
  }
} finally { Math.random = random }
for (const type of ['silbenboegen', 'anlaute']) {
  const eligible = DEUTSCH_WORTLISTE_KLASSE_1.filter(word => hasDeutschIcon(word.iconKey) && (type === 'silbenboegen' || (!word.schwierig && word.anlaut.length === 1)))
  assert.deepEqual(seen[type], new Set(eligible.map(word => word.wort)), `Alle tatsächlich auswählbaren Wörter geprüft: ${type}`)
}
for (const generate of [generateSilbenboegenTask, generateAnlauteTask]) {
  const task = generate(6)
  validateGenerated(task, 6)
  const damaged = JSON.parse(JSON.stringify(task))
  if (task.type === 'silbenboegen') damaged.solutionItems[0].silbenAnzahl = 99
  else damaged.solutionItems[0].anlaut = '!'
  assert.throws(() => validateGenerated(damaged, 6), assert.AssertionError)
  const missing = JSON.parse(JSON.stringify(task))
  missing.solutionItems.pop()
  assert.throws(() => validateGenerated(missing, 6), /Vollständiger Lösungsschlüssel/)
}
// Echte Generatorausgabe durch die unveränderten Renderer, jedes erreichbare Wort.
for (const isBwMode of [false, true]) {
  for (const item of samples.silbenboegen.values()) {
    const student = render(React.createElement(SilbenboegenSection, { items: [item], isSolution: false, isBwMode }))
    const solution = render(React.createElement(SilbenboegenSection, { items: [item], isSolution: true, isBwMode }))
    assert(!student.includes('aria-label="Silbenbogen '))
    assert.equal((student.match(/aria-label="Zeichenfläche für Silbenbögen"/g) || []).length, 1)
    assert.equal((solution.match(/aria-label="Silbenbogen \d+"/g) || []).length, syllableOracle.get(item.wort).length)
    assert(solution.includes(`>${syllableOracle.get(item.wort).length}</div>`))
    assert(student.replace(/<[^>]+>/g, '').includes(item.wort))
    assert(solution.replace(/<[^>]+>/g, '').includes(item.wort))
  }
  for (const item of samples.anlaute.values()) {
    for (const useLineatur of [false, true]) {
      const student = render(React.createElement(AnlauteSection, { items: [item], isSolution: false, isBwMode, useLineatur }))
      const solution = render(React.createElement(AnlauteSection, { items: [item], isSolution: true, isBwMode, useLineatur }))
      assert(!student.includes('bg-green-500 text-white'))
      assert(!student.includes('bg-gray-900 text-white'))
      assert(!student.replace(/<[^>]+>/g, '').includes(item.wort), `Schülerzeile ungelöst: ${item.wort}`)
      assert(solution.replace(/<[^>]+>/g, '').includes(item.wort), `Vollständige Lösung: ${item.wort}`)
      const selected = [...solution.matchAll(/<div class="[^"]*bg-(?:green-500|gray-900) text-white[^"]*">([^<]*)<\/div>/g)].map(match => match[1])
      assert.deepEqual(selected, [item.wort[0].toUpperCase()])
    }
  }
}
console.log(`Unabhängig geprüft: ${seen.silbenboegen.size} Silbenwörter, ${seen.anlaute.size} Anlautwörter; ${generatedBlocks} generierte Blöcke`)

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

// Mengenvertrag: ganze Aufgaben, 1..6; nicht endliche Eingaben verwenden Default 4.
for (const generate of [generateSilbenboegenTask, generateAnlauteTask]) {
  for (const [input, expected] of [[0, 1], [-1, 1], [1, 1], [6, 6], [99, 6], [2.9, 2], [NaN, 4], [Infinity, 4], [-Infinity, 4]]) {
    assert.equal(generate(input).items.length, expected, `${generate.name}: Menge ${input}`)
  }
}

// 2. Silbenbögen-Generator
{
  const originalRandom = Math.random
  try {
    Math.random = () => 0
    const task = generateSilbenboegenTask(3)
    assert.deepEqual(new Set(task.items.map(item => item.silbenAnzahl)), new Set([1, 2, 3]), 'Ab drei Wörtern alle drei Silbenlängen anbieten')
  } finally { Math.random = originalRandom }
}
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

// 4. SSR-Rendering Silbenbögen (deterministische Fixture, Scoped Content, Farbe & S/W, Schüler & Lösung)
{
  // Unabhängige Fixtures mit hartkodierten Soll-Werten
  const fixtures = [
    { id: 'sb-fix-1', wort: 'Löwe', silben: ['Lö', 'we'], silbenAnzahl: 2, iconKey: 'lion', zeigeBoegen: true },
    { id: 'sb-fix-2', wort: 'Banane', silben: ['Ba', 'na', 'ne'], silbenAnzahl: 3, iconKey: 'banana', zeigeBoegen: true }
  ]
  const expectedCounts = ['2', '3']

  for (const isBwMode of [false, true]) {
    // Schüleransicht: Kästchen leer (text-transparent), keine Lösungsbögen, Zeichenfläche vorhanden
    const htmlPupil = render(React.createElement(SilbenboegenSection, { items: fixtures, isSolution: false, isBwMode }))
    assert(!htmlPupil.includes('undefined'), `Kein undefined im Schülerblatt (isBwMode=${isBwMode})`)
    assert(!htmlPupil.includes('@import'), 'Keine externen Webfonts')
    assert(htmlPupil.includes('aria-label="Zeichenfläche für Silbenbögen"'), 'Schüler-Zeichenfläche muss gerendert werden')
    assert(!htmlPupil.includes('aria-label="Silbenbogen'), 'Schülerblatt darf KEINE Lösungsbögen enthalten')
    // Kästchen enthält text-transparent und keine Zahlenwerte
    assert(htmlPupil.includes('text-transparent'), 'Schüler-Kästchen muss transparent/leer sein')
    assert(!htmlPupil.includes('>2<') && !htmlPupil.includes('>3<'), 'Schülerblatt darf keine Lösungszahlen enthalten')

    // Lösungsansicht: Exakte Silbenbogenanzahl, gerenderte Silbenzahlen in Kästchen, farbspezifische Stile
    const htmlSol = render(React.createElement(SilbenboegenSection, { items: fixtures, isSolution: true, isBwMode }))
    assert(!htmlSol.includes('undefined'), `Kein undefined im Lösungsblatt (isBwMode=${isBwMode})`)
    assert(!htmlSol.includes('aria-label="Zeichenfläche für Silbenbögen"'), 'Lösungsansicht darf keine leere Schüler-Zeichenfläche enthalten')

    // Exact Scoped Content Prüfung pro Fixture
    for (let idx = 0; idx < fixtures.length; idx++) {
      const fix = fixtures[idx]
      const expCount = expectedCounts[idx]
      const singleSol = render(React.createElement(SilbenboegenSection, { items: [fix], isSolution: true, isBwMode }))
      assert(singleSol.includes(`>${expCount}</div>`), `Silbenzahl muss zum einzelnen Wort ${fix.wort} gehören`)
      assert.equal((singleSol.match(/aria-label="Silbenbogen \d+"/g) || []).length, Number(expCount), `Exakte Bogenanzahl für ${fix.wort}`)
      // Kästchen mit exakter Silbenanzahl
      assert(htmlSol.includes(`>${expCount}</div>`), `Lösung muss exakt Silbenzahl ${expCount} für ${fix.wort} im Kästchen enthalten`)
      // Silbenbögen SVG-Pfade prüfen
      for (let sIdx = 0; sIdx < fix.silben.length; sIdx++) {
        assert(htmlSol.includes(`aria-label="Silbenbogen ${sIdx + 1}"`), `Silbenbogen ${sIdx + 1} für ${fix.wort} muss gerendert sein`)
      }
    }

    if (!isBwMode) {
      assert(htmlSol.includes('stroke="#16a34a"'), 'Farbmodus muss grüne Silbenbögen rendern')
      assert(htmlSol.includes('border-green-600 bg-green-50 text-green-800'), 'Farbmodus Lösungsbadge Styling')
    } else {
      assert(htmlSol.includes('stroke="#111827"'), 'S/W-Modus muss dunkle Silbenbögen rendern')
      assert(htmlSol.includes('border-gray-900 bg-white text-black'), 'S/W-Modus Lösungsbadge Styling')
    }
  }

  // Negativ-Probe: Verfälschte Silbenanzahl oder entfernter Bogen wird detektiert
  const testAssertCatches = (html, expCount) => {
    assert(html.includes(`>${expCount}</div>`), `Erwarte Silbenzahl ${expCount}`)
  }
  const validSol = render(React.createElement(SilbenboegenSection, { items: fixtures, isSolution: true, isBwMode: false }))
  testAssertCatches(validSol, '2')
  assert.throws(() => {
    // Probe mit korrumpierter Erwartung bzw. fehlender Zahl
    testAssertCatches(validSol.replace('>2</div>', '>99</div>'), '2')
  }, /Erwarte Silbenzahl 2/, 'Negative Probe: Unpassende Zahl muss fehlschlagen')
}

// 5. SSR-Rendering Anlaute (deterministische Fixture, Scoped Selection, Farbe & S/W, Schüler & Lösung)
{
  // Unabhängige Fixtures
  const fixtures = [
    { id: 'anl-fix-1', wort: 'Affe', anlaut: 'A', optionen: ['A', 'M', 'L', 'O'], iconKey: 'monkey', restWort: 'ffe' },
    { id: 'anl-fix-2', wort: 'Sonne', anlaut: 'S', optionen: ['B', 'S', 'T', 'K'], iconKey: 'sun', restWort: 'onne' }
  ]
  const expectedSolutions = ['Affe', 'Sonne']
  const expectedSelectedAnlaute = ['A', 'S']

  for (const isBwMode of [false, true]) {
    // Schüleransicht: Keine selektierten Anlaute (keine bg-green-500 bzw. bg-gray-900 mit weißer Schrift)
    const htmlPupil = render(React.createElement(AnlauteSection, { items: fixtures, isSolution: false, isBwMode, useLineatur: false }))
    assert(!htmlPupil.includes('undefined'), `Kein undefined im Schülerblatt (isBwMode=${isBwMode})`)
    assert(!htmlPupil.includes('@import'), 'Keine externen Webfonts')
    assert(!htmlPupil.includes('bg-green-500 text-white'), 'Schülerblatt darf keine grün hervorgehobenen Anlaute enthalten')
    assert(!htmlPupil.includes('bg-gray-900 text-white'), 'Schülerblatt darf keine S/W-hervorgehobenen Anlaute enthalten')
    assert(htmlPupil.includes('Schreibzeile:'), 'Schreibzeile muss im Schülerblatt vorhanden sein')
    assert(!htmlPupil.includes('>Affe</span>'), 'Schreibzeile darf im Schülerblatt nicht gelöst sein')

    // Lösungsansicht
    const htmlSol = render(React.createElement(AnlauteSection, { items: fixtures, isSolution: true, isBwMode, useLineatur: false }))
    assert(!htmlSol.includes('undefined'), `Kein undefined im Lösungsblatt (isBwMode=${isBwMode})`)

    for (let idx = 0; idx < fixtures.length; idx++) {
      const fix = fixtures[idx]
      const expWort = expectedSolutions[idx]
      const expAnl = expectedSelectedAnlaute[idx]
      const singleSol = render(React.createElement(AnlauteSection, { items: [fix], isSolution: true, isBwMode, useLineatur: false }))
      const selected = [...singleSol.matchAll(/<div class="[^"]*bg-(?:green-500|gray-900) text-white[^"]*">([^<]*)<\/div>/g)].map(match => match[1])
      assert.deepEqual(selected, [expAnl], `Nur der richtige Anlaut für ${expWort} darf markiert sein`)
      const singlePupil = render(React.createElement(AnlauteSection, { items: [fix], isSolution: false, isBwMode, useLineatur: false }))
      assert(!singlePupil.includes(`>${expWort}</span>`), `Schreibzeile für ${expWort} bleibt ungelöst`)
      // Vollständiges Lösungswort muss gerendert sein
      assert(htmlSol.includes(`>${expWort}</span>`), `Lösungswort ${expWort} muss in Schreibzeile gerendert sein`)
      assert(htmlSol.includes(`(${expWort})`), `Lösungshinweis (${expWort}) muss angezeigt werden`)
    }

    if (!isBwMode) {
      assert(htmlSol.includes('border-green-600 bg-green-500 text-white'), 'Farbmodus markiert Zielanlaut mit grünem Chip')
      assert(htmlSol.includes('text-green-600'), 'Farbmodus Schreibzeile grün')
    } else {
      assert(htmlSol.includes('border-gray-900 bg-gray-900 text-white'), 'S/W-Modus markiert Zielanlaut mit inversem Grauchip')
      assert(htmlSol.includes('text-black'), 'S/W-Modus Schreibzeile schwarz')
    }
  }

  // Negative Probe: Falscher Anlaut oder gelöschtes Lösungswort fällt durch
  const solHtml = render(React.createElement(AnlauteSection, { items: fixtures, isSolution: true, isBwMode: false, useLineatur: false }))
  const verifyAnlautSolution = (html, expectedWord) => {
    assert(html.includes(`>${expectedWord}</span>`), `Lösungswort ${expectedWord} muss enthalten sein`)
  }
  verifyAnlautSolution(solHtml, 'Affe')
  assert.throws(() => {
    verifyAnlautSolution(solHtml.replace('>Affe</span>', '>Giraffe</span>'), 'Affe')
  }, /Lösungswort Affe muss enthalten sein/, 'Negative Probe: Verfälschtes Wort muss fehlschlagen')
}

console.log('PASS deutsch1_silben: Wortliste K1, Silbenbögen, Anlaute und SSR (Farbe/SW/Lösung) erfolgreich validiert')
