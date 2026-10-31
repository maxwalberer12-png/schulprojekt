// Live local ComfyUI smoke test using the exact application workflow/prompt adapter.
// Does not bypass or modify the web application's authentication.
import fs from 'node:fs'
import path from 'node:path'
import Module,{createRequire} from 'node:module'
const require=createRequire(import.meta.url),ts=require('typescript'),resolve=Module._resolveFilename
Module._resolveFilename=function(name,...args){return resolve.call(this,name.startsWith('@/')?path.join(process.cwd(),name.slice(2)):name,...args)}
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f)
const {submitComfyPrompt,pollComfyHistory}=require('../lib/comfyImageClient.ts')
const {buildMossPrompt}=require('../lib/moss-adapter.ts')
const out=path.resolve('scratch/math-recheck/moss-live')
fs.mkdirSync(out,{recursive:true})
const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),900000),started=Date.now()
let job
try{
 const {prompt}=buildMossPrompt({thema:'Lesen und Schreiben',fach:'Deutsch',motiv:'one small friendly owl reading an open book, full body, simple bold outlines, plain white background, no letters, no words',stil:'vektor'})
 job=await submitComfyPrompt('http://127.0.0.1:8188','school-smoke',typeof prompt==='string'?prompt:JSON.stringify(prompt),'text, letters, watermark, photorealistic, dark background',241026,controller.signal)
 console.log('MOSS job queued: '+job)
 fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({status:'rendering',job,started:new Date(started).toISOString()},null,2))
 const image=await pollComfyHistory('http://127.0.0.1:8188',job,controller.signal,890000)
 const query=new URLSearchParams(image)
 const response=await fetch('http://127.0.0.1:8188/view?'+query,{signal:controller.signal})
 if(!response.ok)throw new Error('Image download failed '+response.status)
 const buffer=Buffer.from(await response.arrayBuffer())
 const sharp=require('sharp'),metadata=await sharp(buffer).metadata()
 if(!metadata.width||!metadata.height)throw new Error('Invalid image')
 fs.writeFileSync(path.join(out,'owl-original.png'),buffer)
 fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({status:'rendered',job,elapsedSeconds:Math.round((Date.now()-started)/1000),width:metadata.width,height:metadata.height,file:path.join(out,'owl-original.png')},null,2))
 console.log('PASS real MOSS render: '+metadata.width+'x'+metadata.height+', '+Math.round((Date.now()-started)/1000)+' seconds')
}catch(error){fs.writeFileSync(path.join(out,'result.json'),JSON.stringify({status:'failed',job,error:error.message},null,2));throw error
}finally{clearTimeout(timer)}
