"""Check actual vector diagrams and physical A4 output, not only browser CSS."""
import json
from pathlib import Path
import pymupdf

root = Path('scratch/task-graphic-size')
results = json.loads((root / 'results.json').read_text(encoding='utf8'))
checks = []
for fixture in results['pdfs']:
    doc = pymupdf.open(root / fixture['file'])
    assert len(doc) == 2 * fixture['studentPages'], (fixture['file'], len(doc), fixture['studentPages'])
    assert len(fixture['parity']) == len(doc), fixture['file']
    page_checks = []
    for index, (page, expected) in enumerate(zip(doc, fixture['parity'])):
        assert abs(page.rect.width - 595.28) < 2 and abs(page.rect.height - 841.89) < 2
        text = page.get_text()
        assert 'Aufgabengröße' not in text and 'Aufgaben pro Zeile' not in text
        drawings = page.get_drawings()
        # Chrome can emit separate fill/stroke paths, so match each expected box once.
        candidates = [pymupdf.Rect(d['rect']) for d in drawings if d['rect'].width > 1 and d['rect'].height > 1]
        for box in expected['rects']:
            w, h = box['width'] * .75, box['height'] * .75
            match = next((i for i, r in enumerate(candidates) if abs(r.width - w) < .9 and abs(r.height - h) < .9), None)
            assert match is not None, (fixture['file'], index + 1, w, h, [(r.width, r.height) for r in candidates[:15]])
            actual = candidates.pop(match)
            assert page.rect.contains(actual), (fixture['file'], index + 1, actual)
        page_checks.append({'page': index + 1, 'graphics': expected['graphics'], 'matched_boxes': len(expected['rects']), 'vector_paths': len(drawings)})
        if index == 0:
            page.get_pixmap(matrix=pymupdf.Matrix(1.4, 1.4)).save(root / (Path(fixture['file']).stem + '-printed.png'))
    checks.append({'file': fixture['file'], 'physical_pages': len(doc), 'pages': page_checks})
assert len(checks) == 6
(root / 'pdf-results.json').write_text(json.dumps(checks, indent=2), encoding='utf8')
print(f'PASS {len(checks)} real A4 PDFs: exact student/solution page counts, vector brick/answer-box physical dimensions, contained diagrams, no editing controls, rendered first-page rasters')
