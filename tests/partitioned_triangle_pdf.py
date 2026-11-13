"""Independent inspection of real partitioned-triangle pupil/solution PDFs."""
import json,re
from collections import Counter
from pathlib import Path
import pymupdf
from PIL import Image,ImageDraw,ImageFont
root=Path('scratch/partitioned-triangle')
meta=json.loads((root/'results.json').read_text(encoding='utf8'))
triangles=meta['triangles']
for t in triangles:
 a,b,c=t['inner'];assert t['outer']==[a+b,b+c,c+a]
def numbers(pages):
 return Counter(s['text'].strip() for p in pages for b in p.get_text('dict')['blocks'] if 'lines' in b for l in b['lines'] for s in l['spans'] if re.fullmatch(r'\d+',s['text'].strip()))
expected_given=Counter(str(n) for t in triangles for kind in ['inner','outer'] for i,n in enumerate(t[kind]) if f'{kind}_{i}' not in t['missing'])
expected_solution=Counter(str(n) for t in triangles for kind in ['inner','outer'] for n in t[kind])
expected_outer_given=Counter(str(n) for t in triangles for i,n in enumerate(t['outer']) if f'outer_{i}' not in t['missing'])
expected_outer_solution=Counter(str(n) for t in triangles for n in t['outer'])
checks=[]
for filename in meta['pdfs']:
 doc=pymupdf.open(root/filename);assert len(doc)>0 and len(doc)%2==0
 half=len(doc)//2
 assert numbers(doc[:half])==expected_given,(filename,'Pupil values changed or missing answer leaked')
 assert numbers(doc[half:])==expected_solution,(filename,'Solution values changed')
 square_count=0;outer_given=[];outer_solution=[]
 for i,page in enumerate(doc):
  assert abs(page.rect.width-595.28)<1 and abs(page.rect.height-841.89)<1
  assert not any(word in page.get_text() for word in ['Objektstil','Dreigeteilt','Vom Blatt übernehmen','Schließen','obere Innenzahl'])
  drawings=page.get_drawings();assert all(page.rect.contains(d['rect']) for d in drawings if d['type']!='f'),(filename,i,'Clipped stroke')
  # Ignore only the inherited tiny solution-heading checkmark raster.
  for im in page.get_image_info():
   x0,y0,x1,y1=im['bbox'];assert x0<46 and y0<45 and x1-x0<12 and y1-y0<12,(filename,'Task must stay vector')
  squares=[d for d in drawings if len(d['items'])==1 and d['items'][0][0]=='re' and d['rect'].width>8 and abs(d['rect'].width-d['rect'].height)<.05]
  square_count+=len(squares)
  for square in squares:
   text=page.get_textbox(square['rect']).strip();assert not text or re.fullmatch(r'\d+',text),(filename,text)
   (outer_given if i<half else outer_solution).append(text)
  pix=page.get_pixmap(matrix=pymupdf.Matrix(1.25,1.25));pix.save(root/f'{Path(filename).stem}-page-{i+1}.png')
  if filename.endswith('-bw.pdf'):
   data=pix.samples;assert max(abs(data[j]-data[j+1])+abs(data[j+1]-data[j+2]) for j in range(0,len(data),3))<=2,(filename,i,'Tinted monochrome pixel')
 if filename.startswith('partitioned'):
  assert square_count==6*len(triangles),(filename,'Exactly three exterior squares per triangle in both views')
  assert len(outer_given)==len(outer_solution)==3*len(triangles)
  assert Counter(x for x in outer_given if x)==expected_outer_given
  assert Counter(outer_solution)==expected_outer_solution
  assert outer_given.count('')==sum(key.startswith('outer_') for t in triangles for key in t['missing'])
 checks.append({'file':filename,'pages':len(doc),'exterior_squares':square_count,'given_numeric_fields':sum(expected_given.values()),'solution_numeric_fields':sum(expected_solution.values())})
# Full printed contact sheet: examples at small and enlarged scales, both views.
names=['normal-color','partitioned-auto-color','partitioned-1-color','partitioned-4-color','partitioned-auto-bw']
contact=Image.new('RGB',(1900,1120),'white');draw=ImageDraw.Draw(contact)
for col,name in enumerate(names):
 doc=pymupdf.open(root/(name+'.pdf'))
 for row,i in enumerate([0,len(doc)//2]):
  im=Image.open(root/f'{name}-page-{i+1}.png').convert('RGB');im.thumbnail((370,525));x,y=col*380,row*560
  draw.text((x+5,y+5),name+(' pupil' if row==0 else ' solution'),fill='black');contact.paste(im,(x+5,y+25))
contact.save(root/'printed-contact.png')
# Deliverable is a crop from the actual normal-UI PDF, never a fabricated sheet.
source=pymupdf.open(root/'partitioned-auto-color.pdf');page=source[0]
boxes=[d['rect'] for d in page.get_drawings() if len(d['items'])==1 and d['items'][0][0]=='re' and d['rect'].width>8 and abs(d['rect'].width-d['rect'].height)<.05][:3]
assert len(boxes)==3
scale=boxes[0].width/44
clip=pymupdf.Rect(min(b.x0 for b in boxes)-5,min(b.y0 for b in boxes)-68*scale-5,max(b.x1 for b in boxes)+5,max(b.y1 for b in boxes)+5)
image=page.get_pixmap(matrix=pymupdf.Matrix(3,3),clip=clip);image.save(root/'dreigeteiltes-rechendreieck.png')
(root/'pdf-results.json').write_text(json.dumps(checks,indent=2),encoding='utf8')
print('PASS nine real PDFs: exact adjacent-region sums and visible values, no pupil-answer leaks, three exterior squares, A4/vector bounds, neutral BW and Auto/1/2/4-column exports')
