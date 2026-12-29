const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),ts=require('typescript'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..'),resolve=Module._resolveFilename,load=Module._load;
let user=null;
Module._resolveFilename=function(name,...args){return resolve.call(this,name.startsWith('@/')?path.join(root,name.slice(2)):name,...args)};
Module._load=function(name,...args){if(name==='@/lib/supabase/server')return {hasSupabaseConfig:()=>true,createClient:()=>({auth:{getUser:async()=>({data:{user}})}})};return load.call(this,name,...args)};
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f);
const {POST}=require('../app/api/generate-image/route.ts');
const originalFetch=global.fetch,originalError=console.error,originalLog=console.log;
(async()=>{
 try {
  console.error=()=>{};console.log=()=>{};
  let calls=0;
  global.fetch=async()=>{calls++;throw new TypeError('fetch failed',{cause:Object.assign(new Error('refused'),{code:'ECONNREFUSED'})})};
  const request=()=>({json:async()=>({thema:'Zahlzerlegung',fach:'Mathematik'})});
  assert.equal((await POST(request())).status,401);assert.equal(calls,0,'unauthenticated requests must not contact ComfyUI');
  user={id:'test-user'};
  const offline=await POST(request());assert.equal(offline.status,503);assert.equal((await offline.json()).code,'COMFYUI_OFFLINE');
  global.fetch=async url=>String(url).endsWith('/prompt')?Response.json({prompt_id:'job'}):Response.json({job:{status:{status_str:'error',messages:['Execution failed']}}});
  const failed=await POST(request());assert.equal(failed.status,500);assert((await failed.json()).error.includes('Bildgenerierung fehlgeschlagen'));
  if(process.argv.includes('--live')){
    global.fetch=originalFetch;
    const started=Date.now();
    const hedgehog=process.argv.includes('--hedgehog');
    const live=await POST({json:async()=>({thema:hedgehog?'Rechnen':'Lesen',fach:hedgehog?'Mathematik':'Deutsch',motiv:hedgehog?'one friendly small hedgehog standing beside one apple, full body, bold simple outlines, warm gentle colors, plain white background, no text':'one small friendly owl reading one open book, simple bold outlines, full body, plain white background, no text',stil:'vektor'})});
    const data=await live.json();assert.equal(live.status,200,JSON.stringify(data));
    const output=path.join(root,'scratch/math-recheck/moss-live');fs.mkdirSync(output,{recursive:true});
    fs.writeFileSync(path.join(output,hedgehog?'hedgehog-api-cutout.png':'owl-api-cutout.png'),Buffer.from(data.imageUrl.split(',')[1],'base64'));
    fs.writeFileSync(path.join(output,hedgehog?'api-result-hedgehog.json':'api-result.json'),JSON.stringify({status:'passed',realComfy:true,testAuthenticationStub:true,elapsedSeconds:Math.round((Date.now()-started)/1000),provider:data.provider},null,2));
  }
 }finally{global.fetch=originalFetch;console.error=originalError;console.log=originalLog;Module._load=load}
 console.log('PASS: image API keeps authentication, maps nested offline error to 503 and exposes terminal rendering failure immediately');
})().catch(error=>{console.error(error);process.exitCode=1});
