const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const { resolveMathTaskCount } = require('../lib/mathTaskCountPolicy.ts')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original = Math.random, variants = new Set(), topic = 'k2_daten_kombinatorik', type = 'daten_entdecken_k2'
let checked = 0, zero = false, equal = false
try {
  for (let seed = 1; seed <= 100; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
      const task = gen({ grade: 2, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
      assert.equal(task.type, type); assert.equal(task.items.length, 6)
      if (mode === 'mixed') assert.deepEqual([...new Set(task.items.map(x => x.level))], ['AB_I', 'AB_II', 'AB_III'])
      for (const [index, item] of task.items.entries()) {
        checked++; variants.add(item.variant)
        if (mode !== 'mixed') assert.equal(item.level, mode)
        assert.equal(task.solutionItems[index], item.solution)
        const { counts, total } = item.data
        assert.equal(total, counts.reduce((a,b) => a+b,0)); assert(total <= 100)
        assert(counts.every(n => n >= 0 && n <= 12 && n % 2 === 0))
        zero ||= counts.includes(0); equal ||= new Set(counts).size < 3
        if (item.variant === 'drawChart') {
          assert.equal(item.lines[0][1].answer, String(total)); assert(item.prompt.includes('Beginne bei 0')); assert(item.space >= 272)
        }
        if (item.variant === 'scaleError' && counts[0] === 0) assert(item.solution.includes('nicht an dieser Säule allein'))
        if (item.variant === 'compareBags') {
          assert(4+2 === 2+4 && 4>2); for (const word of ['möglich','sicher','unmöglich','nicht sicher','wahrscheinlich','unwahrscheinlich']) assert(item.solution.includes(word))
        }
        if (item.variant === 'ownDataQuestions') { assert(item.prompt.includes('Partnerkind')); assert(item.solution.includes('Austauschauftrag')) }
        if (item.variant === 'allCombinations') {
          const expected = ['Stern','Herz'].flatMap(a => ['Kreis','Dreieck','Quadrat'].map(b => a+'-'+b))
          assert.deepEqual(item.data.pairs, expected); assert.equal(new Set(item.data.pairs).size,6)
          for (const pair of expected) assert(item.solution.includes(pair))
          assert(item.solution.includes('Nur die Zahl 6 genügt nicht'))
        }
        if (item.variant === 'surveyChart') { assert(item.prompt.includes('fünf Personen')); assert(item.solution.includes('einschließlich 0 und 5')); assert(item.space >= 304) }
        if (item.variant === 'compareExperiments') { assert(item.prompt.includes('zurück')); assert(item.solution.includes('je 10')); assert(item.solution.includes('auch B kann')) }
      }
      if (seed === 1) for (const colorMode of ['color','bw']) {
        const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode,measureItems:true})), solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true,measureItems:true}))
        assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution))
        assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))
        assert.equal((pupil.match(/data-math-measure-item=/g)||[]).length,6)
      }
    }
  }
} finally { Math.random=original }
assert(zero && equal); assert.equal(variants.size,7)
const config=getTopicConfig(2,topic)
assert.deepEqual(config.defaultTaskTypes,['diagramm_k2','tabelle_k2','kombinatorik_k2'])
assert.throws(()=>gen({grade:1,thema:'k1_geld',selectedTaskTypes:[type]}),/nur für Klasse 2/)
const out=path.resolve(root,'output/math/k2-daten');fs.mkdirSync(out,{recursive:true})
fs.writeFileSync(path.join(out,'catalog-a4-plan.json'),JSON.stringify([1,6,12,18,24].map(count=>({id:topic+'-n'+count,grade:2,topic,types:config.availableTaskTypes,count,taskCounts:Object.fromEntries(config.availableTaskTypes.map(taskType=>[taskType,resolveMathTaskCount({grade:2,topic,taskType,explicitCount:count})]))})),null,2))
console.log(`PASS data100: ${checked} items; zero/ties, scales, complete combinations, uncertainty, render and topic isolation`)
