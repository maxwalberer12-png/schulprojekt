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
const measure=()=>cdp.eval(`(()=>{const g=document.querySelector('[data-math-view="student"] [data-row-density]');const svg=g?.querySelector('svg');return {cols:g?getComputedStyle(g).gridTemplateColumns:null,width:svg?.getBoundingClientRect().width,cssWidth:svg?parseFloat(getComputedStyle(svg).width):null,overflow:g?.scrollWidth>g?.clientWidth+1}})()`);
await cdp.send('Network.enable');const remote=[];ws.addEventListener('message',e=>{const m=JSON.parse(String(e.data));if(m.method==='Network.requestWillBeSent'&&/\/api\//.test(m.params.request.url))remote.push(m.params.request.url)});
await density('2');const two=await measure();await shot('desktop-two');
await density('4');const four=await measure();await shot('desktop-four');
assert.equal(two.cols.split(' ').length,2);assert.equal(four.cols.split(' ').length,4);assert(two.width>four.width*1.5,JSON.stringify({two,four}));assert(!two.overflow&&!four.overflow);
const after=await rawSheet();assert.deepEqual(after.tasks.map(t=>t.items),original.tasks.map(t=>t.items));assert.deepEqual(after.tasks.map(t=>t.solutionItems),original.tasks.map(t=>t.solutionItems));
await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(400);await cdp.eval(`document.querySelector('[data-task-type-card][data-selected="true"]').scrollIntoView({block:'center'})`);await sleep(150);assert(await cdp.eval(`[...document.querySelectorAll('[data-task-type-card]')].every(c=>c.scrollWidth<=c.clientWidth+1)`),'Mobile cards must fit');await shot('mobile-four');const mobile=await measure();assert.equal(mobile.cols,four.cols);
await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});
await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`);await sleep(400);
await cdp.send('Emulation.setEmulatedMedia',{media:'print'});await sleep(400);
const parity=await cdp.eval(`[...document.querySelectorAll('[data-row-density]')].map(g=>({cols:getComputedStyle(g).gridTemplateColumns,width:g.querySelector('svg')?.getBoundingClientRect().width}))`);assert(parity.length>=2);assert(parity.every(g=>g.cols.split(' ').length===4));
const logical=await cdp.eval(`[...document.querySelectorAll('[data-math-view]')].filter(e=>getComputedStyle(e).display!=='none').length`);
const clipping=await cdp.eval(`[...document.querySelectorAll('[data-math-view]')].filter(e=>getComputedStyle(e).display!=='none').flatMap(p=>{const r=p.getBoundingClientRect();return [...p.querySelectorAll('.task-block,svg')].filter(e=>{const b=e.getBoundingClientRect();return b.width>0&&(b.left<r.left-1||b.right>r.right+1||b.bottom>r.bottom+1)}).map(e=>e.tagName)})`);assert.deepEqual(clipping,[]);
const pdf=await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true});fs.writeFileSync(path.join(out,'student-solution.pdf'),Buffer.from(pdf.data,'base64'));
const {inspectPdfGeometry}=await import('../scripts/check_generator_workspace.mjs');const pdfGeometry=inspectPdfGeometry(Buffer.from(pdf.data,'base64'),logical);assert(pdfGeometry.valid,JSON.stringify(pdfGeometry));
await cdp.send('Emulation.setEmulatedMedia',{media:''});
await density('auto');assert.equal((await rawSheet()).tasks[0].rowDensity,undefined);
assert.deepEqual(remote,[],'Layout changes must not call remote APIs');
await density('2');const pageOne=await rawSheet();
await cdp.eval(`document.querySelector('[data-add-page]').click()`);await sleep(500);await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);
await selectOnly('Schüttelbox',2);await sleep(800);await density('4');
let pages=await rawSheet();const newPageId=pages.tasks.at(-1).documentPageId;assert.equal(pages.tasks.find(t=>t.documentPageId==='0').rowDensity,2);assert.equal(pages.tasks.find(t=>t.documentPageId===newPageId).rowDensity,4);
assert.deepEqual(pages.tasks.filter(t=>t.documentPageId!==newPageId).flatMap(t=>t.items),pageOne.tasks.flatMap(t=>t.items));
await cdp.eval(`document.querySelector('[data-select-page="0"]').click()`);await sleep(500);await density('1');pages=await rawSheet();assert.equal(pages.tasks.find(t=>t.documentPageId===newPageId).rowDensity,4);
await cdp.eval(`document.querySelector('[data-add-math-topic]').click()`);await sleep(300);await chooseTopic('Plus und Minus ohne');await selectOnly('Kopfrechnen',2);await sleep(800);await density('2');
const mixedBefore=await rawSheet();assert.equal(mixedBefore.tasks.find(t=>t.type==='schuettelboxen').rowDensity,1);assert.equal(mixedBefore.tasks.find(t=>t.type==='kopfrechnen').rowDensity,2);
await density('4');const mixedAfter=await rawSheet();assert.deepEqual(mixedAfter.tasks.map(t=>t.items),mixedBefore.tasks.map(t=>t.items));assert.equal(mixedAfter.tasks.find(t=>t.type==='schuettelboxen').rowDensity,1);
const formats=JSON.parse(fs.readFileSync(path.join(out,'format-fixtures.json'),'utf8'));const coverage=[];
await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'});await wait(`typeof window.__setWorksheetOutput==='function'`);await sleep(500);
await cdp.eval(`window.__setWorksheetOutput(${JSON.stringify({titel:'Density audit',tasks:[formats[0].task]})})`);await sleep(650);
for(const fixture of formats){
 await cdp.eval(`window.__setWorksheetOutput(${JSON.stringify({titel:'Density audit',tasks:[fixture.task]})})`);await sleep(300);await wait(`document.querySelector('[data-math-view=\"student\"] [data-row-density]')`);
 const result=await cdp.eval(`(()=>{const g=document.querySelector('[data-math-view="student"] [data-row-density]');return {cols:g?getComputedStyle(g).gridTemplateColumns:null,items:g?.querySelectorAll(':scope > [data-density-item]').length,overflow:g?g.scrollWidth>g.clientWidth+1:true,workGridHeights:[...g.querySelectorAll('[data-work-grid-rows]')].map(e=>parseFloat(getComputedStyle(e).height))}})()`);
 assert(result.cols?.split(' ').length===2,fixture.label+JSON.stringify(result));assert.equal(result.items,fixture.task.items.length,fixture.label);assert(!result.overflow,fixture.label+JSON.stringify(result));if(fixture.task.workGridRows)assert(result.workGridHeights.length>0&&result.workGridHeights.every(h=>Math.abs(h-10*96/25.4)<1),fixture.label+' 5mm cells');coverage.push({label:fixture.label,...result});if(coverage.length%40===0)console.log('DOM density cases: '+coverage.length);
}
assert.deepEqual(errors,[],'Browser console/runtime errors');fs.writeFileSync(path.join(out,'format-dom.json'),JSON.stringify(coverage,null,2));
fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({two,four,mobile,parity,pdfGeometry,clipping,remote,formatCount:coverage.length,errors},null,2));console.log('PASS browser: 2/4 columns, SVG sizes, unchanged items/solutions, Auto, mixed topics/pages, 222 DOM formats, 5mm grids, mobile, print parity, two physical A4 pages; '+out);
}finally{ws?.close();chrome?.kill()}
