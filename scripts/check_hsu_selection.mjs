// TASK-040: normal UI selection and local structured output, deliberately not TASK-041/042.
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {createRequire} from 'node:module'
import {CDPClient,getFreePort,ensureServerRunning,CHROME_PATH,getAuditBaseUrl} from './export_audit_topic.mjs'
export async function main(){
 const out=path.resolve('scratch/hsu-040');fs.mkdirSync(out,{recursive:true});const results=[]
 const write=(f,x)=>fs.writeFileSync(path.join(out,f),JSON.stringify(x,null,2))
 write('latest-attempt.json',{status:'running'});let ws,chrome
 try{
  const require=createRequire(import.meta.url),ts=require('typescript');require.extensions['.ts']=(m,f)=>m._compile(ts.transpileModule(fs.readFileSync(f,'utf8'),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText,f)
  const {getHsuTopics,HSU_LABELS}=require('../lib/curriculum/sachunterricht/hsu.ts')
  await ensureServerRunning();const port=await getFreePort(9600),sleep=ms=>new Promise(r=>setTimeout(r,ms))
  chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'})
  let target;for(let i=0;i<100;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(target)break;await sleep(100)}assert(target)
  ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws),api=[],exceptions=[]
  ws.addEventListener('message',e=>{const x=JSON.parse(String(e.data));if(x.method==='Network.requestWillBeSent'&&/\/api\/generate/.test(x.params.request.url))api.push(x.params.request.url);if(x.method==='Runtime.exceptionThrown')exceptions.push(x.params.exceptionDetails)})
  await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Network.enable')
  await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:900,deviceScaleFactor:1,mobile:false})
  const wait=async expr=>{for(let i=0;i<200;i++){if(await cdp.eval(`Boolean(${expr})`))return;await sleep(100)}throw Error('Timeout '+expr+' '+await cdp.eval('document.body.innerText.slice(-2000)'))}
  const select=async(id,value)=>{await cdp.eval(`(()=>{const e=document.getElementById(${JSON.stringify(id)});Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype,'value').set.call(e,${JSON.stringify(value)});e.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(500)}
  await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
  await wait(`(()=>{const e=document.querySelector('#fach');return e&&Object.keys(e).some(k=>k.startsWith('__reactProps$')&&typeof e[k]?.onChange==='function')})()`)
  await cdp.send('Network.emulateNetworkConditions',{offline:true,latency:0,downloadThroughput:0,uploadThroughput:0})
  await select('fach','Sachunterricht (HSU)')
  for(let grade=1;grade<=4;grade++){
   await select('klasse',`${grade}. Klasse`)
   const topics=getHsuTopics(grade)
   assert.deepEqual(await cdp.eval(`[...document.querySelector('#thema').options].map(o=>o.value)`),topics.map(t=>t.label),'Only actual grade topics are visible')
   for(const topic of topics){
    await select('thema',topic.label)
    if(!await cdp.eval(`!!document.querySelector('#arbeitsblatt-print-area')`)) {
     assert(await cdp.eval(`(()=>{const b=[...document.querySelectorAll('button')].find(e=>e.textContent.trim()==='Arbeitsblatt generieren');if(!b||b.disabled)return false;b.click();return true})()`),'Actual generate action')
    }
    await wait(`!!document.querySelector('#arbeitsblatt-print-area')`)
    assert.deepEqual(await cdp.eval(`[...document.querySelectorAll('[data-primary-decision-group="3"] button[title="Klicken zum Abwählen"]')].map(b=>b.lastElementChild.textContent)`),topic.types.map(k=>HSU_LABELS[k]),'Exact visible/active HSU choices')
    const states=[]
    for(const count of [3,6,2]){
     for(let i=0;i<6;i++){
      const changed=await cdp.eval(`(()=>{const plus=document.querySelector('.generator-settings button[title^="1 Aufgabe mehr"]'),minus=document.querySelector('.generator-settings button[title^="1 Aufgabe weniger"]'),n=Number(plus.previousElementSibling.textContent),b=n<${count}?plus:n>${count}?minus:null;if(!b)return false;b.click();return true})()`);if(!changed)break;await sleep(120)
     }
     const stateExpr=`(()=>{const m=new Map();for(const e of document.querySelectorAll('[data-math-view="student"] .task-block'))m.set(e.dataset.taskType,(m.get(e.dataset.taskType)||0)+Number(e.dataset.taskItemCount));return [...m].map(([type,count])=>({type,count}))})()`
     await wait(`(${stateExpr}).length===${topic.types.length}&&(${stateExpr}).every(e=>e.count===${count})`)
     const state=await cdp.eval(stateExpr)
     assert.deepEqual(state,topic.types.map(type=>({type,count})));states.push(state)
    }
    results.push({grade,topic:topic.id,states});write('results.json',results)
   }
  }
  fs.writeFileSync(path.join(out,'selection.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'))
  assert.equal(results.length,14)
  assert.deepEqual(api,[],'No generation/image API requests even while offline')
  assert.deepEqual(exceptions,[],'No runtime exceptions')
  // Subject changes must leave the shared Math/German behavior intact.
  await select('fach','Deutsch');await wait(`!!document.querySelector('#arbeitsblatt-print-area')`)
  assert.equal(await cdp.eval(`!!document.querySelector('[data-hsu-generation-ready]')`),false)
  await select('fach','Mathematik');await wait(`document.querySelector('#arbeitsblatt-print-area')?.dataset.mathPrintReady==='true'`)
  write('latest-attempt.json',{status:'passed',topics:results.length,quantityStates:results.reduce((s,r)=>s+r.states.length,0),generationApiRequests:api.length,offline:true})
  console.log('PASS TASK-040 normal UI: 14 grade/topic selections, 42 quantity states, actual offline mode and no API requests')
 }catch(e){write('latest-attempt.json',{status:'failed',error:String(e)});throw e}
 finally{ws?.close();chrome?.kill()}
}
