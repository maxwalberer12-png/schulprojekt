import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { CDPClient, CHROME_PATH, getFreePort, ensureServerRunning, getAuditBaseUrl } from '../scripts/export_audit_topic.mjs'
const sleep = ms => new Promise(r => setTimeout(r, ms))
const out = path.resolve('scratch/worksheet-undo'); fs.mkdirSync(out, { recursive: true })
let chrome, ws
try {
 await ensureServerRunning(); const port = await getFreePort(10550)
 chrome = spawn(CHROME_PATH, ['--headless=new', `--remote-debugging-port=${port}`, '--no-sandbox', 'about:blank'], { windowsHide: true, stdio: 'ignore' })
 let target
 for (let i=0;i<80;i++) { try { target=(await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page') } catch {} if(target)break; await sleep(100) }
 assert(target); ws=new WebSocket(target.webSocketDebuggerUrl); await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j})
 const cdp=new CDPClient(ws), errors=[]
 ws.addEventListener('message',event=>{const e=JSON.parse(String(event.data));if(e.method==='Runtime.exceptionThrown')errors.push(e.params.exceptionDetails)})
 await cdp.send('Page.enable'); await cdp.send('Runtime.enable')
 const wait=async exp=>{for(let i=0;i<180;i++){if(await cdp.eval(`Boolean(${exp})`))return;await sleep(100)}throw Error('Timeout '+exp)}
 const click=async selector=>{await cdp.eval(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'nearest'})`);await sleep(50);const p=await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}),r=e.getBoundingClientRect();if(!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))throw Error('Covered '+${JSON.stringify(selector)});return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);for(const type of ['mousePressed','mouseReleased'])await cdp.send('Input.dispatchMouseEvent',{type,...p,button:'left',clickCount:1});await sleep(100)}
 const settle=async()=>{await sleep(850);try {await wait(`document.querySelector('[data-worksheet-print-area]')?.dataset.mathPrintReady==='true'`)}catch(e){console.log('UNDO DIAGNOSTICS',await cdp.eval(`({body:document.body.innerText.slice(-3500),ready:document.querySelector('[data-worksheet-print-area]')?.outerHTML.slice(0,1000)})`),errors);throw e}}
 const raw=()=>cdp.eval(`(()=>{const e=document.querySelector('[data-worksheet-print-area]');let f=e?.[Object.keys(e).find(k=>k.startsWith('__reactFiber$'))];for(;f;f=f.return)if(typeof f.memoizedProps?.rawContent==='string')return f.memoizedProps.rawContent;return null})()`)
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1028,deviceScaleFactor:1,mobile:false})
 await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 await wait(`document.querySelector('[data-task-type-card="Schüttelboxen (Zahlzerlegung)"] button')`);await sleep(500)
 assert.equal(await cdp.eval(`!!document.querySelector('[data-worksheet-undo]')`),true,'Undo control must exist before generating')
 assert.equal(await cdp.eval(`document.querySelector('[data-worksheet-undo]').disabled`),true)
 await click('[data-task-type-card="Schüttelboxen (Zahlzerlegung)"] button');await settle()
 const original=await raw();assert(original)
 await click('[data-sheet-options] > summary');await click('[data-identity-visible="name"]');await settle()
 assert.equal(await cdp.eval(`!!document.querySelector('[data-identity-field="name"]')`),true)
 await click('[data-worksheet-undo]');await settle()
 assert.equal(await cdp.eval(`document.querySelector('[data-identity-visible="name"]').checked`),false)
 assert.equal(await cdp.eval(`!!document.querySelector('[data-identity-field="name"]')`),false)
 assert.equal(await raw(),original,'Undo display edit must not reroll tasks')
 await click('[data-worksheet-redo]');await settle()
 assert.equal(await cdp.eval(`document.querySelector('[data-identity-visible="name"]').checked`),true)
 assert.equal(await raw(),original)
 // Header options are reversible without regenerating worksheet content.
 await click('.global-worksheet-menu > summary')
 await cdp.eval(`(()=>{const e=document.querySelector('[aria-label="Schriftart des Arbeitsblatts"]');e.value='andika';e.dispatchEvent(new Event('change',{bubbles:true}))})()`)
 await settle();await click('.global-worksheet-menu > summary')
 await click('[data-worksheet-undo]');await settle()
 assert.equal(await cdp.eval(`document.querySelector('[aria-label="Schriftart des Arbeitsblatts"]').value`),'standard','Font undo')
 await click('[data-worksheet-redo]');await settle()
 assert.equal(await cdp.eval(`document.querySelector('[aria-label="Schriftart des Arbeitsblatts"]').value`),'andika')
 assert.equal(await raw(),original)
 // Insertion, transform and deletion use the same history as the rest of the document.
 await click('[data-illustration-library] > summary');await click('[data-library-asset="apfel"]');await settle()
 const images='[data-math-view="student"] [data-placed-illustration]'
 assert.equal(await cdp.eval(`document.querySelectorAll('${images}').length`),1)
 await click('[data-worksheet-undo]');await settle()
 assert.equal(await cdp.eval(`document.querySelectorAll('${images}').length`),0,'Undo insertion')
 await click('[data-worksheet-redo]');await settle()
 assert.equal(await cdp.eval(`document.querySelectorAll('${images}').length`),1)
 assert.equal(await raw(),original)
 // A complete multi-event drag, even with a pause, is one undo step.
 const placement=()=>cdp.eval(`(()=>{const e=document.querySelector('${images}');return {left:e.style.left,top:e.style.top,width:e.style.width,height:e.style.height,transform:e.style.transform}})()`)
 const initialPlacement=await placement()
 await cdp.eval(`document.querySelector('${images}').scrollIntoView({block:'center'})`);await sleep(100)
 const point=await cdp.eval(`(()=>{const r=document.querySelector('${images}').getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`)
 await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',...point,button:'left',clickCount:1})
 for(let i=1;i<=8;i++){await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',x:point.x-5*i,y:point.y-3*i,buttons:1});await sleep(i===4?750:30)}
 await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:point.x-40,y:point.y-24,button:'left',clickCount:1});await settle()
 const moved=await placement();assert.notDeepEqual(moved,initialPlacement)
 await click('[data-worksheet-undo]');await settle();assert.deepEqual(await placement(),initialPlacement,'Whole drag undo')
 await click('[data-worksheet-redo]');await settle();assert.deepEqual(await placement(),moved)
 await click(`${images} .worksheet-image-delete`);await settle()
 assert.equal(await cdp.eval(`document.querySelectorAll('${images}').length`),0)
 await click('[data-worksheet-undo]');await settle();assert.deepEqual(await placement(),moved,'Deleted illustration restored exactly')
 // Redo is discarded by a genuinely new edit, not by selection/navigation.
 await click('[data-identity-visible="klasse"]');await settle()
 assert.equal(await cdp.eval(`document.querySelector('[data-worksheet-redo]').disabled`),true)

 await click('[data-add-page]');await settle()
 const pages=()=>cdp.eval(`document.querySelectorAll('[data-math-view="student"]').length`)
 const addedCount=await pages();assert.equal(addedCount,2)
 await click('[data-worksheet-undo]');await settle();assert.equal(await pages(),1)
 assert.deepEqual(await placement(),moved)
 await click('[data-worksheet-redo]');await settle();assert.equal(await pages(),2)
 await click('[data-remove-page]');await settle();assert.equal(await pages(),1)
 await click('[data-worksheet-undo]');await settle();assert.equal(await pages(),2)
 await click('[data-worksheet-redo]');await settle();assert.equal(await pages(),1)
 // Exact numbers return after a reroll; next live changes must still generate.
 const beforeReroll=await raw()
 await cdp.eval(`document.querySelector('[data-worksheet-undo]').focus()`)
 await cdp.eval(`(()=>{const b=[...document.querySelectorAll('.generator-settings button')].find(b=>b.textContent.trim()==='Neu würfeln');b.click()})()`);await settle()
 const rerolled=await raw();assert.notEqual(rerolled,beforeReroll)
 const shortcut=async(redo=false)=>{await cdp.eval(`document.activeElement?.blur()`);for(const type of ['keyDown','keyUp'])await cdp.send('Input.dispatchKeyEvent',{type,key:redo?'Z':'z',code:'KeyZ',modifiers:redo?10:2,windowsVirtualKeyCode:90,nativeVirtualKeyCode:90});await settle()}
 await shortcut();assert.equal(await raw(),beforeReroll,'Keyboard undo restores exact pre-reroll content')
 await shortcut(true);assert.equal(await raw(),rerolled)
 // Group typed characters; toolbar undo updates both the model and contentEditable DOM.
 const title='[data-math-view="student"] h1',oldTitle=await cdp.eval(`document.querySelector('${title}').textContent`)
 await cdp.eval(`(()=>{const e=document.querySelector('${title}');e.focus();const r=document.createRange();r.selectNodeContents(e);r.collapse(false);getSelection().removeAllRanges();getSelection().addRange(r)})()`)
 for(const text of ' TEST'){await cdp.send('Input.insertText',{text});await sleep(90)}
 await settle();assert.equal(await cdp.eval(`document.querySelector('${title}').textContent`),oldTitle+' TEST')
 await click('[data-worksheet-undo]');await settle();assert.equal(await cdp.eval(`document.querySelector('${title}').textContent`),oldTitle)
 await click('[data-worksheet-redo]');await settle();assert.equal(await cdp.eval(`document.querySelector('${title}').textContent`),oldTitle+' TEST')
 // Display-style changes share the timeline but preserve all generated numbers.
 await click('.global-worksheet-menu > summary')
 await cdp.eval(`(()=>{const e=document.querySelector('[aria-label="Objektstil des Arbeitsblatts"]');e.value='illustrated';e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await settle()
 await click('.global-worksheet-menu > summary');await click('[data-worksheet-undo]');await settle()
 assert.equal(await cdp.eval(`document.querySelector('[aria-label="Objektstil des Arbeitsblatts"]').value`),'classic')
 await click('[data-worksheet-redo]');await settle()
 assert.equal(await cdp.eval(`document.querySelector('[aria-label="Objektstil des Arbeitsblatts"]').value`),'illustrated')
 const beforeCount=await raw(), quantity='[aria-label="Anzahl Schüttelboxen (Zahlzerlegung)"]'
 const setCount=async value=>{await cdp.eval(`(()=>{const e=document.querySelector('${quantity}');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'${value}');e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await settle()}
 await setCount(6);assert.equal(JSON.parse(await raw()).tasks[0].items.length,6)
 const sixTasks=await raw()
 await click('[data-worksheet-undo]');await settle();assert.equal(await raw(),beforeCount)
 await click('[data-worksheet-redo]');await settle();assert.equal(await raw(),sixTasks)
 await click('[data-worksheet-undo]');await settle()
 await setCount(5);assert.equal(JSON.parse(await raw()).tasks[0].items.length,5,'Live generation still runs after restore')
 assert.equal(await cdp.eval(`document.querySelector('[data-worksheet-redo]').disabled`),true)
 // Still reachable on a narrow screen; never printed.
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:1028,deviceScaleFactor:1,mobile:true});await sleep(250)
 await click('[data-worksheet-undo]');await settle();assert.equal(await raw(),beforeCount)
 assert.equal(await cdp.eval(`document.documentElement.scrollWidth>innerWidth`),false)
 fs.writeFileSync(path.join(out,'mobile.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 await cdp.send('Emulation.setEmulatedMedia',{media:'print'})
 assert.equal(await cdp.eval(`getComputedStyle(document.querySelector('.worksheet-history-controls')).display`),'none')
 await cdp.send('Emulation.setEmulatedMedia',{media:''})
 // Traverse to the initial blank document and back, including preview unmount/remount.
 await click('[data-worksheet-redo]');await settle()
 const finalRaw=await raw(),finalPlacement=await placement()
 let undos=0
 while(await cdp.eval(`!document.querySelector('[data-worksheet-undo]').disabled`)) {
  assert(undos++<50);await click('[data-worksheet-undo]');await sleep(180)
 }
 await sleep(700)
 assert.equal(await raw(),null,'Undo reaches original blank document')
 assert.equal(await cdp.eval(`!!document.querySelector('[data-blank-a4]')`),true)
 let redos=0
 while(await cdp.eval(`!document.querySelector('[data-worksheet-redo]').disabled`)) {
  assert(redos++<50);await click('[data-worksheet-redo]');await sleep(180)
 }
 await settle();assert.equal(redos,undos)
 assert.equal(await raw(),finalRaw,'Redo full history restores exact complete document')
 assert.deepEqual(await placement(),finalPlacement,'Illustration state survives preview remount')
 assert.equal(await cdp.eval(`document.querySelector('[aria-label="Schriftart des Arbeitsblatts"]').value`),'andika')
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1028,deviceScaleFactor:1,mobile:false});await sleep(250)
 assert.deepEqual(errors,[])
 fs.writeFileSync(path.join(out,'desktop.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 console.log('PASS worksheet undo UI: identity/font/style, illustration insert/drag/delete, pages, exact reroll/counts, keyboard shortcuts, grouped text, redo branching, mobile/print, full blank/remount roundtrip; no runtime errors')
} finally {ws?.close();chrome?.kill()}
