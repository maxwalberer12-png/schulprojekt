"""Check real UI-exported symmetry PDFs, not browser print-media predictions."""
import json
import re
from pathlib import Path
import pymupdf

root = Path('scratch/k3-symmetry')
contract = json.loads((root / 'pdf-contract.json').read_text())
results = []
for case in contract:
    doc = pymupdf.open(root / (case['name'] + '.pdf'))
    assert len(doc) == case['pages'], (case, len(doc))
    captions = 0
    sources = 0
    for index, page in enumerate(doc):
        assert abs(page.rect.width-595.28) < 2 and abs(page.rect.height-841.89) < 2
        text = page.get_text()
        assert 'Achsensymmetrie' in text and 'NaN' not in text
        captions += len(re.findall(r'(?:senkrechte|waagerechte)\s+Spiegelachse', text))
        for drawing in page.get_drawings():
            color = drawing['color']
            if color and all(abs(a-b)<.004 for a,b in zip(color,(30/255,41/255,59/255))):
                sources += 1
                box = drawing['rect']
                assert box.x0 >= 32 and box.x1 <= page.rect.width-32
                assert box.y0 >= 26 and box.y1 <= page.rect.height-26
        pix = page.get_pixmap(matrix=pymupdf.Matrix(1.2,1.2), alpha=False)
        pix.save(root / f"{case['name']}-page-{index+1}.png")
        if '-bw-' in case['name']:
            pixels = pix.samples
            assert all(abs(pixels[i]-pixels[i+1])<=1 and abs(pixels[i+1]-pixels[i+2])<=1 for i in range(0,len(pixels),3)), 'Non-neutral printed BW pixels'
    assert captions == case['figures'], (case, captions)
    if '-bw-' not in case['name']:
        assert sources == case['figures'], (case, sources)
    results.append({'name':case['name'],'pages':len(doc),'figures':captions,'vectorSources':sources,'passed':True})
(root / 'pdf-results.json').write_text(json.dumps(results,indent=2))
print('PASS actual PDFs: physical A4 page counts, all 9/24 figures and 48 combined figures, vector source bounds, searchable captions, neutral BW pixels, every page rasterized')
