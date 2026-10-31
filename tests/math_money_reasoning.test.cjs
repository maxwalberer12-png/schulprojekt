const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..'),resolve=Module._resolveFilename
Module._resolveFilename=function(n,...a){return resolve.call(this,n.startsWith('@/')?path.join(root,n.slice(2)):n,...a)}
for(const e of ['.ts','.tsx'])require.extensions[e]=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f)
const {generateUniversalMathArbeitsblatt:gen}=require('../lib/generators/mathe/universalMathGenerator.ts'),{MathReasoningBlock}=require('../components/mathe/MathReasoningBlock.tsx')
const {CentMuenzeSVG,EuroMuenzeSVG,MoneyPiece}=require('../components/ArbeitsblattPreview.tsx'),React=require('react'),{renderToStaticMarkup:render}=require('react-dom/server')
const topic='k1_geld',type='geld_entdecken',original=Math.random,variants=new Set(),units=new Set(),returns=new Set(),budgets=new Set();let checked=0
try{for(let seed=1;seed<=100;seed++){
 let state=seed;Math.random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296)
 for(const mode of ['AB_I','AB_II','AB_III','mixed'])for(const count of [1,3,6,12,24]){
  const task=gen({grade:1,thema:topic,selectedTaskTypes:[type],demandMode:mode,tasksPerLevel:count}).tasks[0]
  assert.equal(task.items.length,count);assert.equal(task.solutionItems.length,count);if(mode==='mixed'&&count>=3)assert.equal(new Set(task.items.map(x=>x.level)).size,3)
  for(const [i,x]of task.items.entries()){
   checked++;variants.add(x.variant);units.add(x.data.unit);assert.equal(x.prefix,`${String.fromCharCode(97+i)})`);if(mode!=='mixed')assert.equal(x.level,mode)
   const d=x.data,answers=x.lines.flat().filter(s=>typeof s==='object').map(s=>Number(s.answer));assert(d.target>=1&&d.target<=20);assert(answers.every(n=>Number.isInteger(n)&&n>=0&&n<=20))
   if(x.variant==='total'){assert(d.values.every(v=>[1,2,5,10,20].includes(v)));assert.equal(d.values.reduce((a,b)=>a+b,0),d.target);assert.deepEqual(answers,[d.target])}
   if (x.variant==='change'){assert([5,10,20].includes(d.paid));assert(d.paid>=d.target);assert.deepEqual(answers,[d.paid-d.target]);returns.add(d.paid-d.target)}
   if (x.variant==='orderCoins'){assert.equal(d.values.length,4);assert.deepEqual(answers,d.ordered);assert(x.solution.includes(d.unit==='€'?'Münzen':'Cent-Werte'))}
   if(x.variant==='exchange'){for(const way of d.ways){assert.equal(way.reduce((a,b)=>a+b,0),d.target);assert(way.every(v=>[1,2,5,10,20].includes(v)))}assert.notDeepEqual([...d.ways[0]].sort(),[...d.ways[1]].sort());assert(x.solution.includes('Andere gültige Legungen'))}
   if(x.variant==='budget'){assert.equal(d.prices[0]+d.prices[1],d.target);assert.deepEqual(answers,[d.target,Math.abs(d.paid-d.target)]);budgets.add(d.paid>=d.target);assert(x.solution.includes(d.paid>=d.target?'Ja,':'Nein,'))}
   if(x.variant==='error')assert(x.solution.includes('Der Wert bleibt'))
   if(x.variant==='allWays'){
    assert.equal(d.unit,'ct');const brute=[];for(let one=0;one<=d.target;one++)for(let two=0;two<=d.target;two++)for(let five=0;five<=d.target;five++)if(one+2*two+5*five===d.target)brute.push([one,two,five].join(','))
    assert.deepEqual(d.allWays.map(w=>w.join(',')).sort(),brute.sort());assert.deepEqual(answers,d.allWays.flat());assert.equal(new Set(brute).size,brute.length)
   }
   if(x.variant==='claim'){assert.equal(d.unit,'ct');assert(d.values.length>1);assert(d.values.reduce((a,b)=>a+b,0)<d.target);assert([5,10,20].includes(d.target));assert(x.solution.includes('ist falsch'))}
  }
  if(seed===1)for(const colorMode of ['color','bw']){const pupil=render(React.createElement(MathReasoningBlock,{task,colorMode})),solution=render(React.createElement(MathReasoningBlock,{task,colorMode,isSolution:true}));assert(!/NaN|undefined|\[object Object\]/.test(pupil+solution));assert([...pupil.matchAll(/data-reasoning-blank="true"[^>]*>(.*?)<\/span>/g)].every(m=>m[1]===''))}
 }
 const old=gen({grade:1,thema:topic,selectedTaskTypes:['geld_zaehlen','geld_rechnen','geld_vergleich'],tasksPerLevel:12})
 assert.equal(old.tasks.length,3)
 for(const t of old.tasks)for(const x of t.items){
  assert(['€','ct'].includes(x.unit))
  if(t.type==='geld_zaehlen'){assert.equal(x.denominations.reduce((a,b)=>a+b,0),x.total);assert(x.denominations.every(n=>[1,2,5,10,20].includes(n)))}
  if(t.type==='geld_rechnen')assert.equal(x.result,x.op==='+'?x.num1+x.num2:x.num1-x.num2)
  if(t.type==='geld_vergleich'){assert.equal(x.operator,x.leftVal<x.rightVal?'<':x.leftVal>x.rightVal?'>':'=');const m=x.leftTerm.match(/(\d+) (?:€|ct) ([+-]) (\d+)/);assert(m);assert.equal(x.leftVal,m[2]==='+'?+m[1]+ +m[3]:+m[1]- +m[3])}
 }
 assert.deepEqual(old.tasks[0].items[10].denominations,[20]);assert.equal(old.tasks[0].items[10].unit,'€');assert.deepEqual(old.tasks[0].items[11].denominations,[20]);assert.equal(old.tasks[0].items[11].unit,'ct')
}}finally{Math.random=original}
assert.equal(variants.size,8);assert.equal(units.size,2);assert(returns.has(0));assert.equal(budgets.size,2)
for(const value of [1,2,5,10,20]){const color=render(React.createElement(CentMuenzeSVG,{value})),bw=render(React.createElement(CentMuenzeSVG,{value,colorMode:'bw'}));assert(color.includes(value>=10?'#fde68a':'#fed7aa'));assert(!bw.includes('#fde68a')&&!bw.includes('#fed7aa'))}
assert(render(React.createElement(MoneyPiece,{value:20,unit:'€'})).includes('<rect'))
for(const value of [1,2]){const colors=[...render(React.createElement(EuroMuenzeSVG,{value})).matchAll(/<circle[^>]*fill="([^"]+)"/g)].map(m=>m[1]);assert.deepEqual(colors,value===1?['#fef3c7','#ffffff']:['#f1f5f9','#fef3c7'])}
assert.throws(()=>gen({grade:1,thema:'k1_zr20_orientierung',selectedTaskTypes:[type]}),/nur für Klasse 1/)
console.log(`PASS money: ${checked} AB items; exchanges, exhaustive coin combinations, budget/change, original three types, 20 denominations and coin colours`)
