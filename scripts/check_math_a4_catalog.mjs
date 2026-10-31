// Systematic DOM/print geometry checks. Reuses one isolated local Chrome session.
import fs from 'node:fs'
import path from 'node:path'
import { spawn } from 'node:child_process'
import { CDPClient, getFreePort, ensureServerRunning, CHROME_PATH, getAuditBaseUrl } from './export_audit_topic.mjs'

const root = process.cwd()
const out = path.resolve(root, process.env.QA_REPORT_DIR || 'output/math/catalog-a4')
fs.mkdirSync(out, { recursive: true })
const selected = new Set(process.argv.slice(2))
const plan = JSON.parse(fs.readFileSync(path.resolve(root, process.env.QA_REPORT_DIR || 'output/math', 'catalog-a4-plan.json'), 'utf8'))
  .filter(c => !selected.size || selected.has(c.id) || selected.has(c.topic))
if (!plan.length) throw new Error('No matching catalog cases')
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms))
const results = []
const errors = []
const archiveName = 'results-' + ([...selected].sort().join('_') || 'all').replace(/[^a-zA-Z0-9_-]/g, '_') + '.json'
const save = status => {
  const report = JSON.stringify({ status, planned: plan.length, completed: results.length, failures: errors.length, results, errors }, null, 2)
  fs.writeFileSync(path.join(out, 'results.json'), report)
  fs.writeFileSync(path.join(out, archiveName), report)
}

// This measures the rendered output, without consulting the pagination estimates.
const geometry = `(() => {
 const area = document.getElementById('arbeitsblatt-print-area');
 if (!area) return null;
 const outer = el => { const c=getComputedStyle(el); return el.getBoundingClientRect().height+(parseFloat(c.marginTop)||0)+(parseFloat(c.marginBottom)||0); };
 return { ready:area.dataset.mathPrintReady, errors:JSON.parse(area.dataset.mathLayoutErrors||'[]'), measured:area.dataset.mathUsedDomMeasurements,
  rulers:[...area.querySelectorAll('line[data-measured-length-cm]')].filter(line=>line.getBoundingClientRect().width>0).map(line=>{
   const matrix=line.getScreenCTM(), x1=line.x1.baseVal.value, x2=line.x2.baseVal.value;
   return {cm:Number(line.dataset.measuredLengthCm),pixels:Math.hypot(matrix.a*(x2-x1),matrix.b*(x2-x1))};
  }),
  pages:[...area.querySelectorAll('.arbeitsblatt-page')].filter(p=>getComputedStyle(p).display!=='none').map(page=>{
   const main=page.querySelector('.math-page-main'), footer=page.querySelector('.arbeitsblatt-footer');
   return {view:page.dataset.mathView,index:page.dataset.mathPageIndex,width:main.getBoundingClientRect().width,
    occupied:outer(main)+outer(footer),text:main.textContent,
    tasks:[...page.querySelectorAll('.task-block')].map(t=>({id:t.dataset.taskId,count:Number(t.dataset.taskItemCount),height:t.getBoundingClientRect().height}))};
  })};
})()`

function check(report, expected, view) {
  if (!report || report.ready !== 'true') throw new Error('Layout blocked: ' + JSON.stringify(report?.errors))
  if (expected.some(task => task.type === 'laengen_messen') && !report.rulers?.length) throw new Error('Missing measurable ruler geometry')
  for (const ruler of report.rulers || []) {
    if (Math.abs(ruler.pixels - ruler.cm * 96 / 2.54) > 0.2) throw new Error('Incorrect physical ruler scale: ' + JSON.stringify(ruler))
  }
  const pages = report.pages.filter(p => p.view === view)
  if (!pages.length) throw new Error('Missing ' + view + ' pages')
  const actual = new Map()
  for (const page of pages) {
    if (Math.abs(page.width - 703) > 1 || page.occupied > 1041) throw new Error('Physical A4 bounds: ' + JSON.stringify(page))
    if (/undefined|NaN|\[object Object\]/.test(page.text)) throw new Error('Invalid rendered text')
    for (const task of page.tasks) actual.set(task.id, (actual.get(task.id) || 0) + task.count)
  }
  if (actual.size !== expected.length || expected.some(t => actual.get(String(t.id)) !== t.count)) throw new Error('Lost/duplicated task items')
  return pages.map(p => ({index:p.index,width:p.width,occupied:Math.round(p.occupied*100)/100,tasks:p.tasks.map(t=>[t.id,t.count,Math.round(t.height)])}))
}

