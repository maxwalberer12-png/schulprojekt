import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
const out='scratch/rechenhaus-floors';fs.mkdirSync(out,{recursive:true});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let chrome,ws;
try {
 await ensureServerRunning();const port=await getFreePort(10950);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'});
 let tab;for(let i=0;i<100;i++){try{tab=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(tab)break;await sleep(100)}assert(tab);
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws);await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'});
 const wait=async expr=>{for(let i=0;i<300;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout '+expr)};
 await wait('window.__generateAuditWorksheet');
 const card='[data-task-type-card="Rechenhäuser"]';
 await wait(`document.querySelector(${JSON.stringify(card)})`);
 await cdp.eval(`document.querySelector(${JSON.stringify(card+' button[aria-pressed]')}).click()`);await sleep(600);
 assert(await cdp.eval(`!!document.querySelector('select[aria-label="Objektstil: Rechenhäuser"]')`),'Style must be editable directly in the selection card');
 assert(await cdp.eval(`!!document.querySelector('select[aria-label="Ebenen: Rechenhäuser"]')`),'House card needs a floor selector');
 const ready=()=>wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);
 const change=async(selector,value)=>{await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Missing '+${JSON.stringify(selector)});e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(500);if(selector!=='#thema')await ready()};
 const raw=()=>cdp.eval(`(()=>{const e=document.querySelector('#arbeitsblatt-print-area');let f=e?.[Object.keys(e).find(k=>k.startsWith('__reactFiber$'))];for(;f;f=f.return){const p=f.memoizedProps;if(typeof p?.rawContent==='string'){try{const d=JSON.parse(p.rawContent);if(d.tasks)return d}catch{}}}return null})()`);
 const pointer=async selector=>{await cdp.eval(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);await sleep(120);const p=await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}),r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}})()`);assert(p.hit,selector);for(const type of ['mousePressed','mouseReleased'])await cdp.send('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,x:p.x,y:p.y})};
 const choose=async value=>{await pointer('button[aria-label="Ebenen: Rechenhäuser"]');await wait(`document.querySelector('[role="listbox"][aria-label="Ebenen: Rechenhäuser"]')`);const option=await cdp.eval(`(()=>{const options=[...document.querySelectorAll('[role="listbox"][aria-label="Ebenen: Rechenhäuser"] [role="option"]')];return options.find(e=>e.textContent.trim()===${JSON.stringify(value==='auto'?'Auto':value+' '+(value==='1'?'Ebene':'Ebenen'))})?.id})()`);assert(option,value);await pointer(CSSescape(option));await sleep(600);await ready()};
 const CSSescape=id=>'[id='+JSON.stringify(id)+']';
 // Pointer-driven themed menu, not just synthetic select changes.
 const floorSelector='select[aria-label="Ebenen: Rechenhäuser"]';
 const assertChoices=async()=>assert.deepEqual(await cdp.eval(`[...document.querySelector(${JSON.stringify(floorSelector)}).options].map(o=>o.value)`),['auto','3','4','5','6','7','8','9'],'Only 3–9 floors plus Auto are offered');
 await assertChoices();
 await cdp.eval(`document.querySelector('[data-task-type-card="Zahlenmauern"] button[aria-pressed]').click()`);await sleep(600);await ready();
 const baseline=await raw(),wall=baseline.tasks.find(t=>t.type==='zahlenmauern');
 assert.equal(await cdp.eval(`document.querySelector(${JSON.stringify(floorSelector)}).value`),'auto');
 const counts=[];
 for(const floors of [3,4,6,9]){
  await choose(String(floors));const doc=await raw();const houses=doc.tasks.filter(t=>t.type==='rechenhaeuser').flatMap(t=>t.items);assert(houses.every(h=>h.floors.length===floors));assert.deepEqual(doc.tasks.find(t=>t.type==='zahlenmauern'),wall,'Walls do not reroll');
  const sample=await cdp.eval(`document.querySelector('[data-task-type-card="Rechenhäuser"] .task-type-card-art svg').outerHTML`);assert(sample);counts.push({floors,houses:houses.length});
 }
 for(const style of ['classic','illustrated']){
  await change('select[aria-label="Objektstil: Rechenhäuser"]',style);
  const actual=await cdp.eval(`[...document.querySelectorAll('#arbeitsblatt-print-area [data-math-view="student"] [data-graphic-style-type="rechenhaeuser"]')].map(e=>({style:e.dataset.graphicStyle,text:e.querySelectorAll('svg text').length,windows:e.querySelectorAll('[data-house-writing-area]').length}))`);
  assert(actual.every(x=>x.style===style&&x.text===10));if(style==='illustrated')assert(actual.every(x=>x.windows===18));
 }
 // Persist through physical-page materialization and blank page navigation.
 const before=(await raw()).tasks.filter(t=>t.type==='rechenhaeuser').flatMap(t=>t.items);await cdp.eval(`document.querySelector('[data-add-page]').click()`);await sleep(650);await cdp.eval(`document.querySelector('[data-select-page="0"]').click()`);await sleep(650);await ready();assert.equal(await cdp.eval(`document.querySelector(${JSON.stringify(floorSelector)}).value`),'9');assert.deepEqual((await raw()).tasks.filter(t=>t.type==='rechenhaeuser').flatMap(t=>t.items),before);
 // Both ZR10 and ZR20 expose only Auto plus 3–9 floors.
 const nextTopic=await cdp.eval(`[...document.querySelector('#thema').options].find(o=>/ohne Zehnerübergang/.test(o.textContent))?.value`);assert(nextTopic);await change('#thema',nextTopic);
 await cdp.eval(`document.querySelector('[data-task-type-card="Rechenhäuser"] button[aria-pressed]').click()`);await sleep(600);await ready();await assertChoices();await choose('9');assert((await raw()).tasks.filter(t=>t.type==='rechenhaeuser').flatMap(t=>t.items).every(h=>h.floors.length===9));
 const pdfs=[];const shot=async name=>fs.writeFileSync(out+'/'+name+'.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
 if(!await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').checked`))await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`);
 for(const [style,cols,color] of [['classic','1','color'],['illustrated','1','color'],['illustrated','4','color'],['illustrated','4','bw']]){
  await change('select[aria-label="Objektstil: Rechenhäuser"]',style);await change('select[aria-label="Aufgaben pro Zeile: Rechenhäuser"]',cols);await cdp.eval(`([...document.querySelectorAll('.worksheet-toolbar button')].find(e=>e.textContent.includes(${JSON.stringify(color==='bw'?'S/W druckoptimiert':'Farbig')}))).click()`);await sleep(200);await ready();await cdp.send('Emulation.setEmulatedMedia',{media:'print'});await sleep(150);const name=`nine-${style}-${cols}-${color}.pdf`;fs.writeFileSync(out+'/'+name,Buffer.from((await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true})).data,'base64'));pdfs.push({name,style,cols,color,houses:(await raw()).tasks.filter(t=>t.type==='rechenhaeuser').flatMap(t=>t.items)});await cdp.send('Emulation.setEmulatedMedia',{media:''});
 }
 await cdp.eval(`document.querySelector('[data-task-type-card="Rechenhäuser"]').scrollIntoView({block:'center'})`);await shot('desktop');
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(300);await choose('3');assert((await raw()).tasks.filter(t=>t.type==='rechenhaeuser').flatMap(t=>t.items).every(h=>h.floors.length===3));await shot('mobile');
 await choose('auto');assert.equal(await cdp.eval(`document.querySelector(${JSON.stringify(floorSelector)}).value`),'auto');
 fs.writeFileSync(out+'/results.json',JSON.stringify({counts,pdfs},null,2));console.log('PASS pointer-driven floor selection, Auto, ZR10/20 limits, every house style, unchanged walls, page persistence, mobile and real PDFs');
}finally{ws?.close();chrome?.kill()}
