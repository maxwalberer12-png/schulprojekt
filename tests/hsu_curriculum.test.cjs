// TASK-033: official HSU1/2 and HSU3/4, learning areas 1–6.
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/hsu
// https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/hsu
// Grade allocations are product choices; no claim of full curriculum coverage.
const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript')
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,f)
const h=require('../lib/curriculum/sachunterricht/hsu.ts')
assert.equal(h.HSU_BEREICHE.length,6)
assert.deepEqual(h.HSU_BEREICHE.map(x=>x.id),[1,2,3,4,5,6])
for(const area of h.HSU_BEREICHE){assert(area.label.length>5);for(const band of ['1/2','3/4'])assert(area.references[band].includes('/hsu'))}
for(let grade=1;grade<=4;grade++){const topics=h.getHsuTopics(grade);assert(topics.length>0);assert(topics.every(t=>t.grades.includes(grade)));for(const t of topics){assert(h.HSU_BEREICHE.some(b=>b.id===t.area));assert(t.competence);assert(t.source.startsWith('https://www.lehrplanplus.bayern.de/'));assert(t.types.length)}}
assert.deepEqual(h.getHsuTopics(0),[]);assert.deepEqual(h.getHsuTopics(5),[])
assert.deepEqual(h.HSU_TYPES,['hsu_zuordnung','hsu_beschriftung','hsu_quiz','hsu_zeitstrahl','hsu_lueckentext'])
assert.equal(h.normalizeHsuCount(NaN),3);assert.equal(h.normalizeHsuCount(Infinity),3);assert.equal(h.normalizeHsuCount(-1),1);assert.equal(h.normalizeHsuCount(50),6);assert.equal(h.normalizeHsuCount(2.8),2)
assert.equal(h.normalizeHsuGrade('4. Klasse'),4);assert.throws(()=>h.normalizeHsuGrade('5. Klasse'))
assert.throws(()=>h.normalizeHsuGrade('1abc'))
console.log('PASS TASK-033 HSU bands, six areas, topics and boundaries')
