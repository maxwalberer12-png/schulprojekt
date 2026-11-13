import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
let chrome,ws;const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=path.resolve('scratch/k3-symmetry');fs.mkdirSync(out,{recursive:true})
try{await ensureServerRunning();const port=await getFreePort(10810);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'});let t;for(let i=0;i<80;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(t)break;await sleep(100)}assert(t);ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws);const errors=[];ws.addEventListener('message',e=>{const m=JSON.parse(String(e.data));if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(a=>a.value||a.description).join(' '))});await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'});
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

await change('klasse','3. Klasse');await chooseTopic('Körpernetze');assert.equal(await cdp.eval(`document.querySelector('#klasse').value`),'3. Klasse');await selectOnly('Achsensymmetrie',9);await generate();
assert.equal(await cdp.eval(`document.querySelector('[data-selected="true"] input[aria-label^="Anzahl "]').max`),'24','UI must allow up to 24');
const signatures=[];const pdfs=[];
const check=async count=>{
 const sheet=await rawSheet();const tasks=sheet.tasks.filter(t=>t.type==='achsensymmetrie');assert.equal(tasks.length,1);const items=tasks[0].items;assert.equal(items.length,count,'Real preview input quantity');
 assert(new Set(items.map(i=>i.shapeKey)).size>=Math.min(9,count));if(count>=2)assert.equal(new Set(items.map(i=>i.axisDirection)).size,2);
 for(const view of ['student','solution']){
 const actual=await cdp.eval(`Array.from(document.querySelectorAll('[data-math-view="${view}"] svg[data-symmetry-shape]')).map(e=>({shape:e.dataset.symmetryShape,direction:e.dataset.symmetryDirection,source:e.querySelector('[data-symmetry-source]')?.getAttribute('d'),reflection:e.querySelector('[data-symmetry-reflection]')?.getAttribute('d'),axis:(()=>{const a=e.querySelector('[data-symmetry-axis]');return ['x1','y1','x2','y2'].map(k=>Number(a.getAttribute(k)))})()}))`);
 assert.equal(actual.length,count,'Rendered SVG quantity in '+view);
 for(let index=0;index<items.length;index++){
 const item=items[index],svg=actual[index],pointPath=points=>points.map((p,i)=>`${i?'L':'M'} ${p.x*18} ${p.y*18}`).join(' ')+(item.closed?' Z':'');
 assert.equal(svg.shape,item.shapeKey);assert.equal(svg.direction,item.axisDirection);assert.equal(svg.source,pointPath(item.points));
 const expected=item.points.map(p=>item.axisDirection==='horizontal'?{x:p.x,y:8-p.y}:{x:8-p.x,y:p.y});assert.equal(svg.reflection,view==='solution'?pointPath(expected):undefined);
 assert.deepEqual(svg.axis,item.axisDirection==='horizontal'?[-3,72,147,72]:[72,-3,72,147]);
 }
 }
 return items;
};
const exportPdf=async(name,expectedFigures)=>{
 await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);await sleep(250);
 const view=await cdp.eval(`document.querySelector('#arbeitsblatt-print-area').dataset.mathActiveView`);
 const both=await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').checked`);
 const pages=await cdp.eval(`document.querySelectorAll('[data-math-view="${view}"]').length`);
 const pdf=await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true});fs.writeFileSync(path.join(out,name+'.pdf'),Buffer.from(pdf.data,'base64'));pdfs.push({name,pages:pages*(both?2:1),figures:expectedFigures,view,both});
};
let items=await check(9);signatures.push(JSON.stringify(items));await shot('student-nine');await exportPdf('student-nine',9);
await cdp.eval(`(()=>{const s=document.querySelector('.global-worksheet-view');s.value='solution';s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(300);await check(9);await shot('solution-nine');await exportPdf('solution-nine',9);
await cdp.eval(`(()=>{const s=document.querySelector('.global-worksheet-view');s.value='student';s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await generate();items=await check(9);assert.notEqual(JSON.stringify(items),signatures[0],'Normal reroll changes geometry');
for(const density of ['1','2','auto']){
 const before=await rawSheet();await cdp.eval(`(()=>{const s=document.querySelector('[data-selected="true"] select[aria-label^="Aufgaben pro Zeile"]');s.value='${density}';s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(650);await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);await check(9);assert.equal((await rawSheet()).tasks[0].rowDensity,density==='auto'?undefined:Number(density),'K3 density selection must reach the emitted symmetry task');assert.deepEqual((await rawSheet()).tasks[0].items,before.tasks[0].items);if(density==='1')await exportPdf('student-nine-one-column',9);
}
await selectOnly('Achsensymmetrie',24);await generate();await check(24);await exportPdf('student-twentyfour',24);
await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`);await sleep(350);await exportPdf('combined-twentyfour',48);
await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith('S/W druckoptimiert'))?.click()`);await sleep(350);await exportPdf('combined-bw-twentyfour',48);
await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(400);await check(24);assert.equal(await cdp.eval('document.documentElement.scrollWidth>innerWidth'),false);await shot('mobile');
assert.deepEqual(errors,[]);fs.writeFileSync(path.join(out,'pdf-contract.json'),JSON.stringify(pdfs,null,2));fs.writeFileSync(path.join(out,'last-worksheet.json'),JSON.stringify(await rawSheet(),null,2));console.log('PASS real UI: K3 topic, 9 families, horizontal/vertical axes, independent actual SVG reflections/closure, 9 and 24 quantities, reroll, Auto/1/2 density, mobile, pupil/solution and BW PDF exports');
}finally{ws?.close();chrome?.kill()}
