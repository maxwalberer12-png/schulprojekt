# Public website motion — 11 November 2026

Status: implementation verified on development; full acceptance BLOCKED by protected-file drift outside this task and a later production-build failure. No generator/shared files were edited or reverted by this task. No commits, deployments, live auth submissions or delegated work.

## Changes

Only implementation files under components/site:
- SiteMotion.tsx: small learn-only client island, scoped through its nearest .site-root. IntersectionObserver reveals individual headings, article text and product/example imagery, never whole sections/page containers. Above-fold/hero content remains immediate. Observer is disconnected, click/media listeners removed and attributes/animation variables cleaned on unmount. Revealed items do not replay after preference changes.
- SiteFrame.tsx: retains server component; context attribute, conditional motion island, native focusable main skip destination. Configure/auth and legal pages receive no island.
- PublicPage.tsx and ProductStory.tsx: useful “So funktioniert es” fragment link in existing hero actions, target on the product explanation. Existing copy, fonts, colors, layout and generator destinations retained.
- site.module.css: 16px / 560ms entry, sibling delay capped at 160ms, 2px hover lift for fine hover pointers only; print/reduced-motion/focus-within keep content visible. No html scroll-behavior, global styles, scroll/wheel/touch listeners or dependencies.

Pending items stay fully visible. Only their actual entry animation fades/translates; stalled or unsupported observation cannot leave invisible content, and full-page screenshots do not miss below-fold content.

Fragment navigation is not prevented or replaced with pushState: the browser owns hash, history and native focus/tab behavior. One root click listener enhances the resulting same-document scroll only; modifiers, route links, downloads, alternate targets and skip are excluded. Reduced motion uses native immediate scrolling. No inertial scrolling.

New tooling: tests/site_motion.test.mjs, scripts/site_motion_production.mjs, scripts/site_motion_evidence.mjs. No existing tests weakened or modified. Production runner requires SITE_DEV_PID obtained by explicit current-project process discovery; it stops that exact tree, builds, tests production, and restores development in finally. Do not run while another process is using/building the same .next.

## Verification

RED: before implementation, node tests/site_motion.test.mjs failed waiting for the missing motion island. Then minimal implementation passed. Subsequent coverage extended against actual browser behavior.

PASS on development, final rerun:
- node tests/site_motion.test.mjs: 37 checks at 1440px and 390px. Actual intermediate opacity/transform and settled values; viewport entry/one-time behavior; reduced initial/runtime/re-enable; native fragment URL/back/forward, keyboard activation and destination tab order; modifier/route exclusions; no overflow/global scroll style; print visibility; unsupported/throwing IO; JS-disabled content; auth/legal exclusion; actual fresh generator document and shell without site motion.
- npm run test:site (includes existing public/auth/callback/launch and polish assertions).
- node tests/site_polish.test.cjs (separate earlier run).
- npx tsc --noEmit.
- node tests/generator_workspace_shell.test.cjs.
- node tests/site_browser.test.mjs: existing 115-check browser suite passed once after implementation (shared public frame justified adjacent coverage; not repeatedly rerun).
- git diff --check: no whitespace errors; existing working-copy CRLF notices remain.

Production:
- First next build PASSED, including types, static generation and trace collection; existing generator lint warnings, none in the new site code.
- First real next start motion test PASSED: 29 checks at both sizes. Recorded desktop opacity 0.381464 / translateY 9.89657px and mobile opacity 0.68692 / translateY 5.00928px, then opacity 1 / transform none. Keyboard smooth-scroll samples were y=270 of ~805px and y=169 of ~1193px respectively.
- Later expanded-production retry FAILED during page-data collection: PageNotFoundError for /api/generate. Do not treat the expanded 37-check suite as production-verified. The site implementation had not changed between those builds; test coverage had expanded. Cause of this build failure was not established, and protected backend/generator files were not investigated or changed to fix it.
- Only discovered project dev tree was stopped (initial next dev parent 15420, listener child 37600; next own restored dev parent 28972). Finally restored development again after the failed retry, reported parent PID 19972. Independent final fetch confirmed localhost:3000 HTTP 200.

Screenshots inspected directly: desktop/mobile hero and settled product section. New anchor fits, headings and content remain readable, no horizontal clipping or motion residue. Print checked through real Chromium print-media computed styles, not a physical PDF raster. No separate Safari/Firefox or physical touch-device run; desktop/mobile are Chromium emulations. No separate automated hover-lift, CSS layout-shift metric, or React client-unmount fixture (normal site links use fresh-document navigation); those limits are not implied by the passing checks.

## Protected-file conflict — acceptance cannot be marked complete

The 311-file manifest check PASSED with changed=[] after implementation and initial dev verification. A later check found these seven files had changed during the session, without any write to them from this task:

- components/ArbeitsblattPreview.tsx
- components/useArbeitsblattPreview.tsx
- components/mathe/SizedArithmeticGraphics.tsx
- components/mathe/items/RechenformateItems.tsx
- lib/mathWorksheetPagination.ts
- lib/worksheetDocument.ts
- types/tools.ts

Final observed modifications: 19:32–19:35 UTC, 11 November 2026. Exact expected/actual SHA-256 values and modification times are in scratch/site-motion/final-integrity.json. Their origin is not established; no attempt was made to overwrite other work to restore the manifest. Owner must reconcile this drift before the frozen-generator acceptance criterion can pass. No further production retries while the workspace is changing.

## Parent follow-up integrity observation

Independent follow-up after completion: homepage HTTP 200 and `npm run test:site` passed. The same protected manifest now reports nine differences, also including `components/dashboard/ToolDetailClient.tsx` and `lib/worksheetUpdate.ts`. The workspace is continuing to change outside the website-motion implementation. No protected file was reverted or overwritten to hide this conflict. Accordingly, no claim of a globally byte-identical generator is made for this final state.

## Evidence paths (relative to project)

- scratch/site-motion/results.json — final 37 checks + measured animation/scroll samples.
- scratch/site-motion/final-integrity.json — 311 hashes, seven differences, independent HTTP 200.
- scratch/site-motion/reveal-1440.png and reveal-390.png.
- scratch/site-motion-production/results.json — successful initial 29-check production run.
- scratch/site-motion-production/reveal-1440.png and reveal-390.png.
- scratch/site-motion-production/build-and-qa.log — later build failure and dev restoration.
- scratch/site-qa/results.json — existing 115-check browser run, accompanying hero/full-page/dialog screenshots.

Re-run focused development coverage with node tests/site_motion.test.mjs. Re-run hashes with node scripts/check_site_protected.mjs C:/Users/maxwa/AppData/Local/hermes/cache/scratch/site-polish-protected.json. Do not replace the manifest to disguise the differences.
