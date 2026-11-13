"""Verify real PDF exports containing new raster and vector library assets."""
import json
from pathlib import Path
import pymupdf

folder = Path(__file__).resolve().parents[1] / 'scratch/illustration-library'
files = sorted(folder.glob('essentials-*.pdf'))
assert len(files) == 6
results = []
for file in files:
    with pymupdf.open(file) as doc:
        assert len(doc) == 1, file
        page = doc[0]
        assert abs(page.rect.width - 595) < 2 and abs(page.rect.height - 842) < 2
        clip = pymupdf.Rect(435, 645, 547.5, 757.5)
        crop = page.get_pixmap(matrix=pymupdf.Matrix(2, 2), clip=clip, colorspace=pymupdf.csRGB, alpha=False)
        rgb = crop.samples
        ink = sum(min(rgb[i:i+3]) < 230 for i in range(0, len(rgb), 3))
        assert ink > 200, (file, 'illustration missing from physical print region')
        if file.stem.endswith('-bw'):
            assert max(abs(rgb[i] - rgb[i+1]) + abs(rgb[i+1] - rgb[i+2]) for i in range(0, len(rgb), 3)) <= 4, file
        elif 'schere' not in file.name:
            assert len(page.get_images()) == 0, (file, 'SVG unexpectedly rasterized in color print')
            assert any(d['rect'].intersects(clip) and d['rect'].width < 120 for d in page.get_drawings()), (file, 'missing real vector drawing')
        else:
            assert len(page.get_images()) >= 1
        crop.save(file.with_suffix('.png'))
        results.append({'file': file.name, 'pages': len(doc), 'visible_ink_pixels': ink, 'embedded_rasters': len(page.get_images())})
(folder / 'essentials-pdf-results.json').write_text(json.dumps(results, indent=2))
print('PASS', json.dumps(results))
