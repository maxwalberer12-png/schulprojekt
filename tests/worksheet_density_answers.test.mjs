import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
let chrome,ws;const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=path.resolve('scratch/row-density');fs.mkdirSync(out,{recursive:true})
try{await ensureServerRunning();const port=await getFreePort(10210);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'});let t;for(let i=0;i<80;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(t)break;await sleep(100)}assert(t);ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws);const errors=[];ws.addEventListener('message',e=>{const m=JSON.parse(String(e.data));if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(a=>a.value||a.description).join(' '))});await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'});
const wait=async e=>{for(let i=0;i<120;i++){if(await cdp.eval(`Boolean(${e})`))return;await sleep(100)}throw Error('Timeout '+e+' '+await cdp.eval(`JSON.stringify({data:document.querySelector('#arbeitsblatt-print-area')?.dataset,text:document.querySelector('.generator-output')?.textContent?.slice(-2000)})`))};await wait(`document.querySelectorAll('[data-task-type-card]').length===7`);await sleep(600);
const shot=async n=>fs.writeFileSync(path.join(out,n+'.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));

const change=async(id,value)=>{await cdp.eval(`(()=>{const s=document.getElementById(${JSON.stringify(id)});s.value=${JSON.stringify(value)};s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(150)};
const chooseTopic=async(text)=>{const value=await cdp.eval(`[...document.querySelector('#thema').options].find(o=>o.textContent.includes(${JSON.stringify(text)}))?.value`);assert(value,text);await change('thema',value)};
const selectOnly=async(label,count)=>{
 await wait(`document.querySelectorAll('[data-task-type-card]').length>0`);
 const actual=await cdp.eval(`[...document.querySelectorAll('[data-task-type-card]')].find(c=>c.dataset.taskTypeCard.includes(${JSON.stringify(label)}))?.dataset.taskTypeCard`);assert(actual,label);
 const labels=await cdp.eval(`[...document.querySelectorAll('[data-task-type-card]')].map(c=>c.dataset.taskTypeCard)`);
 for(const name of [actual,...labels.filter(name=>name!==actual)]){
  await cdp.eval(`(()=>{const c=[...document.querySelectorAll('[data-task-type-card]')].find(c=>c.dataset.taskTypeCard===${JSON.stringify(name)}),b=c.querySelector('button[aria-pressed]');if((c.dataset.taskTypeCard===${JSON.stringify(actual)})!==(b.getAttribute('aria-pressed')==='true'))b.click()})()`);await sleep(60);
 }
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-task-type-card][data-selected="true"]').length`),1,'Exactly one selected type');
 await cdp.eval(`(()=>{const e=[...document.querySelectorAll('input[aria-label^="Anzahl "]')].find(e=>e.getAttribute('aria-label')===${JSON.stringify('Anzahl '+actual)});if(!e)throw Error('Missing quantity');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${count});e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(200);
};
const rawSheet=()=>cdp.eval(`(()=>{const e=document.querySelector('#arbeitsblatt-print-area');let f=e?.[Object.keys(e).find(k=>k.startsWith('__reactFiber$'))];for(;f;f=f.return){const p=f.memoizedProps;if(typeof p?.rawContent==='string'){try{const d=JSON.parse(p.rawContent);if(d.tasks)return d}catch{}}}return null})()`);
const generate=async()=>{await cdp.eval(`(()=>{const b=[...document.querySelectorAll('.generator-settings button')].find(b=>/^(Arbeitsblatt generieren|Neu würfeln)$/.test(b.textContent.trim()));if(!b||b.disabled)throw Error('Missing generation action');b.click()})()`);await sleep(300);try { await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`) } catch(error) { console.error(await cdp.eval(`JSON.stringify({topic:document.querySelector('#thema')?.value,print:document.querySelector('#arbeitsblatt-print-area')?.dataset,text:document.querySelector('.generator-output')?.textContent})`));await shot('row-density-failure');throw error }const d=await rawSheet();assert(d?.tasks?.length);return d};

await cdp.eval(`(()=>{[...document.querySelectorAll('.generator-settings button')].find(b=>b.textContent.trim()==='Mehrere DIN-A4-Seiten')?.click()})()`);await sleep(150);
await selectOnly('Schüttelbox',4);await generate();
const original=await rawSheet();
const density=async value=>{await cdp.eval(`(()=>{const s=document.querySelector('[data-selected="true"] select[aria-label^="Aufgaben pro Zeile"]');s.value=${JSON.stringify(value)};s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(750);await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)};
await selectOnly('Kopfrechnen',6);await generate();
const originalMath=await rawSheet();
for(const mode of ['auto','1','2','3','4']){
 await density(mode);
 const boxes=await cdp.eval(`Array.from(document.querySelectorAll('[data-math-view="student"] .border-dashed')).map(e=>({width:e.getBoundingClientRect().width,css:parseFloat(getComputedStyle(e).width),height:parseFloat(getComputedStyle(e).height)}))`);
 assert(boxes.length>=6,JSON.stringify({mode,boxes}));assert(boxes.every(b=>b.css>=60&&b.height>=24),JSON.stringify({mode,boxes}));
 assert.deepEqual((await rawSheet()).tasks.map(t=>t.items),originalMath.tasks.map(t=>t.items));
 await shot('answer-fields-'+mode);
}
await selectOnly('Punktefeld',4);await generate();
const options=await cdp.eval(`Array.from(document.querySelector('[data-selected="true"] select[aria-label^="Aufgaben pro Zeile"]').options).map(o=>o.value)`);
assert(options.includes('4'),JSON.stringify(options));await density('4');await shot('points-four');
await cdp.send('Emulation.setEmulatedMedia',{media:'print'});await sleep(300);
const pdf=await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true});fs.writeFileSync(path.join(out,'points-four-regression.pdf'),Buffer.from(pdf.data,'base64'));
assert.deepEqual(errors,[]);console.log('PASS answer boxes Auto/1/2/3/4, stable content, points four selector and PDF');
}finally{ws?.close();chrome?.kill()}
