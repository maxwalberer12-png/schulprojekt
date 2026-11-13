# Illustrated instructional objects

Four dedicated illustrated motifs are now reached through the common **Illustriert** choice. Every menu offers only **Normal gezeichnet** and **Illustriert**, plus a separate inheritance choice where applicable. The task card, individual dialog and document default route to the appropriate motif; the illustrated cottage remains the house renderer.

| Task | New visible option |
| --- | --- |
| Rechendreiecke | Illustriertes Rechenzelt |
| Zahlenmauern, including K3 | Illustrierte Zahlenburg |
| Zehner-/Zwanzigerfelder | Illustrierter Zählgarten |
| Schüttelboxen | Illustrierte Schüttelbox |

All four use the internal `storybook` renderer value. The public common `illustrated` selection is mapped by family in `lib/taskGraphicStyle.ts`. The card uses the existing app-themed AppSelect, with a 280px popup for the complete option names and the same compact trigger footprint as the old control. Existing per-item > per-card > worksheet-default precedence is preserved. The global illustrated selector now chooses the correct artwork for each supported family.

## Drawing contract

`IllustratedObjectSVG.tsx` draws genuinely different vector scenes: a fabric tent with flag, ropes, seams and stakes; a castle with battlements, pennants, sandstone writing bricks and plants; a raised wooden counting garden with seedlings and a butterfly; a handled two-chamber box with lid, glass shell and stand. Warm restrained colors complement white mathematical spaces.

The original mathematical SVG content stays in a single translated `data-instructional-core` group. Number values, missing-field rules, sums, circle counts/radii/coordinates, ten-/twenty-frame grouping and pupil/solution distinctions remain intact. Decorative marks use paths/rectangles, never extra dots or circular fruit that could be mistaken for counted counters. Decorations are separated from the actual counting compartments. Unstroked opaque backing masks remain unstroked. Sandstone borders leave white inner writing areas.

These are deliberately constructed vectors, not MOSS-generated raster artwork. No filters, embedded images, random illustration generation or API calls are needed for a style change. A larger drawing can legitimately repaginate; the mathematical inventory must not change. Native monochrome paint preserves task vectors and independently tested gray values, including triangle solution fields and the box's shaded compartment. Existing Classic output remains unchanged.

## Verification

- `node tests/illustrated_objects.test.cjs`: family-filtered new options, untouched house option, detailed scene markers, unchanged pupil/solution numeric text and circular counting marks; ten/twenty frames, 3-/6-row walls, both color modes.
- `node tests/worksheet_illustrated_objects.test.mjs`: normal hydrated selection of all four families; thumbnails update, raw math remains unchanged, individual/card/global precedence works, full option names fit the themed popup, Escape closes it, mobile controls remain hit-testable, and actual color/BW/compact PDFs are produced.
- `uv run --with pymupdf --with pillow python tests/illustrated_objects_pdf.py`: physical A4 geometry, numeric inventory and circular vector-path parity with Classic, student blanks versus solution values, no clipped strokes or rasterized tasks, neutral BW RGB pixels, and actual preview/contact-sheet crops.
- Existing graphic-style/card, illustrated-house, Rechenhaus-floor, cross-catalog SSR and row-density regressions and TypeScript checks passed. The existing SSR styled-jsx boolean-attribute warnings are not new product failures or evidence of browser console errors.

Evidence: `scratch/illustrated-objects/` contains the exported PDFs, all rendered pages, browser screenshots, `results.json`, `pdf-results.json`, and `review-crops.json`. `neue-illustrierte-stile.png` is cropped directly from the real student PDF, not fabricated as a worksheet mockup. The actual color, monochrome and compact paper rasters and the option popup were visually reviewed.
