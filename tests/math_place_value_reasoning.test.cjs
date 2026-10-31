const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { PlaceValueReasoningBlock: MathReasoningBlock } = require('../components/mathe/PlaceValueReasoningBlock.tsx')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const {numberWord100}=require('../lib/generators/mathe/placeValueReasoning.ts')
const wordUnits=['','ein','zwei','drei','vier','fünf','sechs','sieben','acht','neun'],wordTens=['','','zwanzig','dreißig','vierzig','fünfzig','sechzig','siebzig','achtzig','neunzig']
const wordReference=['null','eins','zwei','drei','vier','fünf','sechs','sieben','acht','neun','zehn','elf','zwölf','dreizehn','vierzehn','fünfzehn','sechzehn','siebzehn','achtzehn','neunzehn']
for(let t=2;t<=9;t++)for(let e=0;e<=9;e++)wordReference[10*t+e]=(e?wordUnits[e]+'und':'')+wordTens[t]
wordReference[100]='einhundert'
for(let n=0;n<=100;n++)assert.equal(numberWord100(n),wordReference[n])
for(const n of [-1,101,1.5,NaN])assert.throws(()=>numberWord100(n),RangeError)
const original = Math.random, variants = new Set(), topic = 'k2_zr100_orientierung', type = 'stellenwerte_entdecken_k2'
let checked = 0, boundary = false
try {
  for (let seed = 1; seed <= 100; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
      const task = gen({ grade: 2, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
      assert.equal(task.type, type); assert.equal(task.items.length, 6)
      if (mode === 'mixed') assert.deepEqual([...new Set(task.items.map(x => x.level))], ['AB_I', 'AB_II', 'AB_III'])
      for (const [index, item] of task.items.entries()) {
        variants.add(item.variant); if (mode !== 'mixed') assert.equal(item.level, mode)
        assert.equal(task.solutionItems[index], item.solution)
        const { n, tens, ones, digitSum } = item.data
        assert(n >= 10 && n <= 100); assert.equal(tens * 10 + ones, n)
        const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => Number(x.answer))
        if(item.variant==='estimateQuantity100') {
          assert(n>=21&&n<=100);assert.equal(answers[1],n)
          assert(item.solution.includes(`${Math.floor(n/10)} volle Zehnerreihen`));assert(item.solution.includes(`${Math.floor(n/5)} Fünfergruppen`))
          const one={...task,items:[item]},pupil=render(React.createElement(MathReasoningBlock,{task:one})),solution=render(React.createElement(MathReasoningBlock,{task:one,isSolution:true}))
          for(const kind of ['scattered','structured'])assert.equal((pupil.match(new RegExp(`data-quantity100-dot="${kind}"`,'g'))||[]).length,n)
          const points=[...pupil.matchAll(/data-quantity100-dot="scattered" cx="([\d.]+)" cy="([\d.]+)"/g)].map(m=>[Number(m[1]),Number(m[2])]);assert.equal(new Set(points.map(p=>p.join(','))).size,n)
          for(let j=0;j<points.length;j++)for(let k=0;k<j;k++)assert(Math.hypot(points[j][0]-points[k][0],points[j][1]-points[k][1])>8)
          assert(!pupil.includes(`Genau ${n} schwarze Punkte`));assert(solution.includes(`Genau ${n} schwarze Punkte`));assert(pupil.includes('data-math-measure-item='))
        }
        if(item.variant==='wordToNumber'||item.variant==='numberToWord') {
          const raw=item.lines.flat().filter(x=>typeof x!=='string').map(x=>x.answer)
          assert.deepEqual(raw,[item.variant==='numberToWord'?wordReference[n]:String(n),String(tens),String(ones)])
          assert(item.solution.includes(wordReference[n]));boundary ||= n===100
        }
        if (item.variant === 'bundle') { assert.deepEqual(answers, [Math.floor(n / 10), n % 10, n - n % 10, n % 10]); boundary ||= n === 100 }
        if (item.variant === 'addTen') { assert.deepEqual(answers, [n + 10]); assert(n + 10 <= 100); assert.equal((n + 10) % 10, n % 10); boundary ||= n === 90 }
        if (item.variant === 'placeError') { assert.notEqual(10 * ones + tens, n); assert.deepEqual(answers, [n]) }
        if (item.variant === 'allNumbers') {
          const expected = Array.from({ length: 90 }, (_, i) => i + 10).filter(n => Math.floor(n / 10) + n % 10 === digitSum)
          const actual = item.solution.split('. Die Zehnerziffer')[0].match(/\d+/g).map(Number)
          assert.deepEqual(actual, expected); assert(expected.some(n => n % 10 === 0)); assert(item.space >= 224)
        }
        if (item.variant === 'swapClaim') { assert(answers[1] > answers[0]); assert(answers[3] < answers[2]); for (let j = 0; j < 4; j += 2) assert.equal(10 * (answers[j] % 10) + Math.floor(answers[j] / 10), answers[j + 1]) }
        checked++
      }
      if (seed === 1) for (const colorMode of ['color', 'bw']) {
        const pupil = render(React.createElement(MathReasoningBlock, { task, colorMode })), solution = render(React.createElement(MathReasoningBlock, { task, colorMode, isSolution: true }))
        assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution)); assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
        assert(!pupil.includes('Alle Zahlen:'))
      }
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 8); assert(boundary)
assert(!getTopicConfig(2, topic).defaultTaskTypes.includes(type))
assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 2/)
console.log(`PASS place value AB: ${checked} items; bundling to 100, digit errors, complete digit-sum search, swaps and hidden pupil answers`)
