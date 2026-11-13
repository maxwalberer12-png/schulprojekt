import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawn} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
const out='scratch/illustrated-house';fs.mkdirSync(out,{recursive:true});const sleep=ms=>new Promise(r=>setTimeout(r,ms));let chrome,ws
try {
 await ensureServerRunning();const port=await getFreePort(11050);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let tab;for(let i=0;i<100;i++){try{tab=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(tab)break;await sleep(100)}assert(tab)
 ws=new WebSocket(tab.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws);await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 const wait=async expr=>{for(let i=0;i<300;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout '+expr)}
 await wait('window.__generateAuditWorksheet')
 const ready=()=>wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
 const click=async s=>{await cdp.eval(`document.querySelector(${JSON.stringify(s)}).click()`);await sleep(700);await ready()}
 const change=async(s,v)=>{await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)throw Error('Missing '+${JSON.stringify(s)});if(e instanceof HTMLInputElement)Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(v)});else e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(650);await ready()}
 const raw=()=>cdp.eval(`(()=>{const e=document.querySelector('#arbeitsblatt-print-area');let f=e?.[Object.keys(e).find(k=>k.startsWith('__reactFiber$'))];for(;f;f=f.return){const p=f.memoizedProps;if(typeof p?.rawContent==='string'){try{const d=JSON.parse(p.rawContent);if(d.tasks)return d}catch{}}}return null})()`)
 const content=d=>d.tasks.map(({items,solutionItems,id,type})=>({items,solutionItems,id,type}))
 const global='select[aria-label="Objektstil des Arbeitsblatts"]'
 const graphics=()=>cdp.eval(`[...document.querySelectorAll('[data-math-view="student"] [data-graphic-style-key]')].map(e=>({key:e.dataset.graphicStyleKey,style:e.dataset.graphicStyle,house:!!e.querySelector('svg[width="120"],svg[data-illustrated-house]'),svg:e.querySelector('svg').outerHTML,text:[...e.querySelectorAll('svg text')].map(t=>t.textContent)}))`)
 await click('[data-task-type-card="Zahlenmauern"] button[aria-pressed]');await change('input[aria-label="Anzahl Zahlenmauern"]','2')
 await click('[data-task-type-card="Rechenhäuser"] button[aria-pressed]');await change('input[aria-label="Anzahl Rechenhäuser"]','8')
 await change('select[aria-label="Objektstil: Zahlenmauern"]','classic');
 const original=await raw(),base=await graphics();assert.equal(base.length,10)
 assert(await cdp.eval(`!!document.querySelector('${global} option[value="illustrated"]')`),'Additional illustrated-house choice must exist')
 const requests=[];await cdp.send('Network.enable');ws.addEventListener('message',e=>{const m=JSON.parse(String(e.data));if(m.method==='Network.requestWillBeSent'&&/\/api\//.test(m.params.request.url))requests.push(m.params.request.url)})
 await change(global,'illustrated');let g=await graphics();assert.equal(g.filter(x=>x.style==='illustrated').length,8);assert.equal(g.filter(x=>x.style==='classic').length,2)
 assert.deepEqual(g.map(x=>x.text),base.map(x=>x.text));assert.deepEqual(await raw(),original)
 for(const old of base.filter(x=>!x.house))assert.equal(g.find(x=>x.key===old.key).svg,old.svg,'Walls remain exactly unchanged')
 const houseKey=g.find(x=>x.style==='illustrated').key,wallKey=g.find(x=>!x.house).key
 const target=k=>`[data-math-view="student"] [data-graphic-style-key=${JSON.stringify(k)}] summary`
 const local=async(k,value)=>{await click(target(k));await wait(`document.querySelector('dialog[data-graphic-style-dialog]')?.open`);if(k===houseKey)assert(await cdp.eval(`!!document.querySelector('dialog option[value="illustrated"]')`));else assert(await cdp.eval(`!!document.querySelector('dialog option[value="illustrated"]')`));await change('dialog[data-graphic-style-dialog] select',value);await click('[data-graphic-style-close]')}
 await local(houseKey,'classic');assert.equal((await graphics()).find(x=>x.key===houseKey).style,'classic');await change(global,'illustrated');assert.equal((await graphics()).find(x=>x.key===houseKey).style,'classic');await local(houseKey,'illustrated');await change(global,'classic');assert.equal((await graphics()).find(x=>x.key===houseKey).style,'illustrated');await local(houseKey,'inherit');assert((await graphics()).every(x=>x.style==='classic'));await local(wallKey,'inherit');await change(global,'illustrated')
 const geometry=()=>cdp.eval(`(()=>{const root=document.querySelector('#arbeitsblatt-print-area');return {oversized:Number(root.dataset.mathOversizedCount),pages:root.querySelectorAll('[data-math-view="student"]').length,houses:[...root.querySelectorAll('[data-math-view="student"] [data-illustrated-house]')].map(svg=>{const r=svg.getBoundingClientRect(),frame=svg.closest('[data-density-item]').getBoundingClientRect(),v=svg.viewBox.baseVal,b=svg.querySelector('g').getBBox();return {width:r.width,height:r.height,overflow:r.left<frame.left-1||r.right>frame.right+1,ratio:r.width/r.height,viewRatio:v.width/v.height,inkInside:b.x>=0&&b.y>=0&&b.x+b.width<=v.width&&b.y+b.height<=v.height,windows:[...svg.querySelectorAll('[data-house-window]')].map(w=>{const r=w.querySelector('[data-house-writing-area]').getBoundingClientRect(),t=w.querySelector('text')?.getBoundingClientRect();return {width:r.width,height:r.height,textInside:!t||(t.left>=r.left&&t.right<=r.right&&t.top>=r.top&&t.bottom<=r.bottom),blank:w.dataset.houseAnswer==='blank'}})}})}})()`)
 const pdfs=[],measurements=[]
 if(!await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').checked`))await click('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]')
 for(const [size,cols] of [['small','4'],['normal','1'],['large','2']]){
  await change('select[aria-label="Aufgabengröße: Rechenhäuser"]',size);await change('select[aria-label="Aufgaben pro Zeile: Rechenhäuser"]',cols)
  const m=await geometry();assert.equal(m.houses.length,8);assert.equal(m.oversized,0);assert(m.houses.every(h=>!h.overflow&&h.inkInside&&Math.abs(h.ratio-h.viewRatio)<.01&&h.windows.every(w=>w.textInside)),JSON.stringify(m));assert.deepEqual(content(await raw()),content(original));measurements.push({size,cols,...m})
  for(const color of ['color','bw']){
   await cdp.eval(`([...document.querySelectorAll('.worksheet-toolbar button')].find(e=>e.textContent.includes(${JSON.stringify(color==='bw'?'S/W druckoptimiert':'Farbig')}))).click()`);await sleep(200);await ready();await cdp.send('Emulation.setEmulatedMedia',{media:'print'});await sleep(200)
   const views=await cdp.eval(`[...document.querySelectorAll('[data-math-view]')].filter(e=>getComputedStyle(e).display!=='none').map(e=>({view:e.dataset.mathView,houses:[...e.querySelectorAll('[data-illustrated-house]')].map(s=>({floors:s.querySelectorAll('[data-house-floor]').length,blanks:s.querySelectorAll('[data-house-answer="blank"]').length,text:[...s.querySelectorAll('text')].map(t=>t.textContent)}))}))`)
   assert.equal(views.filter(v=>v.view==='student').flatMap(v=>v.houses).length,8);assert.equal(views.filter(v=>v.view==='solution').flatMap(v=>v.houses).length,8);assert(views.filter(v=>v.view==='solution').every(v=>v.houses.every(h=>h.blanks===0)));assert(await cdp.eval(`[...document.querySelectorAll('[data-graphic-style-control]')].every(e=>getComputedStyle(e).display==='none')`))
   const file=`houses-${size}-${cols}-${color}.pdf`;fs.writeFileSync(out+'/'+file,Buffer.from((await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true})).data,'base64'));pdfs.push({file,size,cols,color,pages:views.length,views});await cdp.send('Emulation.setEmulatedMedia',{media:''})
  }
 }
 await cdp.eval(`([...document.querySelectorAll('.worksheet-toolbar button')].find(e=>e.textContent.includes('Farbig'))).click()`);await change('select[aria-label="Aufgabengröße: Rechenhäuser"]','normal');await change('select[aria-label="Aufgaben pro Zeile: Rechenhäuser"]','auto');
 const shot=async name=>{await cdp.eval(`document.querySelector('[data-math-view="student"] [data-illustrated-house]').scrollIntoView({block:'center'})`);await sleep(150);fs.writeFileSync(out+'/'+name+'.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))}
 await shot('desktop');await local(houseKey,'classic');const saved=await graphics();await click('[data-add-page]');await click('[data-select-page="0"]');assert.deepEqual((await graphics()).map(x=>[x.key,x.style]),saved.map(x=>[x.key,x.style]),'Override and inheritance survive page navigation')
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(250)
 await cdp.eval(`document.querySelector(${JSON.stringify(target(houseKey))}).scrollIntoView({block:'center'})`);await sleep(100)
 const p=await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(target(houseKey))}),r=e.getBoundingClientRect();return{x:r.x+r.width/2,y:r.y+r.height/2,hit:e.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}})()`);assert(p.hit)
 for(const type of ['mousePressed','mouseReleased'])await cdp.send('Input.dispatchMouseEvent',{type,button:'left',clickCount:1,x:p.x,y:p.y})
 await wait(`document.querySelector('dialog[data-graphic-style-dialog]')?.open`);await change('dialog select','illustrated');assert.equal((await graphics()).find(x=>x.key===houseKey).style,'illustrated');await click('[data-graphic-style-close]');await shot('mobile')
 const itemInventory=d=>d.tasks.flatMap(t=>t.items.map((item,i)=>JSON.stringify({type:t.type,item,solution:t.solutionItems?.[i]}))).sort()
 assert.deepEqual(itemInventory(await raw()),itemInventory(original),'Continuation may split task blocks, never change any original item or answer');assert.deepEqual(requests,[],'Display changes make no generation/image API calls')
 fs.writeFileSync(out+'/results.json',JSON.stringify({pdfs,measurements,requests,original},null,2));console.log('PASS illustrated-house live global/local/inherit, wall isolation, unchanged math, sizes/1-4 columns, pages, mobile pointer, student/solution and six physical PDFs')
}finally{ws?.close();chrome?.kill()}
