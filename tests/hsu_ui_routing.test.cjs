require('./hsu_curriculum.test.cjs')
const assert=require('node:assert/strict'),fs=require('node:fs')
const {generateHsuArbeitsblatt,resolveHsuTopic}=require('../lib/generators/sachunterricht/hsuGenerator.ts'),{getHsuTopics,HSU_LABELS}=require('../lib/curriculum/sachunterricht/hsu.ts')
const originalFetch=global.fetch;global.fetch=()=>{throw Error('Network forbidden for local HSU')}
try{for(let grade=1;grade<=4;grade++)for(const topic of getHsuTopics(grade))for(const count of [1,3,6]){
 const labels=topic.types.map(t=>HSU_LABELS[t]),taskCounts=Object.fromEntries(labels.map(l=>[l,count]))
 const w=generateHsuArbeitsblatt({grade,thema:topic.label,selectedTaskTypes:labels,taskCounts,seed:12})
 assert.equal(w.tasks.length,labels.length);assert.deepEqual(w.tasks.map(t=>t.type),topic.types);assert(w.tasks.every(t=>t.items.length===count&&t.solutionItems.length===count));assert(w.titel.includes(topic.label));assert.deepEqual(w,generateHsuArbeitsblatt({grade,thema:topic.id,selectedTaskTypes:labels,taskCounts,seed:12}));assert.equal(resolveHsuTopic(grade,topic.id).id,topic.id)
}}finally{global.fetch=originalFetch}
assert.throws(()=>generateHsuArbeitsblatt({grade:1,thema:'wissen34'}));assert.throws(()=>generateHsuArbeitsblatt({grade:1,selectedTaskTypes:['hsu_quiz']}));assert.throws(()=>generateHsuArbeitsblatt({grade:1,selectedTaskTypes:[]}))
const source=fs.readFileSync(require('node:path').join(__dirname,'../components/dashboard/ToolDetailClient.tsx'),'utf8')
assert(source.includes('generateHsuArbeitsblatt({'),'Actual client must call the local adapter')
assert(source.includes('getHsuTopics(normGrade)'),'Visible topics must come from grade-specific HSU catalog')
assert(source.includes('data-hsu-generation-ready'),'Task 40 exposes honest structured-generation status, not fake worksheet rendering')
assert(source.includes('isHsu ? new Set(availableTaskTypes)'),'Validation uses actual visible HSU chips')
console.log('PASS TASK-040: every grade/topic/count local routing without fetch, wrong selections rejected, actual client wiring')
if(process.argv.includes('--browser'))import('../scripts/check_hsu_selection.mjs').then(m=>m.main()).catch(e=>{console.error(e);process.exitCode=1})
