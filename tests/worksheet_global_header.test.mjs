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
  const layout=await cdp.eval(`(()=>{const h=document.querySelector('[data-dashboard-header]'),v=document.querySelector('.worksheet-viewport'),rail=document.querySelector('[data-worksheet-actions-rail]');return {height:h.offsetHeight,overflow:document.documentElement.scrollWidth>innerWidth,optionsInHeader:!!h.querySelector('[data-sheet-options],.global-worksheet-menu,[data-student-header-quick-toggle]'),copy:!!rail.querySelector('[aria-label="Arbeitsblatt kopieren"]'),optionsInRail:!!rail.querySelector('[data-sheet-options]'),viewport:v.offsetHeight}})()`)
  assert(width < 500 ? layout.height <= 160 : (layout.height >= 46 && layout.height <= 60), 'Header height out of range for ' + width + 'px: ' + layout.height);assert(!layout.overflow&&layout.optionsInHeader&&layout.optionsInRail&&layout.copy);assert(layout.viewport>300)
  assert.equal(await cdp.eval(`!!document.querySelector('[data-dashboard-header] [data-identity-settings]')`),false)
  assert.equal(await cdp.eval(`!!document.querySelector('[data-worksheet-advanced] [data-identity-settings]')`),true)
  await shot('closed-'+width)
  await click('.global-worksheet-menu > summary');await sleep(150)
  const proToggleNeeded = await cdp.eval(`(() => { const b = document.querySelector('.global-worksheet-popover [data-toggle-pro-options="true"]'); return Boolean(b && b.getAttribute('aria-expanded') !== 'true'); })()`)
  if (proToggleNeeded) { await click('.global-worksheet-popover [data-toggle-pro-options="true"]'); await sleep(150) }
  assert.equal(await cdp.eval(`(()=>{const p=document.querySelector('.global-worksheet-popover'),r=p.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&!!p.querySelector('[aria-label="Schriftart des Arbeitsblatts"]')&&!!p.querySelector('[aria-label="Vorschau-Skalierung"]')})()`),true)
  await click('.global-worksheet-popover [aria-label="Vergrößern"]');await sleep(150)
  await shot('open-'+width)
  await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
  assert.equal(await cdp.eval(`document.querySelector('.global-worksheet-menu').open`),false)
  assert.equal(await snapshot(),before);results.push({width,...layout})
 }
 await size(1931);await click('[data-theme-toggle]');await sleep(400);const darkText=await cdp.eval(`getComputedStyle(document.querySelector('.global-worksheet-controls')).color`);assert.notEqual(darkText,'rgb(20, 22, 26)','Dark mode text must not stay dark #14161a');await shot('dark-1931');assert.equal(await snapshot(),before)
 for(const view of ['solution','student']){await cdp.eval(`(()=>{const s=document.querySelector('.global-worksheet-view');s.value='${view}';s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await wait(`document.querySelector('[data-worksheet-print-area]').dataset.mathActiveView==='${view}'`)}
 assert.equal(await snapshot(),before)
 await cdp.send('Emulation.setEmulatedMedia',{media:'print'});assert.equal(await cdp.eval(`getComputedStyle(document.querySelector('[data-dashboard-header]')).display`),'none');await cdp.send('Emulation.setEmulatedMedia',{media:''})
 assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({results,errors},null,2));console.log('PASS global header: sheet options in global header; identity settings only in right tools; 1931/1440/390px; themes; unchanged tasks; print exclusion')
} finally {ws?.close();chrome?.kill()}
