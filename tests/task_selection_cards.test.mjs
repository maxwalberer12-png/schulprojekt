import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
let chrome,ws;const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=path.resolve('scratch/task-selection-cards');fs.mkdirSync(out,{recursive:true})
try{
 await ensureServerRunning();const port=await getFreePort(10200);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let t;for(let i=0;i<80;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(t)break;await sleep(100)}assert(t)
 ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws)
 await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1918,height:988,deviceScaleFactor:1,mobile:false})
 const wait=async expr=>{for(let i=0;i<150;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout '+expr)}
 await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 await wait(`(()=>{const e=document.querySelector('#fach');return e&&Object.keys(e).some(k=>k.startsWith('__reactProps$')&&typeof e[k]?.onChange==='function')})()`)
 assert(await cdp.eval(`!!document.querySelector('[data-task-type-cards]')`),'Zahlzerlegung must use preview cards')
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-task-type-card]').length`),7)
 assert(await cdp.eval(`[...document.querySelectorAll('[data-task-type-card]')].every(c=>(c.querySelector('.task-type-card-art svg')||c.querySelector('.task-type-card-art')?.textContent.trim())&&c.querySelector('button[aria-pressed]'))`),'Every card needs a preview and accessible toggle')
 const layout=await cdp.eval(`(()=>{const c=[...document.querySelectorAll('[data-task-type-card]')];return c.map(e=>{const r=e.getBoundingClientRect();return {width:r.width,left:r.left,top:r.top,scroll:e.scrollWidth,client:e.clientWidth}})})()`)
 assert(Math.abs(layout[0].width-layout[1].width)<1);assert(layout[1].left>layout[0].left);assert(layout.every(c=>c.scroll<=c.client+1),'No card content overflow')
 await cdp.eval(`document.querySelector('[data-task-type-card] button[title^="1 Aufgabe mehr"]').click()`);await sleep(500)
 assert.equal(await cdp.eval(`document.querySelector('[data-task-type-card] input').value`),'4')
 assert.equal(await cdp.eval(`document.querySelector('[data-task-type-card] button[aria-pressed]').getAttribute('aria-pressed')`),'true','Count button must not deselect card')
 await cdp.eval(`document.querySelector('[data-task-type-card] button[title^="1 Aufgabe weniger"]').click()`)
 const title='Rechendreiecke';await cdp.eval(`document.querySelector('[data-task-type-card="${title}"] button[aria-pressed]').click()`);await sleep(500)
 assert.equal(await cdp.eval(`document.querySelector('[data-task-type-card="${title}"] button[aria-pressed]').getAttribute('aria-pressed')`),'true')
 assert.equal(await cdp.eval(`document.querySelector('[data-task-type-card="${title}"] input').value`),'3')
 await cdp.eval(`document.querySelector('[data-task-type-card="${title}"] button[aria-pressed]').click()`);await sleep(300)
 assert.equal(await cdp.eval(`document.querySelector('[data-task-type-card="${title}"] input')`),null)
 const before=await cdp.eval(`document.querySelector('.generator-output').getBoundingClientRect().width`)
 const shot=async name=>fs.writeFileSync(path.join(out,name+'.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 await cdp.eval(`document.querySelector('[data-task-type-cards]').scrollIntoView({block:'center'})`);await shot('light')
 await cdp.eval(`document.querySelector('[data-theme-toggle]').click()`);await sleep(300);await shot('dark')
 assert.equal(await cdp.eval(`document.querySelector('.generator-output').getBoundingClientRect().width`),before,'Sidebar/output widths unchanged')
 const colors=await cdp.eval(`(()=>{const c=document.querySelector('[data-task-type-card]');return {background:getComputedStyle(c).backgroundColor,color:getComputedStyle(c.querySelector('.task-type-card-heading')).color}})()`)
 assert.notEqual(colors.background,'rgb(255, 255, 255)','Dark cards must not be white')
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(300)
 assert.equal(await cdp.eval(`document.documentElement.scrollWidth>innerWidth`),false,'Mobile must not overflow horizontally')
 await shot('mobile')
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
 await cdp.eval(`(()=>{const s=document.querySelector('#thema');s.value='Plus- und Minusaufgaben im ZR 10';s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(400)
 assert.equal(await cdp.eval(`!!document.querySelector('[data-task-type-cards]')`),true,'Other math topics also show previews')
 console.log('PASS 7 previews, two columns, no overflow, independent count/toggle controls, dark mode, mobile, unchanged widths, all-topic rollout')
}catch(e){console.error(e);process.exitCode=1}finally{ws?.close();chrome?.kill()}
