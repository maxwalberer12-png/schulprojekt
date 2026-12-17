"""Independent physical-PDF checks for separated math practice cards."""
from pathlib import Path
import json
import re
import pymupdf
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'output/math/separated-cards'
results = json.loads((OUT / 'results.json').read_text(encoding='utf-8'))
assert results['status'] == 'passed', results.get('error')
checks = []
rasters = []
for result in results['results']:
    task = result['task']
    count = len(task['items'])
    for view in ('student', 'solution'):
        filename = OUT / f"{result['type']}-{view}.pdf"
        doc = pymupdf.open(filename)
        assert len(doc) == result[view + 'Pages'], (filename, len(doc), result[view + 'Pages'])
        text = '\n'.join(page.get_text() for page in doc)
        assert 'Zum Speichern als PDF bitte zuerst anmelden' not in text, filename
        assert not any(x in text for x in ('[object Object]', 'undefined', 'NaN')), filename
        prefixes = [int(x) for x in re.findall(r'(?m)^\s*(\d+)\)', text)]
        assert sorted(prefixes) == list(range(1, count + 1)), (filename, prefixes, count)
        for index, page in enumerate(doc):
            assert abs(page.rect.width - 595.28) < 1 and abs(page.rect.height - 841.89) < 1, filename
            words = page.get_text('words')
            assert words, filename
            assert all(w[0] >= 16 and w[2] <= page.rect.width - 16 and w[1] >= 12 and w[3] <= page.rect.height - 10 for w in words), (filename, index, 'page bounds')
            assert re.search(r'\b\d+\)', page.get_text()), (filename, index, 'empty exercise page')
        if result['type'] == 'flaecheninhalt_einzeln':
            assert 'Umfang:' not in text
            assert 'Fläche:' in text
        if result['type'] == 'umfang_einzeln':
            assert 'Fläche:' not in text
            assert 'Umfang:' in text
        if result['type'] == 'stellenwert_hze_einzeln':
            assert 'Zahlwort:' not in text
        if result['type'] == 'waagen_gewicht':
            assert 'fehlen bis' not in text
        if result['type'] == 'messbecher_fuellstand':
            assert 'fehlen:' not in text
        if view == 'solution':
            # These final answer values are independently recomputed from task inputs.
            if result['type'] in ('flaecheninhalt_einzeln', 'umfang_einzeln'):
                for item in task['items']:
                    value = item['a'] * item['b'] if result['type'] == 'flaecheninhalt_einzeln' else 2 * (item['a'] + item['b'])
                    assert re.search(rf'\b{value}\b', text), (filename, value)
            if result['type'] == 'waagen_gewicht':
                for item in task['items']:
                    value = sum(item['weights'])
                    assert re.search(rf'\b{value}\b', text), (filename, value)
        if view == 'student' and result['type'] in ('flaecheninhalt_einzeln', 'stellenwert_hze_einzeln', 'hunderterfeld_zaehlen', 'messbecher_fuellstand', 'zahlen_vergleichen_k3', 'zahlenkreuz_k2', 'punktgitter_spiegeln', 'verdoppeln_einzeln'):
            raster = OUT / f"{result['type']}-print.png"
            doc[0].get_pixmap(matrix=pymupdf.Matrix(1.2, 1.2), alpha=False).save(raster)
            rasters.append((result['type'], raster))
        checks.append({'type': result['type'], 'view': view, 'pages': len(doc), 'items': count, 'prefixes': len(prefixes), 'a4': True, 'bounds': True})

if rasters:
    cols = 4
    w, h = 350, 520
    sheet = Image.new('RGB', (cols * w, ((len(rasters) + cols - 1) // cols) * h), '#e5e7eb')
    draw = ImageDraw.Draw(sheet)
    for index, (label, raster) in enumerate(rasters):
        image = Image.open(raster)
        image.thumbnail((w - 10, h - 25))
        x, y = index % cols * w, index // cols * h
        draw.text((x + 5, y + 3), label, fill='black')
        sheet.paste(image, (x + 5, y + 22))
    sheet.save(OUT / 'print-contact-sheet.png')
(OUT / 'pdf-results.json').write_text(json.dumps({'status': 'passed', 'pdfs': len(checks), 'checks': checks}, ensure_ascii=False, indent=2), encoding='utf-8')
print(f"PASS {len(checks)} real PDFs: physical/logical pages, all task prefixes, A4, text bounds and requested-only answer sections")
