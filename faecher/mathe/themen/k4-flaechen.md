# Klasse 4 – Flächen, Maßstab und Kreis

Stand 28.10.2026, gezielter AB-I–III-Abgleich. Routine `generateFlaecheUmfangTask` und `FlaecheUmfangCard` bieten vorgegebene Seiten, Umfang und Fläche; Zeichnen, Maßstab/Kreis und begründete Vergleiche/Suchen fehlten. Routine unverändert übernommen.

Optional ergänzt: `flaechen_entdecken_k4`, Generator `area4Reasoning.ts`, vorhandener `MathReasoningBlock` mit Einzelvermessung.

- AB I: Rechteck mit Lineal/Geodreieck zeichnen und Umfang/Fläche berechnen; Kreis mit Zirkel zeichnen und Mittelpunkt, Radius, Durchmesser markieren.
- AB II: gleicher Umfang bei verschiedenen Flächen, im reinen Drehfall ausdrücklich weiteres Gegenbeispiel; Maßstabsfehler bei 1:100/1:200 korrigieren und Raumplan zeichnen; Durchmesser/Radius bei falscher Zirkelöffnung unterscheiden und richtigen Kreis zeichnen.
- AB III: alle ganzzahligen Rechtecke zu Umfang oder Fläche suchen, Drehungen zusammenfassen, Vollständigkeit begründen und größte Fläche/kleinsten Umfang bestimmen.

Prüfung:

- `tests/math_area4_reasoning.test.cjs`: 2.592 Aufgaben, 100 Seeds/vier Modi plus Randwerte; sieben Varianten, komplette Rechtecksuche unabhängig geprüft, Einheiten, Radius/Durchmesser, Maßstab, Dreh-Grenzfall und maximale Zeichenmaße geprüft. Freie Schülerfelder, Farbe/S/W, Mengen, Standard-Chip, Themen-/Klassenisolation bestanden.
- Typprüfung und gezieltes ESLint des Generators bestanden.
- `scripts/check_math_demand_flow.mjs --area4`: vier Modi, alle drei AB-II-Varianten, Ansichts-/Themenwechsel bestanden; `scratch/lehrplan-ab-roadmap/k4_flaechen/ui/result.json`.
- A4-Katalog `QA_REPORT_DIR=output/math/k4-flaechen`: fünf Fälle 1/6/12/18/24 mit beiden Chips, tatsächliche DOM-Grenzen und Aufgabenerhalt bestanden.
- Alle 16 neuen UI-PDF-Abschnitte und sechs S/W-Seiten vollständig gerendert und visuell geprüft; Zeichenraum für maximal 7 × 3 cm Rechtecke beziehungsweise 6 cm Kreisdurchmesser vorhanden. Lösungen enthalten eindeutige Zeichenkriterien statt einer vorgegebenen Lage. Keine abgeschnittenen Inhalte. Manifeste unter `scratch/lehrplan-ab-roadmap/k4_flaechen/ui/` und `bw/`; S/W-Helfer `scripts/check_math_area4_bw.mjs`.

Grenzen: Stichproben, kein physischer Papierausdruck, keine Gesamtlehrplanabnahme. Freie Zeichnungen ohne vorgedruckte Messfigur; keine neue maßhaltige Messgrafik. Maßstäbe 1:100/1:200, positive ganzzahlige Rechteckseiten. Frühere Belege übernommen.

Nächster Einstieg: Körperansichten und Drehsymmetrie (`k4_geometrie_koerper`). Bestehender Chip verwendet `generateGeometrieKoerperTask` in `klasse2Generator.ts` und `KoerperCard` in `GeometrieItems.tsx` (Steckbriefe). Danach Größen, Daten und Sachaufgaben.

Was du manuell tun musst: nichts.
