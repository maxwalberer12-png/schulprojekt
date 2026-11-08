require('./hsu_beschriftung.test.cjs')
const fs=require('node:fs'),ts=require('typescript'),assert=require('node:assert/strict'),React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server')
require.extensions['.tsx']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f)
const {BeschriftungSection}=require('../components/sachunterricht/BeschriftungSection.tsx'),{generateHsuBeschriftung}=require('../lib/generators/sachunterricht/beschriftung.ts')
function crosses(a,b){const cross=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);const A=[a.x,a.y],B=[a.lineX,a.lineY],C=[b.x,b.y],D=[b.lineX,b.lineY];return cross(A,B,C)*cross(A,B,D)<0&&cross(C,D,A)*cross(C,D,B)<0}
const cases=[]
for(const grade of [1,2,3,4])for(const topic of ['koerper','pflanze'])for(const count of [1,3,6])for(const colorMode of ['color','bw'])for(const showSolutions of [false,true]){
 const task=generateHsuBeschriftung({grade,topic,count,seed:3}),html=render(React.createElement(BeschriftungSection,{task,colorMode,showSolutions}))
 assert.equal((html.match(/data-hsu-exercise=/g)||[]).length,count);assert.equal((html.match(/<svg/g)||[]).length,count)
 for(const item of task.items){assert(html.includes(item.id));assert(html.includes(item.alt));for(let i=0;i<item.targets.length;i++)for(let j=i+1;j<item.targets.length;j++)assert(!crosses(item.targets[i],item.targets[j]),'Leader lines cannot cross')}
 const targets=task.items.reduce((n,i)=>n+i.targets.length,0);assert.equal((html.match(/data-hsu-target=/g)||[]).length,targets)
 const altered=JSON.parse(JSON.stringify(task));altered.solutionItems.forEach(s=>s.answers.reverse());assert.equal(html,render(React.createElement(BeschriftungSection,{task:altered,colorMode,showSolutions})))
 if(!showSolutions){altered.solutionItems=[];assert.equal(html,render(React.createElement(BeschriftungSection,{task:altered,colorMode,showSolutions})));assert(!html.includes('data-hsu-answer='))}else assert.equal((html.match(/data-hsu-answer=/g)||[]).length,targets)
 if([1,4].includes(grade)&&count!==6)cases.push({id:`label-${grade}-${topic}-${count}-${colorMode}-${showSolutions}`,html,bw:colorMode==='bw',exercises:count,expected:task.items.flatMap(i=>i.wordBank)})
}
console.log('PASS TASK-037: SVG labels/alternatives, complete solutions, noncrossing leaders and pupil independence')
if(process.argv.includes('--browser')){const path=require('node:path'),out=path.resolve('scratch/hsu-037');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'cases.json'),JSON.stringify(cases));import('../scripts/check_hsu_renderer.mjs').then(m=>m.auditRendererCases(out)).catch(e=>{console.error(e);process.exitCode=1})}
