const assert=require('node:assert/strict'),fs=require('node:fs'),ts=require('typescript')
function load(file,req){const m={exports:{}};new Function('require','module','exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText)(req,m,m.exports);return m.exports}
const auth=load('lib/site/auth.ts',require)
let calls=0
const {GET}=load('app/auth/callback/route.ts',id=>id==='@/lib/site/auth'?auth:id==='@/lib/supabase/server'?{createClient:()=>({auth:{exchangeCodeForSession:async()=>{calls++;return {error:{message:'private diagnostic'}}},verifyOtp:async()=>{calls++;throw Error('private')}}})}:require(id))
async function main(){
 const oldUrl=process.env.NEXT_PUBLIC_SUPABASE_URL,oldKey=process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
 try{
  process.env.NEXT_PUBLIC_SUPABASE_URL='https://example.supabase.co';process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY='unit-only-not-a-key'
  for(const query of ['', '?next=https://evil.example','?code=invalid&next=//evil.example','?token_hash=invalid&type=recovery&next=https://evil.example','?token_hash=invalid&type=admin']){
   const result=await GET({url:'https://school.example/auth/callback'+query})
   assert.equal(new URL(result.headers.get('location'),'https://school.example').href,'https://school.example/login?auth_error=link')
   assert.equal(result.headers.get('cache-control'),'no-store');assert.equal(result.headers.get('referrer-policy'),'no-referrer')
  }
  assert.equal(calls,2,'only supported callback parameters reach the SDK')
  delete process.env.NEXT_PUBLIC_SUPABASE_URL
  assert.equal((await GET({url:'https://school.example/auth/callback?code=invalid'})).status,307)
  assert.equal(calls,2,'missing environment never creates a client')
 }finally{if(oldUrl===undefined)delete process.env.NEXT_PUBLIC_SUPABASE_URL;else process.env.NEXT_PUBLIC_SUPABASE_URL=oldUrl;if(oldKey===undefined)delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;else process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY=oldKey}
 console.log('PASS callback: missing/invalid links, provider failure/throw, same-origin failure and no-cache headers')
}
main().catch(e=>{console.error(e);process.exitCode=1})
