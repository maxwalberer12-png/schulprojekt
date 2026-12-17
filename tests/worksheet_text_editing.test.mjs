import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let chrome,ws
try {
 await ensureServerRunning();const port=await getFreePort(10350)
 chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let tab;for(let i=0;i<80;i++){try{tab=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(tab)break;await sleep(100)}assert(tab)
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws)
 await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 const wait=async expr=>{for(let i=0;i<200;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout '+expr)}
 await wait(`document.querySelector('[data-task-type-card="Rechenhäuser"] button')`);await sleep(1000)
 await cdp.eval(`document.querySelector('[data-task-type-card="Rechenhäuser"] button').click()`)
 await sleep(500);await cdp.eval(`[...document.querySelectorAll('.generator-settings button')].find(b=>b.textContent.trim()==='Arbeitsblatt generieren')?.click()`)
 await wait(`document.querySelector('[data-math-view=student] h1')`);await sleep(800)
 for(const selector of ['[data-math-view=student] h1','[data-math-view=student] h2','[data-math-view=student] [data-task-header] p[contenteditable]']) {
  const initial=await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.focus();const r=document.createRange();r.setStart(e.firstChild,2);r.collapse(true);const s=getSelection();s.removeAllRanges();s.addRange(r);return e.textContent})()`)
  const inserted='XYZ';for(const text of inserted){await cdp.send('Input.insertText',{text});await sleep(180)}
  assert.equal(await cdp.eval(`document.querySelector(${JSON.stringify(selector)}).textContent`),initial.slice(0,2)+inserted+initial.slice(2),'Typing in the middle must preserve caret: '+selector)
  await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8,nativeVirtualKeyCode:8});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Backspace',code:'Backspace',windowsVirtualKeyCode:8,nativeVirtualKeyCode:8});await sleep(180)
  assert.equal(await cdp.eval(`document.querySelector(${JSON.stringify(selector)}).textContent`),initial.slice(0,2)+'XY'+initial.slice(2),'Backspace must act at the caret')
 }
 // Real select-all/replacement, then edit the shared title from a later physical page.
 const title='[data-math-view=student] h1'
 await cdp.eval(`document.querySelector(${JSON.stringify(title)}).focus()`)
 await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'a',code:'KeyA',modifiers:2,windowsVirtualKeyCode:65,nativeVirtualKeyCode:65})
 await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'a',code:'KeyA',modifiers:2,windowsVirtualKeyCode:65,nativeVirtualKeyCode:65})
 assert((await cdp.eval('getSelection().toString()')).length>4)
 await cdp.send('Input.insertText',{text:'Meine Überschrift'});await sleep(250)
 assert.equal(await cdp.eval(`document.querySelector(${JSON.stringify(title)}).textContent`),'Meine Überschrift')
 await cdp.eval(`document.querySelector('[data-add-page]').click()`);await sleep(600)
 await wait(`document.querySelectorAll('[data-math-view=student] h1').length===2`)
 await cdp.eval(`(()=>{const e=document.querySelectorAll('[data-math-view=student] h1')[1];e.focus();const r=document.createRange();r.selectNodeContents(e);r.collapse(false);getSelection().removeAllRanges();getSelection().addRange(r)})()`)
 for(const text of ' ABC'){await cdp.send('Input.insertText',{text});await sleep(100)}
 assert.deepEqual(await cdp.eval(`[...document.querySelectorAll('[data-math-view=student] h1')].map(e=>e.textContent)`),['Meine Überschrift ABC','Meine Überschrift ABC'])
 await cdp.eval(`document.querySelector('[data-select-page="0"]').click()`);await sleep(300)
 assert.equal(await cdp.eval(`document.querySelector(${JSON.stringify(title)}).textContent`),'Meine Überschrift ABC')
 console.log('PASS browser typing/backspace in all three text fields, select-all replacement, subsequent-page editing and shared-title persistence')
} finally {if(ws?.readyState===1)ws.close();chrome?.kill()}
