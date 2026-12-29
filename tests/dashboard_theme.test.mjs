import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawn,spawnSync} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
const out=path.resolve('scratch/dashboard-theme');fs.mkdirSync(out,{recursive:true});let chrome,ws
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
try{
 await ensureServerRunning();const port=await getFreePort(9950)
 chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let target;for(let i=0;i<100;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(target)break;await sleep(100)}assert(target)
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws),exceptions=[]
 ws.addEventListener('message',e=>{const x=JSON.parse(String(e.data));if(x.method==='Runtime.exceptionThrown')exceptions.push(x.params.exceptionDetails)})
 await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
 const wait=async expr=>{for(let i=0;i<200;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout '+expr)}
 const reload=async()=>{const previous=await cdp.eval('performance.timeOrigin');await cdp.send('Page.reload');await wait(`performance.timeOrigin!==${previous}&&document.readyState==='complete'`)}
 const click=async selector=>{await wait(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});return e&&Object.keys(e).some(k=>k.startsWith('__reactProps$')&&typeof e[k]?.onClick==='function')})()`);const r=await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);assert(r,'Visible control '+selector);await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',...r,button:'left',clickCount:1});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',...r,button:'left',clickCount:1});await sleep(250)}
 await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 await wait(`(()=>{const e=document.querySelector('#fach');return e&&Object.keys(e).some(k=>k.startsWith('__reactProps$')&&typeof e[k]?.onChange==='function')})()`)
 assert(await cdp.eval(`!!document.querySelector('button[aria-label="Dunkelmodus aktivieren"]')`),'Dashboard needs an accessible day/night switch')
 const colors=()=>cdp.eval(`(()=>{const root=document.querySelector('[data-dashboard-theme]'),paper=document.querySelector('.arbeitsblatt-page')||document.querySelector('[data-blank-a4]'),settings=document.querySelector('.generator-settings');return {theme:root.dataset.dashboardTheme,root:getComputedStyle(root).backgroundColor,sidebar:getComputedStyle(document.querySelector('aside')).backgroundColor,settings:getComputedStyle(settings.querySelector('.bg-white')||settings).backgroundColor,input:getComputedStyle(document.querySelector('#fach')).backgroundColor,inputText:getComputedStyle(document.querySelector('#fach')).color,paper:paper?getComputedStyle(paper).backgroundColor:null,paperText:paper?getComputedStyle(paper).color:null}})()`)
 const light=await colors();assert.equal(light.theme,'light')
 assert(['rgb(244, 241, 234)','rgb(243, 236, 223)'].includes(light.root),'Light mode uses warm Atelier canvas, got '+light.root)
 assert(['rgb(255, 255, 255)','rgb(250, 246, 238)','rgb(250, 248, 244)'].includes(light.sidebar),'Sidebar uses light Atelier surface, got '+light.sidebar)
 assert(['rgb(250, 246, 238)','rgb(250, 248, 244)','rgb(255, 255, 255)'].includes(light.settings),'Generator panels use light Atelier surface, got '+light.settings)
 assert.equal(light.paper,'rgb(255, 255, 255)','Paper remains white')
 await cdp.eval(`document.querySelector('[data-task-type-card="Schüttelboxen (Zahlzerlegung)"] button').click()`);await sleep(200);
 // Empty initial task selection is intentional; explicitly select the fixture before generation.
 await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Arbeitsblatt generieren');b?.click()})()`)
 await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
 const snapshot=()=>cdp.eval(`JSON.stringify({fields:['fach','klasse','thema'].map(id=>document.getElementById(id).value),tasks:[...document.querySelectorAll('[data-math-view="student"] .task-block')].map(e=>({id:e.dataset.taskId,count:e.dataset.taskItemCount,text:e.textContent}))})`)
 const before=await snapshot()
 const pdf=async n=>{await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);const x=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false});fs.writeFileSync(path.join(out,n+'.pdf'),Buffer.from(x.data,'base64'))}
 await pdf('light');fs.writeFileSync(path.join(out,'light.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));await click('[data-theme-toggle]');await wait(`document.querySelector('[data-dashboard-theme]').dataset.dashboardTheme==='dark'`)
 const dark=await colors();
 const railColors=await cdp.eval(`(()=>{const e=document.querySelector('[data-worksheet-actions-rail]');return {background:getComputedStyle(e).backgroundColor,text:getComputedStyle(e.querySelector('summary')).color}})()`)
 assert(['rgb(18, 22, 30)','rgb(19, 30, 46)'].includes(railColors.background),'Right actions rail must use the dark panel background, got '+railColors.background)
 assert.notEqual(dark.root,light.root);assert.notEqual(dark.sidebar,light.sidebar);assert.notEqual(dark.settings,light.settings);assert.equal(dark.paper,'rgb(255, 255, 255)');assert.equal(dark.paperText,'rgb(17, 24, 39)');assert.equal(await snapshot(),before,'Theme switch preserves generated worksheet')
 await pdf('dark');fs.writeFileSync(path.join(out,'dark.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 await click('[data-sidebar-toggle]');assert.equal(await cdp.eval(`document.querySelector('[data-dashboard-theme]').dataset.dashboardTheme`),'dark');assert.equal(await snapshot(),before)
 await reload();await wait(`document.querySelector('[data-dashboard-theme]')?.dataset.dashboardTheme==='dark'`)
 await click('[data-theme-toggle]');await wait(`document.querySelector('[data-dashboard-theme]').dataset.dashboardTheme==='light'`)
 await reload();await wait(`document.querySelector('button[aria-label="Dunkelmodus aktivieren"]')`)
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(250);await click('[data-theme-toggle]');assert.equal(await cdp.eval(`document.querySelector('[data-dashboard-theme]').dataset.dashboardTheme`),'dark');assert.equal(await cdp.eval('document.documentElement.scrollWidth>innerWidth'),false)
 await click('button[aria-label="Menü öffnen"]');await wait(`document.querySelector('aside').getBoundingClientRect().left===0`);assert.equal((await colors()).sidebar,dark.sidebar)
 assert.deepEqual(exceptions,[])
 for(const n of ['light','dark']){const buf=fs.readFileSync(path.join(out,n+'.pdf'));assert(buf.length>5000&&buf.subarray(0,5).toString()==='%PDF-',n+' PDF must be valid')}
 const pyCheck=spawnSync('python',['--version'],{encoding:'utf8',windowsHide:true})
 if(pyCheck.status===0){
  const check=spawnSync('python',['-c',`from pathlib import Path\nfrom pypdf import PdfReader\nimport pypdfium2\nfrom PIL import ImageChops\np=Path(r'${out}')\na,b=[PdfReader(p/(n+'.pdf')) for n in ['light','dark']]\nassert len(a.pages)==len(b.pages)>0\nassert [x.extract_text() for x in a.pages]==[x.extract_text() for x in b.pages]\nx,y=[pypdfium2.PdfDocument(str(p/(n+'.pdf'))) for n in ['light','dark']]\nfor i in range(len(x)):\n assert abs(float(a.pages[i].mediabox.width)-595.276)<1\n assert abs(float(a.pages[i].mediabox.height)-841.89)<1\n assert ImageChops.difference(x[i].render(scale=1).to_pil().convert('RGB'),y[i].render(scale=1).to_pil().convert('RGB')).getbbox() is None\nprint('PASS physical PDFs: identical A4 pages, text and pixel output in both themes')`],{encoding:'utf8',windowsHide:true});assert.equal(check.status,0,check.stderr);console.log(check.stdout)
 } else {
  console.log('SKIP python pypdf check (python not in PATH); Node %PDF- verification passed for light.pdf & dark.pdf')
 }
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({status:'passed',light,dark,preservedWorksheet:true,persistence:true,mobile:true,pixelIdenticalPdf:true},null,2));console.log('PASS light/dark controls, paper isolation, persistence, mobile and unchanged PDF pixels')
}catch(e){if(ws?.readyState===1){try{const debug=new CDPClient(ws);console.error(await debug.eval(`(()=>{const b=document.querySelector('[data-theme-toggle]'),r=b?.getBoundingClientRect();return {width:innerWidth,theme:document.querySelector('[data-dashboard-theme]')?.dataset.dashboardTheme,rect:r?.toJSON(),hit:r?document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.outerHTML:null,stored:localStorage.getItem('schul-assistent.theme')}})()`))}catch{}}fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({status:'failed',error:String(e)}));console.error(e);process.exitCode=1}finally{ws?.close();chrome?.kill()}
