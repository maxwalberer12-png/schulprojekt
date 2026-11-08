require('./hsu_zuordnung.test.cjs')
const fs=require('node:fs'),ts=require('typescript'),assert=require('node:assert/strict')
require.extensions['.tsx']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f)
const React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server')
const {ZuordnungSection}=require('../components/sachunterricht/ZuordnungSection.tsx')
const {generateHsuZuordnung}=require('../lib/generators/sachunterricht/zuordnung.ts')
const cases=[]
for(const grade of [1,2])for(const count of [1,3,6])for(const colorMode of ['color','bw'])for(const showSolutions of [false,true]){
 const task=generateHsuZuordnung({grade,count,seed:17}),html=render(React.createElement(ZuordnungSection,{task,colorMode,showSolutions}))
 assert.equal((html.match(/data-hsu-exercise=/g)||[]).length,count)
 assert.equal((html.match(/data-hsu-entry=/g)||[]).length,count*(grade===1?4:6))
 for(const item of task.items)for(const e of item.entries){assert(html.includes(e.id));assert(html.includes(e.text))}
 const altered=JSON.parse(JSON.stringify(task));altered.solutionItems.forEach(s=>s.answers.reverse())
 assert.equal(html,render(React.createElement(ZuordnungSection,{task:altered,colorMode,showSolutions})),'Answers associate by ID, not array position')
 if(!showSolutions){altered.solutionItems=[];assert.equal(html,render(React.createElement(ZuordnungSection,{task:altered,colorMode,showSolutions})),'Student HTML independent of solutions');assert(!html.includes('data-hsu-answer='))}
 else assert.equal((html.match(/data-hsu-answer=/g)||[]).length,count*(grade===1?4:6))
 if(colorMode==='bw')assert(!/#[0-9a-f]*[abcdef][0-9a-f]*\b/i.test(html.replace(/#(?:000|111|222|333|666|fff|ffffff)\b/g,'')),'Neutral inline palette')
 cases.push({id:`zuordnung-${grade}-${count}-${colorMode}-${showSolutions}`,html,bw:colorMode==='bw',exercises:count,expected:task.items.flatMap(i=>i.entries.map(e=>e.text))})
}
assert.equal(render(React.createElement(ZuordnungSection,{task:{...generateHsuZuordnung({grade:1}),items:[]}})),'')
console.log('PASS TASK-035: SSR IDs, blank fields, complete ID-associated solutions, BW and mutation controls')
if(process.argv.includes('--browser')){
 const path=require('node:path');const out=path.resolve('scratch/hsu-035');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'cases.json'),JSON.stringify(cases));import('../scripts/check_hsu_renderer.mjs').then(m=>m.auditRendererCases(out)).catch(e=>{console.error(e);process.exitCode=1})
}
