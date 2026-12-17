import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import { CDPClient, CHROME_PATH, getFreePort, getAuditBaseUrl } from '../scripts/export_audit_topic.mjs'
const require=createRequire(import.meta.url),ts=require('typescript')
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,f)
const {SEPARATED_MATH_TASKS:specs}=require('../lib/separatedMathTasks.ts')
const families=JSON.parse(fs.readFileSync(new URL('./fixtures/separated-math-cases.json',import.meta.url),'utf8'))
families.push({source:'stellenwert_ze',topic:'k2_zr100_orientierung'},{source:'verdoppeln_halbieren',topic:'k1_zr20_verdoppeln_halbieren'})
const out=path.resolve('output/math/separated-cards');fs.mkdirSync(out,{recursive:true})
const sleep=ms=>new Promise(r=>setTimeout(r,ms));let chrome,ws
const results=[],errors=[]
try {
 const port=await getFreePort(10660);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
 let target;for(let i=0;i<100&&!target;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(!target)await sleep(100)}assert(target)
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws)
 ws.addEventListener('message',e=>{const m=JSON.parse(String(e.data));if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails)})
 await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
 await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 const wait=async(expr,limit=200)=>{for(let i=0;i<limit;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout: '+expr)}
 await wait(`document.querySelector('#fach') && document.querySelectorAll('[data-task-type-card]').length>0`);await sleep(800)
 const change=async(id,value)=>{await cdp.eval(`(()=>{const e=document.getElementById(${JSON.stringify(id)});Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(200)}
 const sheetExpr=`(()=>{const e=document.querySelector('#arbeitsblatt-print-area');let f=e?.[Object.keys(e).find(k=>k.startsWith('__reactFiber$'))];for(;f;f=f.return){const p=f.memoizedProps;if(typeof p?.rawContent==='string'){try{const d=JSON.parse(p.rawContent);if(d.tasks)return d}catch{}}}return null})()`
 const raw=()=>cdp.eval(sheetExpr)
 const ready=async(type,count)=>{await wait(`(${sheetExpr})?.tasks?.length===1 && (${sheetExpr})?.tasks?.[0]?.type===${JSON.stringify(type)} && (${sheetExpr})?.tasks?.[0]?.items.length===${count}`);await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`);await sleep(180);return raw()}
 const count=async(label,n)=>{await cdp.eval(`(()=>{const e=[...document.querySelectorAll('input')].find(e=>e.getAttribute('aria-label')===${JSON.stringify('Anzahl '+label)});if(!e)throw Error('Missing count');Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(e,${JSON.stringify(String(n))});e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(150)}
 const shot=async(name)=>fs.writeFileSync(path.join(out,name+'.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
 const views=async(label)=>{await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(label)});if(!b)throw Error('Missing view');b.click()})()`);await sleep(200)}
 const pdf=async(name)=>{
   // Local print-layout fixture only: this does not test or change account authorization.
   await cdp.eval(`document.documentElement.dataset.worksheetExportAllowed='true'`)
   fs.writeFileSync(path.join(out,name+'.pdf'),Buffer.from((await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true})).data,'base64'))
 }
 await change('fach','Mathematik')
 const entries=Object.entries(specs).filter(([type])=>!process.env.SPLIT_ONLY||process.env.SPLIT_ONLY.split(',').includes(type))
 for(const [type,spec] of entries) {
  const family=families.find(f=>f.source===spec.source);assert(family,type);const grade=+family.topic[1]
  await change('klasse',`${grade}. Klasse`)
  const topic=await cdp.eval(`[...document.querySelector('#thema').options].map(o=>o.value)`)
  const titles={k2_zr100_orientierung:'Orientierung im Hunderterraum',k2_zr100_plusminus:'Addition & Subtraktion',k3_zr1000_halbschriftlich:'Halbschriftliche Addition',k3_zr1000_orientierung:'Orientierung im ZR 1.000',k3_groessen_laengen:'Größen: Längen',k3_groessen_gewichte:'Größen: Gewichte',k3_groessen_hohlmasse:'Größen: Hohlmaße',k1_geometrie_formen:'Geometrie: Formen erkennen',k1_zr20_verdoppeln_halbieren:'Verdoppeln und Halbieren',k4_flaeche_umfang:'Geometrie: Flächeninhalt'}
  const title=topic.find(t=>t.startsWith(titles[family.topic]));assert(title,family.topic);await change('thema',title)
  const cardLabels=await cdp.eval(`[...document.querySelectorAll('[data-task-type-card]')].map(e=>e.dataset.taskTypeCard)`);assert(cardLabels.includes(spec.label),spec.label)
  for(const label of cardLabels){await cdp.eval(`(()=>{const c=[...document.querySelectorAll('[data-task-type-card]')].find(e=>e.dataset.taskTypeCard===${JSON.stringify(label)}),b=c.querySelector('button[aria-pressed]');if((b.getAttribute('aria-pressed')==='true')!==${label===spec.label})b.click()})()`);await sleep(50)}
  const checks=[]
  for(const n of [...new Set([1,spec.maxCount||24])]) {await count(spec.label,n);const s=await ready(type,n);assert.equal(s.tasks[0].solutionItems.length,n);checks.push(n)}
  const before=await raw();await views('Schülerblatt');await ready(type,checks.at(-1))
  const viewState=await cdp.eval(`(()=>{const root=document.querySelector('[data-math-view="student"]:not(.math-measure-only)');const a=[...root.querySelectorAll('[data-separated-type]')];return {types:a.map(e=>e.dataset.separatedType),text:root.innerText}})()`)
  assert(viewState.types.includes(type),type+' actual rendered identity');assert(!/undefined|NaN|\[object Object\]/.test(viewState.text),type)
  await cdp.eval(`document.querySelector('[data-math-view="student"]:not(.math-measure-only) [data-separated-type]').scrollIntoView({block:'center'})`)
  if(['stellenwert_ze_einzeln','hunderterfeld_zaehlen','stellenwert_hze_einzeln','messbecher_fuellstand','flaecheninhalt_einzeln','punktgitter_spiegeln'].includes(type))await shot(type)
  const studentPages=await cdp.eval(`document.querySelectorAll('[data-math-view="student"]:not(.math-measure-only)').length`);await pdf(type+'-student')
  await views('Lösungsblatt');await ready(type,checks.at(-1));assert.deepEqual((await raw()).tasks,before.tasks);const solutionPages=await cdp.eval(`document.querySelectorAll('[data-math-view="solution"]:not(.math-measure-only)').length`);await pdf(type+'-solution')
  await views('Schülerblatt');
  const reroll=await cdp.eval(`(()=>{const b=[...document.querySelectorAll('.generator-settings button')].find(b=>/^(Arbeitsblatt generieren|Neu würfeln)$/.test(b.textContent.trim()));if(!b||b.disabled)return false;b.click();return true})()`);assert(reroll,'reroll control');await ready(type,checks.at(-1))
  results.push({type,label:spec.label,source:spec.source,counts:checks,studentPages,solutionPages,task:before.tasks[0],student:true,solution:true,reroll:true});fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({status:'running',results,errors},null,2));console.log('PASS',type,checks.join('/'))
 }


 const labelChecks=[]
 if(!process.env.SPLIT_ONLY)for(const c of JSON.parse(fs.readFileSync(new URL('./fixtures/mixed-label-baseline.json',import.meta.url),'utf8'))){
  await change('klasse',`${c.grade}. Klasse`)
  const topics={k1_zr20_orientierung:'Orientierung im ZR 20',k2_zr100_orientierung:'Orientierung im Hunderterraum',k1_geld:'Größen: Geld',k3_zr1000_orientierung:'Orientierung im ZR 1.000',k3_geometrie:'Geometrie: Körpernetze',k3_daten_zufall:'Daten, Diagramme',k4_groessen_hohlmasse:'Größen: Hohlmaße',k4_daten_tabellen:'Daten, Tabellen',k2_daten_kombinatorik:'Daten, Häufigkeiten',k2_geometrie_koerper:'Geometrie: Körperformen'}
  const options=await cdp.eval(`[...document.querySelector('#thema').options].map(o=>o.value)`);const topic=options.find(t=>t.startsWith(topics[c.topic]));assert(topic,c.topic);await change('thema',topic)
  const labels=await cdp.eval(`[...document.querySelectorAll('[data-task-type-card]')].map(e=>e.dataset.taskTypeCard)`);assert(labels.includes(c.label));assert(!labels.includes(c.old))
  for(const label of labels){await cdp.eval(`(()=>{const e=[...document.querySelectorAll('[data-task-type-card]')].find(e=>e.dataset.taskTypeCard===${JSON.stringify(label)}),b=e.querySelector('button[aria-pressed]');if((b.getAttribute('aria-pressed')==='true')!==${label===c.label})b.click()})()`);await sleep(60)}
  await wait(`(${sheetExpr})?.tasks?.length===1 && (${sheetExpr})?.tasks?.[0]?.type===${JSON.stringify(c.baseline.type)}`)
  await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
  labelChecks.push({type:c.type,label:c.label,normalSelection:true});console.log('PASS label',c.type)
 }

 const combinations=[]
 if(!process.env.SPLIT_ONLY)for(const source of new Set(Object.values(specs).map(s=>s.source))){
  const variants=Object.entries(specs).filter(([,s])=>s.source===source),family=families.find(f=>f.source===source),grade=+family.topic[1]
  await change('klasse',`${grade}. Klasse`)
  const titles={k2_zr100_orientierung:'Orientierung im Hunderterraum',k2_zr100_plusminus:'Addition & Subtraktion',k3_zr1000_halbschriftlich:'Halbschriftliche Addition',k3_zr1000_orientierung:'Orientierung im ZR 1.000',k3_groessen_laengen:'Größen: Längen',k3_groessen_gewichte:'Größen: Gewichte',k3_groessen_hohlmasse:'Größen: Hohlmaße',k1_geometrie_formen:'Geometrie: Formen erkennen',k1_zr20_verdoppeln_halbieren:'Verdoppeln und Halbieren',k4_flaeche_umfang:'Geometrie: Flächeninhalt'}
  const topic=await cdp.eval(`[...document.querySelector('#thema').options].map(o=>o.value)`);await change('thema',topic.find(t=>t.startsWith(titles[family.topic])))
  const labels=await cdp.eval(`[...document.querySelectorAll('[data-task-type-card]')].map(e=>e.dataset.taskTypeCard)`)
  for(const label of labels){await cdp.eval(`(()=>{const c=[...document.querySelectorAll('[data-task-type-card]')].find(e=>e.dataset.taskTypeCard===${JSON.stringify(label)}),b=c.querySelector('button[aria-pressed]');if((b.getAttribute('aria-pressed')==='true')!==${variants.some(([,s])=>s.label===label)})b.click()})()`);await sleep(60)}
  for(let i=0;i<variants.length;i++)await count(variants[i][1].label,Math.min(i+1,variants[i][1].maxCount||24))
  await wait(`(${sheetExpr})?.tasks?.length===${variants.length}`);await sleep(500)
  const before=await raw();assert.deepEqual(before.tasks.map(t=>t.type).sort(),variants.map(([key])=>key).sort())
  const [first,spec]=variants[0],n=Math.min(4,spec.maxCount||24);await count(spec.label,n)
  await wait(`(${sheetExpr})?.tasks?.find(t=>t.type===${JSON.stringify(first)})?.items.length===${n}`);await sleep(400)
  const after=await raw();for(const [key] of variants.slice(1))assert.deepEqual(after.tasks.find(t=>t.type===key),before.tasks.find(t=>t.type===key),source+' sibling values preserved')
  combinations.push({source,types:variants.map(([key])=>key),independentCounts:true,siblingContentPreserved:true});console.log('PASS combined',source)
 }

 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true});await sleep(350);assert(await cdp.eval('document.documentElement.scrollWidth<=innerWidth+1'),'mobile overflow');await shot('mobile')
 assert.equal(results.length,entries.length);assert.deepEqual(errors,[])
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({status:'passed',results,combinations,labelChecks,errors},null,2));console.log(`PASS ${results.length} separate cards through normal UI, quantity extremes, both views, reroll, physical print fixtures, mobile`)
} catch(error) {fs.writeFileSync(path.join(out,'results.json'),JSON.stringify({status:'failed',results,errors,error:String(error)},null,2));throw error}
finally {if(ws)ws.close();if(chrome)chrome.kill()}
