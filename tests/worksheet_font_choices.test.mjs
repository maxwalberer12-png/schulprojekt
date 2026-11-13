import assert from 'node:assert/strict'
import fs from 'node:fs'
import {spawn,spawnSync} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
let chrome,ws;const sleep=ms=>new Promise(r=>setTimeout(r,ms));fs.mkdirSync('scratch/font-choices',{recursive:true})
try {
 await ensureServerRunning();const port=await getFreePort(10550);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let t;for(let i=0;i<100;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(t)break;await sleep(100)}assert(t)
 ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws);await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 const wait=async expr=>{for(let i=0;i<250;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout '+expr)}
 await wait(`!!window.__generateAuditWorksheet`);await cdp.eval(`document.querySelector('[data-task-type-card] button[aria-pressed]').click()`);await sleep(100)
 await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Arbeitsblatt generieren').click()`);await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
 const selector='select[aria-label="Schriftart des Arbeitsblatts"]'
 const options=await cdp.eval(`[...document.querySelector(${JSON.stringify(selector)}).options].map(o=>o.value)`)
 for(const font of ['nunito','lexend','atkinson'])assert(options.includes(font),'Missing font '+font)
 const before=await cdp.eval(`document.querySelector('#arbeitsblatt-print-area').textContent`)
 for(const [font,family] of [['nunito','WorksheetNunito'],['lexend','WorksheetLexend'],['atkinson','WorksheetAtkinson']]){
  await cdp.eval(`(()=>{const e=document.querySelector(${JSON.stringify(selector)});e.value='${font}';e.dispatchEvent(new Event('change',{bubbles:true}))})()`)
  await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.worksheetFont==='${font}'&&document.querySelector('#arbeitsblatt-print-area')?.dataset.worksheetFontReady==='true'&&document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
  assert.equal(await cdp.eval(`document.querySelector('#arbeitsblatt-print-area').textContent`),before)
  assert(await cdp.eval(`getComputedStyle(document.querySelector('.arbeitsblatt-page h1')).fontFamily.includes('${family}')`))
  const pdf=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true});fs.writeFileSync('scratch/font-choices/'+font+'.pdf',Buffer.from(pdf.data,'base64'))
  fs.writeFileSync('scratch/font-choices/'+font+'.png',Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 }
 const check=spawnSync('python',['-c',`from pypdf import PdfReader\nfrom pathlib import Path\nfor name in ['nunito','lexend','atkinson']:\n r=PdfReader(Path('scratch/font-choices')/(name+'.pdf')); fonts=[f.get_object() for p in r.pages for f in p['/Resources']['/Font'].values()]; matches=[f for f in fonts if name.lower() in str(f.get('/BaseFont')).lower()];assert matches,(name,fonts)\n for f in matches:\n  ds=f.get('/DescendantFonts');d=(ds[0].get_object() if ds else f)['/FontDescriptor'].get_object();assert any(k in d for k in ['/FontFile','/FontFile2','/FontFile3'])\n print(name,'embedded;',len(r.pages),'pages')`],{encoding:'utf8'});assert.equal(check.status,0,check.stderr);console.log(check.stdout)
 console.log('PASS three local font choices, unchanged content, live font readiness and physical PDF embedding')
}finally{ws?.close();chrome?.kill()}
