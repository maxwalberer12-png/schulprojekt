// Independent generator QA: does not load the blocked preview/renderer resource.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript');
const root=path.resolve(__dirname,'..'),resolve=Module._resolveFilename;
Module._resolveFilename=function(name,...args){return resolve.call(this,name.startsWith('@/')?path.join(root,name.slice(2)):name,...args)};
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f);
const assert=require('node:assert/strict');
const {MATH_TOPIC_ROUTES}=require('../lib/curriculum/mathe/mathTopicRoutes.ts');
const {generateUniversalMathArbeitsblatt}=require('../lib/generators/mathe/universalMathGenerator.ts');
let seed=22991, checked=0, items=0;
const originalRandom=Math.random;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const eq=(actual,expected,label)=>{checked++;assert.equal(actual,expected,label)};
const negate=v=>v.map(n=>-n),same=(a,b)=>a.every((v,i)=>v===b[i]);
function foldsToCube(squares) {
 if(squares.length!==6)return false;
 const cells=new Set(squares.map(p=>`${p.c},${p.r}`));
 if(cells.size!==6)return false;
 const start=squares[0],frames=new Map([[`${start.c},${start.r}`,{n:[0,0,1],x:[1,0,0],y:[0,1,0]}]]),queue=[start];
 while(queue.length) {
  const p=queue.shift(),f=frames.get(`${p.c},${p.r}`);
  const moves=[[1,0,{n:f.x,x:negate(f.n),y:f.y}],[-1,0,{n:negate(f.x),x:f.n,y:f.y}],[0,1,{n:f.y,x:f.x,y:negate(f.n)}],[0,-1,{n:negate(f.y),x:f.x,y:f.n}]];
  for(const [dx,dy,next] of moves){const q={c:p.c+dx,r:p.r+dy},key=`${q.c},${q.r}`;if(!cells.has(key))continue;const old=frames.get(key);if(old){if(!same(old.n,next.n)||!same(old.x,next.x)||!same(old.y,next.y))return false;}else{frames.set(key,next);queue.push(q)}}
 }
 return frames.size===6&&new Set([...frames.values()].map(f=>f.n.join(','))).size===6;
}
assert(foldsToCube([{c:0,r:1},{c:1,r:1},{c:2,r:1},{c:3,r:1},{c:1,r:0},{c:1,r:2}]),'reference cube cross');
assert(!foldsToCube(Array.from({length:6},(_,i)=>({c:i,r:0}))),'six in a row cannot form a cube');
assert(!foldsToCube(Array.from({length:6},(_,i)=>({c:i%3,r:Math.floor(i/3)}))),'2x3 rectangle cannot form a cube');
try {
 for(const topic of MATH_TOPIC_ROUTES) for(let run=0;run<40;run++) {
  const sheet=generateUniversalMathArbeitsblatt({grade:topic.grade,thema:topic.id,selectedTaskTypes:topic.types,tasksPerLevel:6});
  for(const task of sheet.tasks) for(const item of task.items||[]) {
   items++;
   assert(!/NaN|undefined|\[object Object\]/.test(JSON.stringify(item)),topic.id);
   if(!item||typeof item!=='object')continue;
   if(task.type==='aufgabenfamilien') {
    eq(item.sum,item.a+item.b,'fact-family sum');
    assert(item.a>=0&&item.b>=0&&item.sum<=(topic.id.startsWith('k1_zr10_')?10:20),'fact-family number range');
    const solution=task.solutionItems[task.items.indexOf(item)];
    assert(solution.includes(`${item.a}+${item.b}=${item.sum}`)&&solution.includes(`${item.sum}-${item.b}=${item.a}`),'fact-family solution consistency');
   }
   const op=item.op||item.operation, a=item.num1??item.n1,b=item.num2??item.n2;
   if(typeof a==='number'&&typeof b==='number'&&typeof item.result==='number'&&['+','-','*',':'].includes(op)) {
    const expected=op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:Math.floor(a/b);
    eq(item.result,expected,`${topic.id} ${a}${op}${b}`);
    if(op===':')eq(a,item.result*b+(item.rest||0),'division remainder');
   }
   if(item.layers)for(let row=1;row<item.layers.length;row++)for(let col=0;col<item.layers[row].length;col++)eq(item.layers[row][col],item.layers[row-1][col]+item.layers[row-1][col+1],'wall sum');
   if(item.floors)for(const floor of item.floors)eq(floor.left+floor.right,item.roof,'house decomposition');
   if(item.inner&&item.outer&&Array.isArray(item.inner)) {
    const [a,b,c]=item.inner;
    eq(item.outer[0],a+b,'triangle side 1');eq(item.outer[1],b+c,'triangle side 2');eq(item.outer[2],a+c,'triangle side 3');
   }
   if(typeof item.rows==='number'&&typeof item.cols==='number'&&typeof item.product==='number')eq(item.product,item.rows*item.cols,'multiplication array');
   if(typeof item.dividend==='number'&&typeof item.quotient==='number')eq(item.dividend,item.divisor*item.quotient+(item.rest??item.remainder??0),'division');
   if(typeof item.umfang==='number'&&typeof item.flaeche==='number') {eq(item.umfang,2*(item.a+item.b),'perimeter');eq(item.flaeche,item.a*item.b,'area');}
   if(item.grid3x3&&typeof item.totalCubes==='number')eq(item.totalCubes,item.grid3x3.flat().reduce((a,b)=>a+b,0),'cube building');
   if(item.squares&&typeof item.isValid==='boolean')eq(item.isValid,foldsToCube(item.squares),'cube-net folding');
   if(item.statements&&typeof item.redBalls==='number')for(const statement of item.statements) {
    const counts={rot:item.redBalls,blau:item.blueBalls,gelb:item.yellowBalls,grün:0};
    const total=item.redBalls+item.blueBalls+item.yellowBalls;
    let selected=0;for(const [name,count]of Object.entries(counts))if(statement.text.includes(name))selected+=count;
    eq(statement.answer,selected===0?'unmöglich':selected===total?'sicher':'möglich','probability classification');
   }
   if(typeof item.fillMl==='number'&&typeof item.diffTo1Liter==='number')eq(item.fillMl+item.diffTo1Liter,1000,'measuring jug');
   if(item.weights&&typeof item.totalGrams==='number')eq(item.totalGrams,item.weights.reduce((a,b)=>a+b,0),'balance weights');
   if(item.step1?.term&&typeof item.step1.res==='number')for(const step of [item.step1,item.step2,item.step3].filter(Boolean)) {
    const m=step.term.match(/^(\d+)\s*([+−\-·])\s*(\d+)$/);
    if(m)eq(step.res,m[2]==='+'?+m[1]+ +m[3]:m[2]==='·'?+m[1]* +m[3]:+m[1]- +m[3],'intermediate calculation');
   }
  }
 }
}finally{Math.random=originalRandom;}
console.log(`PASS: ${items} generated items, ${checked} independent arithmetic/representation invariants; 46 existing topics, 40 variants each. No curriculum/layout acceptance implied.`);
