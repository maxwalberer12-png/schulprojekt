import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createRequire} from 'node:module'
import {CDPClient,getFreePort,ensureServerRunning,CHROME_PATH,getAuditBaseUrl} from './export_audit_topic.mjs'
export async function main(){
 const out=path.resolve('scratch/local-language-049');fs.mkdirSync(out,{recursive:true});const results=[];let ws,chrome
 const write=(f,x)=>fs.writeFileSync(path.join(out,f),JSON.stringify(x,null,2));write('latest-attempt.json',{status:'running'})
 try{
  const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,f)
  const {getLocalLanguageTopics,LOCAL_TYPE_LABELS}=require('../lib/generators/englisch/localLanguageGenerator.ts')
  await ensureServerRunning();const port=await getFreePort(9800),sleep=ms=>new Promise(r=>setTimeout(r,ms))
  chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
  let target;for(let i=0;i<100;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(target)break;await sleep(100)}assert(target)
  ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws),api=[],exceptions=[]
  ws.addEventListener('message',e=>{const x=JSON.parse(String(e.data));if(x.method==='Network.requestWillBeSent'&&/\/api\/generate/.test(x.params.request.url))api.push(x.params.request.url);if(x.method==='Runtime.exceptionThrown')exceptions.push(x.params.exceptionDetails)})
  await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Network.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
  const wait=async expr=>{for(let i=0;i<200;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout '+expr+' '+await cdp.eval('document.body.innerText.slice(-3000)'))}
  const select=async(id,value)=>{assert(await cdp.eval(`(()=>{const e=document.getElementById(${JSON.stringify(id)});if(![...e.options].some(o=>o.value===${JSON.stringify(value)}))return false;Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('change',{bubbles:true}));return true})()`),'Available selection '+value);await sleep(500)}
  await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'});await wait(`(()=>{const e=document.querySelector('#fach');return e&&Object.keys(e).some(k=>k.startsWith('__reactProps$')&&typeof e[k]?.onChange==='function')})()`)
  await cdp.send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0})
  for(const subject of ['Englisch','Deutsch'])for(const grade of subject==='Englisch'?[3,4]:[2,3,4]){
   await select('fach',subject);await select('klasse',`${grade}. Klasse`)
   if(subject==='Englisch')assert.deepEqual(await cdp.eval(`[...document.querySelector('#klasse').options].filter(o=>o.value).map(o=>o.value)`),['3. Klasse','4. Klasse'])
   for(const topic of getLocalLanguageTopics(subject,grade)){
    await select('thema',topic.label)
    for(const types of [...topic.types.map(t=>[t]),topic.types]){
     const labels=types.map(t=>LOCAL_TYPE_LABELS[t])
     for(const label of labels){await cdp.eval(`(()=>{const b=[...document.querySelectorAll('[data-primary-decision-group="3"] button')].find(b=>b.textContent.trim()==='+ '+${JSON.stringify(label)});b?.click()})()`);await sleep(120)}
     for(let i=0;i<4;i++){const changed=await cdp.eval(`(()=>{const b=[...document.querySelectorAll('[data-primary-decision-group="3"] button[title="Klicken zum Abwählen"]')].find(b=>!${JSON.stringify(labels)}.includes(b.lastElementChild?.textContent));if(b){b.click();return true}return false})()`);if(!changed)break;await sleep(120)}
     await sleep(400)
     if(!await cdp.eval(`!!document.querySelector('#arbeitsblatt-print-area')`)){assert(await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Arbeitsblatt generieren');if(b&&!b.disabled){b.click();return true}return false})()`))}
     const states=[]
     for(const count of [1,6,2]){
      for(let i=0;i<6;i++){const changed=await cdp.eval(`(()=>{let changed=false;for(const p of document.querySelectorAll('.generator-settings button[title^="1 Aufgabe mehr"]')){const n=Number(p.previousElementSibling.textContent),b=n<${count}?p:n>${count}?p.parentElement.querySelector('button[title^="1 Aufgabe weniger"]'):null;if(b&&!b.disabled){b.click();changed=true}}return changed})()`);if(!changed)break;await sleep(130)}
      const expr=`(()=>{const m=new Map();for(const e of document.querySelectorAll('[data-math-view="student"] .task-block'))m.set(e.dataset.taskType,(m.get(e.dataset.taskType)||0)+Number(e.dataset.taskItemCount));return [...m].map(([type,count])=>({type,count}))})()`
      await wait(`(${expr}).length===${types.length}&&(${expr}).every(e=>e.count===${count})`);const state=await cdp.eval(expr);assert.deepEqual([...state].sort((a,b)=>a.type.localeCompare(b.type)),types.map(type=>({type,count})).sort((a,b)=>a.type.localeCompare(b.type)));states.push(state)
     }
     results.push({subject,grade,topic:topic.id,types,states});write('results.json',results)
    }
   }
  }
  fs.writeFileSync(path.join(out,'selection.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
  assert.equal(results.length,31);assert.deepEqual(api,[]);assert.deepEqual(exceptions,[])
  await select('fach','Deutsch');await select('klasse','1. Klasse');await wait(`!!document.querySelector('#arbeitsblatt-print-area')`)
  await select('fach','Mathematik');await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
  const summary={status:'passed',selections:results.length,quantityStates:results.reduce((s,r)=>s+r.states.length,0),offline:true,generationApiRequests:api.length};write('latest-attempt.json',summary);console.log('PASS '+JSON.stringify(summary))
 }catch(e){write('latest-attempt.json',{status:'failed',error:String(e),selections:results.length});throw e}finally{ws?.close();chrome?.kill()}
}
