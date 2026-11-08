// TASK-032: real normal-UI exports and independent PDF acceptance.
// Physical PDF checks are authoritative; print-media viewport bounds are additional diagnostics.
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { spawn, spawnSync } from 'node:child_process'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { CDPClient, getFreePort, ensureServerRunning, CHROME_PATH, getAuditBaseUrl } from './export_audit_topic.mjs'

export function inspectDeutschPage(p) {
 const errors = []
 if (!(p.width > 0 && p.height > 0)) errors.push('No measurable page')
 // @page A4 with 12 mm horizontal / 10 mm vertical margins at 96 CSS dpi.
 if (p.width > 704 || p.height > 1048) errors.push('Page exceeds physical A4 printable area')
 if (!p.blocks?.length) errors.push('No task blocks')
 for (const b of p.blocks || []) {
  if (b.left < -1 || b.right > p.width + 1) errors.push(`${b.id}: horizontal overflow`)
  if (b.top < -1 || b.bottom > Math.min(p.height, p.footerTop ?? p.height) + 1) errors.push(`${b.id}: vertical overflow/footer collision`)
 }
 return errors
}

export async function main() {
 const out = path.resolve('scratch/deutsch-a4')
 fs.mkdirSync(out, { recursive: true })
 const write = (file, data) => fs.writeFileSync(path.join(out, file), JSON.stringify(data, null, 2))
 write('latest-attempt.json', { status: 'running', startedAt: new Date().toISOString() })
 let chrome, ws
 const cases = []
 try {
  const require=createRequire(import.meta.url),ts=require('typescript')
  require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,f)
  const curriculum=require('../lib/curriculum/deutsch/deutsch.ts')
  const types=[[1,'anlaute'],[1,'silbenboegen'],[1,'lueckenwoerter'],[1,'abschreib_uebung'],[2,'silbentrennung_k2'],[2,'wortbausteine_k2'],[2,'gross_kleinschreibung_k2'],[2,'nomen_verb_adjektiv_k2'],[3,'subjekt_praedikat'],[3,'umstellprobe_3'],[4,'das_oder_dass']]
  await ensureServerRunning()
  const port = await getFreePort(9440)
  chrome = spawn(CHROME_PATH, ['--headless=new', `--remote-debugging-port=${port}`, '--disable-gpu', '--no-sandbox', 'about:blank'], { windowsHide: true, stdio: 'ignore' })
  const sleep = ms => new Promise(r => setTimeout(r, ms))
  let target
  for (let i=0;i<100;i++) {
   try { target = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page') } catch {}
   if(target)break
   await sleep(100)
  }
  assert(target, 'No actual browser target')
  ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((resolve,reject)=>{ws.onopen=resolve;ws.onerror=reject})
  const cdp = new CDPClient(ws)
  await cdp.send('Page.enable')
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
  const wait = async expr => {
   for(let i=0;i<160;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(150)}
   const diagnostic = await cdp.eval(`({area:{...document.querySelector('#arbeitsblatt-print-area')?.dataset},statuses:[...document.querySelectorAll('[data-math-raw-diagnostics]')].map(e=>e.textContent)})`)
   write('timeout.json',diagnostic)
   throw new Error('Timeout: '+expr+'; '+JSON.stringify(diagnostic))
  }
  const select = async (id,value) => {
   await cdp.eval(`(()=>{const e=document.getElementById(${JSON.stringify(id)}); if(!e)throw Error('Missing select'); Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('change',{bubbles:true}))})()`)
   await sleep(500)
  }
  const click = async text => {
   assert(await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()===${JSON.stringify(text)});if(!b||b.disabled)return false;b.click();return true})()`),'Missing action '+text)
   await sleep(500)
  }
  await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
  await wait(`(()=>{const e=document.querySelector('#fach');return e&&Object.keys(e).some(k=>k.startsWith('__reactProps$')&&typeof e[k]?.onChange==='function')})()`)
  await select('fach','Deutsch')
  await wait(`document.querySelector('.task-block') || [...document.querySelectorAll('button')].some(b=>b.textContent.trim()==='Arbeitsblatt generieren'&&!b.disabled)`)
  if (!await cdp.eval(`!!document.querySelector('.task-block')`)) await click('Arbeitsblatt generieren')
  const clickTextChip=async(label,active)=>{
   assert(await cdp.eval(`(()=>{const b=[...document.querySelectorAll('[data-primary-decision-group="3"] button')].find(b=>b.textContent.replace(/^[✓+]/,'').trim()===${JSON.stringify(label)});if(!b)return false;b.click();return true})()`),'Missing chip '+label);await sleep(350)
  }
  // Normal topic route only: never use the developer all-types switch or inject task data.
  for (const [grade,key] of types) {
   await select('klasse',`${grade}. Klasse`)
   const topics = await cdp.eval(`[...document.querySelector('#thema').options].map(o=>({value:o.value,text:o.textContent})).filter(o=>o.value)`)
   if(process.env.QA_DEUTSCH_TYPE && key!==process.env.QA_DEUTSCH_TYPE)continue
   const spec=curriculum.getDeutschThemen(grade).find(t=>t.erlaubteAufgabentypen.includes(key))
   const chosen=topics.filter(t=>t.value===spec.label)
   assert(chosen.length,`No target topics for grade ${grade}`)
   for(const topic of chosen) {
    await select('thema',topic.value)
    const label=curriculum.DEUTSCH_KEY_TO_LABEL_MAP[key]
    const active=await cdp.eval(`[...document.querySelectorAll('button[title="Klicken zum Abwählen"]')].map(b=>b.lastElementChild.textContent)`)
    if(!active.includes(label))await clickTextChip(label,false)
    for(const other of active)if(other!==label)await clickTextChip(other,true)
    assert.deepEqual(await cdp.eval(`[...document.querySelectorAll('button[title="Klicken zum Abwählen"]')].map(b=>b.lastElementChild.textContent)`),[label],'Exact normal chip selection')
    await sleep(700)
    if (!await cdp.eval(`!!document.querySelector('.task-block')`)) await click('Arbeitsblatt generieren')
    await wait(`document.querySelector('.task-block') && document.querySelector('.arbeitsblatt-page')?.textContent.includes(${JSON.stringify(topic.value)})`)
    for(const countMode of ['default','maximum','free']) {
     if(countMode==='maximum') {
      for(let i=0;i<5;i++){
       await cdp.eval(`document.querySelectorAll('.generator-settings button[title^="1 Aufgabe mehr"]').forEach(e=>{if(!e.disabled)e.click()})`)
       await sleep(350)
      }
     }
     await cdp.eval(`(()=>{const l=[...document.querySelectorAll('.generator-settings label')].find(e=>e.textContent.includes('Schreiblinien:')),e=l?.querySelector('input');if(!e)throw Error('Missing lineature');if(e.checked!==${countMode!=='free'})e.click();const b=document.querySelector('button[title="Schwarz-Weiß druckoptimiert für Schulkopierer"]');if(b&&b.getAttribute('aria-pressed')!=='true')b.click()})()`)
     for(const view of ['student','solution','both']) {
      await cdp.send('Emulation.setEmulatedMedia',{media:''})
      await click(view==='student'?'Schülerblatt':'Lösungsblatt')
      await cdp.eval(`(()=>{const e=document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]');if(e.checked!==${view==='both'})e.click()})()`)
      await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathActiveView===${JSON.stringify(view==='both'?'solution':view)}`)
      await sleep(700)
      await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true' || !!document.querySelector('button') && !!document.querySelector('[data-math-budget-overflow="true"]')`)
      if(await cdp.eval(`!!document.querySelector('[data-math-budget-overflow="true"]')`)) {
       assert.equal(await cdp.eval(`document.querySelector('#arbeitsblatt-print-area').dataset.mathPrintReady`),'false','Overflow must block printing')
       await click('Mehrblatt verwenden')
      }
      await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
      const name = `${key}-${countMode}-${view}`
      const screen = await cdp.eval(`(()=>{const p=document.querySelector('.arbeitsblatt-page[data-math-view="${view==='both'?'solution':view}"]');return {text:p?.innerText,lineatur:[...p.querySelectorAll('[data-lineatur]')].map(e=>e.dataset.lineatur)}})()`)
      await cdp.send('Emulation.setEmulatedMedia',{media:'print'})
      await sleep(150)
      const pages = await cdp.eval(`(()=>{return [...document.querySelectorAll('.arbeitsblatt-page')].filter(p=>getComputedStyle(p).display!=='none').map(p=>{const r=p.getBoundingClientRect(),f=p.querySelector('.arbeitsblatt-footer');return {width:r.width,height:r.height,view:p.dataset.mathView,footerTop:f?f.getBoundingClientRect().top-r.top:r.height,text:p.innerText,blocks:[...p.querySelectorAll('.task-block')].map(b=>{const q=b.getBoundingClientRect();return {id:b.dataset.taskId,count:Number(b.dataset.taskItemCount),left:q.left-r.left,right:q.right-r.left,top:q.top-r.top,bottom:q.bottom-r.top}})}})})()`)
      const errors = pages.flatMap(inspectDeutschPage)
      if(!pages.length)errors.push('No printable page')
      // Preserve the actual failed export, too; no rewriting page dimensions to make it pass.
      await cdp.send('Emulation.setEmulatedMedia',{media:''})
      await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
      const pdf = await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false})
      fs.writeFileSync(path.join(out,name+'.pdf'),Buffer.from(pdf.data,'base64'))
      fs.writeFileSync(path.join(out,name+'.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true})).data,'base64'))
      const studentCount=await cdp.eval(`[...document.querySelectorAll('[data-math-view="student"] .task-block')].reduce((s,b)=>s+Number(b.dataset.taskItemCount),0)`)
      const solutionCount=await cdp.eval(`[...document.querySelectorAll('[data-math-view="solution"] .task-block')].reduce((s,b)=>s+Number(b.dataset.taskItemCount),0)`)
      assert.equal(studentCount,solutionCount,'Same exercise counts in both views')
      if(countMode!=='default' && studentCount!==6)write('count-failure.json',await cdp.eval(`({pages:[...document.querySelectorAll('.arbeitsblatt-page')].map(p=>({view:p.dataset.mathView,cls:p.className,tasks:[...p.querySelectorAll('.task-block')].map(b=>({id:b.dataset.taskId,count:b.dataset.taskItemCount,text:b.textContent}))})),chips:[...document.querySelectorAll('button[title="Klicken zum Abwählen"]')].map(e=>e.textContent),area:{...document.querySelector('#arbeitsblatt-print-area')?.dataset}})`))
      if(countMode!=='default')assert.equal(studentCount,6,key+': all six requested exercises')
      const result = {name,key,grade,topic:topic.value,countMode,view,screen,pages,errors}
      cases.push(result);write('results.json',cases)
      console.log(`${errors.length?'FAIL':'PASS'} ${name} class ${grade} ${countMode} ${view}: ${errors.join('; ')}`)
      await cdp.send('Emulation.setEmulatedMedia',{media:''})
     }
    }
   }
  }
  const independent = spawnSync(process.env.QA_PYTHON || 'python', ['-c', String.raw`
import json,sys,re
from pathlib import Path
import pypdf,pypdfium2
from PIL import Image,ImageChops,ImageDraw
out=Path(sys.argv[1]);cases=json.loads((out/'results.json').read_text(encoding='utf-8'));results=[];thumbs=[]
norm=lambda s:re.sub(r'\s+','',s)
for c in cases:
 p=out/(c['name']+'.pdf');r=pypdf.PdfReader(p);errors=[]
 if len(r.pages)!=len(c['pages']): errors.append('Physical page count differs from logical pages')
 for i,page in enumerate(r.pages):
  w,h=float(page.mediabox.width),float(page.mediabox.height)
  if abs(w-595.276)>1 or abs(h-841.89)>1:errors.append('Not A4')
  if not (page.extract_text() or '').strip():errors.append('Empty PDF page')
  if i<len(c['pages']) and norm(c['pages'][i]['text'].split('Schul-Assistent')[-1]) not in norm(page.extract_text() or ''):errors.append('Missing page footer')
  # Independent raster checks catch colored underlines and borders as well as text.
  doc=pypdfium2.PdfDocument(str(p));im=doc[i].render(scale=1).to_pil().convert('RGB');rr,gg,bb=im.split()
  if ImageChops.difference(rr,gg).getextrema()[1]>5 or ImageChops.difference(rr,bb).getextrema()[1]>5:errors.append('Non-neutral BW pixels')
 if c['countMode']=='maximum' and c['view']=='both':
  doc=pypdfium2.PdfDocument(str(p));thumbs=[]
  for i in range(len(doc)):
   im=doc[i].render(scale=1.3).to_pil().convert('RGB');im.save(out/(c['name']+'-page-'+str(i+1)+'.png'));im.thumbnail((300,425));thumbs.append(im.copy())
  contact=Image.new('RGB',(300*len(thumbs),450),'#cccccc')
  for i,im in enumerate(thumbs):contact.paste(im,(300*i,20))
  contact.save(out/(c['name']+'-contact.png'))
 results.append({'case':c['name'],'logicalPages':len(c['pages']),'physicalPages':len(r.pages),'errors':errors})
(out/'independent-pdf-check.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
print(json.dumps(results))
`, out], { encoding:'utf8', windowsHide:true })
  assert.equal(independent.status,0,'Independent PDF parser failed: '+independent.stderr)
  const pdfResults=JSON.parse(independent.stdout)
  const failures = cases.filter(c=>c.errors.length)
  const pdfFailures=pdfResults.filter(c=>c.errors.length)
  assert.equal(pdfFailures.length,0,`${pdfFailures.length} exports violate independent physical PDF checks; see ${out}`)
  assert.equal(failures.length,0,`${failures.length} real browser cases violate page boundaries; see ${out}`)
  assert.equal(cases.length,process.env.QA_DEUTSCH_TYPE?9:99,'Full requested browser matrix')
  write('latest-attempt.json',{status:process.env.QA_DEUTSCH_TYPE?'partial':'passed',cases:cases.length,at:new Date().toISOString()})
  console.log('PASS TASK-032: '+cases.length+' real exports')
 } catch(error) {
  write('latest-attempt.json',{status:'failed',error:String(error),cases:cases.length,at:new Date().toISOString()})
  throw error
 } finally { ws?.close();chrome?.kill() }
}
if(process.argv[1]&&fileURLToPath(import.meta.url)===fs.realpathSync(process.argv[1]))main().catch(e=>{console.error(e);process.exitCode=1})
