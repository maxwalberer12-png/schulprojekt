import fs from 'node:fs'
import path from 'node:path'
import {spawn,spawnSync} from 'node:child_process'
import {getFreePort} from './export_audit_topic.mjs'
const port=await getFreePort(3210),origin=`http://127.0.0.1:${port}`
const dir=path.resolve('scratch/site-qa');fs.mkdirSync(dir,{recursive:true})
const log=fs.openSync(path.join(dir,'production-server.log'),'w')
let server,test
try{
 server=spawn(process.execPath,[path.resolve('node_modules/next/dist/bin/next'),'start','-H','127.0.0.1','-p',String(port)],{windowsHide:true,stdio:['ignore',log,log]})
 let ready=false
 for(let i=0;i<100;i++){try{if((await fetch(origin,{signal:AbortSignal.timeout(2000)})).status===200){ready=true;break}}catch{}await new Promise(r=>setTimeout(r,200))}
 if(!ready)throw Error('Production server not ready; see scratch/site-qa/production-server.log')
 test=spawn(process.execPath,['tests/site_browser.test.mjs'],{env:{...process.env,QA_BASE_URL:origin,QA_EXPECT_PRODUCTION_GUARD:'true'},windowsHide:true,stdio:'inherit'})
 process.exitCode=await new Promise((resolve,reject)=>{test.on('error',reject);test.on('exit',code=>resolve(code??1))})
 if(fs.existsSync(path.join(dir,'results.json')))fs.copyFileSync(path.join(dir,'results.json'),path.join(dir,'production-results.json'))
}finally{
 if(server?.pid){if(process.platform==='win32')spawnSync(path.join(process.env.SystemRoot||'C:/Windows','System32/taskkill.exe'),['/PID',String(server.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'});server.kill()}
 fs.closeSync(log)
}
