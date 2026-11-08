// TASK-034 HSU1/2 3.1; source in generated task. Independent classification oracle below.
require('./hsu_curriculum.test.cjs')
const assert=require('node:assert/strict')
const {generateHsuZuordnung}=require('../lib/generators/sachunterricht/zuordnung.ts')
const expected={Amsel:'tier',Igel:'tier',Frosch:'tier',Biene:'tier',Regenwurm:'tier',Schnecke:'tier',Fuchs:'tier',Eichhörnchen:'tier',Eiche:'pflanze',Buche:'pflanze',Löwenzahn:'pflanze',Gänseblümchen:'pflanze',Brennnessel:'pflanze',Hasel:'pflanze',Klee:'pflanze',Sonnenblume:'pflanze'}
const seen=new Set()
function check(t){assert.equal(t.type,'hsu_zuordnung');assert.equal(t.items.length,t.solutionItems.length);assert.equal(new Set(t.items.map(i=>i.id)).size,t.items.length);for(const [n,i] of t.items.entries()){assert.deepEqual(new Set(i.categories.map(c=>c.id)),new Set(['tier','pflanze']));assert.equal(new Set(i.entries.map(e=>e.id)).size,i.entries.length);assert.equal(new Set(i.entries.map(e=>e.text)).size,i.entries.length);const s=t.solutionItems[n];assert.equal(s.id,i.id);assert.equal(s.answers.length,i.entries.length);for(const e of i.entries){seen.add(e.text);assert(expected[e.text]);assert.equal(s.answers.find(a=>a.entryId===e.id)?.categoryId,expected[e.text])}assert(!JSON.stringify(i).includes('categoryId'),'No solution classification in student data')}}
for(const grade of [1,2])for(let seed=0;seed<100;seed++)for(const count of [1,3,6]){const t=generateHsuZuordnung({grade,count,seed});assert.equal(t.items.length,count);check(t);assert.deepEqual(t,generateHsuZuordnung({grade,count,seed}));assert.deepEqual(t.items.slice(0,1),generateHsuZuordnung({grade,count:1,seed}).items)}
assert.equal(seen.size,16)
for(const n of [NaN,Infinity,-1,0,2.5,99])assert(generateHsuZuordnung({grade:1,count:n}).items.length>0)
assert.throws(()=>generateHsuZuordnung({grade:3}));assert.throws(()=>generateHsuZuordnung({grade:1,topic:'unknown'}))
const broken=generateHsuZuordnung({grade:1});broken.solutionItems[0].answers[0].categoryId='wrong';assert.throws(()=>check(broken))
const missing=generateHsuZuordnung({grade:1});missing.solutionItems.pop();assert.throws(()=>check(missing))
console.log('PASS TASK-034: independent 16-word oracle, 600 deterministic worksheets, solutions and negative controls')
