# Public-site polish report

Date: 11 November 2026
Project: C:/Users/maxwa/Documents/kischulprojekt
Scope: public marketing, examples, information/legal-draft pages and auth/account presentation only. No commits or deployment. No subagents. Existing unrelated dirty worktree retained.

## Delivered

- Retained cream and forest green and the provisional Schul-Assistent name. Removed the decorative letter/spark mark from the header rather than inventing a logo.
- Self-hosted Newsreader headlines and Manrope UI/body, scoped through the public CSS module only. Original upstream variable fonts and both SIL OFL licenses are under public/site/fonts; SOURCES.txt records exact download origins. No next/font or root-layout/global typography changes.
- More compact desktop hero, clearer type hierarchy, restrained borders, deliberate spacing and quieter hover/pressed/focus states. Reduced-motion override retained and tested.
- Real generator workspace photograph/screenshot, not reconstructed HTML. Cropped to the generator workspace: x=288, y=55, width=1152, height=910 from a 1440x1000 browser viewport. Application sidebar, account identity and header excluded. Visually inspected for personal information.
- Product storytelling covers actual task selection, quantities, tasks per row, task size, multiple pages, illustration library, student/solution views and browser PDF printing. Generator source and existing controls/tests were inspected; two fresh exports were made using UI selections and explicit quantities.
- Retained original Rechenhäuser/Kopfrechnen PDF/PNG. Added a genuine six-task Zahlenmauern export for class 1 and a genuine four-task Achsensymmetrie export for class 3. Each PDF has one A4 student page; preview PNGs are first-page rasters, not edited worksheets. Three distinct original PDFs are linked and fetched/validated in browser QA. public/site/export-manifest.json records selections, provenance, page counts, PDF hashes and screenshot crop.
- Small client islands for route-aware navigation and native dialog previews. SiteFrame and page composition remain server components. No homepage-wide client conversion and no generator overlays.
- Native dialog preview: labelled, keyboard activation, native modality, focus confinement, close button, Escape, backdrop dismissal, focus return and body scroll restoration. Desktop and mobile exercised.
- Configure-focused auth layout: shared public identity, no marketing closing CTA on account/access pages, clear field boundaries and pressed visibility/mode states. Errors now receive keyboard focus. Registration legal links are separate 44px targets rather than awkward inline links. Auth validation, providers, backend configuration, redirects and access policy were not changed.
- Legal drafts, noindex, missing operator/support details, pilot-code security warning, no cloud library and no payments remain honest. No testimonials, invented usage statistics, Google login or paid plans added.

## Baseline and test-first evidence

Initial commands, before implementation:

    node scripts/check_site_protected.mjs C:/Users/maxwa/AppData/Local/hermes/cache/scratch/site-polish-protected.json
    npm run test:site
    npx tsc --noEmit
    node tests/generator_workspace_shell.test.cjs

All passed; protected check parsed 311 entries, changed=[].

Interaction/typography contract was written before its implementation:

    node tests/site_polish.test.cjs

Initial RED: ENOENT for components/site/SiteNavigation.tsx. The contract also requires aria-current, native dialog lifecycle/scroll handling and local font declarations. Implemented navigation/preview/font slice, then the contract and all original site suites passed. This initial red is a source/component contract, not a claimed pre-implementation browser interaction failure.

Separate live-browser error-focus regression:

    node tests/site_browser.test.mjs

RED: AssertionError, "local validation error receives keyboard focus" after a real local password-confirmation mismatch. Added focusable error summary and focus effect; subsequent browser runs GREEN. No signup request was sent by that validation.

The existing browser suite was extended, not weakened. Its original auth, callback, mobile-menu and generator-shell assertions remain. Full navigations check changed performance.timeOrigin and actual destination pathname, including mobile-menu navigation and generator guard. Keyboard Enter requires the CDP text character; the initial browser-driver timeout was corrected without replacing keyboard activation with a click.

## Final verification

Executed successfully on the final application sources:

    npm run test:site
    npx tsc --noEmit
    node tests/generator_workspace_shell.test.cjs
    node scripts/check_site_protected.mjs C:/Users/maxwa/AppData/Local/hermes/cache/scratch/site-polish-protected.json
    npm run build > C:/Users/maxwa/AppData/Local/hermes/cache/scratch/site-polish-build.log 2>&1
    node scripts/run_site_production_qa.mjs

Production QA: 115 parsed checks, 53 screenshot records, zero uncaught browser exceptions. All 14 public/auth routes exercised at 1440x1000, 1280x800, 390x844 and 360x800. One h1 and no horizontal overflow; visible controls checked for >=44x44 targets at 1280 and 360. Explicit native preview interaction checks on desktop and 390 mobile. Local document.fonts entries loaded, two local font resources observed, no third-party resources on the examples page. Reduced-motion transition duration checked. Original PDFs returned HTTP 200 and %PDF- signatures. Anonymous account/update restrictions and unchanged production generator login guard passed.

