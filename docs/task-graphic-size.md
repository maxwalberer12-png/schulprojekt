# Independent size and arrangement for arithmetic diagrams

## User controls and scope

Only **Zahlenmauern** (including K3) and **Rechenhäuser** gain **Aufgabengröße → Klein / Normal / Groß** beneath their existing **Aufgaben pro Zeile → Auto / 1 / 2 / 3 / 4** control. The default is Normal. The size menu reuses the app-themed `AppSelect`, including keyboard operation and mobile/dark styling. Other task formats retain their rendering and sizing policy.

The column selector arranges independent cells. A centered inner graphic frame independently limits preferred size. Fewer columns do not enlarge graphics; columns that cannot fit the preferred width shrink them proportionally. Preferred frame widths are 144 / 200 / 280 CSS px for standard three-level walls and houses, including each primitive's own small padding. Walls with more levels increase preferred width in proportion to their intrinsic brick count, preserving normal writing-field scale where space permits. Auto chooses up to four columns from preferred width and the 703px paper content box; standard small/normal/large diagrams use four/three/two columns. Explicit columns take precedence. Physical A4 pagination remains automatic.

## Data and rendering

- `lib/taskGraphicSize.ts`: opt-in/canonical type matching, validated size settings, preferred widths, Auto columns and display-only application.
- `components/mathe/SizedArithmeticGraphics.tsx`: shared pupil/solution arrangement using the existing wall/house primitives and parsers; original object/answer data are not rewritten.
- `GeneratedTask.graphicSize`: optional `small | normal | large` metadata, preserved by preview parsing and page splitting.
- `UniversalMathOptions.taskGraphicSizes` and form `task_graphic_sizes`: per-type sizes captured by pinned-topic and page snapshots. Layout settings remain excluded from generation triggers/cache identity; changing size/columns neither rerolls numbers nor calls generation APIs.
- Materialized continuation pages restore both size and columns from the first active source topic, rather than inheriting the last-edited topic's controls.
- `mathWorksheetPagination.ts` uses the same Auto column calculation as the renderer. Whole measured diagram blocks retain their measured height; partial rows use per-row maxima and graphic grid spacing. Auto must not sum every item as though it occupied an entire row.
- `ArbeitsblattPrintStyles.tsx` stretches the primitive within its bounded frame, not across the complete worksheet column. Its original aspect ratio remains intact.

## Verification performed

1. `node tests/task_graphic_size.test.cjs`: observed genuine RED for missing bounded Normal graphics, Auto row-height accounting, pinned-topic sizes and display-label rendering, followed by GREEN; covers opt-in scope, both views, independent size/columns, aliases, safe defaults, cache identity and copied selection settings.
2. `node tests/worksheet_task_graphic_size.test.mjs`: observed missing size-control RED, then GREEN for **30 live combinations** (two types × three sizes × Auto/1–4), eight original items per type, unchanged IDs/values/solutions, real custom-popup/keyboard selection, actual SVG aspect ratios and bounded sizes, Auto versus equivalent explicit-column page counts, independent types, mobile hit tests, theme-invariant paper geometry and a correctly dark popup. No API calls from display-only changes. Saves six real student/solution PDFs.
3. `uv run --with pymupdf python tests/task_graphic_size_pdf.py`: independently read all **six actual PDFs**; verified A4 and student/solution page counts, matched physical vector brick/answer-box sizes against expected dimensions, checked containment and absence of editing controls, rasterized representative pages. Visually reviewed normal single-column walls, large two-column houses and small four-column houses.
4. `node tests/worksheet_task_graphic_size_persistence.test.mjs`: observed wrong active-topic control size after materialization, then GREEN for pinned-topic restore, unchanged task data, automatic continuation materialization and independent manual pages.
5. Existing cross-subject row-density unit/browser suites, explicit-large one-column browser/PDF regression, empty-selection and task-preview-card browser suites, print contract, TypeScript and targeted diff check passed. The older large-density fixture now explicitly chooses Groß instead of assuming that one column must inflate a diagram. The older card fixture explicitly selects its initial house, preserving the accepted empty initial selection.
6. `node scripts/check_math.cjs`: **81/81 checks passed** (80 isolated math suites plus TypeScript). The new graphic-size tests are additionally executed explicitly because the core runner intentionally excludes generic UI suites.

Artifacts: `scratch/task-graphic-size/results.json`, `pdf-results.json`, `persistence-results.json`, desktop/mobile screenshots and six PDFs. Screenshot collection waits for popup positioning/theme commits instead of capturing its initial light-colored mount frame.
