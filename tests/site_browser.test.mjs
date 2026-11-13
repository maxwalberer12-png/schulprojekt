import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import {spawn,spawnSync} from 'node:child_process'
import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
const sleep=ms=>new Promise(r=>setTimeout(r,ms)),out=path.resolve('scratch/site-qa')
fs.mkdirSync(out,{recursive:true})
const results={started:new Date().toISOString(),checks:[],screenshots:[],errors:[],authRequests:[],status:'running'}
let chrome,ws,cdp
const write=()=>fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2))
write()
async function wait(expression,label){for(let i=0;i<240;i++){if(await cdp.eval(expression))return;await sleep(100)}throw Error('Timeout: '+label)}
async function navigate(route){
 const previousOrigin=await cdp.eval('performance.timeOrigin')
 await cdp.send('Page.navigate',{url:getAuditBaseUrl()+route})
 await wait(`performance.timeOrigin!==${previousOrigin}&&location.pathname===${JSON.stringify(route)}&&document.readyState==='complete'&&!!document.querySelector('.site-root h1')`,'new document '+route)
 if(route==='/'||route==='/beispiele')await wait(`(()=>{const image=document.querySelector('.worksheet-capture img');return image?.complete&&image.naturalWidth>0})()`,'real worksheet image '+route)
}
async function hydration(){await wait(`(()=>{let f=document.querySelector('form');return f&&Object.keys(f).some(k=>k.startsWith('__reactProps'))})()`,'React hydration')}
async function fill(id,value){await cdp.eval(`(()=>{let el=document.getElementById(${JSON.stringify(id)});Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set.call(el,${JSON.stringify(value)});el.dispatchEvent(new Event('input',{bubbles:true}))})()`)}
async function check(label,expression){assert(await cdp.eval(expression),label);results.checks.push(label);write()}
async function shot(name){await cdp.eval(`document.fonts.ready.then(()=>true)`);await sleep(120);const {data}=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});const file=path.join(out,name+'.png');fs.writeFileSync(file,Buffer.from(data,'base64'));results.screenshots.push(file)}
try{
 await ensureServerRunning();const port=await getFreePort(11500)
 const profile=path.join(out,'chrome-profile-'+Date.now())
 const browserLog=fs.openSync(path.join(out,'browser-startup.log'),'w')
 chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${profile}`,'--no-first-run','--no-default-browser-check','--no-sandbox','about:blank'],{windowsHide:true,stdio:['ignore',browserLog,browserLog]})
 fs.closeSync(browserLog)
 let target;for(let i=0;i<150;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(target)break;await sleep(100)}
 assert(target,'browser target');ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});cdp=new CDPClient(ws)
 ws.addEventListener('message',e=>{const m=JSON.parse(String(e.data));if(m.method==='Runtime.exceptionThrown')results.errors.push(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text);if(m.method==='Network.requestWillBeSent'&&/\/auth\/v1\/(signup|recover|token)/.test(m.params.request.url))results.authRequests.push({url:new URL(m.params.request.url).pathname})})
 await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Network.enable')
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
 const routes=['/','/funktionen','/beispiele','/preise','/hilfe','/kontakt','/impressum','/datenschutz','/nutzungsbedingungen','/login','/registrieren','/passwort-vergessen','/passwort-zuruecksetzen','/konto']
 for(const route of routes){
  const response=await fetch(getAuditBaseUrl()+route,{signal:AbortSignal.timeout(60000)});assert.equal(response.status,200,route)
  await navigate(route)
  await check('desktop '+route+' renders without overflow',`document.querySelectorAll('h1').length===1&&document.documentElement.scrollWidth<=innerWidth`)
  if(['/konto','/passwort-zuruecksetzen'].includes(route)){
   await wait(`!document.querySelector('.auth-card[role=status]')`,'anonymous account session check')
   await check('anonymous '+route+' cannot change account',`!document.querySelector('form')&&!!document.querySelector('.auth-card a[href="/login"]')`)
  }
  if(['/impressum','/datenschutz','/nutzungsbedingungen'].includes(route)) await check('draft '+route+' has noindex',`document.querySelector('meta[name=robots]')?.content.includes('noindex')&&document.querySelector('main').textContent.includes('ENTWURF')`)
  if(route==='/')await shot('home-desktop')
 }
 await navigate('/beispiele')
 await check('examples navigation announces current page',`document.querySelector('.desktop-nav a[aria-current="page"]')?.getAttribute('href')==='/beispiele'`)
 await wait(`document.fonts.status==='loaded'`,'self-hosted fonts')
 await check('two local font families actually loaded',`document.fonts.check('400 24px SiteSerif')&&document.fonts.check('400 16px SiteSans')&&[...document.fonts].filter(f=>f.status==='loaded').length>=2`)
 await check('font resources are local, no external font requests',`(()=>{let r=performance.getEntriesByType('resource').filter(e=>/\\.(ttf|woff2?)(\\?|$)/.test(e.name));return r.length>=2&&r.every(e=>new URL(e.name).origin===location.origin)})()`)
 await check('three distinct original PDF downloads',`new Set([...document.querySelectorAll('main a[href$=".pdf"]')].map(e=>e.getAttribute('href'))).size===3`)
 await check('public examples load only same-origin resources',`performance.getEntriesByType('resource').every(e=>new URL(e.name).origin===location.origin)`)
 const pdfLinks=await cdp.eval(`[...new Set([...document.querySelectorAll('main a[href$=".pdf"]')].map(e=>e.getAttribute('href')))]`)
 assert.equal(pdfLinks.length,3)
 for(const href of pdfLinks){const response=await fetch(getAuditBaseUrl()+href),bytes=Buffer.from(await response.arrayBuffer());assert.equal(response.status,200,href);assert.equal(bytes.subarray(0,5).toString(),'%PDF-',href);results.checks.push('valid original PDF '+href)}
 await wait(`(()=>{const b=document.querySelector('.preview-trigger');return b&&Object.keys(b).some(k=>k.startsWith('__reactProps'))})()`,'preview hydration')
 await cdp.eval(`document.querySelector('.preview-trigger').focus()`)
 await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Enter',code:'Enter',windowsVirtualKeyCode:13,text:'\r'});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Enter',code:'Enter',windowsVirtualKeyCode:13})
 await wait(`!!document.querySelector('dialog[open]')`,'keyboard dialog open')
 await check('native preview modal locks scroll and focuses close',`document.body.style.overflow==='hidden'&&document.activeElement===document.querySelector('dialog[open] button')`)
 await shot('example-dialog-desktop')
 await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Tab',code:'Tab',windowsVirtualKeyCode:9});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Tab',code:'Tab',windowsVirtualKeyCode:9})
 await check('native modal keeps keyboard focus out of background',`document.activeElement===document.body||!!document.activeElement.closest('dialog[open]')`)
 await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:'Escape',code:'Escape',windowsVirtualKeyCode:27});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:'Escape',code:'Escape',windowsVirtualKeyCode:27})
 await wait(`!document.querySelector('dialog[open]')&&document.body.style.overflow===''`,'Escape closes and unlocks')
 await check('preview returns focus to original trigger',`document.activeElement===document.querySelector('.preview-trigger')`)
 await cdp.eval(`document.querySelector('.preview-trigger').click()`);await wait(`!!document.querySelector('dialog[open]')`,'reopen')
 await cdp.send('Input.dispatchMouseEvent',{type:'mousePressed',x:2,y:2,button:'left',clickCount:1});await cdp.send('Input.dispatchMouseEvent',{type:'mouseReleased',x:2,y:2,button:'left',clickCount:1})
 await wait(`!document.querySelector('dialog[open]')&&document.body.style.overflow===''`,'backdrop close')
 results.checks.push('preview backdrop closes and restores scroll')
 for(const size of [{width:1280,height:800},{width:360,height:800}]){
  await cdp.send('Emulation.setDeviceMetricsOverride',{...size,deviceScaleFactor:1,mobile:size.width<760})
  for(const route of routes){await navigate(route);await check(size.width+' '+route+' one title and no overflow',`document.querySelectorAll('h1').length===1&&document.documentElement.scrollWidth<=innerWidth`);await check(size.width+' '+route+' accessible control targets',`[...document.querySelectorAll('.site-root a:not(.skip),.site-root button,.site-root input,.site-root summary')].filter(e=>e.getClientRects().length&&getComputedStyle(e).visibility!=='hidden').every(e=>{const r=e.getBoundingClientRect();return r.width>=43.9&&r.height>=43.9})`);await shot('page-'+(route.slice(1)||'home')+'-'+size.width)}
 }
 await cdp.send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]});await navigate('/')
 await check('reduced motion removes button transition',`getComputedStyle(document.querySelector('.button')).transitionDuration==='0s'`)
 await cdp.send('Emulation.setEmulatedMedia',{features:[]})
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false})
 await navigate('/');await cdp.eval(`document.querySelector('.product-story').scrollIntoView()`);await shot('product-story-desktop')
 await navigate('/login');await shot('login-desktop')
 await navigate('/registrieren');await shot('register-desktop')
 await navigate('/beispiele');await shot('examples-desktop')
 for(const route of ['/','/funktionen','/beispiele','/preise','/hilfe','/kontakt','/impressum','/datenschutz','/nutzungsbedingungen','/login','/registrieren','/passwort-vergessen','/passwort-zuruecksetzen','/konto']){
  await navigate(route);await cdp.eval(`document.fonts.ready.then(()=>true)`);await sleep(100)
  const metrics=await cdp.send('Page.getLayoutMetrics'),size=metrics.cssContentSize
  const {data}=await cdp.send('Page.captureScreenshot',{format:'png',captureBeyondViewport:true,clip:{x:0,y:0,width:size.width,height:size.height,scale:1}})
  const file=path.join(out,'full-'+(route.slice(1)||'home')+'-desktop.png');fs.writeFileSync(file,Buffer.from(data,'base64'));results.screenshots.push(file)
 }
 await navigate('/registrieren');await hydration()
 await fill('site-password','short')
 await check('new password minimum is enforced by browser',`document.querySelector('#site-password').minLength===8`)
 await fill('site-email','teacher@example.test');await fill('site-password','long-password');await fill('site-confirmation','different-password');await fill('site-pilot','invalid')
 await cdp.eval(`document.querySelector('button[type=submit]').click()`)
 await wait(`document.querySelector('[role=alert]')?.textContent.includes('überein')`,'password mismatch')
 results.checks.push('signup confirmation mismatch rejected locally')
 await check('local validation error receives keyboard focus',`document.activeElement===document.querySelector('[role=alert]')`)
 await fill('site-confirmation','long-password');await cdp.eval(`document.querySelector('button[type=submit]').click()`)
 await wait(`document.querySelector('[role=alert]')?.textContent.includes('Schul-Zugangscode')`,'pilot code')
 results.checks.push('invalid pilot code rejected locally')
 assert.equal(results.authRequests.length,0,'No live signup, reset or login requests during validation')
 await cdp.eval(`document.querySelector('[aria-label="Passwörter anzeigen"]').click()`)
 await check('accessible password visibility control',`document.querySelector('#site-password').type==='text'&&document.querySelector('[aria-label="Passwörter verbergen"]').getAttribute('aria-pressed')==='true'`)
 await shot('register-validation-desktop')
 await navigate('/login');await hydration();await cdp.eval(`document.querySelector('button[type=submit]').click()`)
 await check('native required validation blocks empty login',`!document.querySelector('form').checkValidity()&&document.querySelector('#site-email').matches(':invalid')`)
 // Explicit simulated browser network failure. The blocked request cannot reach Supabase/send mail.
 await navigate('/passwort-vergessen');await hydration();await fill('site-email','teacher@example.test')
 await cdp.send('Network.setBlockedURLs',{urls:['*supabase*','*/auth/v1/*']})
 await cdp.eval(`document.querySelector('button[type=submit]').click()`)
 await wait(`!!document.querySelector('[role=alert]')&&!document.querySelector('button[type=submit]').disabled`,'network failure feedback')
 await check('simulated offline reset: error, no success, busy cleared',`!document.querySelector('[role=status]')&&!!document.querySelector('[role=alert]')&&document.querySelector('button[type=submit]').textContent.includes('anfordern')`)
 await cdp.send('Network.setBlockedURLs',{urls:[]})
 await cdp.send('Emulation.setDeviceMetricsOverride',{width:390,height:844,deviceScaleFactor:1,mobile:true})
 for(const route of routes){await navigate(route);await check('mobile '+route+' fits viewport',`document.documentElement.scrollWidth<=innerWidth`);if(route==='/')await shot('home-mobile')}
 await navigate('/beispiele');await wait(`(()=>{const b=document.querySelector('.preview-trigger');return b&&Object.keys(b).some(k=>k.startsWith('__reactProps'))})()`,'mobile preview hydration')
 await cdp.eval(`document.querySelector('.preview-trigger').click()`);await wait(`!!document.querySelector('dialog[open]')`,'mobile preview')
 await check('mobile preview fits viewport and keeps close available',`(()=>{const d=document.querySelector('dialog[open]'),r=d.getBoundingClientRect(),b=d.querySelector('button').getBoundingClientRect();return r.left>=0&&r.right<=innerWidth&&b.top>=0&&b.bottom<=innerHeight&&b.height>=44})()`)
 await shot('example-dialog-mobile');await cdp.eval(`document.querySelector('dialog[open] button').click()`);await wait(`!document.querySelector('dialog[open]')&&document.body.style.overflow===''`,'mobile close')
 await navigate('/')
 await cdp.eval(`document.querySelector('.mobile-nav summary').focus()`)
 await check('mobile menu summary receives keyboard focus',`document.activeElement===document.querySelector('.mobile-nav summary')`)
 await cdp.send('Input.dispatchKeyEvent',{type:'keyDown',key:' ',code:'Space',windowsVirtualKeyCode:32,text:' '});await cdp.send('Input.dispatchKeyEvent',{type:'keyUp',key:' ',code:'Space',windowsVirtualKeyCode:32})
 await wait(`document.querySelector('.mobile-nav').open`,'native summary keyboard activation')
 await check('mobile menu opens using keyboard',`document.querySelector('.mobile-nav').open`)
 await shot('menu-mobile')
 const menuOrigin=await cdp.eval('performance.timeOrigin')
 await cdp.eval(`document.querySelector('.mobile-nav a[href="/beispiele"]').click()`)
 await wait(`performance.timeOrigin!==${menuOrigin}&&location.pathname==='/beispiele'&&document.querySelector('h1')?.textContent.includes('eigenen Blatt')`,'menu navigation')
 results.checks.push('mobile menu link navigates to examples')
 const callback=await fetch(getAuditBaseUrl()+'/auth/callback?next=https://evil.example',{redirect:'manual'});const callbackTarget=new URL(callback.headers.get('location'),getAuditBaseUrl());assert.equal(callbackTarget.pathname,'/login');assert.equal(callbackTarget.origin,new URL(getAuditBaseUrl()).origin);results.checks.push('live callback invalid link returns same-origin login')
 const generatorOrigin=await cdp.eval('performance.timeOrigin')
 await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'})
 if(process.env.QA_EXPECT_PRODUCTION_GUARD==='true'){
  await wait(`performance.timeOrigin!==${generatorOrigin}&&location.pathname==='/login'&&!!document.querySelector('.site-root')`,'unchanged production login guard')
  await check('production direct generator retains anonymous login restriction',`location.pathname==='/login'&&!document.querySelector('[data-topic-trigger]')`)
  await shot('generator-production-guard')
 }else{
  await wait(`performance.timeOrigin!==${generatorOrigin}&&location.pathname==='/dashboard/tool/aufgaben-differenziert'&&!!document.querySelector('[data-topic-trigger]')`,'unchanged direct generator access')
  await check('direct generator retains existing shell without site frame',`!document.querySelector('.site-root')&&!!document.querySelector('[data-topic-trigger]')`)
  await shot('generator-unchanged-mobile')
 }
 assert.deepEqual(results.errors,[],'No uncaught browser exceptions')
 results.status='passed';results.finished=new Date().toISOString();write();console.log('PASS site browser: '+results.checks.length+' checks; screenshots and results: scratch/site-qa')
}catch(e){results.status='failed';results.failure=e.stack;write();throw e}
finally{ws?.close();if(chrome?.pid){if(process.platform==='win32')spawnSync(path.join(process.env.SystemRoot||'C:/Windows','System32/taskkill.exe'),['/PID',String(chrome.pid),'/T','/F'],{windowsHide:true,stdio:'ignore'});chrome.kill()}}