The existing parent dev process proc_50c3d2ad51f7 was reported already exited/killed by process manager. No process was killed based merely on a port number. Before building, netstat had no 3000 listener and curl could not connect. Production runner started its own isolated server and shut it down. No build was run against a concurrently serving dev .next directory.

After production QA:

    npm run dev -- --port 3000
    curl -s -o C:/Users/maxwa/AppData/Local/hermes/cache/scratch/site-polish-dev-home.html -w 'Dev homepage HTTP %{http_code}\n' http://localhost:3000
    node tests/site_browser.test.mjs
    node scripts/check_site_protected.mjs C:/Users/maxwa/AppData/Local/hermes/cache/scratch/site-polish-protected.json

Dev restart: proc_39c30387ee3d, homepage HTTP 200. Dev browser suite: 115 checks passed, including actual existing generator shell without public-site overlays. Final protected check: 311 entries, changed=[].

## Evidence paths

All following paths relative to C:/Users/maxwa/Documents/kischulprojekt unless absolute:

- scratch/site-qa/production-results.json — final production result and check labels.
- scratch/site-qa/production-evidence/ — preserved copies of all 53 production screenshots plus production results, before dev screenshots were regenerated.
- scratch/site-qa/results.json — subsequent passing development-browser result.
- scratch/site-qa/polish-verification-summary.json — programmatically counted production checks/screenshots, protected hashes and PDF/font facts.
- scratch/site-qa/production-evidence/home-desktop.png
- scratch/site-qa/production-evidence/page-home-1280.png
- scratch/site-qa/production-evidence/home-mobile.png
- scratch/site-qa/production-evidence/page-home-360.png
- scratch/site-qa/production-evidence/product-story-desktop.png
- scratch/site-qa/production-evidence/full-home-desktop.png
- scratch/site-qa/production-evidence/full-funktionen-desktop.png
- scratch/site-qa/production-evidence/full-beispiele-desktop.png
- scratch/site-qa/production-evidence/full-registrieren-desktop.png
- scratch/site-qa/production-evidence/example-dialog-desktop.png
- scratch/site-qa/production-evidence/example-dialog-mobile.png
- Full-page desktop captures and 1280/360 viewport captures also exist for all other public/auth routes.
- public/site/export-manifest.json — all three genuine examples plus workspace provenance.
- public/site/fonts/SOURCES.txt and *-OFL.txt — font provenance and licenses.
- C:/Users/maxwa/AppData/Local/hermes/cache/scratch/site-polish-build.log — complete final build output.
- C:/Users/maxwa/AppData/Local/hermes/cache/scratch/site-exports.mjs — fresh browser-only capture procedure.
- C:/Users/maxwa/AppData/Local/hermes/cache/scratch/site-raster.py — preview rasterization.
- C:/Users/maxwa/AppData/Local/hermes/cache/scratch/site-final-evidence.py — PDF/manifest/hash/evidence checks.

## Substantive visual/content review and slop audit

Reviewed real production screenshots, not only passing DOM assertions: complete homepage, feature/examples/prices pages, full registration, desktop sign-in, 1280 first viewport, 360 mobile, real task exports and desktop/mobile dialog. The homepage reads as an editorial educational product rather than a cloned analytics SaaS. No gradients, new accent palette, fake browser chrome, testimonial cards, metrics or fabricated product UI. Actual worksheet/task pixels carry the visual argument. Removed unused constructed-worksheet CSS rules. Restrained motion, no scroll animations.

Review found and corrected two concrete issues before the final build: the feature page's product section linked to itself, and inline 44px legal links disrupted registration text rhythm. Feature detail now points to examples; registration caveat is continuous text followed by separate accessible legal links. Mobile auth eyebrow size was also corrected after visual inspection. The fresh original worksheets were visually inspected: unclipped and legible, solvable number walls, sufficient grid space for all reflected figures. The broad symmetry PDF topic heading is the generator's actual existing topic title, not marketing retouching.

## Limits and launch blockers (not concealed)

- Build passes, but prebuild correctly says NICHT STARTBEREIT. Missing operator/address/contact/site URL/hosting/auth-region settings and legal/auth-URL/SMTP/DPA/abuse/accessibility confirmations remain. This polish does not grant a legal, security or public-launch approval.
- Build emits existing warnings in frozen generator/other non-site files. They were not modified to make the build quieter. No new site-component warning was reported in the final build log.
- No real signup, live login, sent recovery email, account mutation, mail or API write was performed. The only recorded recover attempt in browser QA is the deliberately Chrome-blocked offline failure simulation; no delivery or successful account lifecycle is claimed. Production anonymous guard and local validation are tested, not a real signed-in account session.
- No screen-reader hardware/manual assistive-technology audit or cross-browser Safari/Firefox signoff; automated browser work used Chrome. Mobile device emulation is not a physical-device claim.
- Three sample PDFs are representative, not a comprehensive generator correctness audit. Multi-page and illustration capabilities are supported by existing source/controls/tests, but those are not falsely presented as newly exported marketing examples.
- Font files are unmodified variable TTFs (Manrope 164700 bytes, Newsreader 451664 bytes), served locally. No external font service or global stylesheet changes.
