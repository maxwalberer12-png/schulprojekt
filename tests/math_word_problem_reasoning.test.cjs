const fs = require('node:fs'), path = require('node:path'), Module = require('node:module'), ts = require('typescript')
const assert = require('node:assert/strict'), root = path.resolve(__dirname, '..'), resolve = Module._resolveFilename
Module._resolveFilename = function(name, ...args) { return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args) }
for (const ext of ['.ts', '.tsx']) require.extensions[ext] = (m, f) => m._compile(ts.transpileModule(fs.readFileSync(f, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 } }).outputText, f)
const { generateUniversalMathArbeitsblatt: gen, getTopicConfig } = require('../lib/generators/mathe/universalMathGenerator.ts')
const { MathReasoningBlock } = require('../components/mathe/MathReasoningBlock.tsx')
const React = require('react'), { renderToStaticMarkup: render } = require('react-dom/server')
const original = Math.random, variants = new Set(), topic = 'k1_sachaufgaben', type = 'sachaufgaben_entdecken'
let checked = 0
try {
  for (let seed = 1; seed <= 100; seed++) {
    let state = seed
    Math.random = () => ((state = (Math.imul(state, 1664525) + 1013904223) >>> 0) / 4294967296)
    for (const mode of ['AB_I', 'AB_II', 'AB_III', 'mixed']) {
      const task = gen({ grade: 1, thema: topic, selectedTaskTypes: [type], tasksPerLevel: 6, demandMode: mode }).tasks[0]
      assert.equal(task.type, type); assert.equal(task.items.length, 6)
      if (mode === 'mixed') assert.deepEqual([...new Set(task.items.map(x => x.level))], ['AB_I', 'AB_II', 'AB_III'])
      for (const [index, item] of task.items.entries()) {
        variants.add(item.variant)
        if (mode !== 'mixed') assert.equal(item.level, mode)
        assert.equal(task.solutionItems[index], item.solution)
        const { a, b, total } = item.data
        assert(a > b && b > 0 && total <= 20); assert.equal(a + b, total)
        const answers = item.lines.flat().filter(x => typeof x !== 'string').map(x => x.answer)
        if (item.variant === 'join') assert.deepEqual(answers, [String(a + b)])
        if (item.variant === 'remove') assert.deepEqual(answers, [String(total - a)])
        if (item.variant === 'compareStories') assert.deepEqual(answers, [`${a} + ${b} = ${a + b}`, `${a} − ${b} = ${a - b}`])
        if (item.variant === 'storyError') assert.deepEqual(answers, [`${total} − ${a} = ${total - a}`])
        if (item.level === 'AB_III') { assert.equal(answers.length, 0); assert(item.space >= 160); assert(item.solution.includes('Andere')) }
        if (item.variant === 'missingInformation') { assert(item.solution.includes('keine Preise')); assert(item.solution.includes('1 €')); assert(item.solution.includes(`${total} €`)) }
        checked++
      }
      if (seed === 1) for (const colorMode of ['color', 'bw']) {
        const pupil = render(React.createElement(MathReasoningBlock, { task, colorMode })), solution = render(React.createElement(MathReasoningBlock, { task, colorMode, isSolution: true }))
        assert(!/NaN|undefined|\[object Object\]/.test(pupil + solution))
        assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m => m[1] === ''))
        assert(!pupil.includes('Mögliche Fragen:'))
      }
    }
  }
} finally { Math.random = original }
assert.equal(variants.size, 6)
assert.deepEqual(getTopicConfig(1, topic).defaultTaskTypes, ['sachaufgaben'])
assert.throws(() => gen({ grade: 1, thema: 'k1_geld', selectedTaskTypes: [type] }), /nur für Klasse 1/)
console.log(`PASS word problems AB: ${checked} items; matching operations, error explanations, own questions, missing information, alternative answers and pupil rendering`)

const {renderMathTask}=require('../components/mathe/MathTaskDispatcher.tsx')
const levels=['AB_I','AB_I','AB_I','AB_I','AB_II','AB_II','AB_III','AB_III']
const scenes=new Set()
for(let i=0;i<100;i++){
  const task=gen({grade:1,thema:topic,selectedTaskTypes:['sachaufgaben'],taskDemandPlans:{sachaufgaben:levels}}).tasks[0]
  assert.deepEqual(task.items.map(x=>x.plannedDemandLevel),levels)
  assert.deepEqual(task.items.map(x=>x.variant),['join','remove','join','remove','missingStart','storyError','ownQuestions','invent'])
  for(const [j,x] of task.items.entries()){
    const {a,b,total}=x.data
    assert(a>b&&b>=2&&a+b===total&&total<=20)
    const expected=[a+' + '+b+' = '+total,total+' − '+b+' = '+a,a+' + '+b+' = '+total,total+' − '+b+' = '+a,total+' − '+b+' = '+a,a+' − '+b+' = '+(a-b)]
    if(j<6){
      const answers=x.lines.flat().filter(s=>typeof s==='object').map(s=>s.answer)
      assert.deepEqual(answers,[expected[j],expected[j].split(' = ')[1]])
    }else{
      assert(x.space>=160)
      assert(x.solution.includes(j===6?a+' + '+b+' = '+total:total+' − '+b+' = '+a))
    }
    assert.equal(x.solution,task.solutionItems[j])
    if(j<4)scenes.add(x.prompt.split(/\d/)[0])
  }
  if(!i)for(const color of ['bw','color']){
    const student=render(renderMathTask(task,color,false)),answer=render(renderMathTask(task,color,true))
    assert.equal((student.match(/data-reasoning-blank="true"/g)||[]).length,12)
    assert(!student.includes('Beispiele:'))
    assert(answer.includes('Beispiele:'))
    assert(!/AB[ _]I/.test(student.replace(/<[^>]+>/g,'')))
  }
}
assert(scenes.size>=4)
console.log('PASS 800 planned stories, equations, answers and open tasks')
