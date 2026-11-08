import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawn,spawnSync} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from './export_audit_topic.mjs'
import {collectLocalPdfEvidence,findExpectedMarks} from './local_pdf_evidence.mjs'
import {inspectDeutschPage} from './check_deutsch_a4.mjs'
export function validateLocalPrintRecord(r){
 const errors=r.pages.flatMap(inspectDeutschPage)
 if(!r.pages.length)errors.push('No printable pages')
 for(const view of r.mode==='both'?['student','solution']:[r.mode]){
  const counts={};for(const p of r.pages.filter(p=>p.view===view))for(const b of p.blocks)counts[b.type]=(counts[b.type]||0)+b.count
  if(JSON.stringify(counts)!==JSON.stringify(r.expected))errors.push(view+': incomplete/excess tasks')
 }
 return errors
}
export async function auditLocalSubject({subject,scenarios,outDir}){
 const out=path.resolve(outDir);fs.mkdirSync(out,{recursive:true});const records=[];let chrome,ws;let overflow=false
 const write=(f,x)=>fs.writeFileSync(path.join(out,f),JSON.stringify(x,null,2));write('latest-attempt.json',{status:'running'})
 try{
  await ensureServerRunning();const port=await getFreePort(9700),sleep=ms=>new Promise(r=>setTimeout(r,ms))
  chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
  let target;for(let i=0;i<100;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(target)break;await sleep(100)}assert(target)
  ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws),api=[],exceptions=[];ws.addEventListener('message',e=>{const x=JSON.parse(String(e.data));if(x.method==='Network.requestWillBeSent'&&/\/api\/generate/.test(x.params.request.url))api.push(x.params.request.url);if(x.method==='Runtime.exceptionThrown')exceptions.push(x.params.exceptionDetails)});await cdp.send('Network.enable');await cdp.send('Runtime.enable')
  await cdp.send('Page.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
  const wait=async e=>{for(let i=0;i<250;i++){if(await cdp.eval(`Boolean(${e})`))return;await sleep(100)}throw Error('Timeout '+e+' '+JSON.stringify(await cdp.eval(`({...document.querySelector('#arbeitsblatt-print-area')?.dataset})`)))}
  const click=async text=>{assert(await cdp.eval(`(()=>{const e=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()===${JSON.stringify(text)});if(!e||e.disabled)return false;e.click();return true})()`),'Missing action '+text);await sleep(350)}
  const select=async(id,v)=>{await cdp.eval(`(()=>{const e=document.getElementById(${JSON.stringify(id)});Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,${JSON.stringify(v)});e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(500)}
  const ready=async()=>{await sleep(350);if(await cdp.eval(`!!document.querySelector('[data-math-budget-overflow="true"]')`)){assert.equal(await cdp.eval(`document.querySelector('#arbeitsblatt-print-area').dataset.mathPrintReady`),'false');overflow=true;await click('Mehrblatt verwenden')}await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)}
  await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
  await wait(`(()=>{const e=document.querySelector('#fach');return e&&Object.keys(e).some(k=>k.startsWith('__reactProps$')&&typeof e[k]?.onChange==='function')})()`)
  for(const scenario of scenarios){
   await select('fach',scenario.subject||subject);await select('klasse',`${scenario.grade}. Klasse`);await select('thema',scenario.topic)
   if(scenario.labels){
    for(const label of scenario.labels){await cdp.eval(`(()=>{const b=[...document.querySelectorAll('[data-primary-decision-group="3"] button')].find(b=>b.textContent.trim()==='+ '+${JSON.stringify(label)});b?.click()})()`);await sleep(140)}
    for(let i=0;i<4;i++){const changed=await cdp.eval(`(()=>{const b=[...document.querySelectorAll('[data-primary-decision-group="3"] button[title="Klicken zum Abwählen"]')].find(b=>!${JSON.stringify(scenario.labels)}.includes(b.lastElementChild?.textContent));if(b){b.click();return true}return false})()`);if(!changed)break;await sleep(140)}
    await sleep(400)
   }
   if(!await cdp.eval(`!!document.querySelector('.task-block')`))await click('Arbeitsblatt generieren')
   await cdp.eval(`(()=>{const b=document.querySelector('button[title="Schwarz-Weiß druckoptimiert für Schulkopierer"]');if(b?.getAttribute('aria-pressed')!=='true')b?.click()})()`)
   for(const count of scenario.counts||[1,6]){
    for(let i=0;i<6;i++){const changed=await cdp.eval(`(()=>{let changed=false;for(const plus of document.querySelectorAll('.generator-settings button[title^="1 Aufgabe mehr"]')){const n=Number(plus.previousElementSibling.textContent),minus=plus.parentElement.querySelector('button[title^="1 Aufgabe weniger"]'),b=n<${count}?plus:n>${count}?minus:null;if(b&&!b.disabled){b.click();changed=true}}return changed})()`);if(!changed)break;await sleep(180)}
    await sleep(500);await ready()
    const ids=await cdp.eval(`['student','solution'].map(view=>[...document.querySelectorAll('[data-math-view="'+view+'"] .task-block')].map(e=>({id:e.dataset.taskId,type:e.dataset.taskType,count:Number(e.dataset.taskItemCount)})))`)
    assert.deepEqual(ids[0],ids[1],'Matching student/solution IDs, fragments and counts')
    const expected=Object.fromEntries(scenario.types.map(t=>[t,count]))
    for(const mode of ['student','solution','both']){
     await cdp.send('Emulation.setEmulatedMedia',{media:''});await click(mode==='student'?'Schülerblatt':'Lösungsblatt')
     await cdp.eval(`(()=>{const e=document.querySelector('input[aria-label="Schüler- und Lösungsblatt zusammen drucken"]');if(e.checked!==${mode==='both'})e.click()})()`);await ready()
     const name=`${scenario.id}-${count}-${mode}`
     // Fixed physical content dimensions and independent PDF checks, not viewport-width print emulation.
     const pages=await cdp.eval(`(()=>{const a=document.querySelector('#arbeitsblatt-print-area'),s=Number(a.dataset.previewScale);return [...a.querySelectorAll('.arbeitsblatt-page')].filter(p=>${mode==='both'?'true':`p.dataset.mathView===${JSON.stringify(mode)}`}).map(p=>{const r=p.getBoundingClientRect(),f=p.querySelector('.arbeitsblatt-footer');return {view:p.dataset.mathView,width:r.width/s-91,height:r.height/s-76,footer:f.textContent,footerTop:(f.getBoundingClientRect().top-r.top)/s-38,blocks:[...p.querySelectorAll('.task-block')].map(b=>{const q=b.getBoundingClientRect();return {id:b.dataset.taskId,type:b.dataset.taskType,count:Number(b.dataset.taskItemCount),left:(q.left-r.left)/s-45.5,right:(q.right-r.left)/s-45.5,top:(q.top-r.top)/s-38,bottom:(q.bottom-r.top)/s-38}})}})})()`)
     if(scenario.labels){const evidence=await cdp.eval(`(${collectLocalPdfEvidence.toString()})(${JSON.stringify(mode)})`);pages.forEach((page,i)=>{page.localEvidence=evidence[i];assert.equal(evidence[i].length,page.blocks.reduce((s,b)=>s+b.count,0));for(const e of evidence[i])if(e.type==='raetsel_suchsel'){const marks=[...findExpectedMarks(e)].sort();assert.deepEqual(e.cells.filter(c=>c.marked).map(c=>`${c.row},${c.col}`).sort(),e.view==='solution'?marks:[])}})}
     const record={name,scenario:scenario.id,count,mode,expected,pages};assert.deepEqual(validateLocalPrintRecord(record),[],name)
     const pdf=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false});fs.writeFileSync(path.join(out,name+'.pdf'),Buffer.from(pdf.data,'base64'))
     records.push(record);write('results.json',records);console.log('EXPORTED '+name+' pages='+pages.length)
    }
   }
  }
  assert.equal(records.length,scenarios.reduce((s,c)=>s+(c.counts||[1,6]).length*3,0),'Complete requested export matrix');assert.deepEqual(api,[]);assert.deepEqual(exceptions,[])
  const py=spawnSync('python',['-c',String.raw`
import json,sys,re
from pathlib import Path
import pypdf,pypdfium2
from PIL import Image,ImageChops,ImageDraw
out=Path(sys.argv[1]);records=json.loads((out/'results.json').read_text());results=[];thumbs=[]
norm=lambda s:re.sub(r'\s+','',s)
for c in records:
 reader=pypdf.PdfReader(out/(c['name']+'.pdf'));doc=pypdfium2.PdfDocument(str(out/(c['name']+'.pdf')));errors=[]
 if len(reader.pages)!=len(c['pages']):errors.append('Physical/logical page mismatch')
 for i,p in enumerate(reader.pages):
  if abs(float(p.mediabox.width)-595.276)>1 or abs(float(p.mediabox.height)-841.89)>1:errors.append('Not A4')
  text=p.extract_text() or ''
  if not text.strip():errors.append('Empty page')
  if i<len(c['pages']) and norm(c['pages'][i]['footer']) not in norm(text):errors.append('Missing/wrong footer')
  im=doc[i].render(scale=1).to_pil().convert('RGB');a,b,d=im.split()
  if ImageChops.difference(a,b).getextrema()[1]>5 or ImageChops.difference(a,d).getextrema()[1]>5:errors.append('Colored BW pixels')
  box=ImageChops.difference(im,Image.new('RGB',im.size,'white')).getbbox()
  if not box or box[0]<29 or box[1]<24 or box[2]>im.width-29 or box[3]>im.height-24:errors.append('Raster outside printable margins')
  if c['count']==max(x['count'] for x in records if x['scenario']==c['scenario']) and c['mode']=='both':
   im.save(out/(c['name']+'-p'+str(i+1)+'.png'));im.thumbnail((180,255));thumbs.append((c['name']+' p'+str(i+1),im.copy()))
 results.append({'name':c['name'],'pages':len(reader.pages),'errors':sorted(set(errors))})
for start in range(0,len(thumbs),20):
 group=thumbs[start:start+20];im=Image.new('RGB',(1000,290*((len(group)+4)//5)),'#ddd');draw=ImageDraw.Draw(im)
 for j,(label,pic) in enumerate(group):x=(j%5)*200;y=(j//5)*290;im.paste(pic,(x,y+25));draw.text((x,y),label[:28],fill='black')
 im.save(out/('contact-'+str(start//20+1)+'.png'))
(out/'independent-pdf-check.json').write_text(json.dumps(results,indent=2));print(json.dumps({'exports':len(results),'pages':sum(x['pages'] for x in results),'failures':[x for x in results if x['errors']]}))
`,out],{encoding:'utf8',windowsHide:true,maxBuffer:1024*1024*10})
  assert.equal(py.status,0,py.stderr);const summary=JSON.parse(py.stdout);assert.deepEqual(summary.failures,[],JSON.stringify(summary.failures));write('latest-attempt.json',{status:'passed',...summary,overflow});console.log('PASS '+JSON.stringify(summary));return summary
 }catch(e){write('latest-attempt.json',{status:'failed',error:String(e),exports:records.length});throw e}
 finally{ws?.close();chrome?.kill()}
}
