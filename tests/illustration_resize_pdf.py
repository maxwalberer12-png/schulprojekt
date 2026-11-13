"""Independently verify actual stretched/rotated raster geometry in both A4 pages."""
import json
import math
from pathlib import Path
import pymupdf

root = Path('scratch/illustration-resize')
e = json.loads((root / 'expected.json').read_text())
doc = pymupdf.open(root / 'stretched-rotated.pdf')
assert len(doc) == 2, f'Expected student and solution page, got {len(doc)}'
angle = math.radians(e['rotation'])
c, s = math.cos(angle), math.sin(angle)
aabb_w = abs(c) * e['width'] + abs(s) * e['height']
aabb_h = abs(s) * e['width'] + abs(c) * e['height']
expected_box = [e['x'] + (e['width'] - aabb_w) / 2, e['y'] + (e['height'] - aabb_h) / 2, aabb_w, aabb_h]
assert e['width'] > e['height'] + 50, e
results = []
for index, page in enumerate(doc):
    assert abs(page.rect.width - 595.28) < 2 and abs(page.rect.height - 841.89) < 2
    images = page.get_image_info()
    assert len(images) == 1, (index, images)
    image = images[0]
    matrix = image['transform']
    box = pymupdf.Rect(image['bbox'])
    for actual, wanted in zip([box.x0, box.y0, box.width, box.height], expected_box):
        assert abs(actual - wanted * .75) < 1.5, (index, actual, wanted)
    # Matrix columns verify true anisotropic image scaling, not a stretched empty frame.
    width = math.hypot(matrix[0], matrix[1])
    height = math.hypot(matrix[2], matrix[3])
    assert abs(width - e['width'] * .75) < 1, (index, matrix)
    assert abs(height - e['height'] * .75) < 1, (index, matrix)
    assert abs(width / height - e['width'] / e['height']) < .01
    assert abs(math.degrees(math.atan2(matrix[1], matrix[0])) - e['rotation']) < .1
    assert page.rect.contains(box), box
    page.get_pixmap(matrix=pymupdf.Matrix(1.4, 1.4)).save(root / f'stretched-printed-{index+1}.png')
    results.append({'page': index + 1, 'bbox': list(box), 'matrix': list(matrix), 'image_width': width, 'image_height': height})
# The pre-existing square-image PDF has the same ~1.50pt second-page Y offset.
# Require identical size/rotation matrices; allow only that existing A4 origin rounding.
assert results[0]['matrix'][:4] == results[1]['matrix'][:4], results
assert abs(results[0]['matrix'][4] - results[1]['matrix'][4]) < .1, results
assert abs(results[0]['matrix'][5] - results[1]['matrix'][5]) < 2, results
(root / 'pdf-results.json').write_text(json.dumps(results, indent=2))
print('PASS actual two-page A4 PDF: independently verified non-square image transforms, 30-degree rotation, preview-matched bounds, student/solution parity and rendered rasters')
