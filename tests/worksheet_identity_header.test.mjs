import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
let chrome,ws;const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=path.resolve('scratch/task-type-cards');fs.mkdirSync(out,{recursive:true})
try{await ensureServerRunning();const port=await getFreePort(10210);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'});let t;for(let i=0;i<80;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(t)break;await sleep(100)}assert(t);ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws);const errors=[];ws.addEventListener('message',e=>{const m=JSON.parse(String(e.data));if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(a=>a.value||a.description).join(' '))});await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'});
const wait=async e=>{for(let i=0;i<120;i++){if(await cdp.eval(`Boolean(${e})`))return;await sleep(100)}throw Error('Timeout '+e)};await wait(`document.querySelectorAll('[data-task-type-card]').length===7`);await sleep(600);
const shot=async n=>fs.writeFileSync(path.join(out,n+'.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
const geometry=()=>cdp.eval(`(()=>{const cards=[...document.querySelectorAll('[data-task-type-card]')];return cards.map(c=>({width:c.getBoundingClientRect().width,height:c.getBoundingClientRect().height,left:c.getBoundingClientRect().left,top:c.getBoundingClientRect().top,overflow:c.scrollWidth>c.clientWidth+1}))})()`);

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
const generate=async()=>{await cdp.eval(`(()=>{const b=[...document.querySelectorAll('.generator-settings button')].find(b=>/^(Arbeitsblatt generieren|Neu würfeln)$/.test(b.textContent.trim()));if(!b||b.disabled)throw Error('Missing generation action');b.click()})()`);await sleep(300);try { await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`) } catch(error) { console.error(await cdp.eval(`JSON.stringify({topic:document.querySelector('#thema')?.value,print:document.querySelector('#arbeitsblatt-print-area')?.dataset,text:document.querySelector('.generator-output')?.textContent})`));await shot('nontrivial-ui-failure');throw error }const d=await rawSheet();assert(d?.tasks?.length);return d};

await cdp.eval(`(()=>{const b=[...document.querySelectorAll('.generator-settings button')].find(b=>b.textContent.trim()==='Mehrere DIN-A4-Seiten');b?.click()})()`);await sleep(150);
await selectOnly('Rechenhäuser',24);const initial=await generate();
assert(await cdp.eval(`!!document.querySelector('[data-student-header-toggle]')`),'Worksheet needs an optional Name/Klasse/Datum control');
const before=JSON.stringify(initial);
const ready=async()=>{await sleep(450);await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);await sleep(200)};
const relativeTaskTop=()=>cdp.eval(`(()=>{const p=document.querySelector('[data-math-view="student"]'),t=p.querySelector('.task-block');return (t.getBoundingClientRect().top-p.getBoundingClientRect().top)/Number(document.querySelector('#arbeitsblatt-print-area').dataset.previewScale)})()`);
await ready();const topOn=await relativeTaskTop();
let pages=await cdp.eval(`document.querySelectorAll('[data-math-view="student"]').length`);assert(pages>1,'Exercise continuation-page headers, not only page one');
assert.equal(await cdp.eval(`document.querySelectorAll('[data-student-identity-line]').length`),pages);
await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`);await ready();
const pdf=async(name)=>{const logicalPages=await cdp.eval(`document.querySelectorAll('[data-math-view="student"]').length`);fs.writeFileSync(path.join(out,name+'.pdf'),Buffer.from((await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true})).data,'base64'));return {name,logicalPages,expectedPages:logicalPages*2}};
const contracts=[await pdf('identity-on')];
await cdp.eval(`document.querySelector('[data-student-header-toggle]').click()`);await ready();
assert.equal(await cdp.eval(`document.querySelector('[data-student-header-toggle]').checked`),false);
assert.equal(await cdp.eval(`document.querySelectorAll('[data-student-identity-line]').length`),0,'No identity lines on any continuation page');
assert.equal(JSON.stringify(await rawSheet()),before,'Layout option must not regenerate task data');
assert((await relativeTaskTop())<topOn-5,'No empty identity placeholder; tasks move upwards');
contracts.push(await pdf('identity-off'));await shot('identity-off');
await cdp.eval(`document.querySelector('[data-student-header-toggle]').focus()`);await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32,nativeVirtualKeyCode:32});await ready();
assert.equal(await cdp.eval(`document.querySelector('[data-student-header-toggle]').checked`),true,'Keyboard restores identity row');
assert.equal(JSON.stringify(await rawSheet()),before);
await cdp.eval(`document.querySelector('[data-student-header-toggle]').click()`);await ready();
await generate();assert.equal(await cdp.eval(`document.querySelector('[data-student-header-toggle]').checked`),false,'Reroll keeps header setting');
await chooseTopic('Plus- und Minusaufgaben');await sleep(600);await ready();assert.equal(await cdp.eval(`document.querySelector('[data-student-header-toggle]').checked`),false,'Topic change keeps setting');
await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(250);
await cdp.eval(`(()=>{const d=document.querySelector('[data-worksheet-actions-rail]');if(!d.open)d.querySelector('summary').click()})()`);await sleep(150);
await cdp.eval(`document.querySelector('[data-student-header-toggle]').click()`);await ready();assert.equal(await cdp.eval(`document.querySelector('[data-student-header-toggle]').checked`),true,'Mobile option is usable');
await cdp.eval(`document.querySelector('[data-student-header-toggle]').click()`);await ready();
assert.equal(await cdp.eval(`document.documentElement.scrollWidth>innerWidth`),false);
for(const subject of ['Deutsch','Sachunterricht (HSU)']){await change('fach',subject);await ready();assert.equal(await cdp.eval(`document.querySelector('[data-student-header-toggle]').checked`),false,'Header preference survives subject change');assert.equal(await cdp.eval(`document.querySelectorAll('[data-student-identity-line]').length`),0)}
fs.writeFileSync(path.join(out,'identity-contracts.json'),JSON.stringify(contracts,null,2));assert.deepEqual(errors,[]);
console.log('PASS optional identity: all student pages, no leftover gap, unchanged exercises, keyboard, retained across reroll/topic, mobile, combined PDFs exported');
}catch(e){console.error(e);process.exitCode=1}finally{ws?.close();chrome?.kill()}
