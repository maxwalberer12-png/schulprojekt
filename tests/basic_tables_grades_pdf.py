import json
import pathlib
import re
import pymupdf

folder = pathlib.Path(__file__).resolve().parents[1] / 'scratch/basic-times-tables'
files = sorted(folder.glob('grade-*-solution.pdf'))
assert len(files) == 4
results = []
for file in files:
    with pymupdf.open(file) as solution, pymupdf.open(str(file).replace('-solution.pdf', '-student.pdf')) as student:
        assert len(solution) == len(student) == 1
        assert all(abs(page.rect.width - 595) < 2 and abs(page.rect.height - 842) < 2 for page in solution)
        text = '\n'.join(page.get_text() for page in solution)
        pattern = r'(?m)^\d+\) (\d+) ([·:]) (\d+) = (\d+)$'
        equations = re.findall(pattern, text)
        assert len(equations) == 20, (file, len(equations))
        assert not re.findall(pattern, '\n'.join(page.get_text() for page in student))
        rows = []
        for a, operation, b, c in equations:
            a, b, c = int(a), int(b), int(c)
            division = 'divide' in file.name
            assert operation == (':' if division else '·')
            assert (a / b if division else a * b) == c
            factor = c if division else b
            assert 1 <= factor <= 10
            rows.append(b if division else a)
        assert rows.count(3) == rows.count(7) == 10
        solution[0].get_pixmap().save(file.with_suffix('.png'))
        results.append({'file': file.name, 'pages': len(solution), 'equations': len(equations), 'row3': rows.count(3), 'row7': rows.count(7)})
(folder / 'grade-pdf-results.json').write_text(json.dumps(results, indent=2))
print(json.dumps(results))
