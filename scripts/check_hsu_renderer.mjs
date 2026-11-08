// Isolated real renderer acceptance; not the normal app UI or TASK-042.
import fs from 'node:fs'
import path from 'node:path'
import assert from 'node:assert/strict'
import { spawn,spawnSync } from 'node:child_process'
import { pathToFileURL } from 'node:url'
import { CDPClient,getFreePort,CHROME_PATH } from './export_audit_topic.mjs'
export async function auditRendererCases(out){
 const cases=JSON.parse(fs.readFileSync(path.join(out,'cases.json'),'utf8')),port=await getFreePort(9500)
 const chrome=spawn(CHROME_PATH,['--headless=new',`--remote-debugging-port=${port}`,'--no-sandbox','about:blank'],{windowsHide:true,stdio:'ignore'});let ws
 const sleep=ms=>new Promise(r=>setTimeout(r,ms))
 fs.writeFileSync(path.join(out,'latest-attempt.json'),JSON.stringify({status:'running'}))
 try{
  let target;for(let i=0;i<100;i++){try{target=(await(await fetch(`http://127.0.0.1:${port}/json`)).json()).find(t=>t.type==='page')}catch{}if(target)break;await sleep(100)}assert(target)
  ws=new WebSocket(target.webSocketDebuggerUrl);await new Promise((r,j)=>{ws.onopen=r;ws.onerror=j});const cdp=new CDPClient(ws);await cdp.send('Page.enable')
  for(const c of cases){
   const file=path.join(out,c.id+'.html')
   fs.writeFileSync(file,`<!doctype html><meta charset="utf-8"><title>${c.id}</title><style>@page{size:A4;margin:12mm}body{margin:0;font:16px Arial;color:#111}main{width:700px;margin:0}*{box-sizing:border-box}svg{max-width:100%}</style><main>${c.html}</main>`)
   await cdp.send('Page.navigate',{url:pathToFileURL(file).href});await sleep(120)
   const geometry=await cdp.eval(`(()=>{const m=document.querySelector('main');return {count:m.querySelectorAll('[data-hsu-exercise],[data-local-exercise]').length,width:m.scrollWidth,blocks:[...m.querySelectorAll('[data-hsu-exercise],[data-local-exercise]')].map(e=>({height:e.getBoundingClientRect().height,width:e.scrollWidth}))}})()`)
   assert.equal(geometry.count,c.exercises);assert(geometry.width<=702,c.id+' horizontal overflow');assert(geometry.blocks.every(b=>b.height<1020&&b.width<=702),c.id+' unprintable individual exercise')
   const pdf=await cdp.send('Page.printToPDF',{preferCSSPageSize:true,printBackground:true,displayHeaderFooter:false});fs.writeFileSync(path.join(out,c.id+'.pdf'),Buffer.from(pdf.data,'base64'))
  }
  const py=spawnSync('python',['-c',String.raw`
import sys,json,re
from pathlib import Path
import pypdf,pypdfium2
from PIL import ImageChops,Image,ImageDraw
out=Path(sys.argv[1]);cases=json.loads((out/'cases.json').read_text());summary=[];thumbs=[]
for c in cases:
 r=pypdf.PdfReader(out/(c['id']+'.pdf'));doc=pypdfium2.PdfDocument(str(out/(c['id']+'.pdf')))
 for i,p in enumerate(r.pages):
  assert abs(float(p.mediabox.width)-595.276)<1 and abs(float(p.mediabox.height)-841.89)<1
  assert (p.extract_text() or '').strip()
  im=doc[i].render(scale=1).to_pil().convert('RGB')
  if c['bw']:
   a,b,d=im.split();assert ImageChops.difference(a,b).getextrema()[1]<=5 and ImageChops.difference(a,d).getextrema()[1]<=5,c['id']+' BW'
  if c['exercises']==1 and c['bw']:
   im.save(out/(c['id']+'-page-'+str(i+1)+'.png'));im.thumbnail((200,283));thumbs.append((c['id'],im.copy()))
 # Every independently known expected text is read back from the real PDF.
 text=re.sub(r'\s+','',' '.join(p.extract_text() or '' for p in r.pages))
 for token in c.get('expected',[]):assert re.sub(r'\s+','',token) in text,(c['id'],token)
 summary.append({'case':c['id'],'pages':len(r.pages)})
for start in range(0,len(thumbs),12):
 group=thumbs[start:start+12];im=Image.new('RGB',(840,315*((len(group)+3)//4)),'#ddd');draw=ImageDraw.Draw(im)
 for j,(label,pic) in enumerate(group):x=(j%4)*210;y=(j//4)*315;im.paste(pic,(x,y+24));draw.text((x,y),label[:28],fill='black')
 im.save(out/('contact-'+str(start//12+1)+'.png'))
(out/'independent-pdf-check.json').write_text(json.dumps(summary,indent=2));print(json.dumps({'cases':len(summary),'pages':sum(c['pages'] for c in summary)}))
`,out],{encoding:'utf8',windowsHide:true,maxBuffer:1024*1024})
  assert.equal(py.status,0,py.stderr);const summary=JSON.parse(py.stdout)
  fs.writeFileSync(path.join(out,'latest-attempt.json'),JSON.stringify({status:'passed',...summary}));console.log('PASS real isolated renderer/PDF '+JSON.stringify(summary));return summary
 }catch(e){fs.writeFileSync(path.join(out,'latest-attempt.json'),JSON.stringify({status:'failed',error:String(e)}));throw e}
 finally{ws?.close();chrome.kill()}
}
