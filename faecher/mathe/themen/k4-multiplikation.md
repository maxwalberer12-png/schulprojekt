# Klasse 4 – schriftliche Multiplikation

Stand 28.10.2026. Gezielter AB-I–III-Abgleich, keine Gesamtlehrplanabnahme.

Routine `generateSchriftlicheMultiplikationTask`, Teilprodukte in `computeWrittenMultiplicationSteps` (`grade34Generator.ts`) und `SchriftlichCard` (`Klasse34Items.tsx`) geprüft. Standard-Chip unverändert. Optional ergänzt: `multiplikation_entdecken_k4`, Generator `multiplication4Reasoning.ts`, vorhandener `MathReasoningBlock` mit Einzelvermessung.

- AB I: vierstellige Zahl mit einstelligem Faktor, Einerübertrag; zweistelliger Faktor einschließlich Einerziffer 0, Zehner-/Einerteilprodukt und Stellenwertbegründung.
- AB II: fehlende Zehnergewichtung erklären, beide Teilprodukte und Ergebnis verbessern, Fehlerwert begründen; Überschlag gegenüber zwei um 1 verschiedenen Ergebnissen und genaue Prüfung.
- AB III: alle zweistelligen Faktoren mit vorgegebener Ziffernsumme einschließlich Einerziffer 0 suchen, Produkte ordnen, Vollständigkeit und Produktabstände begründen.

Belege:

- `node tests/math_multiplication4_reasoning.test.cjs`: 2.592 Aufgaben über 100 Seeds/vier Modi plus Randwerte, fünf Varianten; vollständige Faktorsuche unabhängig über alle Zahlen 10–99, Teilprodukte, Nullstellen, Übertrag, Fehlerwert und dargestellte Gleichungen geprüft. Farbe/S/W, freie Schülerfelder, Mengen, Standard-Chip und Klassenisolation bestanden.
- `npx tsc --noEmit` und gezieltes ESLint des Generators bestanden.
- `node scripts/check_math_demand_flow.mjs --multiplication4`: vier UI-Modi, eigener Chip, Ansichts-/Themenwechsel bestanden. `scratch/lehrplan-ab-roadmap/k4_multiplikation/ui/result.json`.
- A4-Katalog mit `QA_REPORT_DIR=output/math/k4-multiplikation`: fünf Fälle 1/6/12/18/24, beide Chips, tatsächliche DOM-Grenzen und Aufgabenerhalt bestanden. Ein erster Lauf scheiterte beim Laden des Audithelfers; sequenzielle Wiederholung vollständig bestanden.
- Alle 16 neuen Abschnitte der acht UI-PDFs und sechs S/W-Seiten vollständig gerendert und visuell geprüft: ausreichender Rechen-/Begründungsraum und vollständige Lösungen ohne Abschneiden. Manifeste unter `scratch/lehrplan-ab-roadmap/k4_multiplikation/ui/` und `bw/`. S/W-Helfer `scripts/check_math_multiplication4_bw.mjs`.
- Mengenprüfung nach dieser Einheit: 166 Thema-Typ-Paare, 6.996 Blätter/86.152 Einträge und 3.012 Paginationprüfungen bestanden. Frühere unveränderte Prüfbelege übernommen.

Grenzen: Stichproben, kein physischer Ausdruck, keine Gesamtfreigabe. Kein neuer Rasterrenderer; Routineaufgaben bleiben bei ihrem bisherigen Zahlenumfang. S/W-Auditkopf enthält den Themenschlüssel; normaler UI-Weg zeigt den lesbaren Titel.

Nächster Einstieg: `k4_schriftlich_division`, Chip `schriftlich_division`; `generateSchriftlicheDivisionTask` und `computeWrittenDivisionSteps` in `grade34Generator.ts`, Divisionszweig von `SchriftlichCard` in `Klasse34Items.tsx`. Divisoren 1 bis 10, Quotientennullen, Rest und Probe, begründete Fehler und vollständige Suche abgleichen. Danach Geometrie, Größen, Daten und Sachaufgaben.

Was du manuell tun musst: nichts.
