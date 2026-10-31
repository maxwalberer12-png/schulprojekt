const fs=require('node:fs'),ts=require('typescript'),assert=require('node:assert/strict');
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,f);
const {buildComfyWorkflow,submitComfyPrompt,pollComfyHistory,isComfyConnectionError}=require('../lib/comfyImageClient.ts');
const originalFetch=global.fetch;
const signal=new AbortController().signal;
(async()=>{
 try {
  const workflow=buildComfyWorkflow({positivePrompt:'drawing',negativePrompt:'no text',seed:1});
  assert.equal(workflow['7'].class_type,'ModelSamplingAuraFlow','Native MOSS must retain timestep multiplier 1');
  assert.equal(workflow['2'].inputs.type,'moss_image');
  assert(isComfyConnectionError(new TypeError('fetch failed',{cause:Object.assign(new Error('connection refused'),{code:'ECONNREFUSED'})})));
  assert(!isComfyConnectionError(new Error('model execution failed')));
  global.fetch=async()=>Response.json({prompt_id:'test-job'});
  assert.equal(await submitComfyPrompt('http://local','client','drawing','no text',1,signal),'test-job');
  let rejectedCalls=0;
  global.fetch=async()=>{rejectedCalls++;return new Response('UNETLoader: model missing',{status:400})};
  await assert.rejects(()=>submitComfyPrompt('http://local','client','drawing','no text',1,signal),/model missing/);
  assert.equal(rejectedCalls,1,'Missing weights must not trigger guessed plugin loaders');
  global.fetch=async()=>Response.json({});
  await assert.rejects(()=>submitComfyPrompt('http://local','client','drawing','no text',1,signal),/Auftragsnummer/);
  global.fetch=async()=>Response.json({'test-job':{status:{status_str:'error',messages:['Model failed']}}});
  await assert.rejects(()=>pollComfyHistory('http://local','test-job',signal,1000,1),/Inferenz-Fehler.*Model failed/);
  global.fetch=async()=>new Response('',{status:503});
  await assert.rejects(()=>pollComfyHistory('http://local','test-job',signal,1000,1),/503/);
  let polls=0;
  global.fetch=async()=>Response.json(++polls===1?{}:{'test-job':{outputs:{'11':{images:[{filename:'result.png',subfolder:'',type:'output'}]}}}});
  assert.deepEqual(await pollComfyHistory('http://local','test-job',signal,1000,1),{filename:'result.png',subfolder:'',type:'output'});
  assert.equal(polls,2);
  global.fetch=async()=>Response.json({});
  await assert.rejects(()=>pollComfyHistory('http://local','test-job',signal,3,1),/Zeitüberschreitung/);
  const aborted=new AbortController();aborted.abort();
  await assert.rejects(()=>pollComfyHistory('http://local','test-job',aborted.signal,1000,1),/Timeout/);
  console.log('PASS: Comfy queue validation, terminal rendering failures, HTTP failures, pending/success, timeout, cancellation and nested connection errors');
 } finally {global.fetch=originalFetch}
})().catch(error=>{console.error(error);process.exitCode=1});
