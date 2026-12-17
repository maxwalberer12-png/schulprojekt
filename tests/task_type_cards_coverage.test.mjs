import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {spawn} from 'node:child_process';import {CDPClient,CHROME_PATH,getFreePort,ensureServerRunning,getAuditBaseUrl} from '../scripts/export_audit_topic.mjs'
let chrome,ws;const sleep=ms=>new Promise(r=>setTimeout(r,ms));const out=path.resolve('scratch/task-type-cards');fs.mkdirSync(out,{recursive:true})
try{await ensureServerRunning();const port=await getFreePort(10210);chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'});let t;for(let i=0;i<80;i++){try{t=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(t)break;await sleep(100)}assert(t);ws=new WebSocket(t.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws);const errors=[];ws.addEventListener('message',e=>{const m=JSON.parse(String(e.data));if(m.method==='Runtime.exceptionThrown')errors.push(m.params.exceptionDetails);if(m.method==='Runtime.consoleAPICalled'&&m.params.type==='error')errors.push(m.params.args.map(a=>a.value||a.description).join(' '))});await cdp.send('Page.enable');await cdp.send('Runtime.enable');await cdp.send('Emulation.setDeviceMetricsOverride',{width:1440,height:1000,deviceScaleFactor:1,mobile:false});await cdp.send('Page.navigate',{url:getAuditBaseUrl()+'/dashboard/tool/aufgaben-differenziert'});
const wait=async e=>{for(let i=0;i<120;i++){if(await cdp.eval(`Boolean(${e})`))return;await sleep(100)}throw Error('Timeout '+e)};await wait(`document.querySelectorAll('[data-task-type-card]').length===6`);await sleep(600);
assert.equal(await cdp.eval(`document.querySelector('[data-task-type-card^="Zerlegungen untersuchen"]') === null`),true,'Legacy block must be hidden on new sheets');
const shot=async n=>fs.writeFileSync(path.join(out,n+'.png'),Buffer.from((await cdp.send('Page.captureScreenshot',{format:'png'})).data,'base64'));
const geometry=()=>cdp.eval(`(()=>{const cards=[...document.querySelectorAll('[data-task-type-card]')];return cards.map(c=>({width:c.getBoundingClientRect().width,height:c.getBoundingClientRect().height,left:c.getBoundingClientRect().left,top:c.getBoundingClientRect().top,overflow:c.scrollWidth>c.clientWidth+1}))})()`);

const report=[];
const change=async(id,value)=>{await cdp.eval(`(()=>{const s=document.getElementById(${JSON.stringify(id)});s.value=${JSON.stringify(value)};s.dispatchEvent(new Event('change',{bubbles:true}))})()`);await sleep(100)};
for(let grade=1;grade<=4;grade++) {
 await change('klasse',`${grade}. Klasse`);
 const topics=await cdp.eval(`[...document.querySelector('#thema').options].map(o=>o.value).filter(Boolean)`);
 assert(topics.length>0);
 for(let i=0;i<topics.length;i++) {
  await change('thema',topics[i]);
  await wait(`document.querySelectorAll('[data-task-type-card]').length>0 && [...document.querySelectorAll('.task-type-card-art')].every(e=>e.dataset.fitted==='true')`);
  const cards=await cdp.eval(`(()=>{return [...document.querySelectorAll('[data-task-type-card]')].map(c=>{const a=c.querySelector('.task-type-card-art'),p=c.querySelector('.task-type-card-preview').getBoundingClientRect();const rs=[...a.querySelectorAll('svg,input,canvas,img')].filter(n=>n.getClientRects().length).map(n=>n.getBoundingClientRect());a.querySelectorAll('*').forEach(n=>{const s=getComputedStyle(n);if(!n.textContent.trim()&&!n.closest('svg')&&parseFloat(s.borderWidth)>0&&n.getClientRects().length)rs.push(n.getBoundingClientRect())});const w=document.createTreeWalker(a,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){if(!n.textContent.trim()||n.parentElement.closest('svg'))continue;const r=document.createRange();r.selectNodeContents(n);rs.push(...r.getClientRects())}const visible=rs.filter(r=>r.width&&r.height);return {type:c.dataset.taskTypeCard,nonempty:visible.length>0,fitted:a.dataset.fitted,clipped:visible.some(r=>r.left<p.left+2||r.right>p.right-2||r.top<p.top+2||r.bottom>p.bottom-2),overflow:c.scrollWidth>c.clientWidth+1}})})()`);
  assert(cards.every(c=>c.nonempty&&c.fitted==='true'&&!c.clipped&&!c.overflow),`${grade}/${topics[i]}: ${JSON.stringify(cards)}`);
  if ((grade === 1 && i < 14) || (grade === 2 && i < 15) || (grade === 3 && i < 15) || (grade === 4 && i < 14)) {
    const g2Map = [
      [/Hunderterraum/i, 9], [/Zahlenfolgen/i, 3], [/Einmaleins.*Multiplikation/i, 0], [/Teilen.*Division/i, 0],
      [/Halbschriftlich/i, 4], [/Kleines 1×1/i, 5], [/Division.*Rest/i, 3], [/Geld mit Komma/i, 3],
      [/Längen messen/i, 3], [/Uhrzeit, Zeitspannen/i, 4], [/Körperformen/i, 3], [/Flächen und Randlängen/i, 0],
      [/Daten, Häufigkeiten/i, 3], [/Sachaufgaben/i, 1], [/Zahlenrätsel/i, 2],
    ];
    const g3Map = [
      [/Orientierung im ZR 1\.000/i, 9], [/Halbschriftliche Addition/i, 4], [/Schriftliche Addition/i, 4],
      [/Einmaleins.*Multiplikation/i, 0], [/Teilen.*Division/i, 0], [/Multiplikation & Division/i, 3],
      [/Geometrie: Körpernetze/i, 4], [/Größen: Längen/i, 4], [/Größen: Gewichte/i, 4],
      [/Größen: Hohlmaße/i, 2], [/Größen: Zeit/i, 2], [/Größen: Geld/i, 1],
      [/Daten, Diagramme/i, 3], [/Sachaufgaben im ZR 1\.000/i, 1], [/Zahlenrätsel/i, 2],
    ];
    const g4Map = [
      [/Orientierung im ZR bis 1\.000\.000/i, 3], [/Schriftliche Addition & Subtraktion/i, 3],
      [/Einmaleins.*Multiplikation/i, 0], [/Teilen.*Division/i, 0],
      [/Schriftliche Multiplikation/i, 1], [/Schriftliche Division/i, 1],
      [/Flächeninhalt & Umfang/i, 2], [/Körperformen & Raumvorstellung/i, 1],
      [/Große Längeneinheiten/i, 3], [/Gewichte & Bruchteile/i, 3],
      [/Hohlmaße & gemischte/i, 1], [/Daten, Tabellen/i, 1],
      [/Komplexe mehrschrittige Sachaufgaben/i, 1], [/Zahlenrätsel/i, 2],
    ];
    const expected = grade === 1
      ? [6, 4, 3, 5, 3, 4, 1, 2, 2, 4, 3, 3, 3, 3][i]
      : grade === 2
      ? (g2Map.find(([re]) => re.test(topics[i]))?.[1] ?? 0)
      : grade === 3
      ? (g3Map.find(([re]) => re.test(topics[i]))?.[1] ?? 0)
      : (g4Map.find(([re]) => re.test(topics[i]))?.[1] ?? 0);
    for (let j = 0; j < cards.length; j++) {
      const selector = `document.querySelectorAll('[data-task-type-card]')[${j}]`;
      await cdp.eval(`${selector}.querySelector('.task-type-card-select').click()`);
      await wait(`${selector}.dataset.selected === "true"`);
      assert.equal(await cdp.eval(`${selector}.querySelectorAll('[data-demand-quantity]').length`),
        j < expected ? 3 : 0, topics[i] + ' / ' + cards[j].type);
      if(j < expected){
        await cdp.eval(`${selector}.querySelector('[data-task-demand-controls] summary').click()`);
        await cdp.eval(`${selector}.querySelector('[data-short-practice]').click()`);
        const area = "document.querySelector('#arbeitsblatt-print-area')";
        await wait(`${area}?.dataset.mathPrintReady==='true' && ${area}.querySelectorAll('[data-math-view=student] [data-demand-level]').length===5`);
        for(const view of ['student','solution']){
          const rows=await cdp.eval(`[...${area}.querySelectorAll('[data-math-view=${view}]')].map(p=>[...p.querySelectorAll('[data-demand-level]')].map(x=>x.dataset.demandLevel))`);
          assert.deepEqual(rows.flat(),['AB_I','AB_I','AB_I','AB_I','AB_II']);
          if(rows.length!==1)console.log('Multiple pages',topics[i],cards[j].type,view,rows.length);
        }
      }
      await cdp.eval(`${selector}.querySelector('.task-type-card-select').click()`);
      await wait(`${selector}.dataset.selected === "false"`);
    }
  }
  report.push({grade,topic:topics[i],cards});
  if(i===0||/Sachaufgaben|Geometrie|Schriftliche Multiplikation/.test(topics[i]))await shot(`coverage-${grade}-${i}`);
 }
}
assert.equal(report.length,58);
assert.equal(report.reduce((sum,t)=>sum+t.cards.length,0),212);
fs.writeFileSync(path.join(out,'coverage.json'),JSON.stringify(report,null,2));
assert.deepEqual(errors,[],'No console errors across all topics');
console.log(`PASS ${report.length} UI topics, ${report.reduce((n,t)=>n+t.cards.length,0)} miniature cards; grades 1-4; actual content fitted without clipping`);
}catch(e){console.error(e);process.exitCode=1}finally{ws?.close();chrome?.kill()}
