"""Run after worksheet_basic_tables_density.test.mjs using uv --with pymupdf."""
import json
from pathlib import Path
import re
import pymupdf

folder = Path(__file__).resolve().parents[1] / 'scratch/basic-times-tables'
files = sorted(folder.glob('density-*.pdf'))
assert len(files) == 8
results = []
for file in files:
    with pymupdf.open(file) as doc:
        assert len(doc) == 1, file
        page = doc[0]
        assert abs(page.rect.width - 595) < 2 and abs(page.rect.height - 842) < 2
        words = page.get_text('words')
        prefixes = [word for word in words if re.fullmatch(r'\d+\)', word[4])]
        assert len(prefixes) == 24, (file, len(prefixes))
        assert {int(word[4][:-1]) for word in prefixes} == set(range(1, 25))
        x_positions = {round(word[0], 0) for word in prefixes}
        assert len(x_positions) == 4, (file, x_positions)
        y_positions = {round(word[1], 0) for word in prefixes}
        assert len(y_positions) == 6, (file, y_positions)
        for word in words:
            assert word[0] >= 32 and word[2] <= 563, (file, 'horizontal clipping', word)
            assert word[1] >= 20 and word[3] <= 824, (file, 'vertical clipping', word)
        if 'solution' in file.name:
            equations = re.findall(r'(?m)^\d+\) (\d+) ([·:]) (\d+) = (\d+)$', page.get_text())
            assert len(equations) == 24, (file, len(equations))
            for a, op, b, c in equations:
                a, b, c = int(a), int(b), int(c)
                assert (a * b if op == '·' else a / b) == c
        page.get_pixmap(matrix=pymupdf.Matrix(1.5, 1.5)).save(file.with_suffix('.png'))
        results.append({'file': file.name, 'pages': len(doc), 'columns': 4, 'rows': 6, 'exercises': len(prefixes)})
(folder / 'density-pdf-results.json').write_text(json.dumps(results, indent=2))
print('PASS', json.dumps(results))
