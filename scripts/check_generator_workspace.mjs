import fs from 'node:fs'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {CDPClient,getFreePort,ensureServerRunning,CHROME_PATH,getAuditBaseUrl} from './export_audit_topic.mjs'
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
await ensureServerRunning()
const port=await getFreePort(9510)
const chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--disable-gpu','--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
let ws
const results=[]
try {
 let targets
 for(let i=0;i<60;i++){try{targets=await(await fetch(`http://127.0.0.1:${port}/json`)).json();if(targets.some(t=>t.type==='page'))break}catch{}await sleep(100)}
 ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl)
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j})
 const cdp=new CDPClient(ws)
 await cdp.send('Page.enable');await cdp.send('Runtime.enable')
 const wait=async(expr)=>{for(let i=0;i<150;i++){if(await cdp.eval(expr))return;await sleep(200)}throw Error('Timeout '+expr)}
 const click=async label=>{assert(await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(label)});if(!b||b.disabled)return false;b.click();return true})()`),label);await sleep(350)}
 const select=async(id,value)=>{await cdp.eval(`(()=>{const s=document.getElementById(${JSON.stringify(id)});Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,${JSON.stringify(value)});s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(450)}
 const geometry=()=>cdp.eval(`(()=>{const e=document.querySelector('.arbeitsblatt-page:not([data-screen-hidden="true"]):not(.math-measure-only)')||document.querySelector('[data-blank-a4]');const r=e.getBoundingClientRect(),s=document.querySelector('.generator-settings');return {x:r.x,y:r.y,w:r.width,h:r.height,vw:innerWidth,vh:innerHeight,scroll:document.documentElement.scrollHeight,sidebarHeight:s.clientHeight,sidebarScroll:s.scrollHeight}})()`)
 for(const [width,height] of [[1440,900],[1280,720],[390,844]]){
  await cdp.send('Emulation.setDeviceMetricsOverride',{width,height,deviceScaleFactor:1,mobile:false})
  await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
  await wait('!!document.querySelector("[data-blank-a4]")');await sleep(500)
  let g=await geometry();results.push({viewport:[width,height],blank:g});assert(g.w>0&&g.h>0);assert(g.x>=0&&g.y>=0&&g.x+g.w<=width+1&&g.y+g.h<=height+1,JSON.stringify(g));assert(g.scroll<=height+1,JSON.stringify(g))
  await cdp.eval(`window.__apiCalls=[];window.__originalFetch=window.fetch;window.fetch=(url,...args)=>{if(String(url).includes('/api/generate'))window.__apiCalls.push(String(url));return window.__originalFetch(url,...args)}`)
  await select('klasse','1. Klasse')
  await wait('!!document.querySelector("#arbeitsblatt-print-area")')
  await wait('document.querySelector("#arbeitsblatt-print-area").dataset.mathPrintReady==="true"');await sleep(400)
  g=await geometry();results.at(-1).generated=g;assert(g.y+g.h<=height+1&&g.x+g.w<=width+1,JSON.stringify(g))
  fs.mkdirSync('scratch/generator-ui',{recursive:true})
  fs.writeFileSync('scratch/generator-ui/'+width+'.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
  const before=g
  await cdp.eval('document.querySelector(".generator-settings").scrollTop=800');await sleep(150)
  g=await geometry();assert.equal(g.y,before.y);assert.equal(g.x,before.x)
  assert(g.sidebarScroll>g.sidebarHeight)
  const input='document.querySelector(\'input[aria-label^="Anzahl "]\')'
  const old=await cdp.eval(`${input}.value`)
  await cdp.eval(`(()=>{const i=${input};Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,'1');i.dispatchEvent(new Event('input',{bubbles:true}))})()`)
  await sleep(700)
  assert.equal(await cdp.eval(`${input}.value`),'1')
  assert.equal(await cdp.eval(`Number(document.querySelector('[data-math-view="student"] .task-block').dataset.taskItemCount)`),1)
  const stable=await cdp.eval(`document.querySelector('[data-math-view="student"] .task-block').textContent`)
  for(const count of [2,1]){
    await cdp.eval(`(()=>{const i=${input};Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,'${count}');i.dispatchEvent(new Event('input',{bubbles:true}))})()`)
    await sleep(650)
  }
  assert.equal(await cdp.eval(`document.querySelector('[data-math-view="student"] .task-block').textContent`),stable,'live shrink/restore preserves tasks')
  const activeBefore=await cdp.eval(`document.querySelectorAll('input[aria-label^="Anzahl "]').length`)
  assert(await cdp.eval(`(()=>{const b=[...document.querySelectorAll('.generator-settings button')].find(b=>b.textContent.trim().startsWith('+ ')&&!b.disabled);if(!b)return false;b.click();return true})()`),'available task type')
  await sleep(700)
  assert.equal(await cdp.eval(`document.querySelectorAll('input[aria-label^="Anzahl "]').length`),activeBefore+1)
  assert.equal(await cdp.eval(`new Set([...document.querySelectorAll('[data-math-view="student"] .task-block')].map(b=>b.dataset.taskId)).size`),activeBefore+1)
  await click('Mehrere DIN-A4-Seiten')
  // A large quantity creates several physical pages through the ordinary UI.
  await cdp.eval(`(()=>{const i=${input};Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(i,String(i.max));i.dispatchEvent(new Event('input',{bubbles:true}))})()`)
  await sleep(1200)
  await wait('document.querySelectorAll("[data-math-view=student]").length>1')
  await cdp.eval('document.querySelector(\'button[aria-label="Nächste Seite"]\').click()');await sleep(200)
  assert.equal(await cdp.eval('document.querySelector(\'.arbeitsblatt-page:not([data-screen-hidden="true"]):not(.math-measure-only)\').dataset.mathPageIndex'),'2')
  assert.equal(await cdp.eval('document.querySelectorAll(\'.arbeitsblatt-page:not([data-screen-hidden="true"]):not(.math-measure-only)\').length'),1)
  assert(await cdp.eval('[...document.querySelectorAll(".arbeitsblatt-page")].every(e=>e.offsetHeight>1000)'))
  await click('Lösungsblatt')
  assert.equal(await cdp.eval('document.querySelector(\'.arbeitsblatt-page:not([data-screen-hidden="true"]):not(.math-measure-only)\').dataset.mathView'),'solution')
  await cdp.eval(`(()=>{const l=[...document.querySelectorAll('label')].find(l=>l.textContent.includes('Beide drucken'));l.querySelector('input').click()})()`);await sleep(400)
  await cdp.send('Emulation.setEmulatedMedia',{media:'print'})
  const print=await cdp.eval(`([...document.querySelectorAll('.arbeitsblatt-page')].map(e=>({view:e.dataset.mathView,h:e.offsetHeight,visible:getComputedStyle(e).visibility,display:getComputedStyle(e).display})))`)
  assert(print.every(p=>p.display!=='none'&&p.visible==='visible'),JSON.stringify(print))
  const pdf=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false})
  const pdfText=Buffer.from(pdf.data,'base64').toString('latin1')
  assert.equal([...pdfText.matchAll(/\/Type\s*\/Page\b/g)].length,print.length,'physical PDF page count')
  assert(/\/MediaBox\s*\[0 0 594\.\d+ 841\.\d+\]/.test(pdfText),'A4 media box')
  fs.mkdirSync('scratch/generator-ui',{recursive:true});fs.writeFileSync(`scratch/generator-ui/${width}.pdf`,Buffer.from(pdf.data,'base64'))
  results.at(-1).printPages=print.length
  await cdp.send('Emulation.setEmulatedMedia',{media:''})
  assert.deepEqual(await cdp.eval('window.__apiCalls'),[])
 }
 fs.writeFileSync('scratch/generator-ui/results.json',JSON.stringify(results,null,2));console.log('PASS generator workspace: '+JSON.stringify(results))
} finally {ws?.close();chrome.kill()}





