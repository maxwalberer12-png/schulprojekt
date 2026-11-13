# Worksheet object styles

## Two shared base styles and the triangle-only partitioned option (current)

All supported objects share **Normal gezeichnet** (`classic`) and **Illustriert** (`illustrated`). The document default has only those two styles. Following the supplied reference, Rechendreiecke additionally offer **Dreigeteilt** (`partitioned`) on their task card and individual diagrams; no other family gains a third style. Card/dialog inheritance remains a separate non-style choice. The illustrated selection resolves to the existing cottage for houses and the existing tent/castle/counting garden/handled box for the other families (`storybook` internally). No artwork or mathematical values are rerolled. Retired frame/handdrawn/friendly variants are no longer offered; old mounted selections normalize to Normal, while an old storybook selection stays illustrated.

Verified with `two_graphic_styles.test.cjs`, `worksheet_two_graphic_styles.test.mjs` and `two_graphic_styles_pdf.py`: exact option labels/inventories, all five families, correct family artwork, global/card/individual precedence, unchanged raw math, mobile pointer menu, page materialization and real color/BW/compact PDF output. The existing style/card/house/object/floor interaction fixtures were migrated to the two-choice contract rather than continuing to select removed options. Physical UI/PDF regressions and TypeScript passed. Evidence: `scratch/two-graphic-styles/`.


## Reference-based partitioned triangles

**Dreigeteilt is the default Rechendreiecke card style**, including its thumbnail before selection and fresh worksheets. The provider and standalone context share that family default. Other families keep their defaults. Explicitly selecting Vom Blatt übernehmen still restores ordinary document inheritance.

`PartitionedTriangleSVG.tsx` draws the reference's three equal-area interior regions, joined at the centroid, and three exterior square answer fields. Inner indices stay top / bottom-left / bottom-right; exterior indices stay left (top+left), bottom (left+right), right (right+top). Missing interior values have a small dashed writing field; all exterior fields keep the reference's square outline. The reference's green word-bank labels are not copied into every exercise. Existing normal and illustrated appearances are unchanged. Style selection is display-only and cannot reroll numbers.

Verification: `partitioned_triangle.test.cjs`, `worksheet_partitioned_triangle.test.mjs`, and `uv run --with pymupdf --with pillow python tests/partitioned_triangle_pdf.py`. Actual pointer-driven card selection, thumbnail, individual/global inheritance, unchanged wall SVGs and raw tasks, mobile, page navigation and Auto/1/2/4 columns passed. Nine real PDFs were independently checked for exact pupil/solution values, adjacent-region sums, three exterior squares per diagram, native task vectors, A4/stroke bounds and neutral BW pixels. Actual printed rasters and the local UI were visually reviewed. Evidence: `scratch/partitioned-triangle/`; the final sample image is cropped from the actual PDF, not reconstructed.

## Direct task-card selection and additional families (historical)

Selected task cards now expose **Objektstil** beside arrangement and size. The card thumbnail updates too. Precedence is individual diagram override → task-card family setting → document default in Blattoptionen. Each override level offers explicit inheritance. Styles live in the mounted editor, not durable save/reload storage. The provider wraps the full `WorksheetEditor`; standalone previews reuse an existing provider or own one when rendered independently.

Supported instructional families:

| Family | Common variants | Extra variant |
| --- | --- | --- |
| Rechenhäuser | Klassisch / Handgezeichnet / Kinderfreundlich | Illustriertes Haus |
| Zahlenmauern, including K3 | same | Bausteinmauer |
| Rechendreiecke | same | Zahlenkärtchen |
| Schüttelboxen | same | Holzrahmen |
| Zehner-/Zwanzigerfelder | same | Holzrahmen |

The new frame variants are restrained constructed SVG details, not generated raster illustrations. Mathematical values, dot coordinates/counts, missing fields and triangle relationships stay intact. Measurement geometry, scales and symmetry tasks are intentionally excluded. Family-specific options are filtered from unrelated object dialogs and cards. The global selector retains the existing four options.

`lib/taskGraphicStyle.ts` owns family support/options. `StyledInstructionalGraphics.tsx` decorates the original renderer's actual item components without replacing their grid or mathematical content. Single-item explicit-density recursion slices style keys with the item. Thumbnails share appearance but suppress editing controls and refit after style changes. Decorative SVG backing masks must remain unstroked so dashed answer outlines cannot acquire an unintended solid border. Native B/W paint neutralizes slate-tinted dots without rasterizing the task diagrams.

Verified directly in this implementation session:

- `node tests/task_graphic_style_cards.test.cjs`: supported/excluded families, filtered variants, changed vectors, unchanged mathematical text and circles, unstroked backing masks.
- `node tests/worksheet_graphic_style_cards.test.mjs`: all five families through normal hydrated UI, card/individual/global precedence, live thumbnails, unchanged raw tasks, 4-column output, mobile hit testing and real color/BW PDF exports.
- `uv run --with pymupdf --with pillow python tests/graphic_style_cards_pdf.py`: five four-page physical PDF fixtures; A4 geometry, identical numeric inventory, pupil blanks vs solution answers, vector tasks, neutral B/W pixels and print-control exclusion. Actual print rasters and desktop/mobile screenshots were visually inspected.
- Existing task-style interaction/PDF tests, task-card UI, illustrated-house unit tests, toolbar tests, full catalogue SSR, pagination, cross-subject density and document-composition tests passed; `npx tsc --noEmit` passed. The existing catalogue SSR harness emits styled-jsx boolean-attribute warnings; this is not a claim of warning-free execution.

