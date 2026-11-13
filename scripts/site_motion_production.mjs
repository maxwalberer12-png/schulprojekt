import fs from 'node:fs'
import path from 'node:path'
import {spawn,spawnSync} from 'node:child_process'
const out=path.resolve('scratch/site-motion-production');fs.mkdirSync(out,{recursive:true})
const kill=pid=>spawnSync('taskkill',['/PID',String(pid),'/T','/F'],{stdio:'ignore'})
const run=(args,env={})=>new Promise((resolve,reject)=>{const child=spawn(process.execPath,args,{env:{...process.env,...env},stdio:'inherit'});child.on('error',reject);child.on('exit',code=>code===0?resolve():reject(Error(args.join(' ')+' exit '+code)))})
const ready=async url=>{for(let i=0;i<180;i++){try{if((await fetch(url,{signal:AbortSignal.timeout(2000)})).status===200)return}catch{}await new Promise(r=>setTimeout(r,500))}throw Error('No HTTP 200 '+url)}
// Supply only the explicitly discovered project dev parent PID, never a name-wide kill.
const pid=Number(process.env.SITE_DEV_PID)
if(!Number.isSafeInteger(pid)||pid<=0)throw Error('Set SITE_DEV_PID to the verified current project dev parent PID')
let prod
try{
 kill(pid)
 await run(['node_modules/next/dist/bin/next','build'])
 const log=fs.openSync(path.join(out,'server.log'),'w');prod=spawn(process.execPath,['node_modules/next/dist/bin/next','start','-p','3210'],{stdio:['ignore',log,log]});fs.closeSync(log)
 await ready('http://localhost:3210')
 await run(['tests/site_motion.test.mjs'],{QA_BASE_URL:'http://localhost:3210',MOTION_EVIDENCE:out})
}finally{
 if(prod?.pid)kill(prod.pid)
 const log=fs.openSync(path.join(out,'dev-restarted.log'),'w');const dev=spawn(process.execPath,['node_modules/next/dist/bin/next','dev','-p','3000'],{detached:true,stdio:['ignore',log,log]});dev.unref();fs.closeSync(log)
 await ready('http://localhost:3000');console.log('Restored localhost:3000 HTTP 200; dev PID '+dev.pid)
}
