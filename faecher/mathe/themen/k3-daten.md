# Klasse 3 – Daten und Zufall

Stand 27.10.2026. Gezielter AB-I–III-Abgleich für `k3_daten_zufall`; keine Gesamtlehrplanabnahme.

## Befund und Ergänzung

`generateBalkendiagrammK3Task`, `generateWahrscheinlichkeitK3Task` und `generateKombinatorikBaumdiagrammTask` in `lib/generators/mathe/klasse3Generator.ts` gezielt gelesen; Dispatcher-Zuordnungen geprüft. Vorhanden: Häufigkeiten/Summen, sicher/möglich/unmöglich und Anzahl zweistufiger Kombinationen. Begründete Skalenänderung, Chancenvergleich, vollständige Auflistung mit Vollständigkeitsnachweis und selbst geplante Befragung fehlten. Routinen unverändert übernommen.

Optionaler Chip `daten_entdecken_k3`, Generator `lib/generators/mathe/data3Reasoning.ts`, vorhandener `MathReasoningBlock` mit Einzelvermessung. Drei Standard-Chips unverändert.

- AB I: Häufigkeiten und disjunkte Gruppen summieren; Ereignisse einordnen.
- AB II: falsches Abzählen von Skalenabständen verbessern und Höhe bei verdoppelter Schrittweite begründen; gleichbleibende Chance bei proportional vergrößerten Beuteln erklären, garantierte Abwechslung beim Ziehen mit Zurücklegen widerlegen.
- AB III: alle zweistelligen Codes aus drei verschiedenen Ziffern suchen, Reihenfolge und Wiederholung eindeutig geregelt, Vollständigkeit und zusätzliche Wiederholungscodes begründen. Eigene anonyme Befragung mit drei Kategorien, vollständiger Häufigkeitstabelle und zwei Fragen/Antworten planen; Grenzen der Übertragung auf die ganze Schule erklären. Lösungskriterien lassen andere gültige Tabellen, Fragen und Suchordnungen zu.

## Prüfbelege

- `node tests/math_data3_reasoning.test.cjs`: 2.592 Aufgaben über 100 Seeds/vier Modi und Randwerte bestanden. Häufigkeiten, Skalenwerte, Chancenverhältnisse und komplette Code-Suche unabhängig geprüft; sechs Varianten, leere Schülerfelder, Farb-/S/W-Render, Mengen, Standard-Chips und Klassenisolation geprüft.
- `npx tsc --noEmit`: bestanden. Gezieltes ESLint ohne Befund.
- `node scripts/check_math_demand_flow.mjs --data3`: vier UI-Modi, beide AB-II-Varianten, eigener Chip, Ansichts-/Themenwechsel bestanden. Beleg `scratch/lehrplan-ab-roadmap/k3_daten/ui/result.json`.
- `$env:QA_REPORT_DIR='output/math/k3-daten'; node scripts/check_math_a4_catalog.mjs`: fünf Fälle 1/6/12/18/24 mit allen vier Chips, tatsächliche DOM-Grenzen, Aufgabenerhalt und Vorschaugrößen bestanden. Beleg `output/math/k3-daten/results.json`.
- Alle 14 neuen Seitenabschnitte der acht UI-PDFs vollständig gerendert und visuell geprüft; keine abgeschnittenen Inhalte, ausreichender Bearbeitungsraum, vollständige Lösungen. Sichtbeleg `scratch/lehrplan-ab-roadmap/k3_daten/ui/review-manifest.json`.
- `node scripts/check_math_data3_bw.mjs`: sechs gemischte Aufgaben, beide Ansichten und A4-Grenzen bestanden; sechs neue S/W-PDF-Seiten vollständig gerendert und visuell geprüft. Belege unter `scratch/lehrplan-ab-roadmap/k3_daten/bw/`.
- Mengenprüfung: 162 Thema-Typ-Paare, 6.804 Blätter/83.752 Einträge, 2.932 Paginationprüfungen bestanden. Frühere unveränderte Fachbelege übernommen; breiten Lauf nicht wiederholt.

Grenzen: Stichproben für diesen Umfang, kein physischer Papierausdruck und keine Gesamtfreigabe. Neue Skalenaufgaben beschreiben Diagramme in Textform; die vorhandenen Diagrammgrafiken bleiben zusätzlich verfügbar. S/W-Auditkopf enthält den Themen-Schlüssel; normaler UI-Weg zeigt den lesbaren Titel.

## Nächster Einstieg

Klasse 3 Sachaufgaben (`k3_sachaufgaben`): `generateSachaufgabenK3Task` in `klasse3Generator.ts:2162` delegiert an `generateRechengeschichtenTask` in `rechengeschichtenGenerator.ts:392` (bereits gezielt begonnen). Vorhandene Routine sind Addition/Subtraktion bis 1.000. Strukturierte Antwortfelder und Lösungskriterien gezielt weiter prüfen; fehlende mehrschrittige Modellierung, Fehlerprüfung, eigene Fragen und vollständige Suche ergänzen. Danach Klasse 4. Zeilen per `rg -n` prüfen.

Was du manuell tun musst: nichts.
