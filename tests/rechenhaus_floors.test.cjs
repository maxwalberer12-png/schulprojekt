require('./task_graphic_style.test.cjs');
const assert=require('node:assert/strict');
const {generateConsistentRechenhaeuser:generate,maxRechenhausFloors,normalizeRechenhausFloors}=require('../lib/rechenhaeuser.ts');
for(const max of [10,20,100]){
 assert.equal(maxRechenhausFloors(max),9,'All number domains stop at nine floors');
 for(const [old,expected] of [[1,3],[2,3],[3,3],[9,9],[10,9],[12,9]])assert.equal(normalizeRechenhausFloors(old,max),expected,'Legacy/out-of-range choices are clamped to 3–9');
 assert.equal(normalizeRechenhausFloors('auto',max),undefined);
}
assert(generate(1,10,[{roof:3}],true).items.every(h=>h.floors.length>=3),'Auto must also respect the minimum when a legacy roof has too few decompositions');
for(const max of [10,20,100])for(const allowCarry of [false,true])for(const floors of [3,4,5,6,7,8,9])for(const rng of [0,1-Number.EPSILON]){
 const random=Math.random;Math.random=()=>rng;let result;try{result=generate(24,max,undefined,allowCarry,false,floors)}finally{Math.random=random}
 assert.equal(result.items.length,24);
 result.items.forEach((house,i)=>{
  assert.equal(house.floors.length,floors,'Every house must honor explicit floors');
  assert(house.roof<=max&&house.roof>=3);
  assert.equal(new Set(house.floors.map(f=>f.left)).size,floors,'No repeated decompositions inside a house');
  house.floors.forEach(f=>{assert(f.left>0&&f.right>0);assert.equal(f.left+f.right,house.roof);assert(result.solutionItems[i].includes(`[${f.left} | ${f.right}]`));if(!allowCarry&&house.roof>10)assert((f.left%10)+(f.right%10)<10)});
 });
}
const {generateUniversalMathArbeitsblatt:worksheet}=require('../lib/generators/mathe/universalMathGenerator.ts');
const {MATH_UI_TOPICS}=require('../lib/curriculum/mathe/mathUiTopics.ts');
const topic=MATH_UI_TOPICS.find(t=>t.klasse===1&&t.erlaubteAufgabentypen?.includes('rechenhaeuser'));
assert(topic,'House topic fixture');
const options={grade:1,thema:topic.titel,selectedTaskTypes:['rechenhaeuser','zahlenmauern'],tasksPerLevel:3};
const {updateWorksheet}=require('../lib/worksheetUpdate.ts');
const cache=new Map();const first=updateWorksheet(worksheet({...options,houseFloors:3}),cache);
assert(first.tasks.find(t=>t.type==='rechenhaeuser').items.every(h=>h.floors.length===3));
const next=updateWorksheet(worksheet({...options,houseFloors:6}),cache);
assert(next.tasks.find(t=>t.type==='rechenhaeuser').items.every(h=>h.floors.length===6),'Cache must not restore obsolete floors');
assert.deepEqual(next.tasks.find(t=>t.type==='zahlenmauern'),first.tasks.find(t=>t.type==='zahlenmauern'),'Changing floors must retain other types');
const restored=updateWorksheet(worksheet({...options,houseFloors:3}),cache);
assert.deepEqual(restored,first,'Returning to a previous floor choice restores its cache');
const {generateMixedMathWorksheet:mixed}=require('../lib/mathTopicWorksheet.ts');
const mixedCache=new Map();const m1=mixed([{...options,houseFloors:3}],mixedCache),m2=mixed([{...options,houseFloors:6}],mixedCache);
assert(m2.tasks.find(t=>t.type==='rechenhaeuser').items.every(h=>h.floors.length===6));
assert.deepEqual(m1.tasks.find(t=>t.type==='zahlenmauern'),m2.tasks.find(t=>t.type==='zahlenmauern'));
console.log('PASS exact house floors, 24-house quantities, RNG extremes, positive unique decompositions, carry/domain rules, matching answers and isolated single/mixed cache updates');
