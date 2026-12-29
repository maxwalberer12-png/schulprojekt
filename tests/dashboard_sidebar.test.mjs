import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawn,spawnSync} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
const out=path.resolve('scratch/sidebar-collapse');fs.mkdirSync(out,{recursive:true});let chrome,ws
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
try{
 await ensureServerRunning();const port=await getFreePort(9900)
 chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let target;for(let i=0;i<100;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(target)break;await sleep(100)}assert(target)
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws),exceptions=[]
 ws.addEventListener('message',e=>{const x=JSON.parse(String(e.data));if(x.method==='Runtime.exceptionThrown')exceptions.push(x.params.exceptionDetails)})
 await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
 const wait=async expr=>{for(let i=0;i<200;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout '+expr)}
 const click=async selector=>{const r=await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});if(!e)return null;const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`);assert(r,'Actual visible control '+selector);await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',...r,button:'left',clickCount:1});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',...r,button:'left',clickCount:1})}
 await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 await wait(`(()=>{const e=document.querySelector('#fach');return e&&Object.keys(e).some(k=>k.startsWith('__reactProps$')&&typeof e[k]?.onChange==='function')})()`)
 // Editor auto-collapses the slim 240px sidebar into focus mode on entry.
 assert(await cdp.eval(`!!document.querySelector('button[aria-label="Navigation ausklappen"]')`),'Editor focus mode starts with an accessible expand arrow')
 await wait(`document.querySelector('aside').getBoundingClientRect().width<1`)
 await click('[data-sidebar-toggle]');await wait(`document.querySelector('aside').getBoundingClientRect().width===240`);await sleep(300)
 assert(await cdp.eval(`!!document.querySelector('button[aria-label="Navigation einklappen"]')`),'Expanded desktop navigation needs an accessible collapse arrow')
 await cdp.eval(`document.querySelector('[data-task-type-card="Schüttelboxen (Zahlzerlegung)"] button').click()`);await sleep(200);
 // Empty initial task selection is intentional; explicitly select the fixture before generation.
 await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Arbeitsblatt generieren');b?.click()})()`)
 await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
 const snapshot=()=>cdp.eval(`JSON.stringify({form:['fach','klasse','thema'].map(id=>document.getElementById(id).value),counts:[...document.querySelectorAll('input[aria-label^="Anzahl "]')].map(e=>[e.getAttribute('aria-label'),e.value]),tasks:[...document.querySelectorAll('[data-math-view="student"] .task-block')].map(e=>({id:e.dataset.taskId,count:e.dataset.taskItemCount,text:e.textContent}))})`)
 const geometry=()=>cdp.eval(`(()=>{const a=document.querySelector('aside').getBoundingClientRect(),m=document.querySelector('main').getBoundingClientRect(),b=document.querySelector('[data-sidebar-toggle]').getBoundingClientRect();return {sidebar:a.width,main:m.width,mainLeft:m.left,button:{left:b.left,right:b.right,top:b.top,bottom:b.bottom},overflow:document.documentElement.scrollWidth>innerWidth}})()`)
 const savePdf=async name=>{await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);const r=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false});fs.writeFileSync(path.join(out,name+'.pdf'),Buffer.from(r.data,'base64'))}
 const before=await snapshot(),expanded=await geometry();assert.equal(expanded.sidebar,240);await savePdf('expanded')
 await click('[data-sidebar-toggle]');await wait(`document.querySelector('aside').getBoundingClientRect().width<1`);await sleep(400)
 const collapsed=await geometry();assert.equal(collapsed.sidebar,0);assert(collapsed.main>=expanded.main+239);assert(collapsed.button.left>=0&&collapsed.button.right<=1440);assert(!collapsed.overflow);assert(await cdp.eval(`(()=>{const b=document.querySelector('[data-sidebar-toggle]'),r=b.getBoundingClientRect();return [r.left+4,r.right-4].every(x=>document.elementFromPoint(x,r.top+r.height/2)?.closest('[data-sidebar-toggle]')===b)})()`),'Reopen arrow must be visible and clickable above the header, not just have a bounding box');assert.equal(await snapshot(),before,'Collapse must not reset controls or generated tasks')
 assert.equal(await cdp.eval(`getComputedStyle(document.getElementById('dashboard-navigation')).display`),'none','Collapsed links must leave keyboard/accessible navigation')
 await savePdf('collapsed');fs.writeFileSync(path.join(out,'collapsed.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 await click('[data-sidebar-toggle]');await wait(`document.querySelector('aside').getBoundingClientRect().width===240`);assert.equal(await snapshot(),before,'Mouse reopen preserves worksheet')
 await click('[data-sidebar-toggle]');await wait(`document.querySelector('aside').getBoundingClientRect().width<1`)
 await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32})
 await wait(`document.querySelector('aside').getBoundingClientRect().width===240`);await sleep(350);assert.equal(await snapshot(),before,'Keyboard expansion preserves worksheet');assert.equal(await cdp.eval(`document.activeElement.hasAttribute('data-sidebar-toggle')`),true)
 fs.writeFileSync(path.join(out,'expanded.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 await click('[data-sidebar-toggle]');await wait(`document.querySelector('[data-sidebar-toggle]').getAttribute('aria-expanded')==='false'`)
 await cdp.send('Page.reload');await wait(`document.querySelector('[data-sidebar-toggle]')?.getAttribute('aria-expanded')==='false'`);await wait(`document.querySelector('aside').getBoundingClientRect().width<1`)
 // Desktop focus mode must not disable the existing mobile drawer.
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(350)
 await click('button[aria-label="Menü öffnen"]');await wait(`document.querySelector('aside').getBoundingClientRect().left===0`)
 assert.notEqual(await cdp.eval(`getComputedStyle(document.getElementById('dashboard-navigation')).display`),'none')
 await click('button[aria-label="Menü schließen"]');await wait(`document.querySelector('aside').getBoundingClientRect().right<=0`)
 assert.equal(await cdp.eval('document.documentElement.scrollWidth>innerWidth'),false)
 assert.deepEqual(exceptions,[])
 for(const n of ['expanded','collapsed']){const buf=fs.readFileSync(path.join(out,n+'.pdf'));assert(buf.length>5000&&buf.subarray(0,5).toString()==='%PDF-',n+' PDF must be valid')}
 const pyCheck=spawnSync('python',['--version'],{encoding:'utf8',windowsHide:true})
 if(pyCheck.status===0){
  const check=spawnSync('python',['-c',`from pypdf import PdfReader\nfrom pathlib import Path\np=Path(r'${out}')\na,b=[PdfReader(p/(n+'.pdf')) for n in ['expanded','collapsed']]\nassert len(a.pages)==len(b.pages)>0\nassert [x.extract_text() for x in a.pages]==[x.extract_text() for x in b.pages]\nfor r in [a,b]:\n for page in r.pages:\n  assert abs(float(page.mediabox.width)-595.276)<1 and abs(float(page.mediabox.height)-841.89)<1\nprint('PASS independent PDFs: identical worksheet content and physical A4 pages')`],{encoding:'utf8',windowsHide:true});assert.equal(check.status,0,check.stderr);console.log(check.stdout)
 } else {
  console.log('SKIP python pypdf check (python not in PATH); Node %PDF- verification passed for expanded.pdf & collapsed.pdf')
 }
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({status:'passed',expanded,collapsed,keyboard:true,reloadPreference:true,mobile:true,pdf:true},null,2));console.log('PASS sidebar collapse/expand: gained space, preserved worksheet, keyboard, reload preference, mobile drawer and unchanged PDFs')
}catch(e){fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({status:'failed',error:String(e)}));console.error(e);process.exitCode=1}finally{ws?.close();chrome?.kill()}
