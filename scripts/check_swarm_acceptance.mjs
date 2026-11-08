import fs from 'node:fs'
import path from 'node:path'
import {spawn,spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..')
export function getAcceptanceChecks(plan){
 const result=[],seen=new Set()
 const add=(command,args,task)=>{if(!seen.has(command)){seen.add(command);result.push({command,args,task})}}
 let task='';for(const line of plan.split(/\r?\n/)){
  const heading=line.match(/^## TASK-([0-9A-Z]+) /);if(heading)task=heading[1]
  const match=line.match(/^Verify: `([^`]+)`/);if(!match||task==='052')continue
  const command=match[1]
  if(command==='npm run qa:math')add(command,['scripts/check_math.cjs'],task)
  else if(/^node (tests|scripts)\/[a-z0-9_.]+\.(cjs|mjs)$/.test(command))add(command,command.slice(5).split(' '),task)
  else throw Error('Unrecognized explicit verification command: '+command)
 }
 for(const command of ['node tests/hsu_ui_routing.test.cjs --browser','node tests/englisch_raetsel_ui.test.cjs --browser','node tests/deutsch_a4_contract.test.cjs','node tests/hsu_print_contract.test.cjs','node tests/englisch_raetsel_print.test.cjs','node tests/swarm_acceptance.test.cjs'])add(command,command.slice(5).split(' '),'supplemental')
 add('TypeScript --noEmit',['node_modules/typescript/bin/tsc','--noEmit'],'typecheck')
 return result
}
export function validateAcceptanceReport(report,checks){
 const errors=[];if(report.status!=='passed')errors.push('Not passed');if(!report.commit)errors.push('No commit')
 if(report.expectedChecks!==checks.length||report.results?.length!==checks.length)errors.push('Incomplete check count')
 const actual=new Map((report.results||[]).map(r=>[r.command,r]));if(actual.size!==checks.length)errors.push('Duplicate/missing check')
 for(const c of checks){const r=actual.get(c.command);if(!r||!r.passed||r.exitCode!==0)errors.push('Failed/missing '+c.command)}
 if(report.claims?.technical!=='passed'||report.claims?.subjectMatter!=='bounded-samples'||report.claims?.completeCurriculum!==false||report.claims?.physicalPrinter!==false)errors.push('Unsupported release claim')
 return errors
}
const git=(...args)=>{const r=spawnSync('git',args,{cwd:root,encoding:'utf8',windowsHide:true});if(r.status!==0)throw Error(r.stderr);return r.stdout.trim()}
export async function main(){
 const out=path.join(root,'scratch/swarm-acceptance');fs.mkdirSync(out,{recursive:true});const write=(name,data)=>fs.writeFileSync(path.join(out,name),JSON.stringify(data,null,2))
 const checks=getAcceptanceChecks(fs.readFileSync(path.join(root,'SWARM_TASKS.md'),'utf8'))
 const report={status:'running',startedAt:new Date().toISOString(),commit:git('rev-parse','HEAD'),dirtyPaths:git('status','--short'),expectedChecks:checks.length,results:[],claims:{technical:'pending',subjectMatter:'bounded-samples',completeCurriculum:false,physicalPrinter:false},limits:['Technical checks cover the explicit task matrix, not every possible generated sheet.','Subject matter: curated vocabularies and independent sampled/seeded exercises; no complete curriculum coverage.','Representative raster pages were manually reviewed at TASK-032/042/048/051; not every physical page.','Real paper printers and external pedagogy/accessibility certification remain unverified.']}
 write('latest-attempt.json',report)
 for(const [i,check] of checks.entries()){
  const started=Date.now(),log=path.join(out,`${String(i+1).padStart(2,'0')}-${check.task}.log`),stream=fs.createWriteStream(log)
  console.log(`CHECK ${i+1}/${checks.length} ${check.command}`)
  const child=spawn(process.execPath,check.args,{cwd:root,windowsHide:true,env:{...process.env,QA_LANGUAGE_CASE:'',QA_HSU_CASE:'',QA_DEUTSCH_TYPE:'',QA_DEUTSCH_TOPIC:''},stdio:['ignore','pipe','pipe']})
  child.stdout.pipe(stream,{end:false});child.stderr.pipe(stream,{end:false})
  const outcome=await new Promise(resolve=>{let settled=false;const finish=x=>{if(!settled){settled=true;clearTimeout(timer);resolve(x)}};const timer=setTimeout(()=>{child.kill();finish({exitCode:null,error:'Check timed out after 30 minutes'})},1800000);child.on('error',e=>finish({exitCode:null,error:String(e)}));child.on('close',exitCode=>finish({exitCode}))})
  await new Promise(resolve=>stream.end(resolve));const passed=outcome.exitCode===0&&!outcome.error
  report.results.push({...check,...outcome,passed,durationMs:Date.now()-started,log:path.relative(root,log)});write('latest-attempt.json',report)
  console.log(`${passed?'PASS':'FAIL'} ${check.command} (${Date.now()-started}ms)`)
  if(!passed){report.status='failed';report.completedAt=new Date().toISOString();write('latest-attempt.json',report);throw Error('Acceptance halted: '+check.command+'; see '+log)}
 }
 report.claims.technical='passed';report.status='passed';report.completedAt=new Date().toISOString()
 const errors=validateAcceptanceReport(report,checks);if(errors.length){report.status='failed';report.validationErrors=errors}
 write('latest-attempt.json',report);write('results.json',report)
 if(errors.length)throw Error(errors.join('; '))
 console.log(`PASS ${checks.length}/${checks.length} sequential acceptance checks at ${report.commit}; bounded subject samples, NOT full curriculum or real-printer approval.`)
 return report
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===fs.realpathSync(process.argv[1]))main().catch(e=>{console.error(e);process.exitCode=1})
