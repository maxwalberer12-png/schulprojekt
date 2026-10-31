# Klasse 3 – Geld

Stand 27.10.2026. Gezielter AB-I–III-Abgleich für `k3_groessen_geld`; keine Gesamtlehrplanabnahme.

## Befund und Ergänzung

`generateGeldSchriftlichTask` in `lib/generators/mathe/klasse3Generator.ts:421` rechnet korrekt in ganzen Cent und formatiert zwei Nachkommastellen; vorhandenes schriftliches Raster unverändert übernommen. Begründungen, Rückgeldvergleich, Kommafehlerprüfung und vollständige Suche fehlten.

Optionaler Chip `geld_entdecken_k3`, Generator `lib/generators/mathe/money3Reasoning.ts`, vorhandener `MathReasoningBlock` mit Einzelvermessung. Standard bleibt `geld_schriftlich`.

- AB I: Euro/einstellige Centangaben in Kommaschreibweise und Cent, Rückgeld.
- AB II: fehlende Null vor einstelliger Centziffer prüfen; bei 0 Cent ausdrücklich Wertgleichheit der ein-/zweistelligen Nachkommastelle statt falscher Fehlerdiagnose. Rückgeld durch Subtraktion und Ergänzen bestimmen, Additionsprobe und gemeinsame Bedeutung erklären.
- AB III: alle 50-Cent-/1-Euro-Kombinationen mit Nullanzahlen, ausgeschlossener Reihenfolge und Vollständigkeitsbegründung; Rückgeldinvarianz bei gleicher Preis-/Zahlungserhöhung mit eigenen Beispielen und allgemeiner Begründung, einseitige Erhöhung samt unzureichender Zahlung beurteilen. Alternative richtige Beispiele/Suchordnungen ausdrücklich zulässig.

## Prüfbelege

- `node tests/math_money3_reasoning.test.cjs`: 2.592 Aufgaben über 100 Seeds/vier Modi und Randwerte bestanden. Cent-Arithmetik, vollständige Suche, 0-Cent-Ausnahme, sechs Varianten, leere Schülerfelder, Farb-/S/W-Render, Mengen, unveränderte Standard-Chips und Klassenisolation geprüft.
- `npx tsc --noEmit`: bestanden. Gezieltes ESLint ohne Befund.
- `node tests/math_topic_contract.test.cjs`: Themenidentitäten und 376 Schüler-/Lösungsrender bestanden. Bestehende SSR-Warnungen zu styled-jsx-Attributen bleiben.
- `node scripts/check_math_demand_flow.mjs --money3`: vier UI-Modi, beide AB-II-Varianten, eigener Chip, Ansichts-/Themenwechsel bestanden. Beleg `scratch/lehrplan-ab-roadmap/k3_geld/ui/result.json`.
- `$env:QA_REPORT_DIR='output/math/k3-geld'; node scripts/check_math_a4_catalog.mjs`: fünf Fälle 1/6/12/18/24 mit beiden Chips, tatsächliche DOM-Grenzen, Aufgabenerhalt und Vorschaugrößen bestanden. Beleg `output/math/k3-geld/results.json`.
- Alle 14 neuen Seitenabschnitte der acht frischen UI-PDFs vollständig gerendert und visuell geprüft; keine abgeschnittenen Inhalte, ausreichender Bearbeitungsraum, vollständige Lösungen. Sichtbeleg `scratch/lehrplan-ab-roadmap/k3_geld/ui/review-manifest.json`.
- `node scripts/check_math_money3_bw.mjs`: sechs gemischte Aufgaben, beide Ansichten und A4-Grenzen bestanden; vier neue S/W-PDF-Seiten vollständig gerendert und visuell geprüft. Belege unter `scratch/lehrplan-ab-roadmap/k3_geld/bw/`.
- Mengenprüfung: 161 Thema-Typ-Paare, 6.756 Blätter/83.152 Einträge, 2.912 Paginationprüfungen bestanden. Frühere unveränderte Fachbelege übernommen; breiten Lauf nicht wiederholt.

Grenzen: Stichproben für diesen Umfang, kein physischer Papierausdruck und keine Gesamtfreigabe. Neue Aufgaben verwenden Cent-Arithmetik ohne neue Geldgrafik. S/W-Auditkopf enthält den Themen-Schlüssel; normaler UI-Weg zeigt den lesbaren Titel.

## Nächster Einstieg

Klasse 3 Daten/Zufall (`k3_daten_zufall`): `generateWahrscheinlichkeitK3Task` bei Zeile 1943, `generateKombinatorikBaumdiagrammTask` bei 2065 in `klasse3Generator.ts`; Diagrammzuordnung in `universalMathGenerator.ts:1454`. Zeilen per `rg -n` prüfen. Danach `generateSachaufgabenK3Task` bei 2162, anschließend Klasse 4. Nur gezielte Ausschnitte lesen.

Was du manuell tun musst: nichts.
