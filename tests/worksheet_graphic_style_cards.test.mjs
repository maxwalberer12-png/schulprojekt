import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
const out='scratch/graphic-style-cards';fs.mkdirSync(out,{recursive:true});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let chrome,ws;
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
 const ready=()=>wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);
 const change=async(selector,value)=>{await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)throw Error('Missing '+${JSON.stringify(selector)});e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(350);await ready()};
 const raw=()=>cdp.eval(`(()=>{const e=document.querySelector('#arbeitsblatt-print-area');let f=e?.[Object.keys(e).find(k=>k.startsWith('__reactFiber$'))];for(;f;f=f.return){const p=f.memoizedProps;if(typeof p?.rawContent==='string'){try{const d=JSON.parse(p.rawContent);if(d.tasks)return d}catch{}}}return null})()`);
 const graphics=()=>cdp.eval(`[...document.querySelectorAll('#arbeitsblatt-print-area [data-math-view="student"] [data-graphic-style-key]')].map(e=>({key:e.dataset.graphicStyleKey,type:e.dataset.graphicStyleType,style:e.dataset.graphicStyle,svg:e.querySelector('svg')?.outerHTML}))`);
 const labels=await cdp.eval(`[...document.querySelectorAll('[data-task-type-card]')].map(e=>e.dataset.taskTypeCard)`);
 const families=[['rechenhaeuser',/Rechenhäuser/,'illustrated'],['zahlenmauern',/Zahlenmauern/,'storybook'],['rechendreiecke',/Rechendreiecke/,'storybook'],['schuettelboxen',/Schüttelbox/,'storybook'],['zwanzigerfeld',/Punktefeld|Zwanzigerfeld/,'storybook']].map(([type,pattern,style])=>({type,label:labels.find(l=>pattern.test(l)),style}));
 assert(families.every(f=>f.label),JSON.stringify(labels));
 for(const f of families.slice(1)){await cdp.eval(`document.querySelector('[data-task-type-card='+${JSON.stringify(JSON.stringify(f.label))}+'] button[aria-pressed]').click()`);await sleep(500);await ready()}
 // Explicitly inherit for this baseline; fresh triangle cards intentionally default to Dreigeteilt.
 await change('select[aria-label="Objektstil: Rechendreiecke"]','inherit');
 const original=await raw(),base=await graphics();assert.equal(base.length,15);assert(base.every(g=>g.style==='classic'));
 const selector=f=>`select[aria-label=${JSON.stringify('Objektstil: '+f.label)}]`;
 const shots=async(name)=>fs.writeFileSync(out+'/'+name+'.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
 const checks=[];
 for(const f of families){const before=await cdp.eval(`document.querySelector('[data-task-type-card='+${JSON.stringify(JSON.stringify(f.label))}+'] svg')?.outerHTML`);await change(selector(f),'illustrated');const g=await graphics();assert(g.filter(x=>x.type===f.type).every(x=>x.style===f.style));assert(g.filter(x=>x.type===f.type).every(x=>x.svg!==base.find(b=>b.key===x.key).svg));assert.notEqual(await cdp.eval(`document.querySelector('[data-task-type-card='+${JSON.stringify(JSON.stringify(f.label))}+'] svg')?.outerHTML`),before,'Card thumbnail must update');assert.deepEqual(await raw(),original,'Style never rerolls');checks.push({family:f.type,style:f.style,count:g.filter(x=>x.type===f.type).length})}
 assert(await cdp.eval(`document.querySelectorAll('.task-type-card-preview [data-graphic-style-control]').length===0`),'No miniature editing controls');
 await cdp.eval(`document.querySelector('[data-task-type-card="Rechenhäuser"]').scrollIntoView({block:'center'})`);await shots('desktop-cards');
 const triangle=families.find(f=>f.type==='rechendreiecke');
 const open=async()=>{await cdp.eval(`document.querySelector('#arbeitsblatt-print-area [data-math-view="student"] [data-graphic-style-type="rechendreiecke"] summary').click()`);await wait(`document.querySelector('dialog[data-graphic-style-dialog]')?.open`)};
 const close=async()=>{await cdp.eval(`document.querySelector('[data-graphic-style-close]').click()`);await sleep(150)};
 await open();await change('dialog[data-graphic-style-dialog] select','classic');await close();await change(selector(triangle),'illustrated');let g=await graphics();assert.equal(g.filter(x=>x.type==='rechendreiecke')[0].style,'classic');assert(g.filter(x=>x.type==='rechendreiecke').slice(1).every(x=>x.style==='storybook'));await open();await change('dialog[data-graphic-style-dialog] select','inherit');await close();await change(selector(triangle),'illustrated');
 await change('select[aria-label="Objektstil des Arbeitsblatts"]','classic');assert((await graphics()).every(x=>x.style===families.find(f=>f.type===x.type).style));
 const pdfs=[];if(!await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').checked`))await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`);
 const pdf=async(name)=>{await ready();await cdp.send('Emulation.setEmulatedMedia',{media:'print'});await sleep(180);assert(await cdp.eval(`[...document.querySelectorAll('#arbeitsblatt-print-area [data-graphic-style-control]')].every(e=>getComputedStyle(e).display==='none')`));fs.writeFileSync(out+'/'+name+'.pdf',Buffer.from((await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true})).data,'base64'));pdfs.push(name+'.pdf');await cdp.send('Emulation.setEmulatedMedia',{media:''})};
 await pdf('illustrated-color');await cdp.eval(`([...document.querySelectorAll('.worksheet-toolbar button')].find(e=>e.textContent.includes('S/W druckoptimiert'))).click()`);await sleep(250);await pdf('illustrated-bw');await cdp.eval(`([...document.querySelectorAll('.worksheet-toolbar button')].find(e=>e.textContent.includes('Farbig'))).click()`);await sleep(200);
 await change('select[aria-label="Objektstil des Arbeitsblatts"]','illustrated');for(const f of families)await change(selector(f),'inherit');assert((await graphics()).every(x=>x.style===families.find(f=>f.type===x.type).style));await pdf('inherited-color');await change('select[aria-label="Objektstil des Arbeitsblatts"]','classic');await pdf('classic-color');for(const f of families)await change(selector(f),'illustrated');
 for(const f of families)await change(`select[aria-label=${JSON.stringify('Aufgaben pro Zeile: '+f.label)}]`,'4');await pdf('compact-color');
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(300);const first=selector(families[0]).replace(/^select/, 'button');await cdp.eval(`document.querySelector(${JSON.stringify(first)}).scrollIntoView({block:'center'})`);await sleep(150);const bounds=await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(first)}),r=e.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}})()`);assert(bounds.x>=0&&bounds.x+bounds.width<=390&&bounds.hit,JSON.stringify(bounds));await change(first.replace(/^button/, 'select'),'classic');await shots('mobile-cards');await cdp.eval(`document.querySelector('[data-theme-toggle]').click()`);await sleep(200);await shots('mobile-cards-dark');
 fs.writeFileSync(out+'/results.json',JSON.stringify({checks,pdfs,bounds,base,original},null,2));
 console.log('PASS five card families, illustrated variants, thumbnails, override/card/global precedence, unchanged data, compact print, mobile and actual color/BW student/solution PDFs');
}finally{ws?.close();chrome?.kill()}
