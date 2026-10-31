# Klasse 4 – schriftliche Addition/Subtraktion bis 1.000.000

Stand 28.10.2026. Gezielter AB-I–III-Abgleich für `k4_zr1m_schriftlich_add_sub`, keine Gesamtlehrplanabnahme.

`generateSchriftlichTask` und `generateUeberschlagKontrolleK4Task` in `grade34Generator.ts`, Weitergabe an `WrittenCalcGridCard` in `Klasse34Items.tsx` geprüft. Vorhandene Routine-Chips unverändert. Ergänzt: optionaler Chip `schriftlich_entdecken_k4`, Generator `writtenMillionReasoning.ts`, bestehender `MathReasoningBlock` mit Einzelvermessung.

- AB I: sechs Überträge bis 1 M; Entbündeln über fünf Nullstellen, Wertdarstellung vor dem Abziehen und Probe.
- AB II: fehlenden Hunderterübertrag zu T erklären, Fehlerwert 1.000 und Umkehrprobe; Tausenderüberschlag mit zwei um 1 verschiedenen Ergebnisvorschlägen, Grenzen der Kontrolle begründen.
- AB III: alle geordneten Tausenderziffernpaare für zwei Summen mit/ohne Zehntausenderübertrag, Vollständigkeit begründen; auch keine Lösung bei Ziffernsumme 19.

Prüfbelege:

- `node tests/math_written_million_reasoning.test.cjs`: 2.592 Aufgaben, 100 Seeds/vier Modi plus Randwerte; fünf Varianten, alle zehn Ziffernsummen, vollständige Suche unabhängig geprüft. Leere Schülerfelder, Farbe/S/W, Mengen, Standard-Chips und Klassenisolation bestanden.
- Klasse-3-Regression `math_written1000_reasoning.test.cjs` unverändert bestanden; `npx tsc --noEmit` bestanden. Gezieltes ESLint: keine Fehler; drei bestehende Warnungen in `universalMathGenerator.ts`.
- `node scripts/check_math_demand_flow.mjs --written4`: vier Modi, eigener Chip, Ansichten und Themenwechsel bestanden; Beleg `scratch/lehrplan-ab-roadmap/k4_schriftlich/ui/result.json`.
- A4-Katalog mit `QA_REPORT_DIR=output/math/k4-schriftlich`: fünf Fälle 1/6/12/18/24, alle vier Chips, tatsächliche DOM-Grenzen und Aufgabenerhalt bestanden. `output/math/k4-schriftlich/results.json`.
- Alle 16 neuen Abschnitte der acht UI-PDFs und sechs S/W-Seiten vollständig gerendert und visuell geprüft. Vollständige Lösungen, freie Schülerfelder, keine abgeschnittenen Inhalte. Manifeste unter `scratch/lehrplan-ab-roadmap/k4_schriftlich/ui/` und `bw/`. S/W-Prüfhelfer `scripts/check_math_written_million_bw.mjs`.

Grenzen: Stichproben für diesen Umfang, kein physischer Papierausdruck, keine Gesamtfreigabe. S/W-Auditkopf enthält den Themenschlüssel; normaler UI-Weg zeigt den lesbaren Titel. Frühere unveränderte Belege übernommen.

Nächster Einstieg: `k4_schriftlich_multiplikation`, Standard-Chip `schriftlich_multiplikation`; `generateSchriftlicheMultiplikationTask` / `computeWrittenMultiplicationSteps` in `grade34Generator.ts`, `SchriftlichCard` in `Klasse34Items.tsx`. Ein-/zweistellige Faktoren, Nullstellen/Teilprodukte, Überträge, Überschlag, begründete Fehler und vollständige Suche abgleichen. Danach Division, Geometrie, Größen, Daten, Sachaufgaben.

Was du manuell tun musst: nichts.
