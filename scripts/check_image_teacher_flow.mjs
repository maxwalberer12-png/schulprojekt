import fs from 'node:fs'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {CDPClient,getFreePort,ensureServerRunning,CHROME_PATH,getAuditBaseUrl} from './export_audit_topic.mjs'
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
await ensureServerRunning()
const port=await getFreePort(9440)
const chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--disable-gpu','--no-sandbox','--window-size=1400,2400','about:blank'],{windowsHide:true,stdio:'ignore'})
let ws
const checks=[]
const out='scratch/math-recheck/image-flow'
const realImage=process.argv.includes('--real-image')
const taskImagesTest=process.argv.includes('--task-images')
const imageUrl=realImage?'data:image/png;base64,'+fs.readFileSync('scratch/math-recheck/moss-live/owl-api-cutout.png').toString('base64'):null
fs.mkdirSync(out,{recursive:true})
try {
 let targets
 for(let i=0;i<50;i++){try{targets=await(await fetch(`http://127.0.0.1:${port}/json`)).json();if(targets.some(t=>t.type==='page'))break}catch{}await sleep(100)}
 ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl)
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j})
 const cdp=new CDPClient(ws)
 await cdp.send('Page.enable');await cdp.send('Runtime.enable')
 await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 for(let i=0;i<100;i++){if(await cdp.eval("typeof window.__generateAuditWorksheet==='function'"))break;await sleep(200)}
 const click=async text=>{assert(await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)});if(!b||b.disabled)return false;b.click();return true})()`),text);await sleep(100)}
 const waitFor=async expression=>{for(let i=0;i<60;i++){if(await cdp.eval(expression))return;await sleep(100)}throw new Error('Unmet UI condition: '+expression)}
 const alertText=()=>cdp.eval("[...document.querySelectorAll('[role=alert]')].map(e=>e.textContent).join(' ')")
 if(imageUrl)await cdp.eval(`window.__testImage=${JSON.stringify(imageUrl)}`)
 // Simulated service responses are intentionally scoped to this isolated browser.
 await cdp.eval(`window.__realImageFetch=window.fetch;window.__imageCalls=0;window.__imageMode='offline';window.fetch=async(url,options)=>{if(url!=='/api/generate-image')return window.__realImageFetch(url,options);window.__imageCalls++;if(window.__imageMode==='offline')return Response.json({error:'Der Bilddienst ist derzeit nicht erreichbar.'},{status:503});if(window.__imageMode==='auth')return Response.json({error:'Nicht autorisiert. Bitte melde dich an.'},{status:401});if(window.__imageMode==='invalid')return Response.json({});return new Promise(resolve=>{window.__finishImage=()=>resolve(Response.json({imageUrl:'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII='}))})}`)
 await click('Bild generieren')
 await waitFor("!!document.querySelector('[role=alert]')")
 assert((await alertText()).includes('nicht erreichbar'));checks.push('Offline error visible and retry available')
 await cdp.eval("window.__imageMode='auth'");await click('Bild generieren')
 assert((await alertText()).includes('melde dich an'));checks.push('Authentication error visible')
 await cdp.eval("window.__imageMode='invalid'");await click('Bild generieren')
 assert((await alertText()).includes('kein gültiges Bild'));checks.push('Invalid successful response rejected')
 await cdp.eval("window.__imageMode='delayed'");await click('Bild generieren')
 assert.equal(await cdp.eval("!![...document.querySelectorAll('button')].find(b=>b.textContent.includes('Generiere Bild...')&&b.disabled)"),true)
 await cdp.eval(`(()=>{const s=document.getElementById('thema');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,s.options[2].value);s.dispatchEvent(new Event('change',{bubbles:true}))})()`)
 await sleep(150);await cdp.eval('window.__finishImage()');await sleep(150)
 assert.equal(await cdp.eval("document.body.textContent.includes('✓ Bild bereit')"),false)
 assert.equal(await alertText(),'');checks.push('Late response discarded after topic change')
 // Enabling must start a request despite the previous toggle state being false.
 const toggle="(()=>{const l=[...document.querySelectorAll('label')].find(l=>l.textContent.includes('Bild aktivieren'));l.querySelector('input').click()})()"
 await cdp.eval(toggle);await sleep(150)
 const before=await cdp.eval('window.__imageCalls')
 await cdp.eval(toggle);await sleep(150)
 assert.equal(await cdp.eval('window.__imageCalls'),before+1)
 await cdp.eval('window.__finishImage()');await sleep(150)
 assert.equal(await cdp.eval("document.body.textContent.includes('✓ Bild bereit')"),true);checks.push('Off/on toggle starts request; valid image accepted')
 await click('Arbeitsblatt generieren')
 await waitFor("!!document.getElementById('arbeitsblatt-print-area')")
 await cdp.eval('window.__finishImage()');await sleep(150)
 await waitFor("!!document.querySelector('#arbeitsblatt-print-area img[src^=\"data:image/\"]')")
 if(realImage){
  // Replace the fixture with the real API output in the same visible image control.
  await cdp.eval(`window.__imageMode='real';window.fetch=async(url,options)=>url==='/api/generate-image'?Response.json({imageUrl:window.__testImage}):window.__realImageFetch(url,options)`)
  await click('Bild generieren')
  await waitFor("[...document.querySelectorAll('#arbeitsblatt-print-area img')].some(i=>i.complete&&i.naturalWidth>100)")
  const quantityCount=await cdp.eval("document.querySelectorAll('input[aria-label^=\"Anzahl \"]').length")
  for(let index=0;index<quantityCount;index++){
   await cdp.eval(`(()=>{const i=document.querySelectorAll('input[aria-label^="Anzahl "]')[${index}];i.focus();i.select()})()`)
   await cdp.send('Input.insertText',{text:'12'});await sleep(80)
  }
  await click('Arbeitsblatt aktualisieren')
  await waitFor("document.getElementById('arbeitsblatt-print-area').dataset.mathPrintReady==='true'")
  const capture=async name=>{
   fs.mkdirSync('output/pdf',{recursive:true})
   const printed=await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false})
   fs.writeFileSync(`output/pdf/${name}.pdf`,Buffer.from(printed.data,'base64'))
  }
  if(!taskImagesTest)await capture('real-image-worksheet-color')
  await cdp.eval("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('S/W druckoptimiert')).click()")
  await sleep(150)
  assert(await cdp.eval("[...document.querySelectorAll('#arbeitsblatt-print-area img')].filter(i=>i.alt==='Schulbuch-Illustration').every(i=>getComputedStyle(i).filter.includes('grayscale(1)'))"),'BW mode must also convert illustrations')
  if(!taskImagesTest)await capture('real-image-worksheet-bw')
  if(taskImagesTest){
   await click('Mehrere DIN-A4-Seiten')
   const hedgehog='data:image/png;base64,'+fs.readFileSync('scratch/math-recheck/moss-live/hedgehog-api-cutout.png').toString('base64')
   await cdp.eval(`window.__hedgehog=${JSON.stringify(hedgehog)};window.__taskRequests=[];window.__taskFailure=true;window.fetch=async(url,options)=>{if(url!=='/api/generate-image')return window.__realImageFetch(url,options);const body=JSON.parse(options.body);window.__taskRequests.push(body);if(window.__taskFailure)return Response.json({error:'Bilddienst vorübergehend nicht erreichbar'},{status:503});if(window.__taskDeferred)return new Promise(resolve=>window.__finishTaskImage=()=>resolve(Response.json({imageUrl:window.__hedgehog})));return Response.json({imageUrl:body.motiv.includes('Igel')?window.__hedgehog:window.__testImage})}`)
   await cdp.eval("document.querySelector('[data-task-illustration-panel]').open=true")
   const control=id=>`[data-task-illustration-control="${id}"]`
   const toggleTask=async id=>{await cdp.eval(`document.querySelector('${control(id)} input[type=checkbox]').click()`);await sleep(100)}
   const generateTask=async id=>{assert(await cdp.eval(`(()=>{const b=document.querySelector('${control(id)} button');if(b.disabled)return false;b.click();return true})()`));await sleep(100)}
   assert.equal(await cdp.eval("document.querySelectorAll('[data-task-illustration]').length"),0)
   for(const [id,prompt] of [['1','Eine freundliche Eule mit Buch'],['3','Ein kleiner Igel mit Apfel']]){
    await toggleTask(id)
    assert(await cdp.eval(`document.querySelector('${control(id)} button').disabled`),'Empty prompt must not generate')
    await cdp.eval(`document.querySelector('${control(id)} input[type=text]').focus()`)
    await cdp.send('Input.insertText',{text:prompt});await sleep(100)
   }
   await generateTask('1')
   assert((await alertText()).includes('vorübergehend'))
   await cdp.eval('window.__taskFailure=false')
   await generateTask('1');await generateTask('3')
   await waitFor("document.querySelectorAll('[data-task-illustration]').length===4 && document.getElementById('arbeitsblatt-print-area').dataset.mathPrintReady==='true'")
   for(const view of ['student','solution']){
    const counts=await cdp.eval(`(()=>{const pages=[...document.querySelectorAll('[data-math-view="${view}"]')];return {images:pages.flatMap(p=>[...p.querySelectorAll('[data-task-illustration]')].map(i=>i.dataset.taskIllustration)),items:pages.flatMap(p=>[...p.querySelectorAll('.task-block')]).reduce((n,b)=>n+Number(b.dataset.taskItemCount),0)}})()`)
    assert.deepEqual(counts.images.sort(),['1','3']);assert.equal(counts.items,36)
   }
   const requests=await cdp.eval('window.__taskRequests')
   assert(requests.some(r=>r.motiv==='Eine freundliche Eule mit Buch'&&r.thema.includes('Kopfrechnen')))
   assert(requests.some(r=>r.motiv==='Ein kleiner Igel mit Apfel'&&r.thema.includes('Nachbarzahlen')))
   assert.equal(await cdp.eval(`document.querySelector('${control('2')} input[type=checkbox]').checked`),false)
   await cdp.eval(toggle);await sleep(150)
   assert.equal(await cdp.eval("document.querySelectorAll('#arbeitsblatt-print-area img[alt=\"Schulbuch-Illustration\"]').length"),0,'General illustration can be hidden independently')
   await waitFor("document.getElementById('arbeitsblatt-print-area').dataset.mathPrintReady==='true'")
   await cdp.eval("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Farbig')).click()")
   await sleep(100);await capture('optional-task-images-student-color')
   await click('Lösungsblatt');await capture('optional-task-images-solution-color')
   await click('Schülerblatt (Standard)')
   await cdp.eval("[...document.querySelectorAll('button')].find(b=>b.textContent.includes('S/W druckoptimiert')).click()")
   await sleep(100)
   assert(await cdp.eval("[...document.querySelectorAll('[data-task-illustration]')].every(i=>getComputedStyle(i).filter.includes('grayscale(1)'))"))
   await capture('optional-task-images-student-bw')
   await toggleTask('1');await waitFor("document.querySelectorAll('[data-task-illustration]').length===2")
   await toggleTask('1');await waitFor("document.querySelectorAll('[data-task-illustration]').length===4")
   for(let index=0;index<quantityCount;index++){
    await cdp.eval(`(()=>{const i=document.querySelectorAll('input[aria-label^="Anzahl "]')[${index}];i.focus();i.select()})()`)
    await cdp.send('Input.insertText',{text:'24'});await sleep(80)
   }
   await click('Arbeitsblatt aktualisieren')
   assert.equal(await cdp.eval("document.querySelectorAll('[data-task-illustration]').length"),4,'Changing quantity preserves task images')
   assert.equal(await cdp.eval('window.__taskRequests.length'),requests.length,'Quantity change must not regenerate images')
   await waitFor("document.querySelectorAll('[data-task-illustration]').length===4 && document.getElementById('arbeitsblatt-print-area').dataset.mathPrintReady==='true'")
   for(const view of ['student','solution']){
    const stress=await cdp.eval(`(()=>{const pages=[...document.querySelectorAll('[data-math-view="${view}"]')];return {pages:pages.length,images:pages.flatMap(p=>[...p.querySelectorAll('[data-task-illustration]')].map(i=>i.dataset.taskIllustration)),items:pages.flatMap(p=>[...p.querySelectorAll('.task-block')]).reduce((n,b)=>n+Number(b.dataset.taskItemCount),0)}})()`)
    assert(stress.pages>=2,'Stress selection must exercise page breaks');assert.equal(stress.items,72);assert.deepEqual(stress.images.sort(),['1','3'])
   }
   await capture('optional-task-images-student-stress')
   for(const quantity of [1,12]){
    for(let index=0;index<quantityCount;index++){
     await cdp.eval(`(()=>{const i=document.querySelectorAll('input[aria-label^="Anzahl "]')[${index}];i.focus();i.select()})()`)
     await cdp.send('Input.insertText',{text:String(quantity)});await sleep(80)
    }
    await click('Arbeitsblatt aktualisieren')
    await waitFor("document.querySelectorAll('[data-task-illustration]').length===4 && document.getElementById('arbeitsblatt-print-area').dataset.mathPrintReady==='true'")
    for(const view of ['student','solution']){
     assert.deepEqual(await cdp.eval(`[...document.querySelectorAll('[data-math-view="${view}"] [data-task-illustration]')].map(i=>i.dataset.taskIllustration).sort()`),['1','3'])
    }
    assert.equal(await cdp.eval('window.__taskRequests.length'),requests.length)
   }
   checks.push('Images survive quantity changes 12 → 24 → 1 → 12 in both views without image requests')
   checks.push('72-item multipage stress keeps all tasks and each task image once per view')
   await cdp.eval('window.__taskDeferred=true');await generateTask('3')
   assert(await cdp.eval(`document.querySelector('${control('1')} button').disabled`),'Only one task image should queue at a time')
   await cdp.eval(`(()=>{const s=document.getElementById('thema');Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,s.options[1].value);s.dispatchEvent(new Event('change',{bubbles:true}))})()`)
   await sleep(150);await cdp.eval('window.__finishTaskImage();window.__taskDeferred=false');await sleep(100)
   await click('Arbeitsblatt generieren')
   await waitFor("!!document.querySelector('[data-task-illustration-panel]')")
   assert.equal(await cdp.eval("document.querySelectorAll('[data-task-illustration]').length"),0)
   assert.equal(await cdp.eval("document.querySelectorAll('[data-task-illustration-panel] input[type=checkbox]:checked').length"),0)
   checks.push('Optional images 1/3 only; independent prompts, error/retry, both views, exact 36 items, BW, removal/re-enable and stale topic response guarded')
  }
  checks.push('Real MOSS API cutout displayed; A4 measured ready; color and BW worksheet PDFs exported')
 }
 checks.push('Normal worksheet generation displays returned image')
 fs.writeFileSync(`${out}/${taskImagesTest?'results-task-images':realImage?'results-real-image':'results'}.json`,JSON.stringify({status:'passed',simulatedService:true,realImage,checks},null,2))
 console.log('PASS: '+checks.join('; '))
} catch(error){fs.writeFileSync(`${out}/results.json`,JSON.stringify({status:'failed',simulatedService:true,checks,error:error.stack},null,2));throw error
} finally {ws?.close();chrome.kill()}
