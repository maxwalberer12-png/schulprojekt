"""Independent acceptance of browser-produced illustrated-house PDFs."""
import json, re
from collections import Counter
from pathlib import Path
import pymupdf
from PIL import Image, ImageDraw
root=Path('scratch/illustrated-house')
meta=json.loads((root/'results.json').read_text(encoding='utf8'))
results=[]
for fixture in meta['pdfs']:
    doc=pymupdf.open(root/fixture['file'])
    assert len(doc)==fixture['pages'], (fixture['file'],len(doc),fixture['pages'])
    pages=[]
    for i,(page,view) in enumerate(zip(doc,fixture['views'])):
        assert abs(page.rect.width-595.28)<1 and abs(page.rect.height-841.89)<1
        text=page.get_text()
        assert not any(s in text for s in ['Illustriertes Haus','Vom Blatt übernehmen','Nur diese Aufgabe','Objektstil'])
        drawings=page.get_drawings()
        # Every real window has a 69:47 writing rectangle. The PDF must contain
        # these actual vector paths, not an image of the windows.
        windows=[d for d in drawings if d['color'] is not None and d['rect'].height>5 and abs(d['rect'].width/d['rect'].height-69/47)<.015]
        expected=sum(2*h['floors'] for h in view['houses'])
        assert len(windows)==expected,(fixture['file'],i,'vector windows',len(windows),expected)
        for drawing in windows:
            assert page.rect.contains(drawing['rect']), 'A writing window clips the physical page'
        actual=Counter(re.findall(r'\b\d+\b',text))
        required=Counter(n for h in view['houses'] for n in h['text'])
        assert not (required-actual),(fixture['file'],i,'lost numeric text',required-actual)
        pix=page.get_pixmap(matrix=pymupdf.Matrix(1.3,1.3))
        if fixture['color']=='bw':
            rgb=pix.samples
            assert max(max(rgb[j:j+3])-min(rgb[j:j+3]) for j in range(0,len(rgb),3))<=1
        pix.save(root/f"{Path(fixture['file']).stem}-page-{i+1}.png")
        pages.append({'view':view['view'],'houses':len(view['houses']),'vector_windows':len(windows),'numeric_spans':sum(required.values())})
    if fixture['color']=='bw':
        color=pymupdf.open(root/fixture['file'].replace('-bw.pdf','-color.pdf'))
        assert len(color)==len(doc)
        for cp,bp in zip(color,doc):
            # Existing Classic walls in this mixed fixture are rasterized in BW;
            # their digits are therefore not searchable. House numeric text is
            # checked independently against every printed house above.
            cw=[d['rect'] for d in cp.get_drawings() if d['color'] is not None and d['rect'].height>5 and abs(d['rect'].width/d['rect'].height-69/47)<.015]
            bw=[d['rect'] for d in bp.get_drawings() if d['color'] is not None and d['rect'].height>5 and abs(d['rect'].width/d['rect'].height-69/47)<.015]
            assert len(cw)==len(bw) and all(max(abs(a[k]-b[k]) for k in range(4))<.02 for a,b in zip(cw,bw)), 'BW moves writing fields'
    results.append({'file':fixture['file'],'pages':len(doc),'checks':pages})
# Actual print evidence, not an invented worksheet: one normal-size page per view.
normal=next(f for f in meta['pdfs'] if f['size']=='normal' and f['color']=='color')
for view in ['student','solution']:
    i=next(i for i,v in enumerate(normal['views']) if v['view']==view and v['houses'])
    image=Image.open(root/f"{Path(normal['file']).stem}-page-{i+1}.png")
    image.save(root/f'printed-{view}.png')
(root/'pdf-results.json').write_text(json.dumps(results,indent=2),encoding='utf8')
print(f'PASS {len(results)} actual illustrated-house PDFs: A4 counts, all writing fields as vectors, all numeric text, student/solution, neutral BW and unchanged color/BW geometry')
