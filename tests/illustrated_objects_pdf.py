"""Verify real browser PDFs, not DOM attributes or fabricated previews."""
import json,re
from pathlib import Path
import pymupdf
from PIL import Image,ImageDraw
root=Path('scratch/illustrated-objects')
meta=json.loads((root/'results.json').read_text(encoding='utf8'))
base=pymupdf.open(root/'classic-color.pdf')
def numbers(doc):
    return sorted(s['text'].strip() for p in doc for b in p.get_text('dict')['blocks'] if 'lines' in b for l in b['lines'] for s in l['spans'] if re.fullmatch(r'\d+',s['text'].strip()))
reference=numbers(base)
def circles(doc):
 return sum(1 for p in doc for d in p.get_drawings() if len(d['items'])==4 and all(item[0]=='c' for item in d['items']) and abs(d['rect'].width-d['rect'].height)<.05)
base_circles=circles(base)
checks=[]
for name in meta['pdfs']:
    doc=pymupdf.open(root/name)
    assert len(doc)>0 and len(doc)%2==0,(name,len(doc))
    assert numbers(doc)==reference,(name,'Changed numeric inventory')
    assert circles(doc)==base_circles,(name,'Changed number of circular counting marks/corner badges',circles(doc),base_circles)
    for i,p in enumerate(doc):
        assert abs(p.rect.width-595.28)<1 and abs(p.rect.height-841.89)<1
        assert not any(x in p.get_text() for x in ['Objektstil','Vom Blatt übernehmen','Nur diese Aufgabe','Holzrahmen','Zahlenkärtchen','Schließen'])
        assert all(p.rect.contains(d['rect']) for d in p.get_drawings() if d['type']!='f'),(name,i,'Vector outside paper')
        for im in p.get_image_info():
            # Only the inherited tiny filtered solution-heading checkmark.
            x0,y0,x1,y1=im['bbox']
            assert x0<46 and y0<45 and x1-x0<12 and y1-y0<12,(name,i,'Rasterized task',im['bbox'])
        pix=p.get_pixmap(matrix=pymupdf.Matrix(1.25,1.25))
        pix.save(root/f'{Path(name).stem}-page-{i+1}.png')
        if name.endswith('-bw.pdf'):
            data=pix.samples
            assert max(abs(data[j]-data[j+1])+abs(data[j+1]-data[j+2]) for j in range(0,len(data),3))<=2,(name,i,'Colored BW pixel')
    if name!='classic-color.pdf':
        assert any(p.get_pixmap().samples!=b.get_pixmap().samples for p,b in zip(doc,base)),name
    # Student sheets reveal fewer numeric answers than solution sheets.
    half=len(doc)//2
    assert len(numbers(doc[:half]))<len(numbers(doc[half:])),name
    checks.append({'file':name,'pages':len(doc),'numbers':len(reference),'vector_paths':sum(len(p.get_drawings()) for p in doc)})
contact=Image.new('RGB',(1900,1120),'white');draw=ImageDraw.Draw(contact)
for col,name in enumerate(meta['pdfs']):
    for row,i in enumerate([0,1]):
        im=Image.open(root/f'{Path(name).stem}-page-{i+1}.png').convert('RGB');im.thumbnail((370,525))
        x,y=col*380,row*560;draw.text((x+5,y+5),name+(' student' if row==0 else ' solution'),fill='black');contact.paste(im,(x+5,y+25))
contact.save(root/'printed-contact.png')
# A user-facing sheet cropped from the real PDF, not a hand-made mock worksheet.
from PIL import ImageFont
try:
 title_font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',29)
 label_font=ImageFont.truetype('C:/Windows/Fonts/segoeuib.ttf',23)
 small_font=ImageFont.truetype('C:/Windows/Fonts/segoeui.ttf',15)
except OSError:
 title_font=label_font=small_font=ImageFont.load_default()
review=Image.new('RGB',(1000,900),'#f6f0e7');pen=ImageDraw.Draw(review)
pen.text((26,16),'Neue illustrierte Aufgabenstile',font=title_font,fill='#3c3932')
source=pymupdf.open(root/'illustrated-color.pdf');crop_manifest=[]
entries=[('Rechenzelt','1. Rechendreiecke'),('Zahlenburg','2. Zahlenmauern'),('Zählgarten','4. Rechnen am Zehnerfeld'),('Schüttelbox','3. Schüttelboxen')]
for index,(label,heading) in enumerate(entries):
 page_index=next(i for i,p in enumerate(source) if p.search_for(heading));page=source[page_index];box=page.search_for(heading)[0]
 later=[b[1] for b in page.get_text('blocks') if b[1]>box.y1 and re.match(r'\d+\. ',b[4])]
 bottom=min(later) - 10 if later else page.rect.height-55
 right=165 if label=='Schüttelbox' else 210
 shapes=[d['rect'] for d in page.get_drawings() if d['rect'].x0>=30 and d['rect'].x1<=right and d['rect'].y0>=box.y1+20 and d['rect'].y1<=bottom]
 assert shapes,(label,'No real PDF crop')
 clip=pymupdf.Rect(min(b.x0 for b in shapes)-5,min(b.y0 for b in shapes)-5,max(b.x1 for b in shapes)+5,max(b.y1 for b in shapes)+5)
 if label=='Schüttelbox': clip.y0+=4  # Exclude the nearby a) prefix without clipping the total badge.
 pix=page.get_pixmap(matrix=pymupdf.Matrix(3,3),clip=clip);im=Image.frombytes('RGB',(pix.width,pix.height),pix.samples);im.thumbnail((420,310))
 x=24+(index%2)*488;y=67+(index//2)*398
 pen.rounded_rectangle((x,y,x+464,y+378),radius=14,fill='white',outline='#e1d5c4',width=2)
 pen.text((x+18,y+12),label,font=label_font,fill='#4d5d55')
 review.paste(im,(x+(464-im.width)//2,y+50+(310-im.height)//2))
 crop_manifest.append({'family':label,'pdf':'illustrated-color.pdf','page':page_index+1,'clip':list(clip)})
pen.text((27,872),'Originale Ausschnitte aus dem tatsächlichen Schüler-PDF · Zahlen und Aufgaben unverändert',font=small_font,fill='#655f55')
review.save(root/'neue-illustrierte-stile.png')
(root/'review-crops.json').write_text(json.dumps(crop_manifest,ensure_ascii=False,indent=2),encoding='utf8')
(root/'pdf-results.json').write_text(json.dumps(checks,indent=2),encoding='utf8')
print('PASS actual illustrated-object PDFs: intact numeric inventory, pupils/solutions, A4 bounds, distinct vector scenes, neutral BW pixels and compact layout')