import assert from 'node:assert/strict'
import fs from 'node:fs'
fs.mkdirSync('scratch/canvas-trail',{recursive:true})
import {spawn} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
let chrome,ws;const sleep=ms=>new Promise(r=>setTimeout(r,ms))
try{
 await ensureServerRunning();const port=await getFreePort(10630);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let t;for(let i=0;i<100;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(t)break;await sleep(100)}assert(t)
 ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws)
 await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 for(let i=0;i<200;i++){if(await cdp.eval(`!!window.__generateAuditWorksheet`))break;await sleep(100)}
 const move=async x=>cdp.eval(`(()=>{const e=document.querySelector('.blank-worksheet,.worksheet-viewport'),r=e.getBoundingClientRect();e.dispatchEvent(new PointerEvent('pointermove',{bubbles:true,clientX:r.left+${x},clientY:r.top+100,pointerType:'mouse'}))})()`)
 const state=()=>cdp.eval(`(()=>{const e=document.querySelector('.blank-worksheet,.worksheet-viewport'),s=getComputedStyle(e);return {x:parseFloat(e.style.getPropertyValue('--canvas-x')),trail:parseFloat(e.style.getPropertyValue('--canvas-trail-x')),background:s.backgroundImage}})()`)
 for(const theme of ['light','dark']){
  await cdp.eval(`document.querySelector('[data-dashboard-theme]').dataset.dashboardTheme='${theme}'`)
  await move(100);await sleep(700);await move(220);await sleep(40)
  const moving=await state();assert(Number.isFinite(moving.trail),'A small trailing glow must follow the pointer');assert(moving.trail<moving.x,'Trail lags behind main glow');assert(moving.x-moving.trail<=40,'Trail stays short');assert(moving.background.includes('70px 55px'),'Main glow is compact')
  await sleep(900);const settled=await state();assert(Math.abs(settled.x-220)<1);assert(Math.abs(settled.trail-220)<1,'Trail settles rather than animating forever')
  await move(45);await sleep(40)
  fs.writeFileSync('scratch/canvas-trail/'+theme+'.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
  await cdp.eval(`document.querySelector('.generator-workspace').dispatchEvent(new PointerEvent('pointerleave'))`);await sleep(50)
  assert.equal(await cdp.eval(`document.querySelector('.blank-worksheet,.worksheet-viewport').style.getPropertyValue('--canvas-trail-x')`),'','Leaving clears trail')
 }
 await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await move(170);await sleep(100)
 assert.equal(await cdp.eval(`document.querySelector('.blank-worksheet').style.getPropertyValue('--canvas-x')`),'','Reduced motion does not start animation')
 console.log('PASS compact glow, short delayed trail, settling, leave cleanup, both themes and reduced motion')
}finally{ws?.close();chrome?.kill()}
