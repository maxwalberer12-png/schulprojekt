const fs=require('node:fs'),ts=require('typescript'),assert=require('node:assert/strict')
function load(file,mocks={}){const m={exports:{}};new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,jsx:ts.JsxEmit.ReactJSX,esModuleInterop:true}}).outputText)(id=>mocks[id]||require(id),m,m.exports);return m.exports}
async function main(){
 const next={next:()=>({kind:'next'}),redirect:url=>({kind:'redirect',url})}
 const {middleware}=load('middleware.ts',{'next/server':{NextResponse:next},'@supabase/ssr':{createServerClient:()=>({auth:{getUser:async()=>({data:{user:null}})}})}})
 for(const pathname of ['/dashboard','/dashboard/tool/aufgaben-differenziert']){
  const result=await middleware({nextUrl:{pathname,clone:()=>({pathname})},cookies:{getAll:()=>[]}})
  assert.equal(result.kind,'next',`Guest must reach ${pathname} in production`)
 }
 console.log('PASS public generator middleware')
 const privateResult=await middleware({nextUrl:{pathname:'/dashboard/private',clone:()=>({pathname:'/dashboard/private'})},cookies:{getAll:()=>[]}})
 assert.equal(privateResult.kind,'redirect','Unrelated dashboard routes remain protected')
 const react={jsx:(type,props)=>({type,props}),jsxs:(type,props)=>({type,props})}
 const {default:Layout}=load('app/dashboard/layout.tsx',{'react/jsx-runtime':react,'next/navigation':{redirect:()=>{throw Error('Guest layout redirected')}},'@/lib/supabase/server':{createClient:()=>({auth:{getUser:async()=>({data:{user:null}})}})},'@/components/dashboard/DashboardShell':()=>null})
 const rendered=await Layout({children:'generator'})
 assert.equal(rendered.props.user,null,'Do not invent authenticated developer users')
 console.log('PASS guest dashboard layout')
 let authResult={data:{user:null},error:null}
 const {canExportWorksheet}=load('lib/worksheetExportAccess.ts',{'@/lib/site/browserAuth':{getSiteAuthClient:()=>({auth:{getUser:async()=>authResult}})}})
 assert.equal(await canExportWorksheet(),false)
 authResult={data:{user:{id:'verified'}},error:null};assert.equal(await canExportWorksheet(),true)
 authResult={data:{user:{id:'stale'}},error:{message:'expired'}};assert.equal(await canExportWorksheet(),false)
 console.log('PASS export only for verified signed-in users; expired sessions denied')
 for(const file of ['components/useArbeitsblattPreview.tsx','components/dashboard/ToolDetailClient.tsx']) {
  const source=fs.readFileSync(file,'utf8'),body=ts.transpileModule('async function handler(){'+source.match(/const handlePrint = (?:async )?\(\) => \{([\s\S]*?)\n  \}/)[1]+'}',{compilerOptions:{target:ts.ScriptTarget.ES2022}}).outputText.match(/async function handler\(\) \{([\s\S]*)\}/)[1]
  let printed=false,checked=false
  await new (Object.getPrototypeOf(async function(){}).constructor)('requireWorksheetExportLogin','window','fontReady','document','printAreaRef',body)(async()=>{checked=true;return false},{print:()=>{printed=true}},true,{fonts:{ready:Promise.resolve()}},{current:null})
  assert(checked,`${file} must check export login`);assert(!printed,`${file} must not print for guests`)
 }
 console.log('PASS both real print handlers block guest exports')
}
process.env.NODE_ENV='production';main().catch(e=>{console.error(e);process.exitCode=1})