Evidence: `scratch/graphic-style-cards/` contains `results.json`, `pdf-results.json`, actual PDFs, page rasters and `printed-contact.png`. Implementation was performed directly, without delegation.

The following sections are historical notes about the earlier increments.

## Additional illustrated-house option (current)

The additional `illustrated` / **Illustriertes Haus** option now uses a genuinely different vector house in `components/mathe/IllustratedHouseSVG.tsx`: tiled roof, chimney, shutters, two large untextured mathematical windows per original floor, flowers and a small door. Facade height follows the existing floors dynamically. Prefixes and systematic reasoning text stay in the existing wrapper. Missing fields stay blank for pupils and reveal the same original values in the solution. Four-digit values use a smaller font to stay inside their fields.

This is an additional option, not a replacement of Classic/Handdrawn/Friendly. Available globally and in individual-house dialogs; other object dialogs do not offer it. Under the house-only global option, walls retain Classic rendering. Existing non-illustrated rendering remains unchanged. Illustrated houses use native neutral vector paint in BW, including searchable answer text.

Parent implemented this increment directly, without any subprocess or model fallback. An SSR regression first failed on the missing illustrated-house marker, then passed after implementation. Independently executed verification:

- `node tests/illustrated_house.test.cjs`: 1/3/6/10 floors, original operand/roof text, student/solution blanks, 4-digit values, systematic instructions, prefixes, native SVG and wall isolation.
- `node tests/worksheet_illustrated_house.test.mjs`: normal hydrated generator, global/local/inherit, exact unchanged walls, no math regeneration or API calls, small/4-column + normal/1-column + large/2-column geometry, real page navigation with stable overrides, mobile pointer selection, student/solution parity and six physical PDFs.
- `uv run --with pymupdf --with pillow python tests/illustrated_house_pdf.py`: six physical A4 PDFs; all house writing windows identified as actual vector paths, correct counts and numeric text, no print controls, neutral BW and unchanged color/BW writing-field positions. Existing Classic walls in the mixed fixture still rasterize in BW; no claim of changing that behavior.
- Existing `worksheet_task_graphic_style.test.mjs`, `task_graphic_size.test.cjs`, `math_document_pages.test.cjs` (197 combinations), `worksheet_toolbar.test.cjs` and `npx tsc --noEmit` passed.
- Parent visually inspected the actual printed student raster and actual mobile screenshot: recognizable house, aligned floors, uncluttered blank windows and no observed clipping. Evidence: `scratch/illustrated-house/`, including results/physical PDFs, printed-student.png, mobile.png and house-from-actual-pdf.png.

The original notes below describe the earlier three-style increment, not the new illustrated house.

## Implemented scope

- Shared document style under Blattoptionen → Objektstil: Klassisch, Handgezeichnet, Kinderfreundlich.
- Individual Rechenhaus/Zahlenmauer diagrams have a screen-only Stil control and a modal with explicit style or Vom Blatt übernehmen.
- Overrides identify individual diagrams, not an entire task type. Keys are retained through document composition, item slicing and continuation materialization.
- Default Classic leaves the original renderer markup unchanged. Other styles change arithmetic container vector paths, without changing numbers, blank answer fields or diagram dimensions.
- Supported diagrams: Rechenhäuser and Zahlenmauern (including their shared-renderer aliases). No claim of universal geometry/illustration coverage.
- State lives in the mounted shared preview. Durable reload/save persistence is not implemented.

## Design qualification

The current handdrawn style uses mildly irregular deterministic Bézier outlines. Friendly uses rounded containers and roof corners. A reviewed physical color contact sheet shows legible, unchanged task layout with no visible overlap, but the changes are restrained. This is NOT a richly illustrated younger-child house or hand-painted object set. That part of the original visual ambition still needs a stronger design pass; technical tests do not constitute visual approval by the user.

## Independently rerun verification

All commands below exited successfully in the parent session:

- `node tests/task_graphic_style.test.cjs`: Classic byte parity, changed vector geometry, unchanged mathematical text and viewBox, student/solution and color/BW, stable diagram identity through composition and update caching.
- `node tests/worksheet_task_graphic_style.test.mjs`: live desktop/mobile interactions, global style, individual override/inherit, data invariance, both-view parity, physical PDF creation and print control exclusion.
- `uv run --with pymupdf --with pillow python tests/task_graphic_style_pdf.py`: six style/color PDFs plus mixed overrides, A4 counts, numeric position/content parity, vector output in color and new BW styles, neutral BW raster channels. Open-dialog export matches closed-dialog text and pixels.
- `npx tsc --noEmit`.
- `node tests/task_graphic_size.test.cjs`.
- `node tests/math_document_pages.test.cjs`: 197 topic/type combinations.
- `node tests/worksheet_toolbar.test.cjs`.
- `node tests/math_mixed_topics.test.cjs`: 58 same-grade topic pairs.

Evidence: `scratch/task-graphic-style/`, including `results.json`, `pdf-results.json`, physical PDFs and `printed-contact-color.png` / `printed-contact-bw.png`. Parent visually inspected the color contact sheet.

Inherited print caveats: Classic BW rasterizes diagrams as before. The solution-only print layout has an approximately 1.5pt existing vertical offset against the corresponding later combined page; the regression reproduces this with Classic and checks styles add no further movement.

## Execution caveat

The implementation subprocess explicitly requested GPT-6.1 Sol. Near its end the runtime reported an automatic fallback to `claude-sonnet-5-5-high` after the requested provider rejected a request, despite the prompt forbidding other models. Therefore exclusive-Sol execution cannot honestly be claimed. The subprocess ended without completing its final verification/report; the parent reran the complete checks listed above directly and authored this report. No Hermes routing settings were changed.
