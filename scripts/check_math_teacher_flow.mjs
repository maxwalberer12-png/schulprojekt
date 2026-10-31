import fs from 'node:fs'
import path from 'node:path'
import Module, {createRequire} from 'node:module'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {CDPClient,getFreePort,ensureServerRunning,CHROME_PATH,getAuditBaseUrl} from './export_audit_topic.mjs'
const sleep=ms=>new Promise(r=>setTimeout(r,ms))
const require=createRequire(import.meta.url),ts=require('typescript'),resolve=Module._resolveFilename
Module._resolveFilename=function(name,...args){return resolve.call(this,name.startsWith('@/')?path.join(process.cwd(),name.slice(2)):name,...args)}
require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,esModuleInterop:true,target:ts.ScriptTarget.ES2020}}).outputText,f)
const {MATH_TOPIC_ROUTES}=require('../lib/curriculum/mathe/mathTopicRoutes.ts')
const {generateUniversalMathArbeitsblatt,getTopicConfig}=require('../lib/generators/mathe/universalMathGenerator.ts')
const {MATHE_KEY_TO_LABEL}=require('../lib/curriculum/mathe/mathTaskLabels.ts')
const out=process.env.QA_REPORT_DIR || 'output/math/teacher-flow'
const args=process.argv.slice(2)
const topicId=args.includes('--topic')?args[args.indexOf('--topic')+1]:null
const fixedCount=args.includes('--count')?Number(args[args.indexOf('--count')+1]):null
fs.mkdirSync(out,{recursive:true})
const results=[]
const save=(status,error)=>fs.writeFileSync(`${out}/results.json`,JSON.stringify({status,completed:results.length,results,error},null,2))
await ensureServerRunning()
const port=await getFreePort(9420)
const chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--disable-gpu','--no-sandbox','--window-size=1400,2400','about:blank'],{windowsHide:true,stdio:'ignore'})
let ws
try {
 let targets
 for(let i=0;i<50;i++){try{targets=await(await fetch(`http://127.0.0.1:${port}/json`)).json();if(targets.some(t=>t.type==='page'))break}catch{}await sleep(100)}
 ws=new WebSocket(targets.find(t=>t.type==='page').webSocketDebuggerUrl)
 await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j})
 const cdp=new CDPClient(ws)
 await cdp.send('Page.enable');await cdp.send('Runtime.enable')
 await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 for(let i=0;i<100;i++){if(await cdp.eval("typeof window.__generateAuditWorksheet==='function'"))break;await sleep(200);if(i===99)throw new Error('UI hydration unavailable')}
 const select=async(id,value)=>{assert(await cdp.eval(`(()=>{const s=document.getElementById(${JSON.stringify(id)});if(![...s.options].some(o=>o.value===${JSON.stringify(value)}))return false;Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(s,${JSON.stringify(value)});s.dispatchEvent(new Event('change',{bubbles:true}));return true})()`),`Missing option ${id}: ${value}`);await sleep(100)}
 const click=async(text)=>{assert(await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()===${JSON.stringify(text)});if(!b||b.disabled)return false;b.click();return true})()`),`Button unavailable: ${text}`);await sleep(100)}
 const quantities=()=>cdp.eval(`[...document.querySelectorAll('input[aria-label^="Anzahl "]')].map(i=>({label:i.getAttribute('aria-label').slice(7),value:Number(i.value),max:Number(i.max)}))`)
 const enter=async(index,value)=>{await cdp.eval(`(()=>{const i=document.querySelectorAll('input[aria-label^="Anzahl "]')[${index}];i.focus();i.select()})()`);await cdp.send('Input.insertText',{text:String(value)});await sleep(80)}
 // Disable optional remote image generation through the normal visible control.
 await cdp.eval(`(()=>{const l=[...document.querySelectorAll('label')].find(l=>l.textContent.includes('Bild aktivieren'));const c=l.querySelector('input');if(c.checked)c.click()})()`)
 await click('Mehrere DIN-A4-Seiten')
 save('running')
 const plan=topicId?MATH_TOPIC_ROUTES.filter(t=>t.id===topicId):[...MATH_TOPIC_ROUTES,...[4,2,3,1].map(grade=>MATH_TOPIC_ROUTES.find(t=>t.grade===grade))]
 assert(plan.length,'Unknown topic')
 for(let n=0;n<plan.length;n++){
  const topic=plan[n]
  await select('klasse',`${topic.grade}. Klasse`)
  await select('thema',topic.title)
  assert.equal(await cdp.eval("!!document.getElementById('arbeitsblatt-print-area')"),false,'Topic change must clear stale worksheet')
  let counts=await quantities()
  assert(counts.length>0,`No selected types ${topic.id}: ${await cdp.eval("JSON.stringify([...document.querySelectorAll('button')].map(b=>b.textContent))")}`)
  assert.deepEqual(counts.map(c=>c.label).sort(),getTopicConfig(topic.grade,topic.title).defaultTaskTypes.map(k=>MATHE_KEY_TO_LABEL[k]||k).sort(),`${topic.id}: all default selections must survive`)
  // A class/topic change must remove the old quantities and expose valid defaults.
  counts.forEach(c=>assert(c.value>=1&&c.value<=c.max))
  const requested=fixedCount || [1,6,24][n%3]
  for(let i=0;i<counts.length;i++)await enter(i,requested)
  counts=await quantities()
  counts.forEach(c=>assert.equal(c.value,Math.min(requested,c.max)))
  const expected=generateUniversalMathArbeitsblatt({grade:topic.grade,thema:topic.title,selectedTaskTypes:counts.map(c=>c.label),taskCounts:Object.fromEntries(counts.map(c=>[c.label,c.value])),tasksPerLevel:3})
  await click('Arbeitsblatt generieren')
  let state
  for(let i=0;i<100;i++){
   state=await cdp.eval(`(()=>{const a=document.getElementById('arbeitsblatt-print-area');if(!a)return null;return {ready:a.dataset.mathPrintReady,errors:a.dataset.mathLayoutErrors,view:a.dataset.mathActiveView,blocks:[...a.querySelectorAll('[data-math-view="student"] .task-block')].map(b=>({id:b.dataset.taskId,count:Number(b.dataset.taskItemCount),header:b.querySelector('[data-task-header]')?.textContent})),text:a.textContent}})()`)
   if(state?.ready==='true')break
   await sleep(100)
  }
  assert.equal(state?.ready,'true',`${topic.id}: ${state?.errors}`)
  const totals=new Map()
  for(const block of state.blocks)totals.set(block.id,(totals.get(block.id)||0)+block.count)
  assert.equal(totals.size,expected.tasks.length,`${topic.id}: section count`)
  for(const task of expected.tasks){assert.equal(totals.get(String(task.id)),task.items.length,`${topic.id}: ${task.title}`);assert(state.blocks.some(b=>b.id===String(task.id)&&b.header.includes(task.title)),`${topic.id}: expected ${task.title}, actual ${JSON.stringify(state.blocks)}`)}
  assert(!/undefined|NaN|\[object Object\]/.test(state.text))
  if(args.includes('--pdf')){
   const metrics=await cdp.eval(`(()=>{const blocks=[...document.querySelectorAll('[data-math-view="student"] .task-block')];return blocks.map(b=>({id:b.dataset.taskId,header:b.querySelector('[data-task-header]')?.textContent,fields:[...b.querySelectorAll('.border-dashed,rect[stroke-dasharray]')].map(e=>{const r=e.getBoundingClientRect();return {width:r.width,height:r.height,tag:e.tagName}})}))})()`)
   fs.writeFileSync(path.join(out,'writing-fields.json'),JSON.stringify(metrics,null,2))
   const printed=await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false})
   fs.writeFileSync(path.join(out,`${topic.id}-student.pdf`),Buffer.from(printed.data,'base64'))
  }
  await click('Lösungsblatt')
  assert.equal(await cdp.eval("document.getElementById('arbeitsblatt-print-area').dataset.mathActiveView"),'solution')
  if(args.includes('--pdf')){
   for(let i=0;i<100;i++){if(await cdp.eval("document.getElementById('arbeitsblatt-print-area').dataset.mathPrintReady==='true'"))break;await sleep(100)}
   const printed=await cdp.send('Page.printToPDF',{printBackground:true,preferCSSPageSize:true,displayHeaderFooter:false})
   fs.writeFileSync(path.join(out,`${topic.id}-solution.pdf`),Buffer.from(printed.data,'base64'))
  }
  await click('Schülerblatt (Standard)')
  assert.equal(await cdp.eval("document.getElementById('arbeitsblatt-print-area').dataset.mathActiveView"),'student')
  results.push({topic:topic.id,requested,selected:counts,items:[...totals.values()].reduce((a,b)=>a+b,0),passed:true})
  save('running')
  if((n+1)%10===0)console.log(`Teacher flows ${n+1}/${plan.length} passed`)
 }
 // The actual print button must call the browser print entry point when ready.
 await cdp.eval('window.__teacherPrintCalls=0;window.print=()=>{window.__teacherPrintCalls++}')
 await click('Schülerblatt drucken / PDF')
 assert.equal(await cdp.eval('window.__teacherPrintCalls'),1)
 // Invalid quantities and removing the last selection must be guarded.
 for(const value of [0,-1,1.5,100]){const before=(await quantities())[0];await enter(0,value);const after=(await quantities())[0];assert.equal(after.value,value===100?after.max:before.value,`Invalid quantity ${value}`)}
 while((await quantities()).length>1){const first=(await quantities())[0];await click('✓'+first.label)}
 const last=(await quantities())[0];await click('✓'+last.label)
 assert.equal((await quantities()).length,1,'Last selected type must remain active')
 save('passed')
 console.log(`PASS: ${results.length} normal teacher flows; print entry point, invalid quantities and last selection guarded`)
} catch(error){save('failed',error.stack);throw error
} finally {ws?.close();chrome.kill()}
