# Rechenhäuser: selectable floor count

The selected Rechenhäuser task card offers an app-themed **Ebenen** selector. Auto retains the prior 3–4-floor behavior (subject to the existing finite decomposition pool). Explicit choices are 3–9 in every number domain. Previous 1/2-floor and 10+-floor selections are clamped to the new bounds; Auto remains available and also respects the three-floor minimum. Roofs are chosen from a finite pool with enough distinct positive, carry-compatible decompositions; explicit counts are not silently truncated. The roof itself is not a floor.

`houseFloors` passes through UniversalMathOptions/TopicConfig to the sixth argument of `generateConsistentRechenhaeuser`. Explicit generated house blocks retain `houseFloors` as cache identity. Only a house's cache key changes: other task types are retained. Topic selections, restored form state, materialized continuation pages and card thumbnails carry the setting. New unsaved topics and grade changes reset it to Auto.

The setting applies to both public styles: Normal gezeichnet and Illustriert. It is a generation option, not just a scale or hidden-row setting. Every selected floor has its own two rooms and one missing operand; solutions reveal the original missing values.

Verified:

- `node tests/rechenhaus_floors.test.cjs`: every count from 3 through 9, plus normalization of previous out-of-range choices, 24-house batches, RNG endpoints, distinct positive decompositions, carry rules, matched solution lines, single/mixed cache transitions and unchanged unrelated walls.
- `node tests/worksheet_rechenhaus_floors.test.mjs`: actual pointer selection in the themed menu, Auto, number-domain limits, all four styles, unchanged walls, physical-page persistence, mobile interactions and real PDF exports.
- `uv run --with pymupdf --with pillow python tests/rechenhaus_floors_pdf.py`: physical A4 exports at nine floors in Classic and Illustrated House, 1/4 columns, color/BW; every illustrated writing-window vector counted, all pupil blanks and solution operands independently matched to source data, no clipped strokes, no task rasterization and neutral BW pixels.
- `node tests/math_nontrivial_tasks.test.cjs`, `node tests/illustrated_house.test.cjs`, `node tests/math_mixed_topics.test.cjs`, `node tests/worksheet_graphic_style_cards.test.mjs`, `node tests/worksheet_task_graphic_size_persistence.test.mjs`, `node tests/worksheet_toolbar.test.cjs` and `npx tsc --noEmit` passed.

Actual desktop/mobile screenshots and physical print contact sheet were visually reviewed. Evidence is under `scratch/rechenhaus-floors/`, including PDF exports, `results.json`, `pdf-results.json` and `printed-contact.png`. The fixture deliberately navigates an appended blank page; exported page counts include that real page rather than pretending blank pages disappear.
