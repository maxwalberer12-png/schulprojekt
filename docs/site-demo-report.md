# Focused homepage hero + original-output comparison

Implemented directly with GPT-6.1 Sol; no subagents, commits or deployment. Scope stopped at the homepage hero and its inline comparison. Existing lower-page sections, footer, branding, auth, billing and legal content were not redesigned.

## Delivered

- Approved German headline and description, two-line desktop headline and primary generator CTA above the fold at 1264×569, 1280×720 and 1440×900; also checked 390×844 and 360×844.
- Existing cream/forest palette and self-hosted Newsreader/Manrope retained.
- Inline `SiteDemo` replaces the old homepage miniature A4. Readable original worksheet crop, explicit crop caption, full-sheet native dialog and current original PDF link.
- Four prepared original exports, clearly labelled `Beispielvorschau · vorbereitete Originalausgaben`; not a live generator. `Kompakt` / `Mehr Schreibplatz` and `Schülerblatt` / `Lösungen` switch actual PNG/PDF pairs.
- “Mehr Schreibplatz” means two tasks per row instead of three: more space BETWEEN houses. Individual writing cells are not claimed to grow. The nearby explanation states the actual difference.
- Labelled toggle groups with aria-pressed, native buttons, concise polite live status, preloaded local PNGs, retained old preview while replacement loads, fixed crop dimensions, immediate SSR default image/PDF, and no autoplay. Existing ExamplePreview dialog reused without remounting on selection.

## Export provenance and independent validation

`scripts/capture_site_demo.mjs` opened a fresh isolated Chrome profile and the normal hydrated `/dashboard/tool/aufgaben-differenziert` form on port 3000. It selected Rechenhäuser, quantity 6, generated ONCE, then changed only actual `Aufgaben pro Zeile` controls (3 / 2), actual student/solution toolbar controls, and actual combined-print selection (off). It used Page.printToPDF without injecting tasks, replacing rendering or hiding views with arbitrary CSS. Items and solutionItems were asserted identical through layout changes.

Artifacts: `public/site/demo/` contains four one-page PDFs, unedited 108-dpi PyMuPDF rasters, extracted text, original task data and `manifest.json` with layout/view/settings, task signature, page size/count and PDF/PNG SHA256 hashes. Original `public/site/export-manifest.json` and existing example assets were preserved.

`uv run --with pymupdf python tests/site_demo_pdf.py` passed: exact PDF numeric sequences match the source tasks for every student/solution output, all 23 floor sums are correct, extracted content is identical across layout variants, and all four outputs are one physical A4 page. All four raster images were visually inspected: six houses, correct solutions, no clipping and no account identity. This is a fixed captured task set; rerunning the capture script intentionally generates a new set and requires rerunning the PDF validation/raster step.

## Tests and production verification

- Baseline `npm run test:site`: PASS before edits.
- TDD RED: new browser regression failed on the old hero headline. A later crop regression failed before adjusting the crop. The first interaction run caught rapid layout/view clicks overwriting each other; selection updates now merge against the latest selection.
- The inherited SSR test then failed on its superseded exact old homepage PNG. Updated it to assert the new genuine SSR image/PDF, four manifest hashes with one task signature, and preservation of the old original image/PDF on `/beispiele`; no fabricated preview accepted.
- Final `npm run test:site`: PASS.
- `npx tsc --noEmit`: PASS. There is no `npm run typecheck` script in this repository; that requested spelling was attempted and reported missing before using the actual TypeScript command.
- `node tests/generator_workspace_shell.test.cjs`: PASS.
- `node tests/site_demo.test.mjs`: PASS, 86 browser checks over all five requested viewports. Covers CTA geometry, overflow, four selected image/PDF states, decoded local images, rapid paired selection, Enter activation, modal focus/scroll lock, Escape/focus restoration, reduced-motion CSS and JavaScript-disabled original image/PDF.
- `SITE_DEV_PID=19972 node scripts/site_demo_production.mjs`: PASS. PID 19972 was first independently discovered as this project's `next dev -p 3000` parent, with matching cwd and child; no name-wide Node kills. No other Next build was present in process discovery. The script stopped that server, completed a production Next build, started production on 3210, passed the same 86 focused demo checks, stopped its own production process, and restored dev port 3000 with HTTP 200 (new parent PID 17732).
- Build succeeded with existing warnings in protected generator files; those were not modified to silence warnings. No new site-component lint warnings were printed.
- `git diff --check`: PASS, with inherited CRLF conversion notices.
- Fresh protected manifest check BEFORE edits: 313 checked, changed: []. Final check AFTER production build: 313 checked, changed: []. No external protected drift observed against `C:/Users/maxwa/AppData/Local/hermes/cache/scratch/site-demo-protected.json`.

## Visual evidence

Production evidence directory:
`C:/Users/maxwa/AppData/Local/hermes/cache/scratch/site-demo-production/`

- `results.json`: exact 86 checks.
- `hero-1264x569.png`, `hero-1280x720.png`, `hero-1440x900.png`, `hero-390x844.png`, `hero-360x844.png`.
- `demo-1264.png`, `demo-390.png`, `dialog-1264.png`, `dialog-390.png`.

Short desktop, larger desktop, mobile hero, mobile cropped comparison and full-sheet dialogs were visually reviewed. On mobile the preview deliberately crops horizontally to keep numbers readable; the caption says it is an excerpt, and full-sheet/PDF access is explicit. The full-sheet modal scales down on a narrow phone; the PDF remains available for native zoom. No real screen-reader certification is claimed by DOM/keyboard checks.

## Remaining public-launch blockers (unchanged)

`node scripts/site-launch-audit.mjs` still reports NOT READY. Missing configuration: SITE_OWNER_NAME, SITE_OWNER_ADDRESS, SITE_CONTACT_EMAIL, SITE_URL, SITE_HOSTING_PROVIDER, SITE_HOSTING_REGION, SITE_SUPABASE_REGION. Outstanding confirmations: SITE_LEGAL_REVIEWED, SITE_AUTH_URLS_VERIFIED, SITE_SMTP_VERIFIED, SITE_DPA_VERIFIED, SITE_ABUSE_PROTECTION_VERIFIED, SITE_ACCESSIBILITY_REVIEWED. No registration, real auth, mail delivery, database writes or launch approvals were performed. This focused hero task does not resolve those separate launch items.
