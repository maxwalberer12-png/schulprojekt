import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),out=path.resolve('scratch/global-worksheet-header');fs.mkdirSync(out,{recursive:true});let chrome,ws
try {
 await ensureServerRunning();const port=await getFreePort(10450);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'});let target
 for(let i=0;i<80;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(target)break;await sleep(100)}assert(target)
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws),errors=[]
 ws.addEventListener('message',event=>{const e=JSON.parse(String(event.data));if(e.method==='Runtime.exceptionThrown')errors.push(e.params.exceptionDetails)})
 await cdp.send('Page.enable');await cdp.send('Runtime.enable')
 const wait=async exp=>{for(let i=0;i<150;i++){if(await cdp.eval(`Boolean(${exp})`))return;await sleep(100)}throw Error('Timeout '+exp)}
 const size=async w=>{await cdp.send('Emulation.setDeviceMetricsOverride',{width:w,height:1028,deviceScaleFactor:1,mobile:w<500});await sleep(250)}
 const shot=async name=>fs.writeFileSync(path.join(out,name+'.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 const click=async selector=>{const p=await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}),r=e.getBoundingClientRect();if(!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))throw Error('Covered '+${JSON.stringify(selector)});return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);for(const type of ['mousePressed','mouseReleased'])await cdp.send('Input.dispatchMouseEvent',{type,...p,button:'left',clickCount:1})}
 await size(1931);await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'});await wait(`document.querySelector('[data-task-type-card="Schüttelboxen (Zahlzerlegung)"] button')`);await sleep(500)
 await click('[data-task-type-card="Schüttelboxen (Zahlzerlegung)"] button');await wait(`document.querySelector('[data-worksheet-print-area]')?.dataset.mathPrintReady==='true'`);await wait(`document.querySelector('[data-dashboard-header] .global-worksheet-controls')`)
 const snapshot=()=>cdp.eval(`JSON.stringify([...document.querySelectorAll('[data-math-view="student"] .task-block')].map(e=>({id:e.dataset.taskId,text:e.textContent})))`),before=await snapshot(),results=[]
 for(const width of [1931,1440,390]){
  await size(width)
  const layout=await cdp.eval(`(()=>{const h=document.querySelector('[data-dashboard-header]'),v=document.querySelector('.worksheet-viewport');return {height:h.offsetHeight,overflow:document.documentElement.scrollWidth>innerWidth,extra:!!document.querySelector('.generator-output .worksheet-preview-header'),copy:!!document.querySelector('.worksheet-actions [aria-label="Arbeitsblatt kopieren"]'),viewport:v.offsetHeight}})()`)
  assert.equal(layout.height,55);assert(!layout.overflow&&!layout.extra&&layout.copy);assert(layout.viewport>400)
  await shot('closed-'+width);await click('.global-worksheet-menu > summary');await sleep(100)
  const popup=await cdp.eval(`(()=>{const e=document.querySelector('.global-worksheet-popover'),r=e.getBoundingClientRect();return {left:r.left,right:r.right,bottom:r.bottom,font:!!e.querySelector('[aria-label="Schriftart des Arbeitsblatts"]'),edit:!!e.querySelector('.preview-extras'),hits:[...e.querySelectorAll('button,input,select')].filter(b=>{const r=b.getBoundingClientRect();return r.width&&r.height&&r.top>=e.getBoundingClientRect().top&&r.bottom<=e.getBoundingClientRect().bottom}).every(b=>{const r=b.getBoundingClientRect();return b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))})}})()`)
  assert(popup.left>=0&&popup.right<=width&&popup.bottom<=1028&&popup.font&&popup.edit&&popup.hits,JSON.stringify(popup));await shot('options-'+width)
  await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await wait(`!document.querySelector('.global-worksheet-menu').open`)
  assert.equal(await snapshot(),before);results.push({width,...layout,popup})
 }
 await size(1931);await click('[data-theme-toggle]');await sleep(400);assert.equal(await cdp.eval(`getComputedStyle(document.querySelector('.global-worksheet-controls')).color`),'rgb(229, 237, 248)');await shot('dark-1931');assert.equal(await snapshot(),before)
 await cdp.eval(`(()=>{const s=document.querySelector('.global-worksheet-view');s.value='solution';s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await wait(`document.querySelector('[data-worksheet-print-area]').dataset.mathActiveView==='solution'`)
 await cdp.eval(`(()=>{const s=document.querySelector('.global-worksheet-view');s.value='student';s.dispatchEvent(new Event('change',{bubbles:true}))})()`);assert.equal(await snapshot(),before)
 await cdp.send('Emulation.setEmulatedMedia',{media:'print'});assert.equal(await cdp.eval(`getComputedStyle(document.querySelector('[data-dashboard-header]')).display`),'none');await cdp.send('Emulation.setEmulatedMedia',{media:''})
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({results,errors},null,2));console.log('PASS global header: 1931/1440/390px, 55px height, no canvas toolbar, retained rail, popup hit testing, Escape, themes, view switch, unchanged tasks and print exclusion')
} finally {ws?.close();chrome?.kill()}
