import fs from 'node:fs'
import { spawn } from 'node:child_process'
import { CDPClient, getFreePort, ensureServerRunning, CHROME_PATH, getAuditBaseUrl } from './export_audit_topic.mjs'
await ensureServerRunning()
const sleep = ms => new Promise(r => setTimeout(r, ms)), port = await getFreePort(9410)
const chrome = spawn(CHROME_PATH, ['--headless=new', `--remote-debugging-port=${port}`, '--disable-gpu', '--no-sandbox', '--window-size=1400,1800', 'about:blank'], {windowsHide:true,stdio:'ignore'})
let ws
try {
  let target
  for(let i=0;i<60;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page');if(target)break}catch{}await sleep(150)}
  if(!target)throw Error('Chrome unavailable')
  ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j})
  const cdp=new CDPClient(ws);await cdp.send('Page.enable');await cdp.send('Runtime.enable')
  await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
  for(let i=0;i<100;i++){if(await cdp.eval("!!document.getElementById('thema')"))break;await sleep(200)}
  await sleep(1000)
  const select=async(id,value)=>{const ok=await cdp.eval(`(()=>{const e=document.getElementById(${JSON.stringify(id)});if(!e||![...e.options].some(o=>o.value===${JSON.stringify(value)}))return false;Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('change',{bubbles:true}));return true})()`);if(!ok)throw Error('Missing option '+id+': '+value);await sleep(300)}
  await select('fach','Mathematik');await select('klasse','1. Klasse');await select('thema','Zahlzerlegung & Verliebte Zahlen zur 10 (ZR 10)')
  await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith('+ Zahlenmauern'));b?.click()})()`);await sleep(300)
  let options=await cdp.eval("[...document.querySelector('#wall-rows').options].map(o=>o.value)")
  if(options.join(',')!=='3')throw Error('Wrong range ZR10 '+options)
  await select('klasse','3. Klasse');await select('thema','Halbschriftliche Addition & Subtraktion')
  await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith('+ Zahlenmauern'));b?.click()})()`);await sleep(300)
  options=await cdp.eval("[...document.querySelector('#wall-rows').options].map(o=>o.value)")
  if(options.join(',')!=='3,4,5,6')throw Error('Wrong range ZR1000 '+options)
  await select('wall-rows','6')
  await cdp.eval(`(()=>{const label=[...document.querySelectorAll('label')].find(l=>l.textContent.includes('Bild aktivieren'));const input=label?.querySelector('input');if(input?.checked)input.click();[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Mehrere DIN-A4-Seiten'))?.click();[...document.querySelectorAll('button')].find(b=>/Arbeitsblatt generieren|Arbeitsblatt aktualisieren/.test(b.textContent))?.click()})()`)
  let report
  for(let i=0;i<100;i++){await sleep(200);report=await cdp.eval(`(()=>{const a=document.getElementById('arbeitsblatt-print-area');return a&&{ready:a.dataset.mathPrintReady,errors:a.dataset.mathLayoutErrors,svgs:[...a.querySelectorAll('svg')].map(s=>s.getAttribute('viewBox'))}})()`);if(report?.ready==='true'&&report.svgs.includes('0 0 260 164'))break}
  if(report?.ready!=='true'||!report.svgs.includes('0 0 260 164')||JSON.parse(report.errors||'[]').length)throw Error('UI generation failed '+JSON.stringify(report))
  await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('S/W druckoptimiert'))?.click()`);await sleep(500)
  fs.mkdirSync('output/math/zahlenmauer-breite',{recursive:true})
  for(const [view,label] of [['student','Schülerblatt'],['solution','Lösungsblatt']]){await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('${label}'))?.click()`);await sleep(500);const pdf=await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true});fs.writeFileSync(`output/math/zahlenmauer-breite/${view}.pdf`,Buffer.from(pdf.data,'base64'))}
  console.log('PASS: UI ZR10/ZR1000, six stones, A4 and pupil/solution PDF')
} finally {ws?.close();chrome.kill()}
