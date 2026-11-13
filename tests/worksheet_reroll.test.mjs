import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
let chrome,ws;const sleep=ms=>new Promise(r=>setTimeout(r,ms))
try{
 await ensureServerRunning();const port=await getFreePort(10110)
 chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let target;for(let i=0;i<80;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(target)break;await sleep(100)}assert(target)
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws)
 let dialogs=0;ws.addEventListener('message',e=>{const m=JSON.parse(String(e.data));if(m.method==='Page.javascriptDialogOpening'){dialogs++;cdp.send('Page.handleJavaScriptDialog',{accept:false}).catch(()=>{})}})
 await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
 const wait=async expr=>{for(let i=0;i<120;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout '+expr)}
 const click=async label=>{assert(await cdp.eval(`(()=>{const b=[...document.querySelectorAll('.generator-settings button')].find(b=>b.textContent.trim()===${JSON.stringify(label)});if(!b||b.disabled)return false;b.click();return true})()`),'Available button: '+label);await sleep(250)}
 await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 await wait(`(()=>{const e=document.querySelector('#fach');return e&&Object.keys(e).some(k=>k.startsWith('__reactProps$')&&typeof e[k]?.onChange==='function')})()`)
 await click('Arbeitsblatt generieren');await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
 const settings=()=>cdp.eval(`JSON.stringify({fields:[...document.querySelectorAll('.generator-settings select[id]')].map(e=>[e.id,e.value]),counts:[...document.querySelectorAll('input[aria-label^="Anzahl "]')].map(e=>[e.getAttribute('aria-label'),e.value])})`)
 const content=()=>cdp.eval(`JSON.stringify([...document.querySelectorAll('[data-math-view="student"] .task-block')].map(b=>({type:b.dataset.taskType,count:b.dataset.taskItemCount,text:b.textContent,svg:[...b.querySelectorAll('svg')].map(s=>s.outerHTML)})))`)
 const beforeSettings=await settings();let previous=await content()
 assert(await cdp.eval(`![...document.querySelectorAll('.generator-settings button')].some(b=>/Arbeitsblatt aktualisieren|Komplett neu generieren/.test(b.textContent))`),'Obsolete generation actions must be removed')
 for(let i=0;i<3;i++){await click('Neu würfeln');await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);const next=await content();assert.notEqual(next,previous,'Reroll must actually replace exercise values');assert.equal(await settings(),beforeSettings,'Reroll retains settings and quantities');previous=next}
 assert.equal(dialogs,0,'Reroll must not show confirmation dialogs')
 console.log('PASS initial generation, one Neu würfeln action, three changed worksheets, unchanged settings/counts, no confirmation dialogs')
}catch(e){console.error(e);process.exitCode=1}finally{ws?.close();chrome?.kill()}
