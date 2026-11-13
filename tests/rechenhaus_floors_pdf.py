"""Inspect physical nine-floor house exports and actual writing-window contents."""
import json,re
from collections import Counter
from pathlib import Path
import pymupdf
from PIL import Image,ImageDraw
root=Path('scratch/rechenhaus-floors')
meta=json.loads((root/'results.json').read_text(encoding='utf8'))
checks=[]
contact=Image.new('RGB',(1520,1120),'white');draw=ImageDraw.Draw(contact)
for col,fixture in enumerate(meta['pdfs']):
 assert all(len(h['floors'])==9 for h in fixture['houses']),'Maximum fixture must really contain nine floors'
 doc=pymupdf.open(root/fixture['name']);assert len(doc)%2==0
 half=len(doc)//2;given=[];solution=[];windows=0;images=[]
 for i,p in enumerate(doc):
  assert abs(p.rect.width-595.28)<1 and abs(p.rect.height-841.89)<1
  assert not any(word in p.get_text() for word in ['Objektstil','9 Ebenen','Vom Blatt übernehmen','Schließen'])
  assert all(p.rect.contains(d['rect']) for d in p.get_drawings() if d['type']!='f'),(fixture['name'],i,'Clipped vector')
  for im in p.get_image_info():
   x0,y0,x1,y1=im['bbox'];assert x0<46 and y0<45 and x1-x0<12 and y1-y0<12,'Task rasterized'
  if fixture['style']=='illustrated':
   frames=[d for d in p.get_drawings() if d['rect'].width>8 and d['rect'].height>1 and abs(d['rect'].width/d['rect'].height-69/47)<.025]
   windows+=len(frames)
   for frame in frames:
    text=p.get_textbox(frame['rect']).strip()
    if text:assert re.fullmatch(r'\d+',text),(text,frame['rect'])
    (given if i<half else solution).append(text)
  pix=p.get_pixmap(matrix=pymupdf.Matrix(1.25,1.25));pix.save(root/f'{Path(fixture["name"]).stem}-page-{i+1}.png')
  if fixture['color']=='bw':
   data=pix.samples;assert max(abs(data[j]-data[j+1])+abs(data[j+1]-data[j+2]) for j in range(0,len(data),3))<=2
  images.append(Image.frombytes('RGB',(pix.width,pix.height),pix.samples))
 if fixture['style']=='illustrated':
  houses=fixture['houses'];expected=2*sum(len(h['floors']) for h in houses)
  assert len(given)==len(solution)==expected
  assert windows==expected*2
  assert given.count('')==sum(len(h['floors']) for h in houses)
  assert not any(x=='' for x in solution)
  assert Counter(x for x in given if x)!=Counter(solution),'Solution exposes originally blank answers'
  assert Counter(x for x in given if x)==Counter(str(f['right' if f['missing']=='left' else 'left']) for h in houses for f in h['floors'])
  assert Counter(solution)==Counter(str(f[side]) for h in houses for f in h['floors'] for side in ['left','right'])
 for row,start in enumerate([0,half]):
  page_index=next(i for i in range(start,start+half) if 'Rechenhäuser' in doc[i].get_text())
  im=images[page_index];im.thumbnail((370,525));x,y=col*380,row*560;draw.text((x+5,y+4),fixture['name'],fill='black');contact.paste(im,(x+5,y+25))
 checks.append({'name':fixture['name'],'pages':len(doc),'windows':windows,'given_values':len([x for x in given if x]),'solution_values':len(solution)})
contact.save(root/'printed-contact.png');(root/'pdf-results.json').write_text(json.dumps(checks,indent=2),encoding='utf8')
print('PASS physical nine-floor exports: A4, no clipping, exact window counts and independently matched values, pupil blanks, solution answers, 1/4-column vectors and neutral BW pixels')
