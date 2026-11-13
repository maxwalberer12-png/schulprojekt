const fs=require('node:fs'),ts=require('typescript'),assert=require('node:assert/strict')
function load(file, mocks={}) { const m={exports:{}};const js=ts.transpileModule(fs.readFileSync(file,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true}}).outputText;new Function('require','module','exports',js)(id=>mocks[id]||require(id),m,m.exports);return m.exports }
async function main(){
 const {safeNext,validateAuth,performAuth}=load('lib/site/auth.ts')
 for(const next of ['https://evil.test','//evil.test','/\\evil.test','/konto?next=https://evil.test','/%2f%2fevil','/auth/callback','/login']) assert.equal(safeNext(next),'/konto')
 for(const next of ['/konto','/dashboard','/dashboard/tool/aufgaben-differenziert','/passwort-zuruecksetzen']) assert.equal(safeNext(next),next)
 const valid={email:'teacher@example.test',password:'long-password',confirmation:'long-password',pilot:'PILOT-2026'}
 assert(validateAuth('register',{...valid,confirmation:'different'}).includes('überein'))
 assert(validateAuth('register',{...valid,pilot:'wrong'}).includes('Schul-Zugangscode'))
 assert(validateAuth('update',{...valid,password:'short'}).includes('8'))
 assert.equal(validateAuth('login',{...valid,password:'legacy'}),'')
 assert.equal(validateAuth('register',valid),'')
 const calls=[]
 // Explicit unit-only failure doubles. No real signup or password email is sent.
 const failed={auth:new Proxy({}, {get:(_,method)=>async(...args)=>{calls.push(method);return {error:{message:'SECRET SERVER DIAGNOSTIC'},data:{}}}})}
 for(const mode of ['login','register','reset','update','logout','email']) { const r=await performAuth(failed,mode,valid,'https://school.example');assert(r.error);assert(!r.success);assert(!r.error.includes('SECRET')) }
 const offline={auth:new Proxy({},{get:()=>async()=>{throw Error('network secret')}})}
 assert((await performAuth(offline,'reset',valid,'https://school.example')).error)
 assert.deepEqual(calls,['signInWithPassword','signUp','resetPasswordForEmail','updateUser','signOut','updateUser'])
 console.log('PASS auth validation, same-origin redirect allowlist, all SDK failure paths and thrown network failure')
}
main().catch(e=>{console.error(e);process.exitCode=1})
