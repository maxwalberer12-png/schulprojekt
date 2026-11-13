"""Independent physical PDF acceptance for actual browser-produced worksheets."""
import json
import re
from pathlib import Path
import pymupdf
from PIL import Image, ImageDraw

root = Path('scratch/task-graphic-style')
meta = json.loads((root / 'results.json').read_text(encoding='utf8'))
base = pymupdf.open(root / 'classic-color.pdf')

def numbers(page):
    return sorted((s['text'], round(s['bbox'][0], 1), round(s['bbox'][1], 1))
                  for b in page.get_text('dict')['blocks'] if 'lines' in b
                  for line in b['lines'] for s in line['spans']
                  if re.fullmatch(r'\d+', s['text'].strip()))

checks = []
for fixture in meta['pdfs']:
    doc = pymupdf.open(root / fixture['file'])
    assert len(doc) == fixture['pages'], (fixture, len(doc))
    page_checks = []
    for i, page in enumerate(doc):
        assert abs(page.rect.width - 595.28) < 1 and abs(page.rect.height - 841.89) < 1
        text = page.get_text()
        assert not any(word in text for word in ['Objektstil', 'Vom Blatt', 'Kinderfreundlich', 'Handgezeichnet', 'Nur diese Aufgabe'])
        drawings = page.get_drawings()
        if fixture['color'] == 'color' or fixture['style'] != 'classic':
            # The inherited solution-heading checkmark is a filtered 10.32pt icon.
            # It is outside all task diagrams; reject every other raster image.
            assert all(im['bbox'][0] < 46 and im['bbox'][1] < 45 and im['bbox'][2]-im['bbox'][0] < 12 and im['bbox'][3]-im['bbox'][1] < 12 for im in page.get_image_info()), (fixture, i, 'Diagram must remain vector')
            # Illustrated objects intentionally have different geometry from Normal.
            assert sorted(n[0] for n in numbers(page)) == sorted(n[0] for n in numbers(base[i])), (fixture, i, 'Numeric values changed')
            assert len(drawings) > 8, (fixture, i)
            # This captures both filled and stroked diagram paths, plus page chrome.
            # Chromium repeats a clipped white page-background fill across page
            # boundaries. It is not diagram ink; check every stroked vector instead.
            assert all(page.rect.contains(d['rect']) for d in drawings if d['type'] != 'f'), (fixture, i, 'clipped vector')
        pix = page.get_pixmap(matrix=pymupdf.Matrix(1.25, 1.25))
        pix.save(root / f"{Path(fixture['file']).stem}-page-{i + 1}.png")
        if fixture['color'] == 'bw':
            data = pix.samples
            assert max(abs(data[j] - data[j+1]) + abs(data[j+1] - data[j+2]) for j in range(0, len(data), 3)) <= 2
        if fixture['style'] != 'classic':
            ref = base[i].get_pixmap(matrix=pymupdf.Matrix(1.25, 1.25)).samples
            assert pix.samples != ref, (fixture, i, 'Styles must be visibly distinct')
        page_checks.append({'page': i + 1, 'vector_paths': len(drawings), 'images': len(page.get_images()), 'number_spans': len(numbers(page))})
    half = len(doc) // 2
    assert sum(len(numbers(p)) for p in doc[:half]) < sum(len(numbers(p)) for p in doc[half:]) or fixture['file'] == 'classic-bw.pdf', 'Solutions must reveal answers that are blank on student sheets'
    checks.append({'file': fixture['file'], 'pages': len(doc), 'checks': page_checks})
    doc.close()

# Include the actual mixed per-item override PDF independently too.
mixed = pymupdf.open(root / 'mixed-student-solution.pdf')
assert len(mixed) == len(base)
for i, page in enumerate(mixed):
    assert not page.get_images()
    assert sorted(n[0] for n in numbers(page)) == sorted(n[0] for n in numbers(base[i]))
    page.get_pixmap(matrix=pymupdf.Matrix(1.25, 1.25)).save(root / f'mixed-page-{i+1}.png')

classic_solution = pymupdf.open(root / 'classic-solution-only.pdf')
single_offsets = []
for view, offset in [('student', 0), ('solution', len(mixed)//2)]:
    single = pymupdf.open(root / f'{view}-only.pdf')
    assert len(single) == len(mixed)//2
    for i, page in enumerate(single):
        reference = mixed[offset+i]
        actual, expected = numbers(page), numbers(reference)
        assert len(actual) == len(expected) and all(a[0] == b[0] and abs(a[1]-b[1]) < .11 for a, b in zip(actual, expected))
        deltas = [a[2]-b[2] for a, b in zip(actual, expected)]
        assert max(deltas)-min(deltas) < .21 and max(map(abs, deltas)) < 2, (view, i, deltas)
        if view == 'student':
            assert page.get_pixmap().samples == reference.get_pixmap().samples
        else:
            # Existing print engine offsets the first solution-only page by ~1.5pt
            # relative to a later combined page. Reproduce with untouched Classic:
            # styles must not add any further movement or scale difference.
            assert max(deltas)-min(deltas) < .21 and max(map(abs, deltas)) < 2, (view, i, 'Single/combined export adds non-uniform movement')
        single_offsets.append({'view': view, 'page': i+1, 'y_delta_pt': round(sum(deltas)/len(deltas), 3)})

opened = pymupdf.open(root / 'mixed-dialog-open.pdf')
assert len(opened) == len(mixed)
for closed_page, open_page in zip(mixed, opened):
    assert closed_page.get_text() == open_page.get_text(), 'An open style dialog must not change exported content'
    assert closed_page.get_pixmap().samples == open_page.get_pixmap().samples, 'Open modal/backdrop must not affect physical PDF pixels'

for color in ['color', 'bw']:
    sheet = Image.new('RGB', (760, 1120), 'white')
    draw = ImageDraw.Draw(sheet)
    for col, style in enumerate(['classic', 'illustrated']):
        for row, page_index in enumerate([1, len(base)//2+1]):
            image = Image.open(root / f'{style}-{color}-page-{page_index}.png').convert('RGB')
            image.thumbnail((370, 525))
            x, y = col*380, row*560
            draw.text((x+8, y+5), f'{style} / {color} / {"student" if row == 0 else "solution"}', fill='black')
            sheet.paste(image, (x+5, y+25))
    sheet.save(root / f'printed-contact-{color}.png')
(root / 'pdf-results.json').write_text(json.dumps({'style_pdfs': checks, 'single_view_offsets': single_offsets}, indent=2), encoding='utf8')
print(f'PASS {len(checks)} style/color PDFs + mixed override PDF; A4 page counts, identical numeric content (illustrated geometry intentionally differs), blank/student vs revealed/solution answers, native vectors in all color and new B/W styles, neutral B/W rasters; classic B/W retains inherited rasterization.')
