// Focused monochrome PDF check for the new written block.
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { CDPClient, getFreePort, ensureServerRunning, CHROME_PATH, getAuditBaseUrl } from './export_audit_topic.mjs'

await ensureServerRunning()
const out = path.resolve('scratch/math-work-grid')
fs.mkdirSync(out, { recursive: true })
const port = await getFreePort(9380), sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const chrome = spawn(CHROME_PATH, ['--headless=new', `--remote-debugging-port=${port}`, '--disable-gpu', '--no-sandbox', '--window-size=1400,1800', 'about:blank'], { windowsHide: true, stdio: 'ignore' })
let ws
try {
  let target
  for (let i = 0; i < 40; i++) {
    try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t => t.type === 'page'); if (target) break } catch {}
    await sleep(150)
  }
  if (!target) throw new Error('Chrome unavailable')
  ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject })
  const cdp = new CDPClient(ws)
  await cdp.send('Page.enable'); await cdp.send('Runtime.enable')
  await cdp.send('Page.navigate', { url: getAuditBaseUrl() + '/dashboard/tool/aufgaben-differenziert' })
  for (let i = 0; i < 100; i++) {
    if (await cdp.eval("typeof window.__generateAuditWorksheet==='function'")) break
    await sleep(250)
  }

  const check=(condition,message)=>{if(!condition)throw new Error(message)}
  const change=async(id,value)=>{
    check(await cdp.eval(`(()=>{const el=document.getElementById(${JSON.stringify(id)});if(!el)return false;Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event('change',{bubbles:true}));return true})()`),'Missing '+id)
    await sleep(350)
  }
  const generate=async()=>{
    check(await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>/Arbeitsblatt generieren|Arbeitsblatt aktualisieren/.test(b.textContent));if(!b||b.disabled)return false;b.click();return true})()`),'Generate unavailable')
    await sleep(700)
  }
  const report=()=>cdp.eval(`(()=>{
    const area=document.getElementById('arbeitsblatt-print-area');if(!area)return null;
    const scale=Number(area.dataset.previewScale)||1;
    return {ready:area.dataset.mathPrintReady,errors:JSON.parse(area.dataset.mathLayoutErrors||'[]'),oversized:!!document.querySelector('[data-math-oversized-warning]'),
      grids:[...area.querySelectorAll('[data-math-view="student"] [data-work-grid-rows]')].map(svg=>({rows:Number(svg.dataset.workGridRows),height:svg.getBoundingClientRect().height/scale,width:svg.getBoundingClientRect().width/scale,cell:svg.querySelector('pattern').width.baseVal.value,item:svg.closest('[data-work-grid-item]').dataset.workGridItem})),
      solutionGrids:area.querySelectorAll('[data-math-view="solution"] [data-work-grid-rows]').length,
      pages:[...area.querySelectorAll('.arbeitsblatt-page')].filter(p=>p.getBoundingClientRect().height>0).map(p=>({view:p.dataset.mathView,bottom:p.querySelector('.arbeitsblatt-footer').getBoundingClientRect().bottom/scale-p.getBoundingClientRect().top/scale,items:[...p.querySelectorAll('.task-block')].reduce((n,b)=>n+Number(b.dataset.taskItemCount),0)}))};
  })()`)
  const waitReady=async()=>{
    let value;for(let i=0;i<120;i++){await sleep(100);value=await report();if(value?.ready==='true'&&!value.errors.length&&value.pages.length)return value}
    throw new Error('Layout not ready: '+JSON.stringify(value))
  }
  const setRows=async(index,rows)=>{
    check(await cdp.eval(`(()=>{const row=document.querySelectorAll('[data-work-grid-control]')[${index}],el=row?.querySelector('input');if(!el)return false;Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(String(rows))});el.dispatchEvent(new Event('input',{bubbles:true}));return true})()`),'Missing item control')
    await sleep(300)
  }
  await sleep(1000)
  await change('fach','Mathematik');await change('klasse','4. Klasse');await change('thema','Komplexe mehrschrittige Sachaufgaben')
  await cdp.eval(`(()=>{const label=[...document.querySelectorAll('label')].find(l=>l.textContent.includes('Bild aktivieren'));const input=label?.querySelector('input');if(input?.checked)input.click();[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Mehrere DIN-A4-Seiten'))?.click()})()`)
  await generate();await waitReady()
  check(await cdp.eval(`document.querySelectorAll('[data-work-grid-control]').length===3`),'Expected three eligible story items')
  await cdp.eval(`document.querySelector('[data-work-grid-panel] summary').click()`)
  await setRows(1,8)
  let value=await waitReady();check(value.grids.length===1&&value.grids[0].item==='b)'&&value.grids[0].rows===8,'Grid must belong only to b: '+JSON.stringify(value))
  check(Math.abs(value.grids[0].height-8*5*96/25.4)<0.3,'Wrong physical row height')
  check(Math.abs(value.grids[0].cell-5*96/25.4)<0.01,'Wrong cell width')
  check(value.solutionGrids===0,'Solution grid leaked')
  check(Math.abs(value.grids[0].width/value.grids[0].cell-Math.round(value.grids[0].width/value.grids[0].cell))<0.01,'Partial grid columns')
  await setRows(1,6);value=await waitReady();check(value.grids[0].rows===6,'Custom rows not applied')
  await cdp.eval(`document.querySelector('[data-work-grid-panel] button').click()`);await sleep(300)
  value=await waitReady();check(value.grids.length===3&&value.grids.every(g=>g.rows===4),'Block apply failed')
  await setRows(1,12);value=await waitReady();check(value.grids.map(g=>g.rows).join(',')==='4,12,4','Per-item override failed')
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:650,height:1500,deviceScaleFactor:1,mobile:false})
  value=await waitReady();check(value.grids.every(g=>Math.abs(g.height-g.rows*5*96/25.4)<0.5),'Narrow preview changed grid scale')
  await cdp.send('Emulation.clearDeviceMetricsOverride')
  await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('S/W druckoptimiert'))?.click()`);await sleep(300)
  value=await waitReady();check(value.pages.every(p=>p.bottom<=1123),'Footer overflow');check(value.pages.filter(p=>p.view==='student').reduce((n,p)=>n+p.items,0)===3,'Lost items')
  for(const [view,label] of [['student','Schülerblatt'],['solution','Lösungsblatt']]){
    await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes(${JSON.stringify(label)}))?.click()`);await sleep(250);await waitReady()
    const pdf=await cdp.send('Page.printToPDF',{printBackground:false,preferCSSPageSize:true});fs.writeFileSync(path.join(out,view+'.pdf'),Buffer.from(pdf.data,'base64'))
  }
  await cdp.eval(`[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Schülerblatt'))?.click()`)
  await setRows(1,40)
  let oversized;for(let i=0;i<100;i++){await sleep(100);oversized=await report();if(oversized?.oversized&&oversized.errors.length)break}
  check(oversized?.oversized&&oversized.errors.length,'Oversized grid must block printing with actionable warning')
  await setRows(1,8);await waitReady()
  await setRows(1,0);value=await waitReady();check(value.grids.length===2,'Remove item grid failed')
  await generate();value=await waitReady();check(value.grids.length===2,'Updating unchanged worksheet must preserve grids')
  await cdp.eval(`window.confirm=()=>true;[...document.querySelectorAll('button')].find(b=>b.textContent.includes('Komplett neu generieren'))?.click()`);await sleep(700)
  value=await waitReady();check(value.grids.length===0,'New worksheet must reset grids')
  await change('thema','Geometrie: Körperformen & Raumvorstellung');await generate();await waitReady()
  check(await cdp.eval(`!document.querySelector('[data-work-grid-panel]')`),'Grid controls must not appear for geometry')
  fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({status:'passed',perItem:true,bulk:true,customRows:true,physicalCellMm:5,resize:true,bw:true,noSolutionGrids:true,oversizeBlocked:true,reset:true,geometryExcluded:true},null,2))
  console.log('PASS work-grid UI: normal generation, b-only grid, custom/bulk/override/remove, 5-mm scale, narrow preview, S/W PDFs, oversized block, reset and geometry exclusion')
} finally {ws?.close();chrome.kill()}
