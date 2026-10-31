const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { GeometryReasoningBlock } = require('../components/mathe/GeometryReasoningBlock.tsx')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original = Math.random, variants = new Set(), shapes = new Set()
let checked = 0
try {
  for (let seed = 1; seed <= 100; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const [topic, type] of [['k1_geometrie_formen', 'formen_entdecken'], ['k1_geometrie_lage', 'lage_entdecken']]) {
      for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
        const task = gen({ grade: 1, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
        assert.equal(task.type, type); assert.equal(task.items.length, 6)
        if (mode === 'mixed') assert.deepEqual([...new Set(task.items.map(x => x.level))], ['AB_I', 'AB_II', 'AB_III'])
        for (const [index, item] of task.items.entries()) {
          assert.equal(task.solutionItems[index], item.solution)
          if (mode !== 'mixed') assert.equal(item.level, mode)
          variants.add(item.variant)
          if (item.variant === 'copyFigure') { assert(item.prompt.includes('ohne Kästchen')); assert(item.prompt.includes('viermal')); assert(item.space >= 288) }
          if (item.variant === 'createSymmetry') { assert(item.prompt.includes('achsensymmetrisch und Symmetrieachse')); assert(item.solution.includes('zur Deckung')) }
          if (item.variant === 'bodyPatterns') { assert(item.prompt.includes('Vergleicht eure Vorgehensweisen')); assert(item.solution.includes('drei vollständigen Wiederholungen')) }
          const data = item.data, answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => x.answer)
          if(data.kind==='action') {
            assert(item.prompt.includes('Kind'));assert(item.prompt.includes('vorlesen'));assert(item.solution.includes('Individuell'))
            if(item.variant==='bodyAndObjectPositions')for(const term of ['links/rechts','zwischen','vor/hinter','über/unter','auf/unter'])assert(item.prompt.includes(term))
            if(item.variant==='realClassroomRoute'){assert(item.prompt.includes('ohne loszugehen'));assert(item.prompt.includes('Geht zur Kontrolle'));assert(item.solution.includes('Reihenfolge'))}
            if(item.variant==='realPerspectives')for(const direction of ['vorne','hinten','links','rechts','oben','unten'])assert(item.prompt.includes(direction))
            if(item.variant==='sortPlaneShapes') { assert(item.prompt.includes('eigene andere Sortierregel')); assert(item.solution.includes('Jede Karte pro Regel genau einmal')) }
            if(item.variant==='planeActions') { assert(item.prompt.includes('Vermute vor dem Legen')); assert(item.solution.includes('ohne Lücke oder Überlappung')) }
            if(item.variant==='planeBodyRelations') { assert(item.prompt.includes('Ecke, Kante und Seitenfläche')); assert(item.solution.includes('gekrümmte Mantelfläche')) }
            if(item.variant==='quadrilateralFamily') { assert(item.prompt.includes('Gegenbeispiele')); assert(item.solution.includes('vier rechte Winkel')); assert(item.solution.includes('vier gleich lange Seiten')) }
          }
          if (item.variant === 'corners') { shapes.add(data.shapes[0]); assert.equal(+answers[1], { Kreis: 0, Dreieck: 3, Quadrat: 4 }[data.shapes[0]]) }
          if (item.variant === 'pattern') { assert.deepEqual(data.shapes.slice(0, 3), data.shapes.slice(3)); assert.deepEqual(answers, data.shapes.slice(0, 3)); assert.notEqual(data.shapes[0], data.shapes[1]) }
          if (data.path) {
            let pos = data.start
            for (const step of data.path) {
              const row = Math.floor((pos - 1) / 3), col = (pos - 1) % 3
              assert(step !== 'rechts' || col < 2); assert(step !== 'links' || col > 0)
              assert(step !== 'oben' || row > 0); assert(step !== 'unten' || row < 2)
              pos += { rechts: 1, links: -1, oben: -3, unten: 3 }[step]
            }
            assert.equal(pos, data.end); assert.equal(+answers[0], pos)
            if (item.variant === 'reverse') {
              const opposite = { rechts: 'links', links: 'rechts', oben: 'unten', unten: 'oben' }
              assert.deepEqual(answers.slice(1), [...data.path].reverse().map(x => opposite[x]))
            }
          }
          if (item.variant === 'allPaths') {
            const expected = []
            const visit = (pos, steps) => {
              if (steps.length === 4) { if (pos === data.end) expected.push(steps); return }
              if (data.directions.includes('rechts') && (pos - 1) % 3 < 2) visit(pos + 1, steps + '→')
              if (data.directions.includes('links') && (pos - 1) % 3 > 0) visit(pos - 1, steps + '←')
              if (data.directions.includes('oben') && pos > 3) visit(pos - 3, steps + '↑')
              if (data.directions.includes('unten') && pos < 7) visit(pos + 3, steps + '↓')
            }
            visit(data.start, '')
            const actual = item.solution.match(/[→←↑↓]{4}/g)
            assert.equal(expected.length, 6); assert.deepEqual(actual.sort(), expected.sort())
          }
          if (item.level === 'AB_III') { assert(item.space >= 208); assert(item.solution.includes('gelten')) }
          checked++
        }
        if (seed === 1) for (const colorMode of ['color', 'bw']) {
          const pupil = render(React.createElement(GeometryReasoningBlock, { task, colorMode }))
          const solution = render(React.createElement(GeometryReasoningBlock, { task, colorMode, isSolution: true }))
          assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution))
          assert.equal((pupil.match(/role="img"/g) || []).length, task.items.filter(x=>x.data.kind!=='action').length)
          assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
          assert(!pupil.includes('Sechs Wege:')); assert(!pupil.includes('Mögliche Bausteine:'))
        }
      }
      assert(!getTopicConfig(1, topic).defaultTaskTypes.includes(type))
      assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 1/)
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 18); assert.equal(shapes.size, 3)
console.log(`PASS geometry AB: ${checked} items; corners, repeated units, inverse paths, exhaustive grid search, open solutions and B/W rendering`)

