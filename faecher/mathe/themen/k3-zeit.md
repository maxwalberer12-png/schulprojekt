# Klasse 3 – Zeit

Stand 27.10.2026. Gezielter AB-I–III-Abgleich für `k3_groessen_zeit`; keine Gesamtlehrplanabnahme.

## Befund und Ergänzung

`generateZeitpunktZeitdauerTask` und `generateZeiteinheitenK3Task` in `lib/generators/mathe/klasse3Generator.ts`, `FahrplanCard` in `components/mathe/items/Klasse34Items.tsx` gezielt gelesen. Vorhandene Abfahrten liegen zwischen 7 und 17 Uhr, die Umrechnungsfaktoren 60/24 sind korrekt; Routine unverändert übernommen. Begründungen, Fehlerprüfung, Tageswechsel und vollständige Suche fehlten.

Optionaler Chip `zeit_entdecken_k3`, Generator `lib/generators/mathe/time3Reasoning.ts`, vorhandener `MathReasoningBlock` mit Einzelvermessung. Beide bisherigen Standard-Chips bleiben erhalten.

- AB I: h/min in Minuten sowie min/s in Sekunden, einschließlich null zusätzlicher Minuten/Sekunden.
- AB II: Nachtbus über Mitternacht, einschließlich Ankunft 00:00, mit ausdrücklicher Tagesangabe und Rechenweg; Übertragung des falschen 100er-Faktors von m/cm auf h/min erklären und verbessern.
- AB III: alle Kombinationen aus 5-/10-min-Blöcken für 10–40 min mit Nullanzahlen und ausgeschlossener Reihenfolge, Vollständigkeit begründen; konstante Dauer bei gleicher Verschiebung beider Zeitpunkte an eigenen Beispielen und allgemein begründen, einseitige Verschiebung beurteilen. Alternative richtige Beispiele/Suchordnungen ausdrücklich zulässig.

## Prüfbelege

- `node tests/math_time3_reasoning.test.cjs`: 2.592 Aufgaben über 100 Seeds/vier Modi und erzwungene Randwerte bestanden. Umrechnungen, Tageswechsel und vollständige Suche unabhängig nachgerechnet, sechs Varianten, leere Schülerfelder, Farb-/S/W-Render, Mengen, unveränderte Standard-Chips und Klassenisolation geprüft.
- `npx tsc --noEmit` nach Ende der Browserläufe bestanden. Gezieltes ESLint ohne Befund. Gleichzeitiger erster Typprüfversuch kollidierte mit generierten Next-Dateien; kein Codefehler.
- `node scripts/check_math_demand_flow.mjs --time3`: vier UI-Modi, beide AB-II-Varianten, eigener Chip, Ansichts-/Themenwechsel bestanden. Beleg `scratch/lehrplan-ab-roadmap/k3_zeit/ui/result.json`.
- `$env:QA_REPORT_DIR='output/math/k3-zeit'; node scripts/check_math_a4_catalog.mjs`: fünf Fälle 1/6/12/18/24 mit allen drei Chips, tatsächliche DOM-Grenzen, Aufgabenerhalt und Vorschaugrößen bestanden. Beleg `output/math/k3-zeit/results.json`.
- Alle 14 neuen Seitenabschnitte der acht UI-PDFs vollständig gerendert und visuell geprüft; keine abgeschnittenen Inhalte, ausreichender Bearbeitungsraum, vollständige Lösungen. Sichtbeleg `scratch/lehrplan-ab-roadmap/k3_zeit/ui/review-manifest.json`.
- `node scripts/check_math_time3_bw.mjs`: sechs gemischte Aufgaben, beide Ansichten und A4-Grenzen bestanden; vier neue S/W-PDF-Seiten vollständig gerendert und visuell geprüft. Belege unter `scratch/lehrplan-ab-roadmap/k3_zeit/bw/`.
- Mengenprüfung: 160 Thema-Typ-Paare, 6.708 Blätter/82.552 Einträge, 2.892 Paginationprüfungen bestanden. Frühere unveränderte Fachbelege übernommen; breiten Lauf nicht wiederholt.

Grenzen: Stichproben für diesen Umfang, kein physischer Papierausdruck und keine Gesamtfreigabe. Tageswechsel betrifft hier einen nächsten Kalendertag ohne Sommer-/Winterzeitumstellung. S/W-Auditkopf enthält den Themen-Schlüssel; normaler UI-Weg zeigt den lesbaren Titel.

## Nächster Einstieg

Klasse 3 Geld (`k3_groessen_geld`): `generateGeldSchriftlichTask` in `klasse3Generator.ts:421` bereits gezielt gelesen. Korrekte Cent-Arithmetik und Kommaschreibweise vorhanden; begründete Fehlerprüfung, Rückgeldvergleich, vollständige Suche und allgemeine Regel gezielt ergänzen. Danach Daten/Sachaufgaben, Klasse 4.

Was du manuell tun musst: nichts.
