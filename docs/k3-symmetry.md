# Klasse 3: Achsensymmetrie am Gitternetz

## Scope

The K3 selector `achsensymmetrie_k3` still emits the existing shared rendering type `achsensymmetrie`. Class 2's four source patterns and quantity limit remain unchanged. The K3 task keeps its existing title/topic route, but replaces the two static open lines with a repeatable varied pool.

## Exercise design

- Nine families: triangle, non-square rectangle, square, trapezoid, L shape, staircase polygon, arrow polygon, pentagon/house shape and an open zigzag line.
- Shuffle families and use each once before repeating a family. Change placement, source side and along-axis orientation without changing the named shape's geometry.
- Alternate vertical/horizontal central axes and cover all four source sides within four tasks. Diagonal axes and off-grid vertices are deliberately not included.
- Explicit 8×8 square grids, axis at coordinate 4, integer source/reflected vertices inside 0..8. Sources lie entirely and strictly on one side of the axis. The blank opposite side remains available for drawing.
- A `closed` flag closes both source and solution SVG paths; open lines remain open. Every source corner/end has a visible point marker.
- The pupil instruction explains counting perpendicular to the axis, equal distance, vertex order and closing polygons. Card captions identify the shape and axis orientation without revealing the answer.
- Up to 24 tasks, with exact quantities and no duplicate geometry within a worksheet. Prefixes and solution entries follow every item. Quantity is not a promise to fit on one A4 page.

## Implementation

`lib/generators/mathe/achsensymmetrieK3Generator.ts` owns the finite shape/placement pool. The former export in `klasse3Generator.ts` re-exports it. `mathTaskCountPolicy.ts` no longer applies the former two-item fixed limit to the K3 key.

The existing symmetry parser/card in `components/mathe/items/GeometrieItems.tsx` accepts optional `axisDirection`, `axisRow`, `closed`, `figureName` and `shapeKey` metadata. Missing metadata preserves the old vertical/open renderer defaults. Its horizontal fallback reflection is `(x, 2*axisRow-y)`, vertical is `(2*axisCol-x, y)`.

Display-only density canonicalizes the K3 selector key to the emitted shared type in `lib/taskRowDensity.ts`; otherwise choosing 1/2 columns silently does nothing. Topic-local settings keep K2/K3 independent. These controls preserve points and solutions.

## Verification

- `node tests/math_k3_symmetry_variety.test.cjs`: quantities 1/2/4/9/24, nine-family cycles, all source sides, both axes, no duplicate geometry, bounds, equal edge lengths, signed polygon areas, independent reflection oracle and extreme/seeded RNG. Includes the real universal generator route.
- `node tests/math_k3_symmetry_render.test.cjs`: fallback horizontal reflection, both actual SVG axis directions, closed/open paths, captions and pupil/solution separation in color and BW.
- `node tests/m3_05_symmetrie.test.cjs` and `node tests/achsensymmetrie_k2.test.cjs`: existing grade-specific contracts, with K3 assertions extended to distinguish the two legitimate axis directions.
- `node tests/worksheet_k3_symmetry.test.mjs`: real hydrated K3 topic/selector, 9/24 tasks, every rendered source/solution SVG against independent coordinate expectations, reroll, actual Auto/1/2-column state, unchanged content, mobile and PDF exports. It exports the enlarged one-column case as well, not only Auto.
- `uv run --with pymupdf python tests/k3_symmetry_pdf.py`: actual physical A4 page counts, every caption/figure, vector source bounds, BW raster neutrality and every exported page rasterized under `scratch/k3-symmetry`.
- `node scripts/check_math.cjs`, `node tests/generator_settings.test.cjs`, and `node tests/math_task_quantities.test.cjs`: broader regression coverage.

Existing open worksheets are not automatically rerolled by a source change. Use the normal **Neu würfeln** action for fresh K3 tasks.
