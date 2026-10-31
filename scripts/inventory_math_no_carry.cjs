const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript')
const root=path.resolve(__dirname,'..'),resolve=Module._resolveFilename
Module._resolveFilename=function(n,...a){return resolve.call(this,n.startsWith('@/')?path.join(root,n.slice(2)):n,...a)}
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,f)
const {generateUniversalMathArbeitsblatt:generate}=require('../lib/generators/mathe/universalMathGenerator.ts')
const out=path.resolve(process.argv[2]||'scratch/lehrplan-ab-roadmap/k1_zr20_ohne_uebergang/before.json')
const original=Math.random,report={items:0,relations:0,failures:[],types:['kopfrechnen','analogieaufgaben','zahlenmauern','rechendreiecke','rechenhaeuser']}
function check(a,b,op,result,source){report.relations++;const carry=op==='+'?(a+b>10&&((a<10&&b<10)||(a%10+b%10>=10))):(a>10&&a%10<b%10);if(result!==(op==='+'?a+b:a-b)||[a,b,result].some(n=>n<0||n>20)||carry)report.failures.push({source,a,b,op,result,carry})}
try{
 for(let run=0;run<52;run++){
  let seed=run;Math.random=run===50?()=>0:run===51?()=>0.999999:()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)
  const sheet=generate({grade:1,thema:'k1_zr20_ohne_uebergang',selectedTaskTypes:report.types,tasksPerLevel:6})
  for(const task of sheet.tasks)for(const [i,x]of task.items.entries()){
   report.items++;const source=`run${run}/${task.type}/${i}`
   if(task.type==='kopfrechnen'){const m=task.solutionItems[i].match(/\) (\d+) ([+-]) (\d+) = (\d+)/);if(m)check(+m[1],+m[3],m[2],+m[4],source)}
   if(task.type==='analogieaufgaben'){const op=x.isPlus?'+':'-';check(x.a,x.b,op,x.isPlus?x.a+x.b:x.a-x.b,source);check(x.a+10,x.b,op,x.isPlus?x.a+10+x.b:x.a+10-x.b,source)}
   if(x.layers)for(let r=1;r<x.layers.length;r++)for(let c=0;c<x.layers[r].length;c++)check(x.layers[r-1][c],x.layers[r-1][c+1],'+',x.layers[r][c],source)
   if(x.inner)for(const [a,b,c]of [[0,1,0],[1,2,1],[2,0,2]])check(x.inner[a],x.inner[b],'+',x.outer[c],source)
   if(x.floors)for(const f of x.floors)check(f.left,f.right,'+',x.roof,source)
  }
 }
}finally{Math.random=original}
fs.mkdirSync(path.dirname(out),{recursive:true});fs.writeFileSync(out,JSON.stringify(report,null,2));console.log(JSON.stringify(report))
