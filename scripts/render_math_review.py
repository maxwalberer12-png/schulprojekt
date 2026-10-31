"""Render every PDF page at full review resolution, paired without cropping."""
from pathlib import Path
import json
import sys
import pymupdf
from PIL import Image, ImageDraw

root = Path(sys.argv[1]).resolve()
needle = sys.argv[sys.argv.index('--contains') + 1] if '--contains' in sys.argv else None
pages = []
for pdf in sorted(root.rglob('*.pdf')):
    with pymupdf.open(pdf) as document:
        for index, page in enumerate(document):
            if needle and ' '.join(needle.split()) not in ' '.join(page.get_text().split()):
                continue
            pix = page.get_pixmap(matrix=pymupdf.Matrix(1, 1), alpha=False)
            pages.append((str(pdf.relative_to(root)) + f' / {index + 1}', Image.frombytes('RGB', (pix.width, pix.height), pix.samples)))
            if '--first-per-pdf' in sys.argv:
                break
if not pages:
    raise SystemExit('No matching PDF pages found')
width = max(im.width for _, im in pages) + 12
height = max(im.height for _, im in pages) + 28
outputs = []
for start in range(0, len(pages), 2):
    sheet = Image.new('RGB', (2 * width, height), 'white')
    draw = ImageDraw.Draw(sheet)
    for column, (label, im) in enumerate(pages[start:start + 2]):
        sheet.paste(im, (column * width, 28))
        draw.text((column * width + 3, 4), label, fill='black')
    target = root / f'review_{start // 2 + 1}.png'
    sheet.save(target)
    outputs.append(str(target))
manifest = {'pages': len(pages), 'sheets': outputs, 'source_pages': [name for name, _ in pages]}
(root / 'review-manifest.json').write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding='utf-8')
print(json.dumps({'pages': len(pages), 'sheets': len(outputs)}))
