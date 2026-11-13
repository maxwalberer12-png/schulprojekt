import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawn,spawnSync} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
let chrome,ws;const sleep=ms=>new Promise(r=>setTimeout(r,ms));fs.mkdirSync('scratch/illustration-library',{recursive:true})
try {
 await ensureServerRunning();const port=await getFreePort(10550);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let t;for(let i=0;i<100;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(t)break;await sleep(100)}assert(t)
 ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws);await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 const wait=async expr=>{for(let i=0;i<250;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout '+expr)}
 await wait(`!!window.__generateAuditWorksheet`);await cdp.eval(`document.querySelector('[data-task-type-card] button[aria-pressed]').click()`);await sleep(100)
 await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Arbeitsblatt generieren').click()`);await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)

 assert(await cdp.eval(`!!document.querySelector('[data-illustration-library]')`),'Worksheet needs an illustration library')
 const lib='[data-illustration-library]'
 await cdp.eval(`document.querySelector('${lib}').open=true`)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-library-asset]').length`),52,'All fifty-two transparent illustrations and symbols are in the catalogue')
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-illustration-category]').length`),7,'Seven visible category sections')
 const categoryCounts={Tiere:13,'Pflanzen & Natur':5,Essen:2,Schulmaterial:13,'Alltag & Dinge':3,'Pfeile & Verbindungen':10,'Symbole & Markierungen':6}
 for(const [category,count] of Object.entries(categoryCounts)){
  await cdp.eval(`(()=>{const s=document.querySelector('[aria-label="Illustrationskategorie"]');s.value=${JSON.stringify(category)};s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(100)
  assert.equal(await cdp.eval(`document.querySelectorAll('[data-library-asset]').length`),count,category)
  assert.equal(await cdp.eval(`document.querySelectorAll('[data-illustration-category]').length`),1)
  if(category==='Pfeile & Verbindungen'||category==='Symbole & Markierungen'){
   await cdp.eval(`document.querySelector('[data-illustration-library]').scrollIntoView({block:'start'})`);await sleep(200);
   fs.writeFileSync(`scratch/illustration-library/${category.startsWith('Pfeile')?'arrows':'symbols'}-category.png`,Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
  }
 }
 await cdp.eval(`(()=>{const s=document.querySelector('[aria-label="Illustrationskategorie"]');s.value='Alle';s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(100)
 await cdp.eval(`document.querySelector('[data-illustration-library]').scrollIntoView({block:'start'})`);await sleep(250)
 fs.writeFileSync('scratch/illustration-library/categories.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 const allAssetIds=await cdp.eval(`[...document.querySelectorAll('[data-library-asset]')].map(e=>e.dataset.libraryAsset)`);assert.equal(allAssetIds.length,52);
 for (const id of allAssetIds) {
  await cdp.eval(`document.querySelector('[data-library-asset="${id}"]').click()`);await sleep(150)
  await wait(`document.querySelector('[data-math-view=student] [data-asset-id="${id}"] img')?.naturalWidth===1024`)
  assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student] [data-placed-illustration]').length`),1,id+' inserts independently')
  if(['schere','pfeil-rechts','haken'].includes(id)){
   for(const [mode,label]of [['color','Farbig'],['bw','S/W druckoptimiert']]){
    await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith('${label}')).click()`);await sleep(200);
    const printed=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true});fs.writeFileSync(`scratch/illustration-library/essentials-${id}-${mode}.pdf`,Buffer.from(printed.data,'base64'));
   }
   await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith('Farbig')).click()`);await sleep(150);
  }
  await cdp.eval(`document.querySelector('[aria-label="Ausgewählte Illustration entfernen"]').click()`);await sleep(80)
  assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student] [data-placed-illustration]').length`),0,id+' removed')
 }
 await cdp.eval(`(()=>{const e=document.querySelector('[aria-label="Illustrationen suchen"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'Eule');e.dispatchEvent(new Event('input',{bubbles:true}))})()`);await sleep(150)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-library-asset]').length`),1,'Library search filters motifs')
 await cdp.eval(`document.querySelector('[data-library-asset]').click()`);await sleep(200)
 await wait(`document.querySelector('[data-placed-illustration] img')?.complete`)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student] [data-placed-illustration]').length`),1)
 const imgSelector='[data-math-view=student] [data-placed-illustration]'
 const geo=()=>cdp.eval(`(()=>{const e=document.querySelector('${imgSelector}'),r=e.getBoundingClientRect(),p=e.closest('.arbeitsblatt-page').getBoundingClientRect();return {x:r.left-p.left,y:r.top-p.top,w:r.width,scale:p.width/794}})()`)
 const before=await geo()
 const pt=await cdp.eval(`(()=>{const e=document.querySelector('${imgSelector}');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`)
 await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...pt});await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',button:'left',buttons:1,x:pt.x-45,y:pt.y-35});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x:pt.x-45,y:pt.y-35});await sleep(200)
 const moved=await geo();assert(moved.x<before.x-30,'Real pointer drag moves image horizontally');assert(moved.y<before.y-20,'Real pointer drag moves image vertically')
 await cdp.eval(`(()=>{const e=document.querySelector('[aria-label="Illustrationsgröße"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'200');e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(200)
 assert((await geo()).w>moved.w,'Resizing changes width')
 const grip=await cdp.eval(`(()=>{const e=document.querySelector('${imgSelector} .worksheet-image-resize');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2}})()`)
 const sizeBeforeGrip=(await geo()).w
 await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',button:'left',clickCount:1,...grip});await cdp.send('Input.dispatchMouseEvent',{type:'mouseMoved',button:'left',buttons:1,x:grip.x+20,y:grip.y+20});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',button:'left',clickCount:1,x:grip.x+20,y:grip.y+20});await sleep(150)
 assert((await geo()).w>sizeBeforeGrip+10,'Word-style corner handle resizes the image')
 const saved=await geo()
 await cdp.eval(`document.querySelector('[data-add-page]').click()`);await wait(`document.querySelectorAll('[data-math-view=student]').length===2`);await sleep(300)
 await cdp.eval(`(()=>{const e=document.querySelector('[aria-label="Illustrationen suchen"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'Pflanze');e.dispatchEvent(new Event('input',{bubbles:true}))})()`);await sleep(150)
 await cdp.eval(`document.querySelector('[data-library-asset]').click()`);await sleep(200)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student]')[0].querySelectorAll('[data-placed-illustration]').length`),1)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student]')[1].querySelectorAll('[data-placed-illustration]').length`),1,'Insert targets selected page')
 await cdp.eval(`document.querySelector('[data-select-page="0"]').click()`);await sleep(400)
 const returned=await geo()
 assert(Math.abs(returned.x/returned.scale-saved.x/saved.scale)<1,'Position survives navigation')
 if(await cdp.eval(`document.querySelector('[data-dashboard-theme]').dataset.dashboardTheme!=='dark'`)) await cdp.eval(`document.querySelector('[data-theme-toggle]').click()`);await sleep(200)
 assert.equal(await cdp.eval(`document.querySelector('[data-dashboard-theme]').dataset.dashboardTheme`),'dark')
 await cdp.eval(`(()=>{const e=document.querySelector('[aria-label="Illustrationen suchen"]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'');e.dispatchEvent(new Event('input',{bubbles:true}));document.querySelector('[data-worksheet-actions-rail]').scrollTop=0})()`);await sleep(150)
 assert.equal(await cdp.eval(`document.querySelector('[data-math-view=student] [data-placed-illustration] img').style.filter`),'','Color image stays unchanged in dark theme')
 await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith('S/W druckoptimiert'))?.click()`);await sleep(150)
 assert.equal(await cdp.eval(`document.querySelector('[data-math-view=student] [data-placed-illustration] img').style.filter`),'grayscale(1)','B/W applies to inserted illustrations too')
 await cdp.eval(`document.querySelectorAll('[data-placed-illustration] img').forEach(i=>{if(!i.complete)throw Error('Image not loaded')})`)
 fs.writeFileSync('scratch/illustration-library/library.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 const pdf=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true});fs.writeFileSync('scratch/illustration-library/library.pdf',Buffer.from(pdf.data,'base64'))
 fs.writeFileSync('scratch/illustration-library/expected.json',JSON.stringify({x:saved.x/saved.scale,y:saved.y/saved.scale,size:saved.w/saved.scale}))
 const check=spawnSync('python',['-c',"from pypdf import PdfReader;import pypdfium2;import json;r=PdfReader('scratch/illustration-library/library.pdf');assert len(r.pages)==2;assert all(len(p.images)>=1 for p in r.pages);assert all('Zum Blatt hinzufügen' not in p.extract_text() for p in r.pages);d=pypdfium2.PdfDocument('scratch/illustration-library/library.pdf');b=max([o.get_bounds() for o in d[0].get_objects() if o.type==pypdfium2.raw.FPDF_PAGEOBJ_IMAGE],key=lambda v:(v[2]-v[0])*(v[3]-v[1]));e=json.load(open('scratch/illustration-library/expected.json'));assert abs(b[2]-b[0]-e['size']*.75)<2,(b,e);assert abs(b[0]-e['x']*.75)<2,(b,e);assert abs(float(d[0].get_height())-b[3]-e['y']*.75)<2,(b,e);d[0].render(scale=1).to_pil().save('scratch/illustration-library/printed.png');print('PASS two physical PDF pages with embedded illustrations and no editing UI')"],{encoding:'utf8'});assert.equal(check.status,0,check.stderr);console.log(check.stdout)
 await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`);await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);await sleep(200)
 const combined=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true});fs.writeFileSync('scratch/illustration-library/combined.pdf',Buffer.from(combined.data,'base64'))
 const bothCheck=spawnSync('python',['-c',"from pypdf import PdfReader;r=PdfReader('scratch/illustration-library/combined.pdf');assert len(r.pages)==4;assert all(len(p.images)>=1 for p in r.pages);print('PASS illustrations on student and solution pages')"],{encoding:'utf8'});assert.equal(bothCheck.status,0,bothCheck.stderr);console.log(bothCheck.stdout)
 await cdp.eval(`document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]').click()`);await sleep(200)
 await cdp.eval(`document.querySelector('[data-math-view=student] [data-placed-illustration]').focus()`);await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'ArrowLeft',code:'ArrowLeft',windowsVirtualKeyCode:37});await sleep(150)
 assert((await geo()).x<saved.x,'Keyboard moves selected image')
 await cdp.eval(`document.querySelector('[aria-label="Ausgewählte Illustration entfernen"]').click()`);await sleep(150)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student]')[0].querySelectorAll('[data-placed-illustration]').length`),0)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student]')[1].querySelectorAll('[data-placed-illustration]').length`),1,'Remove does not touch other page')
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:true});await sleep(300)
 assert.equal(await cdp.eval(`document.documentElement.scrollWidth>innerWidth`),false,'Mobile has no horizontal overflow')
 await cdp.eval(`document.querySelector('[data-select-page="1"]').click()`);await sleep(300)
 const mobile=await cdp.eval(`(()=>{const e=document.querySelectorAll('[data-math-view=student]')[1].querySelector('[data-placed-illustration]');e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return {x:r.x+r.width/2,y:r.y+r.height/2,left:parseFloat(e.style.left)}})()`)
 await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:mobile.x,y:mobile.y,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:mobile.x-15,y:mobile.y-10,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await sleep(150)
 assert(await cdp.eval(`parseFloat(document.querySelectorAll('[data-math-view=student]')[1].querySelector('[data-placed-illustration]').style.left)<${mobile.left}`),'Real touch drag moves image on mobile')
 fs.writeFileSync('scratch/illustration-library/mobile.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 await cdp.eval(`document.querySelector('[data-remove-page]').click()`);await sleep(300)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student] [data-placed-illustration]').length`),0,'Removing a page removes its image placements')
 await cdp.eval(`document.querySelector('[data-add-page]').click()`);await sleep(300)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student] [data-placed-illustration]').length`),0,'New blank page does not inherit deleted images')
 await cdp.send('Emulation.setTouchEmulationEnabled',{enabled:false});await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
 const origin=await cdp.eval('performance.timeOrigin');await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert?library-overflow=1'});await wait(`performance.timeOrigin!==${origin}&&!!window.__generateAuditWorksheet`)
 await cdp.eval(`document.querySelectorAll('[data-task-type-card]')[1].querySelector('button[aria-pressed]').click()`);await sleep(150)
 await cdp.eval(`(()=>{const e=document.querySelector('input[aria-label^="Anzahl "]');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,'24');e.dispatchEvent(new Event('input',{bubbles:true}))})()`);await sleep(150)
 await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Arbeitsblatt generieren').click()`);await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'&&document.querySelectorAll('[data-math-view=student]').length>1`)
 await cdp.eval(`(()=>{const a=document.querySelector('#arbeitsblatt-print-area'),v=document.querySelector('.worksheet-viewport');v.scrollTop=1146*Number(a.dataset.previewScale);document.querySelector('[data-illustration-library]').open=true})()`);await sleep(250)
 assert(await cdp.eval(`document.querySelector('[data-library-asset]').getAttribute('aria-label').includes('Seite 2')`),'Scroll selects continuation without materializing it')
 await cdp.eval(`document.querySelector('[data-library-asset]').click()`);await sleep(150)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student]')[1].querySelectorAll('[data-placed-illustration]').length`),1)
 await cdp.eval(`document.querySelector('[data-add-page]').click()`);await sleep(350)
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student]')[1].querySelectorAll('[data-placed-illustration]').length`),1,'Illustration survives materialization of automatic continuation pages')
 assert.equal(await cdp.eval(`document.querySelectorAll('[data-math-view=student]')[0].querySelectorAll('[data-placed-illustration]').length`),0,'Continuation illustration does not move to first page')
 console.log('PASS local catalogue, search, insert, pointer/touch drag, corner resize, page targeting, continuation remapping, dark/BW, keyboard, remove and physical PDFs')
}finally{ws?.close();chrome?.kill()}
