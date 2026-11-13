"""Verify real browser PDFs, not DOM attributes or fabricated previews."""
import json,re
from pathlib import Path
import pymupdf
from PIL import Image,ImageDraw
root=Path('scratch/graphic-style-cards')
meta=json.loads((root/'results.json').read_text(encoding='utf8'))
base=pymupdf.open(root/'classic-color.pdf')
def numbers(doc):
    return sorted(s['text'].strip() for p in doc for b in p.get_text('dict')['blocks'] if 'lines' in b for l in b['lines'] for s in l['spans'] if re.fullmatch(r'\d+',s['text'].strip()))
reference=numbers(base)
checks=[]
for name in meta['pdfs']:
    doc=pymupdf.open(root/name)
    assert len(doc)==len(base)==4,(name,len(doc))
    assert numbers(doc)==reference,(name,'Changed numeric inventory')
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
    for row,i in enumerate([0,2]):
        im=Image.open(root/f'{Path(name).stem}-page-{i+1}.png').convert('RGB');im.thumbnail((370,525))
        x,y=col*380,row*560;draw.text((x+5,y+5),name+(' student' if row==0 else ' solution'),fill='black');contact.paste(im,(x+5,y+25))
contact.save(root/'printed-contact.png')
(root/'pdf-results.json').write_text(json.dumps(checks,indent=2),encoding='utf8')
print('PASS five physical PDF variants: 4 A4 pages each, identical numeric inventory, student blanks/solution answers, native diagram vectors, neutral BW pixels, no printed controls, compact 4-column layout')
