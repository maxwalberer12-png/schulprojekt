import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {spawn} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),out=path.resolve('scratch/worksheet-side-layout');fs.mkdirSync(out,{recursive:true});let chrome,ws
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

 // Open the right slide-over workbench drawer (Optionen tab) before interacting with sheet options
 await click('[data-drawer-trigger="format"]');await wait(`document.querySelector('[data-worksheet-advanced]')?.getAttribute('data-drawer-open')==='true'`);await sleep(250)
 const place=await cdp.eval(`(()=>{const rail=document.querySelector('[data-worksheet-actions-rail]'),advanced=document.querySelector('[data-worksheet-advanced]'),v=document.querySelector('.worksheet-viewport');return {options:!!rail.querySelector('[data-sheet-options]'),top:!!document.querySelector('[data-dashboard-header] [data-sheet-options]'),rightTools:advanced.contains(rail)&&rail.getBoundingClientRect().right<=innerWidth+1,right:!!advanced&&advanced.getBoundingClientRect().right<=innerWidth+1&&advanced.getBoundingClientRect().left>=innerWidth/2}})()`)
 assert(place.options&&!place.top&&place.rightTools&&place.right,JSON.stringify(place))
 await click('[data-sheet-options] > summary');await sleep(100)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-identity-visible]').length`),3,'Independent Name/Klasse/Datum visibility controls')
 const raw=()=>cdp.eval(`(()=>{const e=document.querySelector('[data-worksheet-print-area]');let f=e?.[Object.keys(e).find(k=>k.startsWith('__reactFiber$'))];for(;f;f=f.return){const p=f.memoizedProps;if(typeof p?.rawContent==='string')return p.rawContent}return null})()`)
 const before=await raw();assert(before);await cdp.eval(`window.__mountedPrintArea=document.querySelector('[data-worksheet-print-area]');true`)
 const ready=async()=>{await wait(`document.querySelector('[data-worksheet-print-area]')?.dataset.mathPrintReady==='true'`);await sleep(150)}
 const visible=()=>cdp.eval(`[...document.querySelectorAll('[data-math-view="student"] [data-identity-field]')].map(e=>e.dataset.identityField)`)
 const input=async(selector,value)=>{await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await ready()}
 const pointer=async selector=>{await cdp.eval(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);await sleep(100);await click(selector);await sleep(150)}
 for(const key of ['name','klasse','datum']){
  await pointer('[data-identity-visible="'+key+'"]');await ready()
  assert.deepEqual(await visible(),[key]);assert.equal(await raw(),before)
  await input('[data-identity-text="'+key+'"]',{name:'Mara Muster',klasse:'3b',datum:'14.11.2026'}[key])
  assert.equal(await cdp.eval(`document.querySelector('[data-identity-field="${key}"]').textContent.includes(${JSON.stringify({name:'Mara Muster',klasse:'3b',datum:'14.11.2026'}[key])})`),true)
  await pointer('[data-identity-visible="'+key+'"]');await ready();assert.deepEqual(await visible(),[])
 }
 await pointer('[data-identity-text="name"]');await cdp.eval(`document.querySelector('[data-identity-text="name"]').select()`);await cdp.send('Input.insertText',{text:'Mara Muster'});await ready()
 assert.equal(await cdp.eval(`document.querySelector('[data-identity-text="name"]').value`),'Mara Muster')
 await pointer('[data-identity-visible="klasse"]');await ready()
 assert.deepEqual(await visible(),['klasse']);assert.equal(await cdp.eval(`document.querySelector('[data-identity-text="name"]').value`),'Mara Muster','Hidden text retained')
 await pointer('[data-worksheet-advanced] > details > summary');await sleep(100)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-field-id="kontext"]').length`),1,'Moved advanced control is not duplicated')
 await input('[data-field-id="kontext"]','Schulkiosk');assert.equal(await cdp.eval(`document.querySelector('[data-field-id="kontext"]').value`),'Schulkiosk')
 assert.equal(await cdp.eval(`document.body.textContent.includes('Illustration & Bild')||[...document.querySelectorAll('button')].some(b=>/Bild generieren|Schulbuch-Illustration neu generieren/.test(b.textContent+' '+b.title))`),false)
 assert.equal(await cdp.eval(`!!document.querySelector('[data-worksheet-actions-rail] [data-illustration-library]')`),true,'Library retained in shared right tools')
 const layouts=[]
 for(const width of [1931,1440,390,360]){
  await size(width);await ready()
  if(width<500){await pointer('[data-worksheet-actions-rail] > summary');await sleep(150)}
  await pointer('[data-sheet-options] > summary');await pointer('[data-sheet-options] > summary')
  const g=await cdp.eval(`(()=>{const rect=s=>{const r=document.querySelector(s).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};return {header:rect('[data-dashboard-header]'),rail:rect('[data-worksheet-actions-rail]'),viewport:rect('.worksheet-viewport'),advanced:rect('[data-worksheet-advanced]'),overflow:document.documentElement.scrollWidth>innerWidth}})()`)
  assert(width < 500 ? g.header.height <= 160 : (g.header.height >= 46 && g.header.height <= 60), JSON.stringify(g.header));assert(!g.overflow,JSON.stringify(g))
  if(width>500){assert(g.advanced.right<=width+1,JSON.stringify(g));assert(g.rail.right<=width+1,JSON.stringify(g))}
  await pointer('[data-identity-visible="datum"]');await ready();assert((await visible()).includes('datum'))
  await pointer('[data-identity-visible="datum"]');await ready();assert.deepEqual(await visible(),['klasse'])
  await shot('options-'+width);layouts.push({width,...g})
  if(width<500){await pointer('[data-worksheet-actions-rail] > summary');await sleep(100);await pointer('[data-worksheet-advanced] > details > summary');await pointer('[data-worksheet-advanced] > details > summary')}
 }
 await size(1931);await ready();assert.equal(await raw(),before)
 assert.equal(await cdp.eval(`window.__mountedPrintArea===document.querySelector('[data-worksheet-print-area]')`),true,'Document stayed mounted')
 await pointer('[data-theme-toggle]');await sleep(250);await shot('dark-desktop');assert.equal(await raw(),before)
 // A changed view must preserve the same worksheet IDs, numbers and header settings.
 for(const view of ['solution','student']){await cdp.eval(`(()=>{const e=document.querySelector('.global-worksheet-view');e.value='${view}';e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await ready();assert.equal(await raw(),before)}
 assert.deepEqual(await visible(),['klasse'])
 // Print fixture bypasses only DOM guest hiding, never account authentication.
 await cdp.eval(`document.documentElement.dataset.worksheetExportAllowed='true'`)
 const pdf=async name=>{await cdp.eval(`document.documentElement.dataset.worksheetExportAllowed='true'`);const result=await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true});fs.writeFileSync(path.join(out,name+'.pdf'),Buffer.from(result.data,'base64'))}
 await pdf('options-open')
 await cdp.eval(`document.querySelector('[data-sheet-options]').open=false;document.querySelector('[data-worksheet-advanced] > details').open=false`)
 await pdf('options-closed');assert.equal(await raw(),before)
 await cdp.send('Emulation.setEmulatedMedia',{media:'print'})
 assert.equal(await cdp.eval(`getComputedStyle(document.querySelector('[data-worksheet-actions-rail]')).display`),'none')
 assert.equal(await cdp.eval(`getComputedStyle(document.querySelector('[data-worksheet-advanced]')).display`),'none')
 await cdp.send('Emulation.setEmulatedMedia',{media:''})
 // Physical page navigation keeps the independent document header settings and existing task IDs.
 const inventory=()=>cdp.eval(`JSON.stringify([...document.querySelectorAll('[data-math-view="student"] .task-block')].map(e=>({id:e.dataset.taskId,text:e.textContent})))`)
 const itemsBefore=await inventory()
 await pointer('[data-add-page]');await ready();assert.equal(await cdp.eval(`document.querySelector('[data-identity-visible="klasse"]').checked`),true)
 assert.equal(await cdp.eval(`document.querySelector('[data-identity-text="klasse"]').value`),'3b')
 assert.equal(await inventory(),itemsBefore)
 await pointer('[data-remove-page]');await ready();assert.equal(await inventory(),itemsBefore)
 assert.equal(await cdp.eval(`window.__mountedPrintArea===document.querySelector('[data-worksheet-print-area]')`),true)
 // Local account-free mounted-state persistence across a reroll and context change.
 await cdp.eval(`(()=>{const b=[...document.querySelectorAll('.generator-settings button')].find(b=>b.textContent.trim()==='Neu würfeln');b.click()})()`);await ready()
 assert.deepEqual(await visible(),['klasse']);assert.equal(await cdp.eval(`document.querySelector('[data-identity-text="klasse"]').value`),'3b')
 await cdp.eval(`(()=>{const e=document.querySelector('#thema'),o=[...e.options].find(o=>o.value&&o.value!==e.value);e.value=o.value;e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(400)
 await cdp.eval(`document.querySelector('[data-task-type-card] button[aria-pressed="false"]')?.click()`);await ready()
 assert.equal(await cdp.eval(`document.querySelector('[data-identity-visible="klasse"]').checked`),true)
 assert.equal(await cdp.eval(`document.querySelector('[data-identity-visible="name"]').checked`),false)
 assert.equal(await cdp.eval(`document.querySelector('[data-identity-text="klasse"]').value`),'3b')
 assert.deepEqual(errors,[])
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({place,layouts,errors},null,2))
 console.log('PASS worksheet side layout: containment/geometry 1931/1440/390/360; independent identity fields/text; preserved raw IDs/numbers and mounted print root; reroll/topic persistence; advanced controls; library; no image generation UI; print exclusion; themes')
} finally {ws?.close();chrome?.kill()}
