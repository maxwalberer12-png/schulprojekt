import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import {spawn,spawnSync} from 'node:child_process';import {CDPClient,CHROME_PATH,getFreePort,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs';
const out=process.env.DEMO_EVIDENCE||'C:/Users/maxwa/AppData/Local/hermes/cache/scratch/site-demo-qa';fs.mkdirSync(out,{recursive:true});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let chrome,ws,c;const checks=[];
const wait=async e=>{for(let i=0;i<200;i++){if(await c.eval(`Boolean(${e})`))return;await sleep(60)}throw Error('Timeout '+e)};
const check=async(label,e)=>{assert(await c.eval(e),label);checks.push(label)};
const key=async(k,code,n,text)=>{await c.send('Input.dispatchKeyEvent',{type:'keyDown',key:k,code,windowsVirtualKeyCode:n,nativeVirtualKeyCode:n,...(text?{text}:{})});await c.send('Input.dispatchKeyEvent',{type:'keyUp',key:k,code,windowsVirtualKeyCode:n,nativeVirtualKeyCode:n})};
const shot=async name=>{const {data}=await c.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data,'base64'))};
const nav=async()=>{const old=await c.eval('performance.timeOrigin');await c.send('Page.navigate',{url:getAuditBaseUrl()+'/'});await wait(`performance.timeOrigin!==${old}&&document.readyState==='complete'`);await c.eval('document.fonts.ready.then(()=>true)')};
try{const port=await getFreePort(12020);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${out}/chrome-${Date.now()}`,'--no-first-run','--no-sandbox','about:blank'],{stdio:'ignore'});let t;for(let i=0;i<100;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(t)break;await sleep(100)}assert(t);ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});c=new CDPClient(ws);await c.send('Page.enable');await c.send('Runtime.enable');
for(const [width,height] of [[1264,569],[1280,720],[1440,900],[390,844],[360,844]]){
await c.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:width<700});await nav();
await check(width+' headline',`document.querySelector('h1').textContent==='Arbeitsblätter, die zu deiner Klasse passen.'`);
await check(width+' CTA above fold',`(()=>{const r=document.querySelector('.hero a.button').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight})()`);
await check(width+' no overflow',`document.documentElement.scrollWidth<=innerWidth`);
await check(width+' readable task crop',`parseFloat(getComputedStyle(document.querySelector('[data-site-demo] .preview-trigger img')).top)<-50`);
await wait(`document.querySelector('[data-site-demo] img')?.complete&&document.querySelector('[data-site-demo] img')?.naturalWidth>0`);await shot('hero-'+width+'x'+height);
await c.eval(`document.querySelector('[data-site-demo]').scrollIntoView({block:'start',behavior:'instant'})`);await sleep(100);
for(const layout of ['compact','spacious'])for(const view of ['student','solution']){
await c.eval(`document.querySelector('[data-demo-layout="${layout}"]').click();document.querySelector('[data-demo-view="${view}"]').click()`);
await wait(`document.querySelector('[data-site-demo] .preview-trigger img')?.getAttribute('src')==='/site/demo/${layout}-${view}.png'`);
await check(`${width} ${layout}/${view} state`, `document.querySelector('[data-demo-layout="${layout}"]').getAttribute('aria-pressed')==='true'&&document.querySelector('[data-demo-view="${view}"]').getAttribute('aria-pressed')==='true'&&document.querySelector('[data-demo-pdf]').getAttribute('href')==='/site/demo/${layout}-${view}.pdf'`);
await check('decoded '+layout+view,`document.querySelector('[data-site-demo] img').decode().then(()=>true)`);
}
await c.eval(`document.querySelector('[data-demo-view="student"]').focus()`);await key('Enter','Enter',13,'\r');await wait(`document.querySelector('[data-demo-view="student"]').getAttribute('aria-pressed')==='true'`);
await check('concise live announcement',`document.querySelector('[data-site-demo] [aria-live="polite"]').textContent.length<140`);
await c.eval(`document.querySelector('[data-site-demo] .preview-trigger').focus()`);await key('Enter','Enter',13,'\r');await wait(`document.querySelector('[data-site-demo] dialog').open`);
await check('modal and scroll lock',`document.querySelector('[data-site-demo] dialog').contains(document.activeElement)&&document.body.style.overflow==='hidden'`);if(width===390||width===1264)await shot('dialog-'+width);await key('Escape','Escape',27);await wait(`!document.querySelector('[data-site-demo] dialog').open&&document.body.style.overflow!=='hidden'`);await check('focus restored',`document.activeElement===document.querySelector('[data-site-demo] .preview-trigger')&&document.body.style.overflow!=='hidden'`);
await c.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await check('reduced motion',`getComputedStyle(document.querySelector('[data-site-demo] button')).transitionDuration==='0s'`);await c.send('Emulation.setEmulatedMedia',{features:[]});await check('demo no overflow',`document.documentElement.scrollWidth<=innerWidth`);if(width===390||width===1264)await shot('demo-'+width);
}
await c.send('Emulation.setScriptExecutionDisabled',{value:true});await nav();await check('no JS SSR original image and PDF',`document.querySelector('[data-site-demo] img').getAttribute('src')==='/site/demo/compact-student.png'&&document.querySelector('[data-demo-pdf]').getAttribute('href')==='/site/demo/compact-student.pdf'&&document.querySelector('[data-site-demo] img').naturalWidth>0`);await c.send('Emulation.setScriptExecutionDisabled',{value:false});
console.log('PASS demo '+checks.length+' checks; '+out);fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({status:'passed',checks},null,2));
}catch(e){fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({status:'failed',checks,error:e.stack},null,2));throw e}finally{ws?.close();if(chrome?.pid)spawnSync('taskkill',['/PID',String(chrome.pid),'/T','/F'],{stdio:'ignore'})}
