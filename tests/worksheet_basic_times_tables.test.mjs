import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
let chrome,ws;const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=path.resolve('scratch/basic-times-tables');fs.mkdirSync(out,{recursive:true})
try{await ensureServerRunning();const port=await getFreePort(10210);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'});let t;for(let i=0;i<80;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(t)break;await sleep(100)}assert(t);ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws);const errors=[];ws.addEventListener('message',e=>{const m=JSON.parse(String(e.data));if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(a=>a.value||a.description).join(' '))});await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'});
const wait=async e=>{for(let i=0;i<120;i++){if(await cdp.eval(`Boolean(${e})`))return;await sleep(100)}throw Error('Timeout '+e)};await wait(`document.querySelectorAll('[data-task-type-card]').length===7`);await sleep(600);
const shot=async n=>fs.writeFileSync(path.join(out,n+'.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
const geometry=()=>cdp.eval(`(()=>{const cards=[...document.querySelectorAll('[data-task-type-card]')];return cards.map(c=>({width:c.getBoundingClientRect().width,height:c.getBoundingClientRect().height,left:c.getBoundingClientRect().left,top:c.getBoundingClientRect().top,overflow:c.scrollWidth>c.clientWidth+1}))})()`);

const change=async(id,value)=>{await cdp.eval(`(()=>{const s=document.querySelector('[data-field-id="'+${JSON.stringify(id)}+'"]');s.value=${JSON.stringify(value)};s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(150)};
const chooseTopic=async(text)=>{await wait(`document.querySelector('[data-topic-trigger]')`);await cdp.eval(`document.querySelector('[data-topic-trigger]').click()`);await sleep(100);await cdp.eval(`(()=>{const e=[...document.querySelectorAll('[role=option]')].find(o=>o.textContent.includes(${JSON.stringify(text)}));if(!e)throw Error('Missing topic');e.click()})()`);await sleep(350)};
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
const action=async text=>{await cdp.eval(`(()=>{const b=[...document.querySelectorAll('.generator-settings button')].find(b=>b.textContent.trim()===${JSON.stringify(text)});if(!b)throw Error('Missing '+${JSON.stringify(text)});b.click()})()`);await sleep(350)};
const row=async n=>{await cdp.eval(`document.querySelector('[data-basic-row="${n}"]').click()`);await sleep(250)};
const rows=()=>cdp.eval(`[...document.querySelectorAll('[data-basic-row][aria-pressed="true"]')].map(e=>+e.dataset.basicRow)`);
const setting=async(label,value)=>{await cdp.eval(`(()=>{const e=document.querySelector('select[aria-label="${label}"]');e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(350)};
const factor=()=>cdp.eval(`document.querySelector('[aria-label="Faktorbereich"]').value`);
const disabled=()=>cdp.eval(`[...document.querySelectorAll('.generator-settings button')].find(b=>/^(Arbeitsblatt generieren|Neu würfeln)$/.test(b.textContent.trim())).disabled`);
const ready=async()=>{await sleep(600);await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);return rawSheet()};
const verify=(sheet,type,selected,max,count)=>{
 const task=sheet.tasks.find(t=>t.type===type);assert(task,type);assert.equal(task.items.length,count);
 const seenRows=[];
 for(const line of task.solutionItems){const m=line.match(/^\d+\) (\d+) ([·:]) (\d+) = (\d+)$/);assert(m,line);const [,a,op,b,c]=m;assert.equal(op==='·'?+a*+b:+a/+b,+c);assert(selected.includes(op==='·'?+a:+b));seenRows.push(op==='·'?+a:+b);assert((op==='·'?+b:+c)<=max)}
 const frequencies=selected.map(r=>seenRows.filter(n=>n===r).length);assert(Math.max(...frequencies)-Math.min(...frequencies)<=1,'all selected rows must actually be represented evenly: '+JSON.stringify(seenRows));
};
// The same basic topics must be reachable through each grade's real dropdown.
const gradeCoverage=[];
for(const grade of [3,4]){
 await change('klasse',`${grade}. Klasse`);
 for(const [topic,type,label] of [['Einmaleins · Multiplikation','basic_multiply','Malaufgaben – Ergebnis'],['Teilen · Division','basic_divide','Geteiltaufgaben – Ergebnis']]){
  await chooseTopic(topic);assert.deepEqual(await rows(),[]);assert.equal(await factor(),'9');assert(await disabled());
  await selectOnly(label,20);assert(await disabled());await row(3);await row(7);await setting('Faktorbereich','10');
  const result=await generate();verify(result,type,[3,7],10,20);assert.equal(result.tasks.length,1);
  await cdp.eval(`document.querySelector('[data-basic-tables]').scrollIntoView({block:'center'})`);await sleep(200);await shot(`grade-${grade}-${type}`);
  await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Schülerblatt');b.click()})()`);await ready();
  fs.writeFileSync(path.join(out,`grade-${grade}-${type}-student.pdf`),Buffer.from((await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true})).data,'base64'));
  await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Lösungsblatt');b.click()})()`);await ready();
  fs.writeFileSync(path.join(out,`grade-${grade}-${type}-solution.pdf`),Buffer.from((await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true})).data,'base64'));
  gradeCoverage.push({grade,topic,type,count:20,rows:[3,7],factorMax:10});
 }
 await chooseTopic('Einmaleins · Multiplikation');assert.deepEqual(await rows(),[3,7]);assert.equal(await factor(),'10');
}
fs.writeFileSync(path.join(out,'grade-results.json'),JSON.stringify({status:'passed',coverage:gradeCoverage},null,2));
await change('fach','Mathematik');await change('klasse','2. Klasse');await chooseTopic('Einmaleins · Multiplikation');
assert.deepEqual(await rows(),[]);assert.equal(await factor(),'9');assert(await disabled());
await selectOnly('Malaufgaben – Ergebnis',24);assert(await disabled(),'task type alone does not select rows');
await row(7);await setting('Reihenfolge','ascending');let sheet=await generate();verify(sheet,'basic_multiply',[7],9,24);
assert.match(sheet.tasks[0].items[0],/7 · 1/);assert.match(sheet.tasks[0].items[8],/7 · 9/);assert.match(sheet.tasks[0].items[9],/7 · 1/);
await row(10);await setting('Faktorbereich','10');sheet=await ready();verify(sheet,'basic_multiply',[7,10],10,24);
await shot('desktop-multiplication');
const density=async value=>{await cdp.eval(`(()=>{const e=document.querySelector('[aria-label="Aufgaben pro Zeile: Malaufgaben – Ergebnis"]');e.value=${JSON.stringify(value)};e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(400)};
const unchanged=JSON.stringify(sheet.tasks[0].items);await density('1');assert.equal(await cdp.eval(`getComputedStyle(document.querySelector('[data-math-view="student"]:not(.math-measure-only) [data-basic-tables-block]')).gridTemplateColumns.split(' ').length`),1);assert.equal(JSON.stringify((await rawSheet()).tasks[0].items),unchanged);await density('auto');
await selectOnly('Malaufgaben – fehlender Faktor',12);sheet=await generate();verify(sheet,'basic_multiply_missing',[7,10],10,12);await selectOnly('Malaufgaben – Ergebnis',24);sheet=await generate();verify(sheet,'basic_multiply',[7,10],10,24);
await chooseTopic('Teilen · Division');assert.deepEqual(await rows(),[]);assert.equal(await factor(),'9');assert(await disabled());
await row(3);assert(await disabled(),'rows alone do not select task types');await selectOnly('Geteiltaufgaben – Ergebnis',18);sheet=await generate();verify(sheet,'basic_divide',[3],9,18);
await chooseTopic('Einmaleins · Multiplikation');assert.deepEqual(await rows(),[7,10]);assert.equal(await factor(),'10');sheet=await ready();verify(sheet,'basic_multiply',[7,10],10,24);
await action('Auswahl leeren');assert.deepEqual(await rows(),[]);assert(await disabled());assert(await cdp.eval(`document.querySelector('[data-basic-tables]').textContent.includes('mindestens eine Reihe')`));
await action('1–9');assert.deepEqual(await rows(),[1,2,3,4,5,6,7,8,9]);assert.equal(await factor(),'10');
await action('Alle');assert.deepEqual(await rows(),[1,2,3,4,5,6,7,8,9,10]);
await action('Auswahl leeren');await row(7);await ready();
await cdp.eval(`document.querySelector('[data-add-math-topic]').click()`);await sleep(350);
await chooseTopic('Teilen · Division');await row(7);await setting('Faktorbereich','10');await selectOnly('Geteiltaufgaben – Ergebnis',12);sheet=await ready();
assert.equal(sheet.tasks.length,2);verify(sheet,'basic_multiply',[7],10,24);verify(sheet,'basic_divide',[3,7],10,12);
await cdp.eval(`document.querySelector('[data-add-math-topic]').click()`);await sleep(300);
await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(450);
assert(await cdp.eval(`document.documentElement.scrollWidth<=innerWidth+1`),'mobile document fits');await shot('mobile-division');
const data=await rawSheet();
const view=async label=>{await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(label)});if(!b)throw Error('view '+${JSON.stringify(label)});b.click()})()`);await ready();assert.deepEqual((await rawSheet()).tasks,data.tasks)};
await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
await view('Schülerblatt');await shot('student');
const logical=await cdp.eval(`document.querySelectorAll('[data-math-view="student"]:not(.math-measure-only)').length`);
fs.writeFileSync(path.join(out,'student.pdf'),Buffer.from((await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true})).data,'base64'));
await view('Lösungsblatt');await shot('solution');
fs.writeFileSync(path.join(out,'solution.pdf'),Buffer.from((await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true})).data,'base64'));
// Independent document pages keep their settings and contents.
await cdp.eval(`document.querySelector('[data-add-page]').click()`);await sleep(700);
await chooseTopic('Einmaleins · Multiplikation');await action('Auswahl leeren');await row(2);await setting('Faktorbereich','9');await selectOnly('Malaufgaben – Ergebnis',6);await generate();
await cdp.eval(`document.querySelector('[data-select-page="0"]').click()`);await sleep(700);
assert.equal(await factor(),'10');const restoredTopic=await cdp.eval(`document.querySelector('[data-topic-trigger]').textContent`);assert.deepEqual(await rows(),restoredTopic.includes('Division')?[3,7]:[7]);
const restored=await rawSheet();for(const previous of data.tasks){const now=restored.tasks.filter(t=>t.type===previous.type).flatMap(t=>t.items);assert.deepEqual(now.slice(0,previous.items.length),previous.items,'existing physical pages preserve every exercise')};assert(restored.tasks.some(t=>t.type==='basic_multiply'&&t.items.some(x=>/2 ·/.test(x))),'new page content retained');
// Use the public page navigation labels (selectors vary with physical pagination).
await cdp.eval(`(()=>{const b=document.querySelector('[aria-label="Seite 1 bearbeiten"]');b?.click()})()`);await sleep(500);
await change('klasse','3. Klasse');await chooseTopic('Zehner-1×1');await selectOnly('Zehner-Einmaleins',12);sheet=await generate();assert.equal(sheet.tasks[0].type,'zehner_einmaleins');assert.equal(sheet.tasks[0].items.length,12);await shot('zehner-retained');
assert.deepEqual(errors,[]);
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({status:'passed',logicalPages:logical,topics:data.tasks.map(t=>({type:t.type,count:t.items.length})),screens:['desktop-multiplication','mobile-division','student','solution','zehner-retained']},null,2));
console.log('PASS basic normal route: independent empty selections, shortcuts, arithmetic, topic settings, mixed composition, desktop/mobile, student/solution PDFs, Zehner retained');
}catch(e){console.error(e);process.exitCode=1}finally{ws?.close();chrome?.kill()}

