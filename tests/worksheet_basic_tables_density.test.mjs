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

const measurements=[];
for(const grade of [2,3,4]){
 await change('klasse',`${grade}. Klasse`);
 for(const [topic,type,label] of [
 ['Einmaleins · Multiplikation','basic_multiply','Malaufgaben – Ergebnis'],
 ['Einmaleins · Multiplikation','basic_multiply_missing','Malaufgaben – fehlender Faktor'],
 ['Teilen · Division','basic_divide','Geteiltaufgaben – Ergebnis'],
 ['Teilen · Division','basic_divide_missing','Geteiltaufgaben – fehlende Zahl']]){
  await chooseTopic(topic);await action('Auswahl leeren');await row(10);await setting('Faktorbereich','10');await setting('Reihenfolge','ascending');await selectOnly(label,24);
  const original=await generate();verify(original,type,[10],10,24);
  for(const columns of (grade===2?[1,2,3,4]:[3,4])){
   await setting(`Aufgaben pro Zeile: ${label}`,String(columns));await ready();
   assert.deepEqual((await rawSheet()).tasks,original.tasks.map(t=>({...t,rowDensity:columns})),'columns preserve every exercise and solution');
   for(const view of ['Schülerblatt','Lösungsblatt']){
    await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(view)});b.click()})()`);await ready();
    const measured=await cdp.eval(`(()=>{
     const blocks=[...document.querySelectorAll('[data-math-view="${view==='Schülerblatt'?'student':'solution'}"]:not(.math-measure-only) [data-basic-tables-block]')];
     return blocks.map(block=>({columns:getComputedStyle(block).gridTemplateColumns.split(' ').length,items:[...block.children].map(cell=>{
      const rect=cell.getBoundingClientRect(),parts=[];
      for(const child of cell.childNodes){if(child.nodeType===Node.TEXT_NODE){const range=document.createRange();range.selectNodeContents(child);parts.push(...[...range.getClientRects()].map(r=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom})));}else if(child.nodeType===Node.ELEMENT_NODE){const range=document.createRange();range.selectNodeContents(child);parts.push(...[...range.getClientRects()].map(r=>({left:r.left,right:r.right,top:r.top,bottom:r.bottom})));}}
      return {width:rect.width,overflow:parts.some(r=>r.left<rect.left-1||r.right>rect.right+1),answerWidths:[...cell.querySelectorAll('[aria-label="Antwortfeld"]')].map(e=>e.getBoundingClientRect().width/(rect.width/cell.offsetWidth))};
     })}));})()`);
    assert(measured.length);assert(measured.every(b=>b.columns===columns));assert.equal(measured.flatMap(b=>b.items).length,24);
    assert(!measured.some(b=>b.items.some(i=>i.overflow)),JSON.stringify({grade,type,columns,view,measured}));
    if(view==='Schülerblatt')assert(measured.every(b=>b.items.every(i=>i.answerWidths.length===1&&i.answerWidths[0]>=40)),JSON.stringify({grade,type,columns,view,measured}));
    measurements.push({grade,type,columns,view});
    if(grade===2&&columns===4){
     fs.writeFileSync(path.join(out,`density-${type}-${view==='Schülerblatt'?'student':'solution'}.pdf`),Buffer.from((await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true})).data,'base64'));
     await shot(`density-${type}-${view==='Schülerblatt'?'student':'solution'}`);
    }
   }
  }
 }
}
assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'density-results.json'),JSON.stringify({status:'passed',measurements},null,2));console.log(`PASS ${measurements.length} real basic-table density/view combinations: grades 2–4, all four types, actual columns, unchanged tasks, no clipping and answer widths`);
}catch(e){console.error(e);process.exitCode=1}finally{ws?.close();chrome?.kill()}
