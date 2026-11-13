"""The large library window must not alter physical worksheet output."""
from pathlib import Path
import json
import pymupdf

folder = Path(__file__).resolve().parents[1] / 'scratch/illustration-browser'
with pymupdf.open(folder / 'modal-open.pdf') as opened, pymupdf.open(folder / 'modal-closed.pdf') as closed:
    assert len(opened) == len(closed) == 2
    for index, (a, b) in enumerate(zip(opened, closed)):
        assert abs(a.rect.width - 595) < 2 and abs(a.rect.height - 842) < 2
        assert a.get_text() == b.get_text(), ('print text changed', index)
        assert '52 von 52 Motiven' not in a.get_text()
        assert 'Schließen' not in a.get_text()
        assert a.get_pixmap().samples == b.get_pixmap().samples, ('printed pixels changed', index)
    opened[0].get_pixmap().save(folder / 'print.png')
    result = {'status': 'passed', 'pagesEach': len(opened), 'sameExtractedText': True, 'sameRasterPixels': True}
    (folder / 'pdf-results.json').write_text(json.dumps(result, indent=2))
    print('PASS identical physical A4 output with the library modal open and closed:', json.dumps(result))
