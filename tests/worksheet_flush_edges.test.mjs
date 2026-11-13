import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs';
const out=path.resolve('scratch/flush-edges');fs.mkdirSync(out,{recursive:true});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let chrome,ws;
try{
 await ensureServerRunning();const port=await getFreePort(10720);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'});let t;
 for(let i=0;i<100;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(t)break;await sleep(100)}assert(t);
 ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws),errors=[];ws.addEventListener('message',e=>{const m=JSON.parse(String(e.data));if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails)});
 await cdp.send('Page.enable');await cdp.send('Runtime.enable');
 await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:'(()=>{let seed=12345;Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)})()'});
 const wait=async e=>{for(let i=0;i<160;i++){if(await cdp.eval(`Boolean(${e})`))return;await sleep(100)}throw Error('Timeout '+e)};
 const size=async(w,h=1000)=>{await cdp.send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:1,mobile:w<768});await sleep(350)};
 const shot=async name=>fs.writeFileSync(path.join(out,name+'.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
 await size(1954);await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'});await wait(`document.querySelector('[data-blank-a4]')&&document.querySelector('[data-task-type-card]')`);await sleep(500);
 const click=async selector=>{const p=await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)}),r=e.getBoundingClientRect();if(!e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))throw Error('Covered '+${JSON.stringify(selector)});return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);for(const type of ['mousePressed','mouseReleased'])await cdp.send('Input.dispatchMouseEvent',{type,...p,button:'left',clickCount:1})};
 await click('[data-sidebar-toggle]');await wait(`document.querySelector('aside').getBoundingClientRect().width<1`);await sleep(350);
 const geometry=()=>cdp.eval(`(()=>{const rect=s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),c=getComputedStyle(e);return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height,radius:parseFloat(c.borderTopRightRadius),padding:c.padding,marginTop:c.marginTop}};return {header:rect('[data-dashboard-header]'),main:rect('main'),workspace:rect('.generator-workspace'),columns:rect('.generator-columns'),settings:rect('.generator-settings'),settingsCard:rect('.generator-settings > div'),output:rect('.generator-output'),frame:rect('.worksheet-preview-layout'),rail:rect('[data-worksheet-actions-rail]'),footer:rect('[data-page-footer]'),viewport:rect('.blank-worksheet, .worksheet-viewport'),bodyOverflow:document.documentElement.scrollHeight>innerHeight+1,horizontal:document.documentElement.scrollWidth>innerWidth}})()`);
 const results=[];
 const check=async name=>{const g=await geometry();results.push({name,...g});fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));await shot(name);
 if(process.argv.includes('--baseline'))return g;
 const near=(a,b,label)=>assert(Math.abs(a-b)<=1,`${name} ${label}: ${a} vs ${b}`);
 near(g.columns.top,g.header.bottom,'editor touches header');near(g.settings.left,g.main.left,'left edge');near(g.frame.right,g.main.right,'right edge');near(g.footer.bottom,await cdp.eval('innerHeight'),'footer reaches viewport bottom');near(g.columns.bottom,g.footer.top,'editor touches footer');
 near(g.frame.top,g.output.top,'preview top');near(g.frame.bottom,g.columns.bottom,'preview bottom');assert.equal(g.frame.radius,0,'Square preview outer edge');assert.equal(g.settingsCard.radius,0,'Square settings outer edge');
 assert(!g.horizontal&&!g.bodyOverflow,JSON.stringify(g));if(await cdp.eval('innerWidth>=768')){near(g.settings.right,g.output.left,'no column gutter');near(g.settings.top,g.columns.top,'settings top');near(g.settings.bottom,g.columns.bottom,'settings bottom');near(g.rail.right,g.frame.right,'tools right edge')}else near(g.settings.bottom,g.output.top,'no stacked-panel gutter');
 return g};
 await check('blank-collapsed-1954');
 await click('[data-sidebar-toggle]');await wait(`document.querySelector('aside').getBoundingClientRect().width===288`);await sleep(350);await check('blank-expanded-1954');
 await click('[data-task-type-card] button[aria-pressed]');await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);await sleep(350);
 const snapshot=()=>cdp.eval(`JSON.stringify([...document.querySelectorAll('[data-math-view=student] .task-block')].map(e=>({id:e.dataset.taskId,text:e.textContent})))`);const original=await snapshot();
 await check('generated-expanded-1954');
 for(const width of [1440,390]){await size(width,width<768?844:1000);await check('generated-'+width);assert.equal(await snapshot(),original)}
 await size(1954);await click('[data-sidebar-toggle]');await wait(`document.querySelector('aside').getBoundingClientRect().width<1`);await sleep(350);await check('generated-collapsed-1954');
 const pdf=await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true});fs.writeFileSync(path.join(out,process.argv.includes('--baseline')?'baseline.pdf':'flush.pdf'),Buffer.from(pdf.data,'base64'));
 await click('[data-theme-toggle]');await sleep(250);await check('generated-dark-1954');assert.equal(await snapshot(),original);
 assert.deepEqual(errors,[]);console.log(process.argv.includes('--baseline')?'Recorded baseline geometry and PDF; no flush-edge acceptance assertions':'PASS flush edges: actual header/main/settings/preview/footer bounds, blank/generated, sidebar states, 1954/1440/390px, themes, stable tasks and PDF export');
}finally{ws?.close();chrome?.kill()}
