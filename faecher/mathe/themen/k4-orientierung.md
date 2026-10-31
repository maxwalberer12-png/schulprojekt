# Klasse 4 – Orientierung bis 1.000.000

Stand 28.10.2026. Gezielter AB-I–III-Abgleich für `k4_zr1m_orientierung`; keine Gesamtlehrplanabnahme.

## Befund und Ergänzung

`generateStellenwertMillionTask` und `generateRundenTask` in `lib/generators/mathe/grade34Generator.ts`, `StellenwertMillionCard` / `RundenCard` in `components/mathe/items/Klasse34Items.tsx` gezielt gelesen. Stellenwerte und Rundungsrechnungen sind schlüssig; die Routine erzeugt keine Millionengrenze, Zahlwortaufträge und begründete Hunderttausender-Rundungsbereiche fehlen. Routinen unverändert übernommen.

Optionaler Chip `orientierung_entdecken_k4`, Generator `lib/generators/mathe/orientationMillionReasoning.ts`, vorhandener `MathReasoningBlock` mit Einzelvermessung. Drei Standard-Chips unverändert.

- AB I: sieben Stellen einschließlich Nullstellen und 1.000.000; Zahlwörter mit unbesetztem ZT/H/Z/E in Ziffern und Stellenwerte übertragen; beide benachbarten Tausender und Zehntausender bestimmen.
- AB II: direktes Runden auf Hunderttausender mit vorherigem Runden auf Tausender vergleichen und unterschiedliche Ergebnisse begründen; Nachfolger über Bündelungskette bis 1.000.000 bestimmen und Anhängen einer Ziffer widerlegen.
- AB III: alle sechsstelligen Zahlen mit drei verschiedenen Ziffern auf HT/ZT/T finden, sortieren und Vollständigkeit begründen. Alle ganzen Zahlen eines Hunderttausender-Rundungsbereichs mit Grenzen und inklusiver Anzahl bestimmen, einschließlich am Zahlenraumende abgeschnittenem Bereich für 1.000.000.

## Prüfbelege

- `node tests/math_orientation_million_reasoning.test.cjs`: 2.592 Aufgaben über 100 Seeds/vier Modi und Randwerte bestanden. Sieben Varianten; Stellenrekonstruktion, Zahlwort-Ziffern-Zuordnung, beide Nachbarabstände, direktes/doppeltes Runden, vollständige Permutationssuche und Rundungsgrenzen unabhängig geprüft. Leere Schülerfelder, Farb-/S/W-Render, Mengen, Standard-Chips und Klassenisolation geprüft.
- `npx tsc --noEmit`: bestanden. Gezieltes ESLint ohne Befund.
- `node scripts/check_math_demand_flow.mjs --orientation4`: vier UI-Modi, beide AB-II-Varianten, eigener Chip, Ansichts-/Themenwechsel bestanden. Beleg `scratch/lehrplan-ab-roadmap/k4_orientierung/ui/result.json`.
- `$env:QA_REPORT_DIR='output/math/k4-orientierung'; node scripts/check_math_a4_catalog.mjs`: fünf Fälle 1/6/12/18/24 mit allen vier Chips, tatsächliche DOM-Grenzen, Aufgabenerhalt und Vorschaugrößen bestanden. Beleg `output/math/k4-orientierung/results.json`.
- Alle 14 neuen Seitenabschnitte der acht UI-PDFs vollständig gerendert und visuell geprüft; keine abgeschnittenen Inhalte, ausreichender Bearbeitungsraum, vollständige Lösungen. Sichtbeleg `scratch/lehrplan-ab-roadmap/k4_orientierung/ui/review-manifest.json`.
- `node scripts/check_math_orientation_million_bw.mjs`: sechs gemischte Aufgaben, beide Ansichten und A4-Grenzen bestanden; sechs neue S/W-PDF-Seiten vollständig gerendert und visuell geprüft, darunter Millionengrenze in Stellenwerttafel und Nachfolger. Belege unter `scratch/lehrplan-ab-roadmap/k4_orientierung/bw/`.
- Mengenprüfung: 164 Thema-Typ-Paare, 6.900 Blätter/84.952 Einträge, 2.972 Paginationprüfungen bestanden. Vorheriger breiter Lauf nach den fünf Klasse-3-Ergänzungen: 60/60 bestanden; nach dieser gezielten Klasse-4-Ergänzung nicht wiederholt.

Grenzen: Stichproben für diesen Umfang, kein physischer Papierausdruck und keine Gesamtfreigabe. Zahlwörter sind gezielt auf die beschriebene Nullstellenstruktur beschränkt; kein vollständiger Zahlwortgenerator und kein neuer Zahlenstrahlrenderer. Andere Zahlenwortformen/Zahlenstrahldarstellungen sind damit nicht abgenommen. S/W-Auditkopf enthält den Themen-Schlüssel; normaler UI-Weg zeigt den lesbaren Titel.

## Nächster Einstieg

Klasse 4 schriftliche Addition/Subtraktion (`k4_zr1m_schriftlich_add_sub`): Chips `schriftlich_addition`, `schriftlich_subtraktion`, `ueberschlag_kontrolle` in `mathTopicRoutes.ts`. Zuordnung in `universalMathGenerator.ts` per `rg -n` finden, nur betroffenen Generator/Renderer/Test lesen. Zahlenraum, Überträge/Entbündeln, Überschlag, begründete Fehlerprüfung und vollständige Suche abgleichen. Danach Multiplikation, Division, Geometrie, Größen, Daten und Sachaufgaben. Unveränderte Belege übernehmen.

Was du manuell tun musst: nichts.
