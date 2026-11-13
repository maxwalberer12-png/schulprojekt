import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawn,spawnSync} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
let chrome,ws;const sleep=ms=>new Promise(r=>setTimeout(r,ms));fs.mkdirSync('scratch/illustration-library',{recursive:true})
try {
 await ensureServerRunning();const port=await getFreePort(10550);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let t;for(let i=0;i<100;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(t)break;await sleep(100)}assert(t)
 ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws);await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 const wait=async expr=>{for(let i=0;i<250;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout '+expr)}
 await wait(`!!window.__generateAuditWorksheet`);await cdp.eval(`document.querySelector('[data-task-type-card] button[aria-pressed]').click()`);await sleep(100)
 await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Arbeitsblatt generieren').click()`);await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
 await cdp.eval(`document.querySelector('[data-illustration-library]').open=true;document.querySelector('[data-library-asset="apfel"]').click()`);await sleep(200);
 const selector='[data-math-view=student] [data-placed-illustration]';
 await wait(`document.querySelector('${selector} img')?.naturalWidth===1024`);

 assert(await cdp.eval(`!!document.querySelector('${selector} .worksheet-image-delete')`),'Selected image needs a small delete button beside its rotation handle');
 const controls=await cdp.eval(`(()=>{const image=document.querySelector('${selector}'),r=image.getBoundingClientRect(),rotate=image.querySelector('.worksheet-image-rotate').getBoundingClientRect(),del=image.querySelector('.worksheet-image-delete').getBoundingClientRect();return {r:{top:r.top,left:r.left,width:r.width},rotate:{top:rotate.top,right:rotate.right,height:rotate.height},del:{top:del.top,left:del.left,bottom:del.bottom,width:del.width,height:del.height}}})()`);
 assert(controls.del.bottom<controls.r.top,'Delete button sits above frame');assert(Math.abs(controls.del.top-controls.rotate.top)<2,'same toolbar row');assert(controls.del.left>controls.rotate.right,'beside rotate, no overlap');assert(controls.del.width<=32&&controls.del.height<=32,'small tool box');
 await cdp.eval(`document.querySelector('${selector}').scrollIntoView({block:'center'})`);await sleep(150);fs.writeFileSync('scratch/illustration-library/delete-toolbar.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
 await cdp.eval(`document.querySelector('[data-library-asset="pfeil-rechts"]').click()`);await sleep(200);assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student] [data-placed-illustration]').length`),2);
 const selected='[data-math-view=student] [data-placed-illustration][data-selected=true]';
 const p=await cdp.eval(`(()=>{const e=document.querySelector('${selected} .worksheet-image-delete');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,hit:document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('.worksheet-image-delete')===e}})()`);assert(p.hit,'real pointer reaches delete');
 await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,x:p.x,y:p.y});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x:p.x,y:p.y});await sleep(200);
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student] [data-placed-illustration]').length`),1);assert(await cdp.eval(`!!document.querySelector('[data-math-view=student] [data-asset-id="apfel"]')`),'delete leaves other image untouched');assert(!await cdp.eval(`document.querySelector('[data-math-view=student] [data-asset-id="pfeil-rechts"]')`));
 await cdp.eval(`document.querySelector('${selector}').focus()`);await sleep(100);await cdp.send('Emulation.setEmulatedMedia',{media:'print'});assert.equal(await cdp.eval(`getComputedStyle(document.querySelector('${selector} .worksheet-image-delete')).display`),'none');await cdp.send('Emulation.setEmulatedMedia',{media:''});await sleep(150);
 await cdp.eval(`document.querySelector('${selector} .worksheet-image-delete').focus()`);assert(await cdp.eval(`document.activeElement.matches('.worksheet-image-delete')`),'delete button receives keyboard focus');await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13,text:'\r',unmodifiedText:'\r'});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13});await sleep(180);assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student] [data-placed-illustration]').length`),0,'keyboard activation deletes');
 console.log('PASS small selected-image delete box above frame beside rotate; real pointer and keyboard delete only chosen image; excluded from print');
}finally{ws?.close();chrome?.kill()}
