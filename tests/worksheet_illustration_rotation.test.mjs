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
 assert(await cdp.eval(`!!document.querySelector('${selector} .worksheet-image-rotate')`),'Image needs a pointer rotation handle');
 const setAngle=async angle=>{await cdp.eval(`(()=>{const e=document.querySelector('[aria-label="Illustrationsdrehung"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'${angle}');e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(120)};
 const angle=()=>cdp.eval(`Number(document.querySelector('${selector}').dataset.rotation)`);
 await setAngle(45);assert.equal(await angle(),45);
 const before=await cdp.eval(`(()=>{const e=document.querySelector('${selector}');return {x:e.style.left,y:e.style.top,size:e.style.width}})()`);
 // Real mouse rotation around the selected object's center.
 const p=await cdp.eval(`(()=>{const e=document.querySelector('${selector}');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),h=e.querySelector('.worksheet-image-rotate').getBoundingClientRect();return {cx:r.x+r.width/2,cy:r.y+r.height/2,x:h.x+h.width/2,y:h.y+h.height/2}})()`);
 const vx=p.x-p.cx,vy=p.y-p.cy;
 await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,x:p.x,y:p.y});await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',button:'left',buttons:1,x:p.cx-vy,y:p.cy+vx});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x:p.cx-vy,y:p.cy+vx});await sleep(160);
 assert(Math.abs((await angle())-135)<2,'Real rotation grip must turn image by 90 degrees');
 assert.deepEqual(await cdp.eval(`(()=>{const e=document.querySelector('${selector}');return {x:e.style.left,y:e.style.top,size:e.style.width}})()`),before,'Rotation in free space must not move or resize');
 await cdp.eval(`document.querySelector('${selector} .worksheet-image-rotate').focus()`);await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});await sleep(100);assert(Math.abs(await angle()-130)<2);
 // Rotated corner resize respects the object's local diagonal.
 await setAngle(90);const resize=await cdp.eval(`(()=>{const e=document.querySelector('${selector}'),h=e.querySelector('.worksheet-image-resize').getBoundingClientRect(),paper=e.closest('.arbeitsblatt-page').getBoundingClientRect();return {x:h.x+h.width/2,y:h.y+h.height/2,size:parseFloat(e.style.width),scale:paper.width/794}})()`);
 await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,x:resize.x,y:resize.y});await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',button:'left',buttons:1,x:resize.x-20,y:resize.y+20});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x:resize.x-20,y:resize.y+20});await sleep(100);
 assert(await cdp.eval(`parseFloat(document.querySelector('${selector}').style.width)`)>resize.size+20,'Rotated resize grows instead of cancelling out');
 await cdp.eval(`document.querySelector('[aria-label="15 Grad nach rechts drehen"]').click()`);await sleep(100);assert.equal(await angle(),105);
 await cdp.eval(`document.querySelector('[aria-label="Drehung zurücksetzen"]').click()`);await sleep(100);assert.equal(await angle(),0);
 await setAngle(45);
 const bounds=await cdp.eval(`(()=>{const e=document.querySelector('${selector}'),r=e.getBoundingClientRect(),p=e.closest('.arbeitsblatt-page').getBoundingClientRect(),scale=p.width/794;return {x:(r.x-p.x)/scale,y:(r.y-p.y)/scale,width:r.width/scale,height:r.height/scale}})()`);
 await cdp.eval(`document.querySelector('${selector}').scrollIntoView({block:'center'});document.querySelector('[data-illustration-library]').scrollIntoView({block:'start'})`);await sleep(150);
 fs.writeFileSync('scratch/illustration-library/rotation-desktop.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
 assert(bounds.x>=45.5&&bounds.y>=38&&bounds.x+bounds.width<=749&&bounds.y+bounds.height<=1071);
 await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`);await sleep(250);
 await cdp.send('Emulation.setEmulatedMedia',{media:'print'});await sleep(200);
 const parity=await cdp.eval(`Array.from(document.querySelectorAll('[data-placed-illustration]')).map(e=>({angle:Number(e.dataset.rotation),transform:getComputedStyle(e).transform,handle:getComputedStyle(e.querySelector('.worksheet-image-rotate')||document.querySelector('.worksheet-image-rotate')).display}))`);
 assert(parity.length===2&&parity.every(e=>e.angle===45&&e.transform!=='none'&&e.handle==='none'),JSON.stringify(parity));
 const pdf=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true});fs.writeFileSync('scratch/illustration-library/rotation.pdf',Buffer.from(pdf.data,'base64'));
 fs.writeFileSync('scratch/illustration-library/rotation-expected.json',JSON.stringify(bounds));
 await cdp.send('Emulation.setEmulatedMedia',{media:''});
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true});await sleep(200);
 const mobile=await cdp.eval(`(()=>{const e=document.querySelector('${selector}');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect(),h=e.querySelector('.worksheet-image-rotate').getBoundingClientRect();return {cx:r.x+r.width/2,cy:r.y+r.height/2,x:h.x+h.width/2,y:h.y+h.height/2}})()`);
 const mx=mobile.x-mobile.cx,my=mobile.y-mobile.cy;
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:mobile.x,y:mobile.y,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:mobile.cx-my,y:mobile.cy+mx,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(150);
 assert(Math.abs(await angle()-135)<2,'Real mobile touch rotation');
 fs.writeFileSync('scratch/illustration-library/rotation-mobile.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
 console.log('PASS rotation slider, pointer grip, keyboard, rotated resize, 15-degree step/reset, bounds, student/solution print parity and mobile touch');
}finally{ws?.close();chrome?.kill()}
