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
const cases=[
 {grade:1,topic:'Zahlzerlegung & Verliebte',type:'Zwanzigerfeld',kind:'ten'},
 {grade:1,topic:'Plus- und Minusaufgaben im ZR 10',type:'Kopfrechnen',kind:'arithmetic'},
 {grade:1,topic:'Plus und Minus ohne',type:'Kopfrechnen',kind:'arithmetic'},
 {grade:2,topic:'Orientierung im Hunderterraum',type:'Hunderterfeld',kind:'hundred'},
 {grade:2,topic:'Kernaufgaben & Punktefelder',type:'Einmaleins-Reihen',kind:'multiply'},
 {grade:3,topic:'Halbschriftliche Addition',type:'Kopfrechnen',kind:'arithmetic'},
 {grade:4,topic:'Schriftliche Addition',type:'Schriftliche Addition',kind:'written'},
 {grade:1,topic:'Zahlzerlegung & Verliebte',type:'Zerlegungen untersuchen',kind:'reasoning',count:6,mode:'AB_III'},
 {grade:2,topic:'Addition & Subtraktion',type:'Plus und Minus bis 100 untersuchen',kind:'reasoning',count:6,mode:'AB_III'},
 {grade:3,topic:'Halbschriftliche Addition',type:'Plus und Minus bis 1.000 untersuchen',kind:'reasoning',count:6,mode:'AB_III'},
];
const results=[];
for(const c of cases){
 await change('klasse',`${c.grade}. Klasse`);await chooseTopic(c.topic);await selectOnly(c.type,c.count||12);
 if(c.mode)await change('math-demand-mode',c.mode);
 await cdp.eval(`(()=>{const b=[...document.querySelectorAll('.generator-settings button')].find(b=>b.textContent.trim()==='Mehrere DIN-A4-Seiten');if(b)b.click()})()`);await sleep(150);
 let checks=0;
 for(let run=0;run<3;run++){
  const sheet=await generate();assert.equal(sheet.tasks.length,1);
  const task=sheet.tasks[0];assert.equal(task.items.length,c.count||12);
  for(const item of task.items){
   if(c.kind==='ten'){assert(item.num1>0&&item.num1<10);assert(item.num2>0&&item.num2<10);assert.equal(item.num1+item.num2,10)}
   else if(c.kind==='hundred'){assert(item.count>0&&item.count<100);assert.equal(item.count+item.ergaenzung100,100)}
   else if(c.kind==='multiply'){assert(item.rows>0&&item.cols>0);assert.equal(item.product,item.rows*item.cols)}
   else if(c.kind==='reasoning'){const solution=String(task.solutionItems[task.items.indexOf(item)]);for(const m of solution.matchAll(/(\d+) \+ (\d+) = (\d+)/g)){assert(+m[1]>0&&+m[2]>0);assert.equal(+m[1]+ +m[2],+m[3])};if(item.left!==undefined)assert(item.left>0&&item.right>0);if(item.data)assert(item.data.a>0&&item.data.b>0)}
   else if(c.kind==='written'){assert(item.num1>0&&item.num2>0&&item.result>0);assert.equal(item.result,item.num1+item.num2)}
   else {const m=item.match(/\) ([\d.]+) ([+-]) ([\d.]+) =/);assert(m,item);const a=+m[1].replaceAll('.',''),b=+m[3].replaceAll('.',''),r=m[2]==='+'?a+b:a-b;assert(a>0&&b>0&&r>0);assert(r<=(c.grade===1?20:1000))}
   checks++;
  }
  assert(await cdp.eval(`document.querySelector('[data-math-view="student"] .task-block')?.dataset.taskType===${JSON.stringify(task.type)}`),'Actual rendered student worksheet must match generated type');
 }
 await shot(`nontrivial-grade-${c.grade}-${c.kind}`);
 results.push({...c,checks});
}
assert.deepEqual(errors,[],'No browser exceptions/hydration/console errors');
fs.writeFileSync(path.join(out,'nontrivial-ui.json'),JSON.stringify(results,null,2));
console.log(`PASS ${results.length} live worksheet cases; ${results.reduce((n,r)=>n+r.checks,0)} actual tasks; generation plus two rerolls each; grades 1-4; matching rendered worksheets`);
}catch(e){console.error(e);process.exitCode=1}finally{ws?.close();chrome?.kill()}