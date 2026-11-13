import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
let chrome,ws; const sleep=ms=>new Promise(r=>setTimeout(r,ms))
try {
 await ensureServerRunning();const port=await getFreePort(10500)
 chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let target;for(let i=0;i<100;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(target)break;await sleep(100)}assert(target)
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws)
 await cdp.send('Page.enable');await cdp.send('Runtime.enable')
 await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 for(let i=0;i<200;i++){if(await cdp.eval(`!!document.querySelector('[data-task-type-card] button[aria-pressed]') && !!window.__generateAuditWorksheet`))break;await sleep(100)}
 const empty=async label=>assert.equal(await cdp.eval(`document.querySelectorAll('.generator-settings [aria-pressed="true"], .generator-settings input[type="checkbox"]:checked').length`),0,label)
 await empty('Fresh editor must have no selected task types or optional extras')
 const change=async(id,value)=>{await cdp.eval(`(()=>{const e=document.getElementById(${JSON.stringify(id)});e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(300)}
 await cdp.eval(`document.querySelector('[data-task-type-card] button[aria-pressed]').click()`);await sleep(150)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-task-type-card] button[aria-pressed="true"]').length`),1,'Manual selection works')
 await cdp.eval(`document.querySelector('[data-task-type-card] button[aria-pressed]').click()`);await sleep(150)
 await empty('The last selected task can also be deselected')
 await cdp.eval(`document.querySelector('[data-task-type-card] button[aria-pressed]').click()`);await sleep(150)
 await change('thema','Plus- und Minusaufgaben im ZR 10');await empty('New topic must not auto-select tasks')
 await change('klasse','2. Klasse');await empty('New grade must not auto-select tasks')
 for(const subject of ['Deutsch','Englisch','Sachunterricht','Mathematik']) {await change('fach',subject);await empty(subject+' must start empty')}
 await cdp.eval(`document.querySelector('[data-task-type-card] button[aria-pressed]').click()`);await sleep(150)
 await cdp.eval(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.trim()==='Arbeitsblatt generieren').click()`)
 for(let i=0;i<200;i++){if(await cdp.eval(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`))break;await sleep(100)}
 assert(await cdp.eval(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`),'Manual selection generates a worksheet')
 console.log('PASS empty initial selection, optional extras off, manual selection, topic/grade/subject changes, manual generation')
} finally {ws?.close();chrome?.kill()}
