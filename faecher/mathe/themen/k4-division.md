# Klasse 4 – schriftliche Division

Stand 28.10.2026. Gezielter AB-I–III-Abgleich, keine Gesamtlehrplanabnahme.

`generateSchriftlicheDivisionTask`, Divisionsroutine und `computeWrittenDivisionSteps` (`grade34Generator.ts`) sowie Treppenraster in `SchriftlichCard` (`Klasse34Items.tsx`) gezielt gelesen. Standard-Chip unverändert. Optional ergänzt: `division_entdecken_k4`, Generator `division4Reasoning.ts`, vorhandener `MathReasoningBlock` mit Einzelvermessung.

- AB I: Quotientennull, schriftliche Rechnung/Probe; mehrstellige Division mit Rest, Divisoren einschließlich 10 und vollständige Probe.
- AB II: ausgelassene Quotientennull durch Probe widerlegen und Stellenwert erklären; richtige Gleichheit mit unzulässig großem Rest korrigieren und Restbedingung begründen, auch Rest 0.
- AB III: alle Ausgangszahlen zu gegebenem Quotienten/Divisor einschließlich Divisor 1 und Rest 0; alle Divisoren 2 bis 10 zu vorgegebenem Rest mit Quotienten/Proben und Vollständigkeitsbegründung.

Prüfbelege:

- `node tests/math_division4_reasoning.test.cjs`: 2.592 Aufgaben, 100 Seeds/vier Modi plus Randwerte; sechs Varianten, Divisionsidentität, Quotientennull, Restbedingung und beide vollständigen Suchen unabhängig geprüft. Farbe/S/W, freie Schülerfelder, Standard-Chip, Mengen und Klassenisolation bestanden.
- `npx tsc --noEmit` und gezieltes ESLint des Generators bestanden. Klasse-4-Addition/Subtraktion und Multiplikation nach Integration erneut bestanden.
- `node scripts/check_math_demand_flow.mjs --division4`: vier UI-Modi, beide AB-II-Varianten, eigener Chip, Ansichts-/Themenwechsel bestanden. Beleg `scratch/lehrplan-ab-roadmap/k4_division/ui/result.json`.
- A4-Katalog mit `QA_REPORT_DIR=output/math/k4-division`: fünf Fälle 1/6/12/18/24, beide Chips, tatsächliche DOM-Grenzen und Aufgabenerhalt bestanden. `output/math/k4-division/results.json`.
- Alle 16 neuen Abschnitte der acht UI-PDFs und sechs S/W-Seiten vollständig gerendert und visuell geprüft. Freier Raum für schriftliche Rechnung, freie Schülerfelder, vollständige Lösungen ohne Abschneiden. Manifeste unter `scratch/lehrplan-ab-roadmap/k4_division/ui/` und `bw/`. S/W-Helfer `scripts/check_math_division4_bw.mjs`.

Grenzen: Stichproben, kein physischer Ausdruck, keine Gesamtfreigabe. Divisoren 1 bis 10, keine allgemeine zweistellige Division. Kein neuer Treppenrenderer; bestehende Routinen unverändert übernommen. S/W-Auditkopf enthält den Themenschlüssel, normaler UI-Weg zeigt den lesbaren Titel.

Nächster Einstieg: Klasse 4 Geometrie. `k4_flaeche_umfang` mit `generateFlaecheUmfangTask` und `FlaecheUmfangCard` in `grade34Generator.ts` / `Klasse34Items.tsx`; `k4_geometrie_koerper` über `geometrie_koerper` in `universalMathGenerator.ts` gezielt verfolgen. Umfang/Fläche, Maßstab, Kreis sowie Körperansichten und Drehsymmetrie gegen gemeinsame Vorgaben abgleichen. Danach Größen, Daten, Sachaufgaben.

Was du manuell tun musst: nichts.
