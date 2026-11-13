import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawn,spawnSync} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
const out=path.resolve('scratch/worksheet-multipage');fs.mkdirSync(out,{recursive:true})
let chrome,ws
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
try {
 await ensureServerRunning();const port=await getFreePort(9980)
 chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let target;for(let i=0;i<100;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(target)break;await sleep(100)}assert(target)
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j})
 const cdp=new CDPClient(ws)
 await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1918,height:988,deviceScaleFactor:1,mobile:false})
 const wait=async(expr)=>{for(let i=0;i<200;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout: '+expr)}
 const settle=async()=>{let last='',stable=0;for(let i=0;i<80;i++){const state=await cdp.eval(`(()=>{const a=document.querySelector('#arbeitsblatt-print-area');return a?.dataset.mathPrintReady==='true'?JSON.stringify([...a.querySelectorAll('.task-block')].map(b=>[b.dataset.taskId,b.dataset.taskItemCount,Math.round(b.getBoundingClientRect().height)])):''})()`);stable=state&&state===last?stable+1:0;last=state;if(stable>=4)return;await sleep(200)}throw Error('Pagination did not settle: '+JSON.stringify(await cdp.eval(`({counts:[...document.querySelectorAll('input[aria-label^="Anzahl "]')].map(e=>e.value),errors:document.querySelector('#arbeitsblatt-print-area')?.dataset.mathLayoutErrors,pages:[...document.querySelectorAll('[data-math-view="student"]')].map(p=>({page:p.dataset.mathPageIndex,height:p.querySelector('.math-page-main').getBoundingClientRect().height,counts:[...p.querySelectorAll('.task-block')].map(b=>[b.dataset.taskId,b.dataset.taskItemCount])}))})`)))}
 const clickText=async text=>{assert(await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()===${JSON.stringify(text)});if(!b)return false;b.click();return true})()`),'Button exists: '+text);await sleep(350)}
 await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 await wait(`(()=>{const e=document.querySelector('#fach');return e&&Object.keys(e).some(k=>k.startsWith('__reactProps$')&&typeof e[k]?.onChange==='function')})()`)
 await clickText('Arbeitsblatt generieren')
 await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
 const count=()=>cdp.eval(`document.querySelectorAll('[data-math-view="student"]').length`)
 const items=()=>cdp.eval(`JSON.stringify([...document.querySelectorAll('[data-math-view="student"] .task-block')].map(e=>({id:e.dataset.taskId,count:e.dataset.taskItemCount,content:e.querySelector('[data-task-header]')?.nextElementSibling?.textContent})))`)
 const initialCount=await count(),before=await items()
 console.log('Compact pages:',initialCount);assert.equal(initialCount,1)
 assert(await cdp.eval(`!!document.querySelector('[data-add-page]')`),'Sheet controls replace page-mode switch')
 await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
 assert.equal(await count(),1,'Multi-page mode must not split exercises that already fit on one sheet')
 assert.equal(await items(),before,'Enabling overflow must leave the compact worksheet unchanged')
 console.log('PASS selecting multiple keeps fitting content on one page')
 let increments=0
 while(await count()<3 && increments<18){
   await cdp.eval(`document.querySelectorAll('.generator-settings button[title^="1 Aufgabe mehr"]').forEach(b=>{if(!b.disabled)b.click()})`)
   increments++;await sleep(250);await settle()
 }
 await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
 const multiCount=await count();console.log('Pages after actual content overflow:',multiCount)
 assert(multiCount>=2,'Adding exercises beyond the A4 budget must create continuation pages')
 const stackGeometry=await cdp.eval(`(()=>{const viewport=document.querySelector('.worksheet-viewport'),pages=[...document.querySelectorAll('[data-math-view="student"]')];return {visible:pages.filter(p=>getComputedStyle(p).visibility==='visible'&&getComputedStyle(p).display!=='none').length,scrollHeight:viewport.scrollHeight,clientHeight:viewport.clientHeight,rects:pages.map(p=>p.getBoundingClientRect().toJSON())}})()`)
 console.log('Scrollable page geometry:',stackGeometry)
 assert.equal(stackGeometry.visible,multiCount,'All student pages must be visible in a continuous scrolling stack')
 assert(stackGeometry.scrollHeight>stackGeometry.clientHeight+100,'Continuation pages must create real vertical scroll space')
 assert(stackGeometry.rects[1].top>=stackGeometry.rects[0].bottom,'Second page must follow the first, not overlay it')
 await cdp.eval(`document.querySelector('.worksheet-viewport').scrollTop=document.querySelector('.worksheet-viewport').scrollHeight`)
 await sleep(200)
 assert(await cdp.eval(`(()=>{const v=document.querySelector('.worksheet-viewport').getBoundingClientRect(),p=[...document.querySelectorAll('[data-math-view="student"]')].at(-1).getBoundingClientRect();return p.bottom<=v.bottom+2&&p.bottom>v.top})()`),'Last page must be reachable by scrolling')
 const clipped=await cdp.eval(`(()=>{const scale=Number(document.querySelector('#arbeitsblatt-print-area').dataset.previewScale);return [...document.querySelectorAll('[data-math-view="student"]')].flatMap(p=>{const r=p.getBoundingClientRect(),f=p.querySelector('.arbeitsblatt-footer').getBoundingClientRect();return [...p.querySelectorAll('.task-block')].filter(b=>b.getBoundingClientRect().bottom>Math.min(f.top,r.bottom-40*scale)+2).map(b=>({page:p.dataset.mathPageIndex,task:b.dataset.taskId}))});})()`)
 assert.deepEqual(clipped,[],'Every exercise must fit before its page footer, not be clipped')
 const prematureBreaks=await cdp.eval(`(()=>{const scale=Number(document.querySelector('#arbeitsblatt-print-area').dataset.previewScale),pages=[...document.querySelectorAll('[data-math-view="student"]')];return pages.slice(0,-1).flatMap((p,i)=>{const last=[...p.querySelectorAll('.task-block')].at(-1),next=pages[i+1].querySelector('.task-block'),row=next?.querySelector(':scope > .grid > *');if(!last||!next||last.dataset.taskId!==next.dataset.taskId||!row)return [];const free=(p.querySelector('.arbeitsblatt-footer').getBoundingClientRect().top-p.querySelector('.math-page-main').getBoundingClientRect().bottom)/scale;const rowHeight=row.getBoundingClientRect().height/scale;return free>rowHeight+64?[{page:i+1,free,rowHeight}]:[]})})()`)
 assert.deepEqual(prematureBreaks,[],'A continuation row that still fits must stay on the preceding page')
 const totals=await cdp.eval(`({requested:[...document.querySelectorAll('.generator-settings input[type="number"][aria-label^="Anzahl "]')].reduce((n,e)=>n+Number(e.value),0),rendered:[...document.querySelectorAll('[data-math-view="student"] .task-block')].reduce((n,e)=>n+Number(e.dataset.taskItemCount),0)})`)
 assert.equal(totals.rendered,totals.requested,'All requested exercises must appear exactly once across the page stack')
 console.log('Requested/rendered exercise totals:',totals)
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({pages:multiCount,totals,stackGeometry,clipped,prematureBreaks},null,2))
 await cdp.eval(`document.querySelector('.worksheet-viewport').scrollTop=document.querySelector('.worksheet-viewport').clientHeight-220`)
 await sleep(150)
 fs.writeFileSync(path.join(out,'page-boundary.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 await cdp.eval(`document.querySelector('.worksheet-viewport').scrollTop=0`)
 fs.writeFileSync(path.join(out,'page-1.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 await clickText('Weiter')
 assert(await cdp.eval(`(()=>{const v=document.querySelector('.worksheet-viewport'),r=v.getBoundingClientRect(),p=document.querySelector('[data-math-view="student"][data-math-page-index="2"]').getBoundingClientRect();return v.scrollTop>0&&p.top<r.bottom&&p.bottom>r.top})()`),'Next scrolls to page two without hiding the other pages')
 fs.writeFileSync(path.join(out,'page-2.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 const pdf=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true})
 const pdfPath=path.join(out,'multiple-pages.pdf');fs.writeFileSync(pdfPath,Buffer.from(pdf.data,'base64'))
 const check=spawnSync('python',['-c',`from pypdf import PdfReader\nr=PdfReader(r'${pdfPath}')\nassert len(r.pages)==${multiCount}, len(r.pages)\nfor p in r.pages:\n assert abs(float(p.mediabox.width)-595.276)<1\n assert abs(float(p.mediabox.height)-841.89)<1\n assert len(p.extract_text().strip())>50\nprint('PASS PDF: ${multiCount} nonempty A4 pages')`],{encoding:'utf8'})
 assert.equal(check.status,0,check.stderr);console.log(check.stdout)
 await clickText('Lösungsblatt')
 const solutionPdf=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true})
 const solutionPath=path.join(out,'solutions.pdf');fs.writeFileSync(solutionPath,Buffer.from(solutionPdf.data,'base64'))
 await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`)
 await sleep(350)
 const combinedPdf=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true})
 const combinedPath=path.join(out,'combined.pdf');fs.writeFileSync(combinedPath,Buffer.from(combinedPdf.data,'base64'))
 const extra=spawnSync('python',['-c',`from pypdf import PdfReader\ns=PdfReader(r'${solutionPath}');c=PdfReader(r'${combinedPath}')\nassert len(s.pages)==${multiCount}\nassert len(c.pages)==${multiCount*2}\nassert all('LÖSUNGSBLATT' in p.extract_text() for p in s.pages)\nprint('PASS solution PDF: ${multiCount} pages; combined PDF: ${multiCount*2} pages')`],{encoding:'utf8'})
 assert.equal(extra.status,0,extra.stderr);console.log(extra.stdout)
 await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`)
 await clickText('Schülerblatt')
 for(let i=0;i<increments;i++){
   await cdp.eval(`document.querySelectorAll('.generator-settings button[title^="1 Aufgabe weniger"]').forEach(b=>{if(!b.disabled)b.click()})`)
   await sleep(350)
 }
 // Reducing quantities automatically restores a single physical page.
 await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
 assert.equal(await count(),1,'Switching back to compact restores one page')
 assert.equal(await items(),before,'Switching back preserves exercises')
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({status:'passed',pages:multiCount,totals,stackGeometry,clipped,prematureBreaks,studentPdfPages:multiCount,solutionPdfPages:multiCount,combinedPdfPages:multiCount*2},null,2))
 console.log('PASS overflow-only pagination, every page scrollable, sequential packing, all exercises retained, physical PDFs, compact return')
} catch(e) {console.error(e);process.exitCode=1} finally {ws?.close();chrome?.kill()}
