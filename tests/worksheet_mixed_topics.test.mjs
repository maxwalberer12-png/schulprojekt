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

assert(await cdp.eval(`!!document.querySelector('[data-add-math-topic]')`),'Worksheet needs an add-topic action');
await cdp.eval(`(()=>{const b=[...document.querySelectorAll('.generator-settings button')].find(b=>b.textContent.trim()==='Mehrere DIN-A4-Seiten');b?.click()})()`);await sleep(150);
await selectOnly('Kopfrechnen',6);const first=await generate();
const quickHeader=await cdp.eval(`(()=>{const b=document.querySelector('[data-student-header-quick-toggle]');if(!b)return null;const r=b.getBoundingClientRect();return {width:r.width,height:r.height}})()`);assert(quickHeader?.width>0&&quickHeader.height>0,'Name/Klasse/Datum toggle must be directly visible without opening Blattoptionen');
await cdp.eval(`document.querySelector('[data-student-header-quick-toggle]').click()`);await sleep(400);assert(await cdp.eval(`!!document.querySelector('[data-student-identity-line]')`),'Quick toggle shows identity fields');
await cdp.eval(`document.querySelector('[data-student-header-quick-toggle]').click()`);await sleep(400);assert.equal(await cdp.eval(`document.querySelectorAll('[data-student-identity-line]').length`),0,'Quick toggle hides identity fields');
const pin=async()=>{await cdp.eval(`document.querySelector('[data-add-math-topic]').click()`);await sleep(350)};
await pin();
await chooseTopic('Plus und Minus ohne');await sleep(650);
assert.equal(await cdp.eval(`document.querySelectorAll('[data-task-type-card][data-selected="true"]').length`),0,'A new topic must start without selected tasks');
const pendingTopic=await rawSheet();assert(pendingTopic?.tasks?.length,'Switching to an empty new topic must keep the existing worksheet visible');
assert.deepEqual(pendingTopic.tasks.map(t=>t.items),first.tasks.map(t=>t.items),'Pending topic preserves existing numbers');
assert(await cdp.eval(`document.querySelector('[data-math-view="student"] .task-block')?.getBoundingClientRect().height>0`),'Existing tasks remain rendered before selecting a new task');
await selectOnly('Kopfrechnen',2);await sleep(600);
await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);
let mixed=await rawSheet();assert.equal(mixed.tasks.length,2,'Both topics must be retained');
assert.deepEqual(mixed.tasks[0].items,first.tasks[0].items,'Adding a topic must not reroll existing tasks');
assert.deepEqual(mixed.tasks.map(t=>t.items.length),[6,2]);assert.notEqual(mixed.tasks[0].sourceTopicId,mixed.tasks[1].sourceTopicId);
assert.deepEqual(await cdp.eval(`[...document.querySelectorAll('[data-math-view="student"] .task-block')].map(b=>+b.dataset.taskItemCount)`),[6,2],'Preview must not apply one topic count to the other');
const firstTwo=structuredClone(mixed.tasks);
await pin();await chooseTopic('Formen erkennen');await selectOnly('Grundformen erkennen',1);await sleep(600);
await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);
mixed=await rawSheet();assert.equal(mixed.tasks.length,3);assert.deepEqual(mixed.tasks.slice(0,2),firstTwo,'Adding a third area preserves both earlier task blocks and complete solutions');
assert.equal(new Set(mixed.tasks.map(t=>t.id)).size,mixed.tasks.length);
const originalMix=JSON.stringify(mixed.tasks);
await cdp.eval(`(()=>{const menu=document.querySelector('.global-worksheet-menu');if(menu)menu.open=true})()`);await sleep(100);
await cdp.eval(`(()=>{const input=document.querySelector('[data-student-header-toggle]');if(input.checked)input.click()})()`);await sleep(650);await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);
assert.equal(JSON.stringify((await rawSheet()).tasks),originalMix,'Identity option preserves the entire multi-topic sheet');
assert.equal(await cdp.eval(`document.querySelectorAll('[data-student-identity-line]').length`),0);
await shot('mixed-math-student');
await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`);await sleep(300);
const logical=await cdp.eval(`document.querySelectorAll('[data-math-view="student"]').length`);
fs.writeFileSync(path.join(out,'mixed-math-both.pdf'),Buffer.from((await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true})).data,'base64'));
fs.writeFileSync(path.join(out,'mixed-math-contract.json'),JSON.stringify({logicalPages:logical,expectedPages:logical*2,topics:mixed.tasks.map(t=>t.sourceTopicTitle),tasks:mixed.tasks.map(t=>({id:t.id,type:t.type,count:t.items.length}))},null,2));
await cdp.eval(`document.querySelector('[data-math-topic-id='+${JSON.stringify(JSON.stringify(mixed.tasks[0].sourceTopicId))}+'] button[data-remove-math-topic]').click()`);await sleep(600);
assert.equal((await rawSheet()).tasks.length,2,'Removing one topic must retain both others');
await cdp.eval(`document.querySelector('[data-math-topic-id='+${JSON.stringify(JSON.stringify(mixed.tasks[1].sourceTopicId))}+'] button[data-edit-math-topic]').click()`);await sleep(600);
assert.equal(await cdp.eval(`document.querySelector('#thema').value`),'Plus und Minus ohne Zehnerübergang (ZR 20)');
assert.equal(await cdp.eval(`document.querySelector('input[aria-label^="Anzahl "]').value`),'2','Editing restores the saved topic quantity');
const preReroll=await rawSheet();const rerolled=await generate();assert.equal(rerolled.tasks.length,2);assert.notEqual(JSON.stringify(rerolled.tasks.map(t=>t.items)),JSON.stringify(preReroll.tasks.map(t=>t.items)));
const activeId=rerolled.tasks.find(t=>t.sourceTopicId==='k1_zr20_ohne_uebergang').sourceTopicId;
await cdp.eval(`document.querySelector('[data-math-topic-id='+${JSON.stringify(JSON.stringify(activeId))}+'] button[data-remove-math-topic]').click()`);await sleep(650);
assert.equal((await rawSheet()).tasks.length,1,'Removing the active topic restores the remaining topic');
await change('klasse','2. Klasse');await sleep(600);assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-topic-id]').length`),0,'Grade change clears the mix');
assert.deepEqual(errors,[],'No console errors');
console.log('PASS mixed topics: retained values, independent quantities for shared types, third competency area, unique IDs, edit/remove, reroll, grade isolation, combined PDF exported');
}catch(e){console.error(e);process.exitCode=1}finally{ws?.close();chrome?.kill()}
