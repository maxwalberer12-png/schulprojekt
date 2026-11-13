const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const assert = require('node:assert/strict');
const ts = require('typescript');
const root = path.resolve(__dirname, '..');
const resolve = Module._resolveFilename;
Module._resolveFilename = function (name, ...args) {
  return resolve.call(this, name.startsWith('@/') ? path.join(root, name.slice(2)) : name, ...args);
};
for (const ext of ['.ts', '.tsx']) {
  require.extensions[ext] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true, target: ts.ScriptTarget.ES2020 },
  }).outputText, filename);
}
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const { generateAchsensymmetrieK3Task } = require('../lib/generators/mathe/klasse3Generator.ts');
const { parseAchsensymmetrieItemData, AchsensymmetrieCard } = require('../components/ArbeitsblattPreview.tsx');
const {generateUniversalMathArbeitsblatt}=require('../lib/generators/mathe/universalMathGenerator.ts');
const {getMathTaskMaxCount}=require('../lib/mathTaskCountPolicy.ts');
const rng=Math.random;let seed=31;const randoms=[()=>0,()=>1-Number.EPSILON,()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)];
const signature=i=>JSON.stringify([i.axisDirection,[...i.points].sort((a,b)=>a.x-b.x||a.y-b.y),i.closed]);
for(const random of randoms){Math.random=random;
 for(const count of [1,2,4,9,24]){
 const task=generateAchsensymmetrieK3Task(count);assert.equal(task.items.length,count,'K3 must honour quantity beyond the former two templates');assert.equal(task.solutionItems.length,count);
 const keys=new Set(),axes=new Set(),sides=new Set(),seen=new Set();
 for(const [index,item] of task.items.entries()){
  assert.equal(item.cols,8);assert.equal(item.rows,8);assert.equal(typeof item.closed,'boolean');assert(item.shapeKey&&item.figureName);keys.add(item.shapeKey);axes.add(item.axisDirection);
  assert(!seen.has(signature(item)),'No repeated geometry within 24 tasks');seen.add(signature(item));
  assert.equal(new Set(item.points.map(p=>`${p.x},${p.y}`)).size,item.points.length,'No zero length edges');
  const horizontal=item.axisDirection==='horizontal',axis=horizontal?item.axisRow:item.axisCol;assert.equal(axis,4);
  const sign=Math.sign((horizontal?item.points[0].y:item.points[0].x)-axis);sides.add(item.axisDirection+':'+sign);
  assert(item.points.every(p=>Math.sign((horizontal?p.y:p.x)-axis)===sign),'Whole source figure stays strictly on one side');
  const expected=item.points.map(p=>horizontal?{x:p.x,y:2*axis-p.y}:{x:2*axis-p.x,y:p.y});assert.deepEqual(item.reflectedPoints,expected,'Independent coordinate reflection');
  for(const p of [...item.points,...item.reflectedPoints])assert(Number.isInteger(p.x)&&Number.isInteger(p.y)&&p.x>=0&&p.x<=8&&p.y>=0&&p.y<=8,'Both drawings fit grid');
  const area=points=>points.reduce((sum,p,j)=>{const q=points[(j+1)%points.length];return sum+p.x*q.y-q.x*p.y},0);
  if(item.closed){assert(item.points.length>=3);assert.notEqual(area(item.points),0);assert.equal(area(item.points),-area(item.reflectedPoints),'Reflection reverses signed polygon area');}
  for(let j=1;j<item.points.length;j++){const a=item.points[j-1],b=item.points[j],c=expected[j-1],d=expected[j];assert.equal((a.x-b.x)**2+(a.y-b.y)**2,(c.x-d.x)**2+(c.y-d.y)**2)}
  assert(task.solutionItems[index].includes(item.prefix));
 }
 assert(keys.size>=Math.min(count,9),'Cycle through shape families before repeating');if(count>=2)assert.equal(axes.size,2);if(count>=4)assert.equal(sides.size,4);
 if(count>=9){assert(task.items.some(i=>!i.closed));assert(task.items.some(i=>i.closed));}
 }
}
Math.random=rng;
assert.equal(getMathTaskMaxCount(3,'achsensymmetrie_k3'),24);assert.equal(getMathTaskMaxCount(2,'achsensymmetrie'),4,'Keep K2 limit unchanged');
const universal=generateUniversalMathArbeitsblatt({grade:3,thema:'k3_geometrie',selectedTaskTypes:['achsensymmetrie_k3'],taskCounts:{achsensymmetrie_k3:24}});assert.equal(universal.tasks[0].items.length,24,'Real routing must not truncate K3 quantities');
console.log('PASS K3 generator: nine shape families, both axes, all source sides, exact quantities 1–24, no duplicates, valid reflections/areas/edges, extreme RNG and real route');
