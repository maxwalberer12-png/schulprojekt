import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {spawn,spawnSync} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
const out=path.resolve(process.env.MOTION_EVIDENCE||'scratch/site-motion'),sleep=ms=>new Promise(r=>setTimeout(r,ms));fs.mkdirSync(out,{recursive:true})
const results={checks:[],samples:[],status:'running'};let chrome,ws,cdp
const save=()=>fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2))
async function wait(e){for(let i=0;i<200;i++){if(await cdp.eval(e))return;await sleep(50)}throw Error('Timeout '+e)}
async function check(label,e){assert(await cdp.eval(e),label);results.checks.push(label)}
async function nav(route){const old=await cdp.eval('performance.timeOrigin');await cdp.send('Page.navigate',{url:getAuditBaseUrl()+route});await wait(`performance.timeOrigin!==${old}&&document.readyState==='complete'&&location.pathname===${JSON.stringify(route)}`)}
async function shot(name){await cdp.eval('document.fonts.ready.then(()=>true)');const {data}=await cdp.send('Page.captureScreenshot',{format:'png'});fs.writeFileSync(path.join(out,name+'.png'),Buffer.from(data,'base64'))}
try{
 await ensureServerRunning();const port=await getFreePort(11800);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${path.join(out,'chrome-'+Date.now())}`,'--no-first-run','--no-default-browser-check','--no-sandbox','about:blank'],{stdio:'ignore'})
 let target;for(let i=0;i<150;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(target)break;await sleep(100)}
 ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});cdp=new CDPClient(ws);await cdp.send('Page.enable');await cdp.send('Runtime.enable')
 for(const width of [1440,390]){
 await cdp.send('Emulation.setDeviceMetricsOverride',{width,height:900,deviceScaleFactor:1,mobile:width<700});await nav('/');
 await wait(`!!document.querySelector('[data-site-motion]')`)
 await check(width+' SSR hero visible',`getComputedStyle(document.querySelector('h1')).opacity==='1'`)
 await wait(`!!document.querySelector('[data-reveal="pending"]')`)
 await check(width+' no global scroll styling',`getComputedStyle(document.documentElement).scrollBehavior==='auto'&&document.documentElement.style.cssText===''`)
 await cdp.eval(`window.scrollCalls=[];window.originalScrollTo=window.scrollTo;window.scrollTo=function(...args){scrollCalls.push(args);return originalScrollTo.apply(this,args)};window.nativeLinkResults=[];document.addEventListener('click',window.auditLink=function(e){nativeLinkResults.push(!e.defaultPrevented);e.preventDefault()});for(const options of [{ctrlKey:true},{metaKey:true},{shiftKey:true},{altKey:true}])document.querySelector('a[href="#so-funktioniert-es"]').dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,...options}));for(const selector of ['a[href="/beispiele"]','.hero a.button'])document.querySelector(selector).dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));document.removeEventListener('click',auditLink)`)
 await sleep(60);await check(width+' modifiers and route links not intercepted',`nativeLinkResults.length===6&&nativeLinkResults.every(Boolean)&&scrollCalls.length===0`);await cdp.eval('window.scrollTo=originalScrollTo')
 await cdp.eval(`window.motionTarget=document.querySelector('[data-reveal="pending"]');motionTarget.scrollIntoView({block:'center',behavior:'instant'})`)
 await wait(`motionTarget.dataset.reveal==='revealed'`);await sleep(110)
 const sample=await cdp.eval(`({opacity:+getComputedStyle(motionTarget).opacity,transform:getComputedStyle(motionTarget).transform})`);results.samples.push({width,...sample});assert(sample.opacity>0&&sample.opacity<1,'real mid-animation opacity');assert.notEqual(sample.transform,'none');
 await sleep(800);await check(width+' settled',`getComputedStyle(motionTarget).opacity==='1'&&getComputedStyle(motionTarget).transform==='none'`);await shot('reveal-'+width)
 await cdp.eval('scrollTo(0,0)');await sleep(50);await cdp.eval(`motionTarget.scrollIntoView({behavior:'instant'})`);await check(width+' one-time',`getComputedStyle(motionTarget).opacity==='1'&&motionTarget.getAnimations().length===0`)
 await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await sleep(80);await check(width+' runtime reduced visible',`!document.querySelector('[data-reveal="pending"]')&&[...document.querySelectorAll('[data-reveal]')].every(e=>getComputedStyle(e).opacity==='1'&&getComputedStyle(e).transform==='none')`)
 await cdp.send('Emulation.setEmulatedMedia',{features:[]});await sleep(80);await cdp.eval(`motionTarget.scrollIntoView({behavior:'instant'})`);await check(width+' reenable does not replay',`getComputedStyle(motionTarget).opacity==='1'&&motionTarget.getAnimations().length===0`)
 await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
 await nav('/');await wait(`!!document.querySelector('[data-site-motion]')`);await check(width+' reduced initial no hidden',`!document.querySelector('[data-reveal="pending"]')`)
 await cdp.eval(`document.querySelector('a[href="#so-funktioniert-es"]').click()`);await wait(`location.hash==='#so-funktioniert-es'`);await check(width+' native anchor URL and margin',`document.getElementById('so-funktioniert-es').getBoundingClientRect().top>=0&&document.getElementById('so-funktioniert-es').getBoundingClientRect().top<100`)
 await cdp.eval('history.back()');await wait(`location.hash===''`)
 await cdp.eval(`document.querySelector('.skip').click()`);await wait(`location.hash==='#inhalt'`);await check(width+' native skip focus',`document.activeElement===document.querySelector('main')`)
 await check(width+' no overflow',`document.documentElement.scrollWidth<=innerWidth`)
 await cdp.send('Emulation.setEmulatedMedia',{features:[]});await nav('/');await wait(`!!document.querySelector('[data-reveal="pending"]')`)
 await cdp.eval(`document.querySelector('a[href="#so-funktioniert-es"]').focus()`)
 await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,nativeVirtualKeyCode:13,text:'\r'});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13})
 await wait(`location.hash==='#so-funktioniert-es'`);await sleep(100)
 const scrollSample=await cdp.eval(`({y:scrollY,end:document.getElementById('so-funktioniert-es').getBoundingClientRect().top+scrollY-28})`);results.samples.push({width,scrollSample});assert(scrollSample.y>0&&scrollSample.y<scrollSample.end-2,'keyboard anchor actually scrolls smoothly');results.checks.push(width+' keyboard smooth native anchor')
 await sleep(1100)
 await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await check(width+' native anchor tab sequence',`!!document.activeElement.closest('.product-story')`)
 await cdp.eval('history.back()');await wait(`location.hash===''`);await cdp.eval('history.forward()');await wait(`location.hash==='#so-funktioniert-es'`);results.checks.push(width+' native forward history');await sleep(200)
 await nav('/');await wait(`!!document.querySelector('[data-reveal="pending"]')`)
 await cdp.send('Emulation.setEmulatedMedia',{media:'print'});await check(width+' print visible',`[...document.querySelectorAll('[data-reveal]')].every(e=>getComputedStyle(e).opacity==='1'&&getComputedStyle(e).transform==='none')`);await cdp.send('Emulation.setEmulatedMedia',{media:'screen'})
 }
 await nav('/login');await check('auth no motion island or reveals',`!document.querySelector('[data-site-motion],[data-reveal]')`)
 await nav('/datenschutz');await check('legal calm',`!document.querySelector('[data-site-motion],[data-reveal]')`)
 const unsupported=await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:'window.IntersectionObserver=undefined'});await nav('/');await wait(`!!document.querySelector('[data-site-motion]')`);await sleep(200);await check('unsupported IO visible',`!document.querySelector('[data-reveal="pending"]')`);await cdp.send('Page.removeScriptToEvaluateOnNewDocument',{identifier:unsupported.identifier})
 const broken=await cdp.send('Page.addScriptToEvaluateOnNewDocument',{source:'window.IntersectionObserver=class {constructor(){throw Error("IO unavailable")}}'});await nav('/');await sleep(300);await check('IO constructor failure visible',`!document.querySelector('[data-reveal="pending"]')`);await cdp.send('Page.removeScriptToEvaluateOnNewDocument',{identifier:broken.identifier})
 await cdp.send('Emulation.setScriptExecutionDisabled',{value:true});await nav('/');await check('no JS content visible',`getComputedStyle(document.querySelector('h1')).opacity==='1'&&!document.querySelector('[data-reveal="pending"]')`);await cdp.send('Emulation.setScriptExecutionDisabled',{value:false})
 const previous=await cdp.eval('performance.timeOrigin');await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'});await wait(`performance.timeOrigin!==${previous}&&document.readyState==='complete'&&(location.pathname==='/login'||location.pathname==='/dashboard/tool/aufgaben-differenziert')`);await check('generator/production guard no public motion',`!document.querySelector('[data-site-motion],[data-reveal]')`)
 if(await cdp.eval(`location.pathname.startsWith('/dashboard')`)){await wait(`!!document.querySelector('[data-topic-trigger]')`);await check('real generator shell present and unstyled by site',`!document.querySelector('.site-root')&&getComputedStyle(document.documentElement).scrollBehavior==='auto'`)}
 results.status='passed';console.log('PASS motion: '+results.checks.length+' checks; '+out)
}catch(e){results.status='failed';results.failure=e.stack;throw e}finally{save();ws?.close();if(chrome?.pid){spawnSync('taskkill',['/PID',String(chrome.pid),'/T','/F'],{stdio:'ignore'});chrome.kill()}}
