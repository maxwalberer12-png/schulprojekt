require('./hsu_quiz_zeitstrahl.test.cjs')
const fs=require('node:fs'),ts=require('typescript'),assert=require('node:assert/strict'),React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server')
require.extensions['.tsx']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f)
const {QuizZeitstrahlSection}=require('../components/sachunterricht/QuizZeitstrahlSection.tsx'),{generateHsuQuiz,generateHsuZeitstrahl}=require('../lib/generators/sachunterricht/quizZeitstrahl.ts')
const cases=[],warnings=[],originalError=console.error
console.error=(...args)=>warnings.push(args)
for(const grade of [3,4])for(const gen of [generateHsuQuiz,generateHsuZeitstrahl])for(const count of [1,3,6])for(const colorMode of ['color','bw'])for(const showSolutions of [false,true]){
 const task=gen({grade,count,seed:13}),html=render(React.createElement(QuizZeitstrahlSection,{task,colorMode,showSolutions}));assert.equal((html.match(/data-hsu-exercise=/g)||[]).length,count)
 const altered=JSON.parse(JSON.stringify(task));altered.solutionItems=[]
 if(!showSolutions){assert.equal(html,render(React.createElement(QuizZeitstrahlSection,{task:altered,colorMode,showSolutions})));assert(!html.includes('data-hsu-answer='));assert(!html.includes('data-hsu-event='))}
 if(task.type==='hsu_quiz'){
  assert.equal((html.match(/data-hsu-option=/g)||[]).length,count*3)
  if(showSolutions)for(const s of task.solutionItems){assert(html.includes(s.explanation));assert(html.includes(`data-hsu-answer="${s.correctId}"`))}
 }else{
  for(const item of task.items)for(const e of item.events)assert(html.includes(e.label))
  if(showSolutions)for(const item of task.items)for(const e of item.events){const m=html.match(new RegExp(`data-hsu-event="${e.id}" cx="([^"]+)"`));assert(m);assert(Math.abs(Number(m[1])-(50+600*(e.value-item.start)/(item.end-item.start)))<1e-6,'True numeric proportional positions, not equal event spacing')}
 }
 if(count!==6)cases.push({id:`${task.type}-${grade}-${count}-${colorMode}-${showSolutions}`,html,bw:colorMode==='bw',exercises:count,expected:task.type==='hsu_quiz'?task.items.flatMap(i=>[i.question,...i.options.map(o=>o.text)]):task.items.flatMap(i=>i.events.map(e=>e.label))})
}
console.error=originalError
assert.equal(warnings.length,0,'Renderer must have no SSR/hydration warnings')
console.log('PASS TASK-039: checkbox answers, blank student output, scale geometry and complete solutions')
if(process.argv.includes('--browser')){const path=require('node:path'),out=path.resolve('scratch/hsu-039');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'cases.json'),JSON.stringify(cases));import('../scripts/check_hsu_renderer.mjs').then(m=>m.auditRendererCases(out)).catch(e=>{console.error(e);process.exitCode=1})}
