import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
const out='scratch/task-graphic-style';fs.mkdirSync(out,{recursive:true});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let chrome,ws;
try {
 await ensureServerRunning();const port=await getFreePort(10950);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'});
 let tab;for(let i=0;i<100;i++){try{tab=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(tab)break;await sleep(100)}assert(tab);
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws);await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'});
 const wait=async expr=>{for(let i=0;i<300;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout '+expr)};
 await wait('window.__generateAuditWorksheet');
 await cdp.eval(`document.querySelector('[data-task-type-card="Zahlenmauern"] button[aria-pressed]').click()`);await sleep(700);
 await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);
 assert(await cdp.eval(`!!document.querySelector('select[aria-label="Objektstil des Arbeitsblatts"]')`),'Whole-document graphic style selector must exist in Blattoptionen');
 const change=async(selector,value)=>{
  const local=selector.startsWith('[data-math-view');
  if(local){await cdp.eval(`document.querySelector(${JSON.stringify(selector.replace(/ select$/, ' summary'))}).click()`);await wait(`document.querySelector('dialog[data-graphic-style-dialog]')?.open`);selector='dialog[data-graphic-style-dialog] select'}
  await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Missing '+${JSON.stringify(selector)});if(e instanceof HTMLInputElement)Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(value)});else e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(600);
  if(local){await cdp.eval(`document.querySelector('[data-graphic-style-close]').click()`);await wait(`!document.querySelector('dialog[data-graphic-style-dialog]')`)}
  await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
 };
 const raw=()=>cdp.eval(`(()=>{let f=document.querySelector('#arbeitsblatt-print-area')?.[Object.keys(document.querySelector('#arbeitsblatt-print-area')).find(k=>k.startsWith('__reactFiber$'))];for(;f;f=f.return){const p=f.memoizedProps;if(typeof p?.rawContent==='string'){try{const d=JSON.parse(p.rawContent);if(d.tasks)return d}catch{}}}return null})()`);
 const graphics=()=>cdp.eval(`[...document.querySelectorAll('[data-math-view="student"] [data-graphic-style-key]')].map(e=>({key:e.dataset.graphicStyleKey,type:e.dataset.graphicStyleType,style:e.dataset.graphicStyle,svg:e.querySelector('svg')?.outerHTML,text:[...e.querySelectorAll('svg text')].map(t=>t.textContent)}))`);
 await change('input[aria-label="Anzahl Zahlenmauern"]','6');
 await cdp.eval(`document.querySelector('[data-task-type-card="Rechenhäuser"] button[aria-pressed]').click()`);await sleep(700);await change('input[aria-label="Anzahl Rechenhäuser"]','6');
 const original=await raw(),base=await graphics();assert.equal(base.length,12);assert(base.every(g=>g.style==='classic'));
 assert(await cdp.eval(`!!document.querySelector('.global-worksheet-popover select[aria-label="Objektstil des Arbeitsblatts"]')`));
 for(const style of ['illustrated','classic']){
  await change('select[aria-label="Objektstil des Arbeitsblatts"]',style);const g=await graphics();assert(g.every(x=>x.style===(style==='illustrated'&&x.type!=='rechenhaeuser'?'storybook':style)));assert.deepEqual(g.map(x=>x.text),base.map(x=>x.text));assert.deepEqual(await raw(),original,'Style changes must never generate new mathematics');if(style!=='classic')assert(g.every((x,i)=>x.svg!==base[i].svg));
 }
 await change('select[aria-label="Objektstil des Arbeitsblatts"]','illustrated');
 const key=base[0].key,override=`[data-math-view="student"] [data-graphic-style-key=${JSON.stringify(key)}] select`;
 await change(override,'classic');let g=await graphics();assert.equal(g[0].style,'classic');assert(g.slice(1).every(x=>x.style===(x.type==='rechenhaeuser'?'illustrated':'storybook')));
 await change('select[aria-label="Objektstil des Arbeitsblatts"]','classic');g=await graphics();assert.equal(g[0].style,'classic');assert(g.slice(1).every(x=>x.style==='classic'));
 await change(override,'inherit');assert((await graphics()).every(x=>x.style==='classic'));
 await change('select[aria-label="Objektstil des Arbeitsblatts"]','illustrated');await change(override,'classic');
 const snapshot=await graphics();
 assert(await cdp.eval(`!!document.querySelector('[data-math-view="student"] details[data-graphic-style-control] summary')`),'Per-object style needs a readable Stil disclosure, not a clipped select');
 const pointer=async selector=>{await cdp.eval(`document.querySelector(${JSON.stringify(selector)}).scrollIntoView({block:'center'})`);await sleep(120);const p=await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}),r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}})()`);assert(p.hit,'Control must receive real pointer input');for(const type of ['mousePressed','mouseReleased'])await cdp.send('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,x:p.x,y:p.y})};
 await pointer('[data-math-view="student"] details[data-graphic-style-control] summary');
 await wait(`document.querySelector('dialog[data-graphic-style-dialog]')?.open`);
 assert(await cdp.eval(`document.querySelector('[data-math-view="student"] details[data-graphic-style-control]').open`));
 assert(await cdp.eval(`document.activeElement.matches('select[aria-label^="Objektstil:"]')`),'Dialog focuses native override selector');
 for(const [key,code,expected] of [['Home',36,'storybook'],['End',35,'storybook'],['Home',36,'storybook'],['ArrowDown',40,'classic']]){
  await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key,code:key,windowsVirtualKeyCode:code,nativeVirtualKeyCode:code});await sleep(150);assert.equal((await graphics())[0].style,expected,'Real keyboard selection changes only presentation');
 }
 assert.deepEqual(await raw(),original);
 await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});
 assert(await cdp.eval(`document.activeElement.matches('[data-graphic-style-close]')`),'Keyboard Tab reaches dialog close control');
 await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});
 assert(await cdp.eval(`!document.querySelector('[data-math-view="student"] details[data-graphic-style-control]').open`),'Escape closes local style editor');
 await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`);await sleep(200);
 await cdp.send('Emulation.setEmulatedMedia',{media:'print'});await sleep(200);
 assert(await cdp.eval(`[...document.querySelectorAll('[data-graphic-style-control]')].every(e=>getComputedStyle(e).display==='none')`),'Per-object controls must never print');
 const parity=await cdp.eval(`[...document.querySelectorAll('[data-math-view]')].filter(e=>getComputedStyle(e).display!=='none').map(e=>({view:e.dataset.mathView,styles:[...e.querySelectorAll('[data-graphic-style-key]')].map(x=>[x.dataset.graphicStyleKey,x.dataset.graphicStyle])}))`);
 assert.deepEqual(parity.filter(p=>p.view==='student').flatMap(p=>p.styles),parity.filter(p=>p.view==='solution').flatMap(p=>p.styles));
 fs.writeFileSync(out+'/mixed-student-solution.pdf',Buffer.from((await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true})).data,'base64'));await cdp.send('Emulation.setEmulatedMedia',{media:''});
 await pointer('[data-math-view="student"] details[data-graphic-style-control] summary');await wait(`document.querySelector('dialog[data-graphic-style-dialog]')?.open`);
 await cdp.send('Emulation.setEmulatedMedia',{media:'print'});await sleep(120);
 assert(await cdp.eval(`getComputedStyle(document.querySelector('dialog[data-graphic-style-dialog]')).display==='none'`),'Even an open local dialog must not print');
 fs.writeFileSync(out+'/mixed-dialog-open.pdf',Buffer.from((await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true})).data,'base64'));await cdp.send('Emulation.setEmulatedMedia',{media:''});await cdp.eval(`document.querySelector('[data-graphic-style-close]').click()`);await wait(`!document.querySelector('dialog[data-graphic-style-dialog]')`);
 await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`);await sleep(150);
 for(const view of ['student','solution']){
  await change('select.global-worksheet-view',view);await cdp.send('Emulation.setEmulatedMedia',{media:'print'});await sleep(120);
  fs.writeFileSync(out+`/${view}-only.pdf`,Buffer.from((await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true})).data,'base64'));await cdp.send('Emulation.setEmulatedMedia',{media:''});
 }
 await change('select.global-worksheet-view','student');await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`);await sleep(150);
 const pdfs=[];
 for(const color of ['color','bw'])for(const style of ['classic','illustrated']){
  await change(override,'inherit');await change('select[aria-label="Objektstil des Arbeitsblatts"]',style);
  await cdp.eval(`([...document.querySelectorAll('.worksheet-toolbar button')].find(e=>e.textContent.includes(${JSON.stringify(color==='bw'?'S/W druckoptimiert':'Farbig')}))).click()`);await sleep(200);
  await cdp.send('Emulation.setEmulatedMedia',{media:'print'});await sleep(180);
  if(color==='bw'&&style!=='classic')assert(await cdp.eval(`[...document.querySelectorAll('[data-graphic-style-key] svg')].every(e=>getComputedStyle(e).filter==='none')`),'New B/W vector shapes must print without rasterizing grayscale filters');
  const file=`${style}-${color}.pdf`;fs.writeFileSync(out+'/'+file,Buffer.from((await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true})).data,'base64'));pdfs.push({file,style,color,pages:await cdp.eval(`[...document.querySelectorAll('[data-math-view]')].filter(e=>getComputedStyle(e).display!=='none').length`)});
  await cdp.send('Emulation.setEmulatedMedia',{media:''});
  if(color==='color'&&style==='classic'){
   await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`);await change('select.global-worksheet-view','solution');await cdp.send('Emulation.setEmulatedMedia',{media:'print'});await sleep(120);
   fs.writeFileSync(out+'/classic-solution-only.pdf',Buffer.from((await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true})).data,'base64'));await cdp.send('Emulation.setEmulatedMedia',{media:''});await change('select.global-worksheet-view','student');await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`);await sleep(120);
  }
 }
 await cdp.eval(`([...document.querySelectorAll('.worksheet-toolbar button')].find(e=>e.textContent.includes('Farbig'))).click()`);await change('select[aria-label="Objektstil des Arbeitsblatts"]','illustrated');await change(override,'classic');
 await cdp.eval(`document.querySelector('[data-math-view="student"] [data-graphic-style-key]').scrollIntoView({block:'center'})`);await sleep(150);fs.writeFileSync(out+'/desktop.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(300);
 await cdp.eval(`document.querySelector('.global-worksheet-menu').open=true`);await sleep(100);
 const bounds=await cdp.eval(`(()=>{const e=document.querySelector('select[aria-label="Objektstil des Arbeitsblatts"]');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,hit:e===document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)}})()`);assert(bounds.left>=0&&bounds.right<=390&&bounds.top>=0&&bounds.bottom<=844&&bounds.hit,JSON.stringify(bounds));
 fs.writeFileSync(out+'/mobile.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
 assert.deepEqual((await graphics()).map(x=>[x.key,x.style]),snapshot.map(x=>[x.key,x.style]));assert.deepEqual(await raw(),original);
 await cdp.eval(`document.querySelector('.global-worksheet-menu').open=false`);
 await pointer('[data-math-view="student"] details[data-graphic-style-control] summary');
 await wait(`document.querySelector('dialog[data-graphic-style-dialog]')?.open`);
 const mobileLocal=await cdp.eval(`(()=>{const e=document.querySelector('dialog[data-graphic-style-dialog] select'),r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,hit:e===document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)}})()`);assert(mobileLocal.right-mobileLocal.left>=180&&mobileLocal.left>=0&&mobileLocal.right<=390&&mobileLocal.top>=0&&mobileLocal.bottom<=844&&mobileLocal.hit,JSON.stringify(mobileLocal));
 await cdp.eval(`document.querySelector('[data-theme-toggle]').click()`);await sleep(200);
 fs.writeFileSync(out+'/mobile-local-dark.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
 await cdp.eval(`document.querySelector('[data-graphic-style-close]').click()`);await wait(`!document.querySelector('dialog[data-graphic-style-dialog]')`);
 assert.deepEqual((await graphics()).map(x=>[x.key,x.style]),snapshot.map(x=>[x.key,x.style]));
 // Real page-draft/continuation interaction: materialize overflow, append a blank
 // page, then return. Existing keys and explicit overrides must survive unchanged.
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
 await cdp.eval(`document.querySelector('.global-worksheet-menu').open=false`);await sleep(200);
 const click=async selector=>{await cdp.eval(`document.querySelector(${JSON.stringify(selector)}).click()`);await sleep(700);await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)};
 const stable=items=>items.map(x=>[x.key,x.style]).sort((a,b)=>a[0].localeCompare(b[0]));
 const physical=await cdp.eval(`document.querySelectorAll('[data-math-view="student"]').length`);assert(physical>1,'Fixture exercises actual automatic continuation');
 await click('[data-select-page="1"]');assert.deepEqual(stable(await graphics()),stable(snapshot),'Materializing automatic continuation preserves every style identity');
 await click('[data-add-page]');assert.deepEqual(stable(await graphics()),stable(snapshot),'Blank manual page does not clear document style or existing overrides');
 await click('[data-select-page="0"]');assert.deepEqual(stable(await graphics()),stable(snapshot));
 // Add another topic to the materialized first-page draft using normal UI.
 await click('[data-add-math-topic]');const nextTopic=await cdp.eval(`[...document.querySelector('#thema').options].find(o=>o.textContent.includes('Plus und Minus ohne'))?.value`);assert(nextTopic);await change('#thema',nextTopic);
 await click('[data-task-type-card="Zahlenmauern"] button[aria-pressed]');await change('input[aria-label="Anzahl Zahlenmauern"]','2');
 const composed=await graphics();for(const old of snapshot){const current=composed.find(x=>x.key===old.key);assert(current,'Original diagram identity survives topic composition');assert.equal(current.style,old.style)}assert(composed.filter(x=>!snapshot.some(y=>y.key===x.key)).every(x=>x.style===(x.type==='rechenhaeuser'?'illustrated':'storybook')),'New topic inherits document style');
 fs.writeFileSync(out+'/results.json',JSON.stringify({graphics:snapshot,parity,bounds,physical,pdfs,composed:composed.map(x=>({key:x.key,style:x.style}))},null,2));
 console.log('PASS live desktop/mobile document style, individual override/inherit, data invariance, print control exclusion and both-view style parity; physical PDF written');
}finally{ws?.close();chrome?.kill()}
