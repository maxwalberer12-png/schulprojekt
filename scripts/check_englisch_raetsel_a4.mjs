import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {auditLocalSubject} from './check_local_subject_a4.mjs'
export function getLanguagePrintScenarios(){
 const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,f)
 const {getLocalLanguageTopics,LOCAL_TYPE_LABELS}=require('../lib/generators/englisch/localLanguageGenerator.ts')
 return ['Englisch','Deutsch'].flatMap(subject=>(subject==='Englisch'?[3,4]:[2,3,4]).flatMap(grade=>getLocalLanguageTopics(subject,grade).flatMap(t=>[...t.types.map(k=>[k]),t.types].map(types=>({id:`${subject==='Englisch'?'en':'de'}-${grade}-${t.id}-${types.length>1?'mixed':types[0]}`,subject,grade,topic:t.label,types,labels:types.map(k=>LOCAL_TYPE_LABELS[k])})))))
}
export async function main(){
 const out=path.resolve('scratch/englisch-raetsel-a4');fs.mkdirSync(out,{recursive:true});const write=x=>fs.writeFileSync(path.join(out,'latest-attempt.json'),JSON.stringify(x,null,2))
 try{
  const all=getLanguagePrintScenarios(),scenarios=process.env.QA_LANGUAGE_CASE?all.filter(c=>c.id===process.env.QA_LANGUAGE_CASE):all;assert(scenarios.length,'Nonempty case selection')
  const result=await auditLocalSubject({subject:'Englisch',scenarios,outDir:out})
  const check=spawnSync('python',['scripts/verify_local_language_pdf.py',out],{encoding:'utf8',windowsHide:true,maxBuffer:10*1024*1024});assert.equal(check.status,0,check.stdout+'\n'+check.stderr);const physical=JSON.parse(check.stdout)
  assert.equal(physical.exports,result.exports);if(!process.env.QA_LANGUAGE_CASE)assert(physical.grids>0&&physical.markedCells>0&&physical.matchingAnswers>0&&physical.crosswordClues>0)
  const summary={status:process.env.QA_LANGUAGE_CASE?'partial':'passed',...result,physical,scenarios:scenarios.length};write(summary);console.log('PASS physical glyphs/marks/independent clue oracle '+JSON.stringify(summary));return summary
 }catch(e){write({status:'failed',error:String(e)});throw e}
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===fs.realpathSync(process.argv[1]))main().catch(e=>{console.error(e);process.exitCode=1})
