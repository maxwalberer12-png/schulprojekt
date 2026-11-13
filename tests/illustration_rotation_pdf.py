"""Independent check of the real Chromium rotation PDF and preview bounds."""
import json
from pathlib import Path
import pymupdf

root = Path('scratch/illustration-library')
expected = json.loads((root / 'rotation-expected.json').read_text())
doc = pymupdf.open(root / 'rotation.pdf')
assert len(doc) == 2, f'Expected one student and one solution page, got {len(doc)}'
results = []
for index, page in enumerate(doc):
    assert abs(page.rect.width - 595.28) < 2 and abs(page.rect.height - 841.89) < 2
    images = page.get_image_info()
    assert len(images) == 1, (index, images)
    image = images[0]
    box = pymupdf.Rect(image['bbox'])
    matrix = image['transform']
    assert abs(matrix[1]) > 1 and abs(matrix[2]) > 1, f'No image rotation in actual PDF: {matrix}'
    for actual, wanted in [(box.x0, expected['x']*.75), (box.y0, expected['y']*.75), (box.width, expected['width']*.75), (box.height, expected['height']*.75)]:
        assert abs(actual-wanted) < 2, (index, actual, wanted)
    page.get_pixmap(matrix=pymupdf.Matrix(1.4,1.4)).save(root / f'rotation-printed-{index+1}.png')
    results.append({'page': index+1, 'bbox': list(box), 'transform': list(matrix)})
(root / 'rotation-pdf-results.json').write_text(json.dumps(results, indent=2))
print('PASS actual two-page A4 PDF: rotated image matrices, preview-matched physical bounds, student/solution parity and rasters')
