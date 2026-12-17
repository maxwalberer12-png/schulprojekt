import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let chrome,ws
const out=path.resolve('scratch/guest-export');fs.mkdirSync(out,{recursive:true})
try {
 const base=getAuditBaseUrl()
 for(const route of ['/dashboard','/dashboard/tool/aufgaben-differenziert']) {const r=await fetch(base+route,{redirect:'manual'});assert.equal(r.status,200,route)}
 const port=await getFreePort(10570);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let target;for(let i=0;i<80;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(target)break;await sleep(100)}assert(target)
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws),errors=[]
 ws.addEventListener('message',event=>{const e=JSON.parse(String(event.data));if(e.method==='Runtime.exceptionThrown')errors.push(e.params.exceptionDetails);if(e.method==='Runtime.consoleAPICalled'&&e.params.type==='error')console.error('BROWSER',e.params.args.map(a=>a.value||a.description).join(' '))})
 await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1028,deviceScaleFactor:1,mobile:false})
 const wait=async exp=>{for(let i=0;i<180;i++){if(await cdp.eval(`Boolean(${exp})`))return;await sleep(100)}throw Error('Timeout '+exp)}
 await cdp.send('Page.navigate',{url:base+'/dashboard/tool/aufgaben-differenziert'})
 await wait(`document.querySelector('[data-task-type-card="Schüttelboxen (Zahlzerlegung)"] button')`);await sleep(800)
 assert.equal(await cdp.eval('location.pathname'),'/dashboard/tool/aufgaben-differenziert')
 assert(await cdp.eval(`document.body.textContent.includes('Gast')`))
 await wait(`document.documentElement.dataset.worksheetExportAllowed==='false'`);await sleep(1000)
 await cdp.eval(`document.querySelector('[data-task-type-card="Schüttelboxen (Zahlzerlegung)"] button').click()`)
 await wait(`document.querySelector('[data-worksheet-print-area]')?.dataset.mathPrintReady==='true'`)
 await wait(`document.querySelector('.global-worksheet-print')&&!document.querySelector('.global-worksheet-print').disabled`)
 await cdp.eval(`document.querySelector('[data-illustration-library]').open=true;document.querySelector('[data-library-asset="apfel"]').click()`)
 await wait(`document.querySelector('[data-math-view="student"] [data-asset-id="apfel"] img')?.naturalWidth>0`)
 await wait(`document.querySelector('[data-worksheet-print-area]')?.dataset.mathPrintReady==='true'&&!document.querySelector('.global-worksheet-print').disabled`)
 const click=async selector=>{const p=await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}),r=e.getBoundingClientRect();if(!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))throw Error('Covered '+${JSON.stringify(selector)});return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);for(const type of ['mousePressed','mouseReleased'])await cdp.send('Input.dispatchMouseEvent',{type,...p,button:'left',clickCount:1});await sleep(100)}
 const before=await cdp.eval(`document.querySelector('[data-worksheet-print-area]').textContent`)
 await cdp.eval(`window.__prints=0;window.confirm=()=>false;window.print=()=>window.__prints++;document.querySelector('.global-worksheet-print').click()`)
 await wait(`document.querySelector('[data-worksheet-export-login]')?.open`)
 assert.equal(await cdp.eval('window.__prints'),0)
 assert((await cdp.eval(`document.querySelector('[data-worksheet-export-login]').textContent`)).includes('Drucken und PDF'))
 assert.equal(await cdp.eval(`document.querySelector('[data-export-login-link]').target`),'_blank')
 assert.equal(await cdp.eval(`new URL(document.querySelector('[data-export-login-link]').href).pathname`),'/login')
 assert.equal(await cdp.eval(`document.querySelector('[data-export-login-link]').rel.includes('noopener')`),true)
 fs.writeFileSync(path.join(out,'login-dialog-desktop.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 assert.equal(await cdp.eval(`document.querySelector('[data-worksheet-export-login]').contains(document.activeElement)`),true)
 // Real link click opens login separately and preserves the existing document tab.
 await click('[data-export-login-link]')
 await sleep(700)
 const tabs=(await cdp.send('Target.getTargets')).targetInfos
 const login=tabs.find(t=>t.type==='page'&&t.url.startsWith(base+'/login'))
 assert(login,'Login opens in a new tab')
 assert.equal(await cdp.eval('location.pathname'),'/dashboard/tool/aufgaben-differenziert')
 await cdp.send('Target.closeTarget',{targetId:login.targetId})
 await click('[data-export-continue]')
 await wait(`!document.querySelector('[data-worksheet-export-login]')?.open`)
 // The secondary print action is gated too, not only the global header button.
 await cdp.eval(`document.querySelector('[data-print-current-sheet]').click()`)
 await wait(`document.querySelector('[data-worksheet-export-login]')?.open`)
 assert.equal(await cdp.eval('window.__prints'),0)
 await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27,nativeVirtualKeyCode:27})
 await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27,nativeVirtualKeyCode:27})
 await wait(`!document.querySelector('[data-worksheet-export-login]')?.open`)
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
 await cdp.eval(`document.querySelector('.global-worksheet-print').click()`)
 await wait(`document.querySelector('[data-worksheet-export-login]')?.open`)
 assert.equal(await cdp.eval(`(()=>{const r=document.querySelector('[data-worksheet-export-login]').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&r.top>=0&&r.bottom<=innerHeight})()`),true)
 fs.writeFileSync(path.join(out,'login-dialog-mobile.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 await click('[data-export-continue]')
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1028,deviceScaleFactor:1,mobile:false})
 assert.equal(await cdp.eval(`document.body.style.overflow`),'')
 assert.equal(await cdp.eval(`document.querySelector('[data-worksheet-print-area]').textContent`),before)
 await cdp.send('Emulation.setEmulatedMedia',{media:'print'})
 assert.equal(await cdp.eval(`getComputedStyle(document.querySelector('[data-dashboard-theme]')).display`),'none')
 assert((await cdp.eval(`getComputedStyle(document.body,'::before').content`)).includes('anmelden'))
 const pdf=await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true});fs.writeFileSync(path.join(out,'guest-blocked.pdf'),Buffer.from(pdf.data,'base64'))
 await cdp.send('Emulation.setEmulatedMedia',{media:''})
 assert.notEqual(await cdp.eval(`getComputedStyle(document.querySelector('[data-worksheet-print-area]')).display`),'none')
 assert.deepEqual(errors,[])
 console.log('PASS production guest: HTTP 200 overview/tool, hydrated generation, export login prompt, no print invocation, unchanged worksheet, browser print hides worksheet, screen restored; guest-blocked.pdf saved')
} finally {ws?.close();chrome?.kill()}
