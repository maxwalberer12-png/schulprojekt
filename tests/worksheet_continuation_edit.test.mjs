import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawn,spawnSync} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
let chrome,ws;const sleep=ms=>new Promise(r=>setTimeout(r,ms));fs.mkdirSync('scratch/font-choices',{recursive:true})
try {
 await ensureServerRunning();const port=await getFreePort(10550);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let t;for(let i=0;i<100;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(t)break;await sleep(100)}assert(t)
 ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws);await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 const wait=async expr=>{for(let i=0;i<250;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout '+expr)}
 await wait(`!!window.__generateAuditWorksheet`);await cdp.eval(`document.querySelector('[data-task-type-card] button[aria-pressed]').click()`);await sleep(100)
 await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Arbeitsblatt generieren').click()`);await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)

 const ready=async()=>{await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);await sleep(250)}
 await cdp.eval(`document.querySelector('[data-add-page]').click()`);await ready()
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student]').length`),2)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student]')[1].querySelector('h1').isContentEditable`),true,'Continuation title must be directly editable')
 const second='[data-math-view=student]:nth-child(2) h1[contenteditable]'
 await cdp.eval(`document.querySelector(${JSON.stringify(second)}).scrollIntoView({block:'center'})`);await sleep(150)
 const point=await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(second)}),r=e.getBoundingClientRect();return {x:r.x+20,y:r.y+r.height/2}})()`)
 await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point})
 await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'a',code:'KeyA',windowsVirtualKeyCode:65,nativeVirtualKeyCode:65,modifiers:2});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'a',code:'KeyA',windowsVirtualKeyCode:65,nativeVirtualKeyCode:65,modifiers:2});await cdp.send('Input.insertText',{text:'Mein editierter Folgeseitentitel'});await cdp.eval('document.activeElement.blur()');await ready()
 assert(await cdp.eval(`document.querySelectorAll('[data-math-view=student]')[1].querySelector('h1').textContent.includes('Mein editierter Folgeseitentitel')`),'Real pointer/keyboard editing survives on second page')
 await cdp.eval(`document.querySelector('[data-select-page="0"]').click()`);await ready()
 await cdp.eval(`document.querySelector('[data-select-page="1"]').click()`);await ready()
 assert(await cdp.eval(`document.querySelectorAll('[data-math-view=student]')[1].querySelector('h1').textContent.includes('Mein editierter Folgeseitentitel')`),'Edit survives page changes')
 const editWithPointer=async(selector,text)=>{
  await cdp.eval(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);await sleep(150)
  const point=await cdp.eval(`(()=>{const r=document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();return {x:r.x+20,y:r.y+r.height/2}})()`)
  await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...point});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,...point})

  await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'a',code:'KeyA',windowsVirtualKeyCode:65,nativeVirtualKeyCode:65,modifiers:2});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'a',code:'KeyA',windowsVirtualKeyCode:65,nativeVirtualKeyCode:65,modifiers:2});await cdp.send('Input.insertText',{text});await cdp.eval('document.activeElement.blur()');await ready()
 }
 await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Arbeitsblatt generieren').click()`);await ready()
 const firstTask=await cdp.eval(`document.querySelector('[data-math-view=student] h2').textContent`)
 await cdp.eval(`document.querySelector('[data-select-page="0"]').click()`);await ready()
 await editWithPointer('[data-math-view=student]:nth-child(2) h2','Eigene Aufgabe auf Blatt zwei')
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student]')[1].querySelector('h2').textContent`),'Eigene Aufgabe auf Blatt zwei','Task on non-active second page directly editable')
 assert.equal(await cdp.eval(`document.querySelector('[data-math-view=student] h2').textContent`),firstTask,'First page task unchanged')
 await cdp.eval(`document.querySelector('[data-add-page]').click()`);await ready()
 await editWithPointer('[data-math-view=student]:nth-child(3) h1','Mein editierter Folgeseitentitel')
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student]').length`),3)
 const pdf=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true});fs.writeFileSync('scratch/font-choices/edited-pages.pdf',Buffer.from(pdf.data,'base64'))
 const check=spawnSync('python',['-c',"from pypdf import PdfReader;r=PdfReader('scratch/font-choices/edited-pages.pdf');assert len(r.pages)==3;assert 'Eigene Aufgabe auf Blatt zwei' in r.pages[1].extract_text();assert all('Mein editierter Folgeseitentitel' in p.extract_text() for p in r.pages);print('PASS three physical pages retain title; second-page task edit preserved')"],{encoding:'utf8'});assert.equal(check.status,0,check.stderr);console.log(check.stdout)
 console.log('PASS continuation title pointer/keyboard edit, navigation persistence, task edits, three-page PDF')
}finally{ws?.close();chrome?.kill()}
