import fs from 'node:fs'
import {createRequire} from 'node:module'
import {fileURLToPath} from 'node:url'
import {auditLocalSubject} from './check_local_subject_a4.mjs'
export async function main(){const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,f);const {getHsuTopics}=require('../lib/curriculum/sachunterricht/hsu.ts');const scenarios=[1,2,3,4].flatMap(grade=>getHsuTopics(grade).map(t=>({id:`hsu-${grade}-${t.id}`,grade,topic:t.label,types:t.types})));return auditLocalSubject({subject:'Sachunterricht (HSU)',scenarios,outDir:'scratch/hsu-a4'})}
if(process.argv[1]&&fileURLToPath(import.meta.url)===fs.realpathSync(process.argv[1]))main().catch(e=>{console.error(e);process.exitCode=1})
