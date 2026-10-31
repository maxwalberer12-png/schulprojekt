import fs from 'node:fs'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {CDPClient,getFreePort,ensureServerRunning,CHROME_PATH,getAuditBaseUrl} from './export_audit_topic.mjs'
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
if (!process.env.QA_BASE_URL) await ensureServerRunning()
const port=await getFreePort(9490)
const chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--disable-gpu','--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
let ws
try {
 let targets
 for(let i=0;i<50;i++){try{targets=await(await fetch(`http://127.0.0.1:${port}/json`)).json();if(targets.some(t=>t.type==='page'))break}catch{}await sleep(100)}
 ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl)
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j})
 const cdp=new CDPClient(ws)
 await cdp.send('Page.enable');await cdp.send('Runtime.enable')
 const wait=async expr=>{for(let i=0;i<150;i++){if(await cdp.eval(expr))return;await sleep(200)}throw Error(expr)}
 const click=async label=>{assert(await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(label)});if(!b||b.disabled)return false;b.click();return true})()`),label);await sleep(150)}
 await cdp.send('Page.navigate',{url:(process.env.QA_BASE_URL || getAuditBaseUrl())+'/dashboard/tool/aufgaben-differenziert'})
 await wait("typeof window.__generateAuditWorksheet==='function'")
 await cdp.eval(`window.__generateAuditWorksheet({grade:1,fach:'Mathematik',thema:'Zahlenraum bis 10: Addition und Subtraktion',taskTypes:['Kopfrechnen / Grundrechenarten'],taskCounts:{'Kopfrechnen / Grundrechenarten':3}})`)
 await wait("!!document.querySelector('[data-task-illustration-panel]')")
 await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Kopfrechnen')&&b.textContent.includes('+'));b?.click()})()`)
 await sleep(200)
 // Keep this flow independent of the optional general illustration service.
 await cdp.eval(`(()=>{const l=[...document.querySelectorAll('label')].find(l=>l.textContent.includes('Bild aktivieren'));const i=l?.querySelector('input');if(i?.checked)i.click()})()`)
 await click('Arbeitsblatt aktualisieren')
 const contents=()=>cdp.eval(`document.querySelector('[data-math-view="student"] .task-block').textContent`)
 const before=await contents()
 const image='data:image/png;base64,'+fs.readFileSync('scratch/math-recheck/moss-live/owl-api-cutout.png').toString('base64')
 await cdp.eval(`window.__imageCalls=0;window.__originalFetch=window.fetch;window.fetch=async(url,options)=>{if(url!=='/api/generate-image')return window.__originalFetch(url,options);window.__imageCalls++;return Response.json({imageUrl:${JSON.stringify(image)}})};document.querySelector('[data-task-illustration-panel]').open=true;document.querySelector('[data-task-illustration-control] input[type=checkbox]').click()`)
 await cdp.eval(`(()=>{const i=document.querySelector('[data-task-illustration-control] input[type=text]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,'Eine Eule');i.dispatchEvent(new Event('input',{bubbles:true}))})()`)
 await click('Aufgabenbild erstellen')
 await wait("document.querySelectorAll('[data-task-illustration]').length===2")
 await click('Arbeitsblatt aktualisieren')
 assert.equal(await contents(),before)
 for(const quantity of [6,1,3]){
  await cdp.eval(`(()=>{const i=document.querySelector('input[aria-label^="Anzahl "]');i.focus();i.select()})()`)
  await cdp.send('Input.insertText',{text:String(quantity)});await sleep(100)
  await click('Arbeitsblatt aktualisieren')
  await wait("document.querySelectorAll('[data-task-illustration]').length===2")
  for(const view of ['student','solution']) assert.equal(await cdp.eval(`[...document.querySelectorAll('[data-math-view="${view}"] .task-block')].reduce((n,b)=>n+Number(b.dataset.taskItemCount),0)`),quantity)
 }
 assert.equal(await contents(),before)
 assert.equal(await cdp.eval('window.__imageCalls'),1)
 await cdp.eval('window.__confirmation=null;window.confirm=message=>{window.__confirmation=message;return false}')
 await click('Komplett neu generieren')
 assert.equal(await contents(),before)
 assert.equal(await cdp.eval("document.querySelectorAll('[data-task-illustration]').length"),2)
 assert((await cdp.eval('window.__confirmation')).includes('Bildzuordnungen'))
 await cdp.eval('window.confirm=()=>true')
 await click('Komplett neu generieren')
 await wait("document.querySelectorAll('[data-task-illustration]').length===0")
 assert.notEqual(await contents(),before)
 console.log('PASS: update retains tasks and images through 3 → 6 → 1 → 3; both views; cancel preserves work; confirmed restart replaces tasks and clears images')
} finally {ws?.close();chrome.kill()}