await ensureServerRunning()
const port = await getFreePort(9320)
const chrome = spawn(CHROME_PATH, ['--headless=new', `--remote-debugging-port=${port}`, '--disable-gpu', '--no-sandbox', '--window-size=1400,2400', 'about:blank'], { windowsHide:true, stdio:'ignore' })
let ws
process.on('SIGINT', () => { save('interrupted'); ws?.close(); chrome.kill(); process.exit(130) })
try {
  let targets
  for (let n=0;n<50;n++) {
    try { targets=await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if(targets.some(t=>t.type==='page'))break } catch {}
    await sleep(100)
  }
  const target=targets?.find(t=>t.type==='page')
  if (!target) throw new Error('Chrome unavailable')
  ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject})
  const cdp=new CDPClient(ws)
  await cdp.send('Page.enable');await cdp.send('Runtime.enable')
  await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
  for(let n=0;n<100;n++) {
    if(await cdp.eval("typeof window.__generateAuditWorksheet==='function'"))break
    await sleep(200)
    if(n===99)throw new Error('Audit generator unavailable')
  }
  const quantitySelector = 'input[type="number"][max="24"][aria-label^="Anzahl "]'
  const quantityInput = await cdp.eval(`(() => { const input=document.querySelector(${JSON.stringify(quantitySelector)}); if(!input)return null; input.focus(); input.select(); return input.getAttribute('aria-label'); })()`)
  if(!quantityInput) throw new Error('Normal UI quantity input with maximum 24 is missing')
  await cdp.send('Input.insertText',{text:'24'});await sleep(100)
  const entered = await cdp.eval(`document.querySelector(${JSON.stringify(quantitySelector)}).value`)
  if(entered!=='24')throw new Error('Normal UI rejected 24 tasks')
  await cdp.eval(`(() => { const input=document.querySelector(${JSON.stringify(quantitySelector)}); input.focus(); input.select(); })()`)
  await cdp.send('Input.insertText',{text:'6'});await sleep(100)
  await cdp.eval(`document.querySelector(${JSON.stringify(quantitySelector)}).nextElementSibling.click()`);await sleep(100)
  const incremented = await cdp.eval(`document.querySelector(${JSON.stringify(quantitySelector)}).value`)
  if(incremented!=='7')throw new Error('Normal UI still stops at six tasks')
  fs.writeFileSync(path.join(out,'ui-quantity-probe.json'),JSON.stringify({label:quantityInput,entered,incremented},null,2))
  console.log('Normal UI: entered 24, incremented 6 to 7')
  const capture = async () => {
    await cdp.eval('document.fonts.ready')
    let last='',stable=0,report
    for(let n=0;n<80;n++) {
      await sleep(60)
      report=await cdp.eval(geometry)
      const key=JSON.stringify(report)
      stable=key===last ? stable+1 : 0;last=key
      if(stable>=3 && report?.measured==='true')return report
    }
    throw new Error('Layout did not settle')
  }
  const setView=async view=>{
    await cdp.eval(`Array.from(document.querySelectorAll('button')).find(b=>b.textContent.includes(${JSON.stringify(view==='student'?'Schülerblatt':'Lösungsblatt')}))?.click()`)
  }
  save('running')
  for (const entry of plan) {
    let generatedData
    try {
      await cdp.send('Emulation.setEmulatedMedia',{media:''})
      const data=await cdp.eval(`window.__generateAuditWorksheet(${JSON.stringify({grade:entry.grade,fach:'Mathematik',thema:entry.topic,taskTypes:entry.types,taskCounts:entry.taskCounts,tasksPerLevel:entry.count,wallRows:entry.wallRows,pageMode:'2 Seiten (Ausführlich)'})})`)
      generatedData=data
      if(!data?.tasks?.length)throw new Error('No generated data')
      if (entry.wallRows && data.tasks.some(task => task.items.some(item => item.rows !== entry.wallRows))) throw new Error('Wrong number of base stones')
      const expected=data.tasks.map(t=>({id:t.id,count:t.items.length,type:t.type}))
      await setView('student')
      const wide=await capture()
      const wideStudent=check(wide,expected,'student'),wideSolution=check(wide,expected,'solution')
      await cdp.send('Emulation.setDeviceMetricsOverride',{width:600,height:1000,deviceScaleFactor:1,mobile:false})
      const narrow=await capture()
      if(JSON.stringify(check(narrow,expected,'student'))!==JSON.stringify(wideStudent) || JSON.stringify(check(narrow,expected,'solution'))!==JSON.stringify(wideSolution))throw new Error('Narrow panel changes A4 geometry')
      await cdp.send('Emulation.clearDeviceMetricsOverride')
      await cdp.send('Emulation.setEmulatedMedia',{media:'print'})
      const printedStudent=check(await capture(),expected,'student')
      await setView('solution')
      const printedSolution=check(await capture(),expected,'solution')
      if(JSON.stringify(printedStudent)!==JSON.stringify(wideStudent)||JSON.stringify(printedSolution)!==JSON.stringify(wideSolution))throw new Error('Screen/print geometry differs: '+JSON.stringify({wideStudent,wideSolution,printedStudent,printedSolution}))
      results.push({id:entry.id,passed:true,pages:wideStudent.length,items:expected.reduce((n,t)=>n+t.count,0)})
    } catch (error) {
      errors.push({id:entry.id,message:error.message})
      fs.writeFileSync(path.join(out,entry.id+'.failure.json'),JSON.stringify({entry,data:generatedData,geometry:await cdp.eval(geometry)},null,2))
      console.log('FAIL',entry.id,error.message.slice(0,500))
      await cdp.send('Emulation.clearDeviceMetricsOverride')
    }
    await cdp.send('Emulation.setEmulatedMedia',{media:''})
    save('running')
    if((results.length+errors.length)%10===0)console.log(`Checked ${results.length+errors.length}/${plan.length}, failures ${errors.length}`)
  }
  save(errors.length?'failed':'passed')
  console.log(`Catalog complete: ${results.length} passed, ${errors.length} failed, ${plan.length} planned`)
} finally {
  ws?.close();chrome.kill()
}
if(errors.length)process.exitCode=1


