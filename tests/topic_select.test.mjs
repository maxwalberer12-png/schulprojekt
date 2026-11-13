import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let chrome,ws
try {
 await ensureServerRunning();const port=await getFreePort(10900)
 chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let target;for(let i=0;i<100;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(target)break;await sleep(100)}
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws)
 await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
 await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 for(let i=0;i<200;i++){if(await cdp.eval(`!!window.__generateAuditWorksheet`))break;await sleep(100)}
 assert(await cdp.eval(`!!document.querySelector('[data-topic-trigger]')`),'Theme selector must use the custom compact menu')
 await cdp.eval(`document.querySelector('[data-topic-trigger]').click()`);await sleep(150)
 assert(await cdp.eval(`!!document.querySelector('[role=listbox]')`))
 assert(await cdp.eval(`document.querySelectorAll('[role=option]').length === document.querySelectorAll('select[data-field-id=thema] option:not([disabled])').length`),'Every curriculum topic remains available')
 assert(await cdp.eval(`(()=>{const r=document.querySelector('[role=listbox]').getBoundingClientRect();return r.height<=410&&r.right<=innerWidth&&r.bottom<=innerHeight})()`),'Menu fits viewport and original height')
 await cdp.eval(`document.querySelectorAll('[role=option]')[1].click()`);await sleep(150)
 assert.equal(await cdp.eval(`document.querySelector('[data-topic-trigger]').getAttribute('aria-expanded')`),'false')
 assert(await cdp.eval(`document.querySelector('[data-topic-trigger]').textContent.includes(document.querySelector('select[data-field-id=thema]').value)`))
 await cdp.eval(`document.querySelector('[data-topic-trigger]').focus()`)
 await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowDown',code:'ArrowDown',windowsVirtualKeyCode:40});await sleep(100)
 assert(await cdp.eval(`!!document.querySelector('[role=listbox]')`))
 await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await sleep(100)
 assert.equal(await cdp.eval(`document.querySelector('[role=listbox]')`),null)
 console.log('PASS custom topic menu: complete options, compact bounds, selection, keyboard, Escape')
}finally{ws?.close();chrome?.kill()}
