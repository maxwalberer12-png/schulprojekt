require('./math_basic_tables_density.test.cjs')
const assert=require('node:assert/strict')
const {MATH_TOPIC_ROUTES,resolveMathTopicRoute}=require('../lib/curriculum/mathe/mathTopicRoutes.ts')
const {MATH_UI_TOPICS}=require('../lib/curriculum/mathe/mathUiTopics.ts')
const {isBasicTablesTopic}=require('../lib/generators/mathe/basicTimesTables.ts')
const {generateUniversalMathArbeitsblatt:generate}=require('../lib/generators/mathe/universalMathGenerator.ts')
const {generateMixedMathWorksheet}=require('../lib/mathTopicWorksheet.ts')
for(const grade of [2,3,4]){
 const selections=[]
 for(const operation of ['multiply','divide']){
  const id=`k${grade}_basic_${operation}`
  const topic=MATH_TOPIC_ROUTES.find(t=>t.id===id&&t.grade===grade)
  assert(topic,`Class ${grade} must offer its own basic ${operation} topic`)
  assert(isBasicTablesTopic(id),id+' activates row controls')
  assert.equal(resolveMathTopicRoute(grade,topic.title)?.id,id)
  assert(MATH_UI_TOPICS.some(t=>t.id===id&&t.klasse===grade),'normal topic dropdown')
  assert.deepEqual(topic.defaultSelectedTypes,[])
  for(const max of [9,10])for(const type of topic.types){
   const selection={grade,thema:id,selectedTaskTypes:[type],tasksPerLevel:24,basicTables:{rows:[3,7,10],factorMax:max,order:'ascending'}}
   const sheet=generate(selection);assert.equal(sheet.tasks.length,1)
   const task=sheet.tasks[0];assert.equal(task.type,type);assert.equal(task.items.length,24)
   const rows=[]
   task.solutionItems.forEach(line=>{const m=line.match(/^\d+\) (\d+) ([·:]) (\d+) = (\d+)$/);assert(m,line);const a=+m[1],b=+m[3],c=+m[4],div=operation==='divide';assert.equal(div?a/b:a*b,c);assert.equal(m[2],div?':':'·');rows.push(div?b:a);assert((div?c:b)>=1&&(div?c:b)<=max)})
   assert.deepEqual([3,7,10].map(n=>rows.filter(x=>x===n).length),[8,8,8])
   if(max===9&&type===topic.types[0])selections.push(selection)
  }
  assert.deepEqual(generate({grade,thema:id,selectedTaskTypes:[]}).tasks,[])
  assert.throws(()=>generate({grade,thema:id,selectedTaskTypes:[topic.types[0]],basicTables:{rows:[]}}),/Reihe/)
 }
 const mixed=generateMixedMathWorksheet(selections)
 assert.deepEqual(mixed.tasks.map(t=>t.sourceTopicId),[`k${grade}_basic_multiply`,`k${grade}_basic_divide`])
}
assert(!resolveMathTopicRoute(1,'Einmaleins · Multiplikation'))
assert.equal(generate({grade:3,thema:'k3_mult_div',selectedTaskTypes:['zehner_einmaleins'],tasksPerLevel:12}).tasks[0].items.length,12)
console.log('PASS basic multiplication/division available independently in grades 2, 3, 4; settings, all four types, arithmetic, mixed topics, empty state and Zehner retained')
