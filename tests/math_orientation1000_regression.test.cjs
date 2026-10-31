const fs = require('node:fs'), path = require('node:path'), Module = require('node:module')
const ts = require('typescript'), assert = require('node:assert/strict')
const root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateStellenwertHZETask, generateNachbarzahlenKlasse3Task } = require('../lib/generators/mathe/klasse3Generator.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const { StellenwertHZECard } = require('../components/mathe/items/Klasse34Items.tsx')
const original = Math.random
const small = ['null', 'eins', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun', 'zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn']
const tens = ['', '', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig']
let words = 0, neighbours = 0
try {
  // Exhaust the supported number range; constant random draws select the target.
  for (let n = 101; n <= 999; n++) {
    Math.random = () => (n - 101 + 0.5) / 899
    const task = generateStellenwertHZETask(1), item = task.items[0]
    assert.equal(item.num, n)
    const h = Math.floor(n / 100), rest = n % 100, e = n % 10
    const tail = rest === 0 ? '' : rest < 20 ? small[rest] : (e ? `${e === 1 ? 'ein' : small[e]}und` : '') + tens[Math.floor(rest / 10)]
    const expected = `${h === 1 ? 'ein' : small[h]}hundert${tail}`
    assert.equal(item.zahlwort, expected, `Zahlwort ${n}`)
    assert(task.solutionItems[0].endsWith(`Wort: ${expected}`))
    if (n % 100 >= 13 && n % 100 <= 19) for (const colorMode of ['bw', 'color']) {
      const pupil = render(React.createElement(StellenwertHZECard, { data: item, colorMode }))
      const solution = render(React.createElement(StellenwertHZECard, { data: item, colorMode, isSolution: true }))
      assert(!pupil.includes(expected)); assert(solution.includes(expected))
    }
    words++
  }
  for (let n = 105; n <= 995; n++) {
    if (n % 10 === 0) continue
    Math.random = () => (n - 105 + 0.5) / 891
    const task = generateNachbarzahlenKlasse3Task(1), item = task.items[0]
    assert.equal(item.num, n)
    const expected = [Math.floor(n / 100) * 100, Math.floor(n / 10) * 10, n - 1, n, n + 1, Math.ceil(n / 10) * 10, Math.ceil(n / 100) * 100]
    assert.deepEqual(task.solutionItems[0].match(/\d+/g).map(Number), expected)
    assert(!task.solutionItems[0].includes('<'))
    assert.deepEqual([item.nhLinks, item.nzLinks, item.vorgaenger, item.num, item.nachfolger, item.nzRechts, item.nhRechts], expected)
    neighbours++
  }
} finally { Math.random = original }
console.log(`PASS orientation 1000: ${words} number words, ${neighbours} neighbour cases; corrected teens rendered in both colour modes with hidden pupil answers`)
