"""Check the printed grid pitch independently in rasterized PDF pages."""
import json
import warnings
from pathlib import Path
import pymupdf
from PIL import Image

warnings.filterwarnings("ignore", category=DeprecationWarning)
root = Path("scratch/math-work-grid")
reports = []
with pymupdf.open(root / "student.pdf") as document:
    assert len(document) == 3
    for index, page in enumerate(document):
        pix = page.get_pixmap(matrix=pymupdf.Matrix(2, 2), alpha=False)
        image = Image.frombytes("RGB", (pix.width, pix.height), pix.samples).convert("L")
        hits = [y for y in range(image.height) if sum(value < 245 for value in image.crop((70, y, 1120, y + 1)).getdata()) > 1000]
        groups = []
        for y in hits:
            if not groups or y > groups[-1][-1] + 1:
                groups.append([y])
            else:
                groups[-1].append(y)
        centers = [sum(group) / len(group) for group in groups]
        gaps = [b - a for a, b in zip(centers, centers[1:]) if 27 <= b - a <= 30]
        rows = [4, 12, 4][index]
        # Thin outer strokes may be clipped or anti-aliased across pixel rows.
        assert len(gaps) >= rows - 2, (index, centers)
        pitch = sum(gaps) / len(gaps) / 2 * 25.4 / 72
        assert abs(pitch - 5) < 0.1, pitch
        assert abs(page.rect.width - 595.28) < 1 and abs(page.rect.height - 841.89) < 1
        reports.append({"page": index + 1, "rows": rows, "measuredIntervals": len(gaps), "meanCellMm": round(pitch, 3), "A4": True})
(root / "pdf-scale.json").write_text(json.dumps(reports, indent=2), encoding="utf-8")
print("PASS PDF pitch:", json.dumps(reports))
