# Klasse 3 – Orientierung bis 1.000

Stand 27.10.2026. Gezielter Themenabgleich und neuer AB-I–III-Baustein abgeschlossen und für den unten genannten Umfang geprüft. Keine Gesamtfreigabe.

## Befund

- Route `k3_zr1000_orientierung` in `lib/curriculum/mathe/mathTopicRoutes.ts`: bisherige fünf Typen sowie jetzt `groesser_kleiner_ordnen_k3` und `orientierung_entdecken_k3`. Die drei bisherigen Standard-Chips bleiben unverändert.
- Bisherige Generatoren in `lib/generators/mathe/klasse3Generator.ts`, Abschnitt ab `StellenwertHZEItemData`: vorwiegend Routineaufträge. Neu in `orientation1000Reasoning.ts`: AB I Stellenwerte einschließlich Nullstellen und 1.000; AB II Bündeln/Entbündeln über 199/200 und 999/1.000 sowie Stellenwertfehler erklären; AB III alle dreistelligen Zahlen mit Ziffernsumme 3–5 finden und Vollständigkeit begründen sowie doppeltes Runden durch ein Gegenbeispiel widerlegen. Alternative Darstellungen/Begründungen werden im Schlüssel zugelassen.
- Die Abweichung zum lokalen Lehrplandatensatz `by_k3_zr1000_stellenwerte` ist durch Aufnahme des bereits vorhandenen Typs `groesser_kleiner_ordnen_k3` in die Route geschlossen. Eigene Chip-Reihenfolge bleibt verbindlich.
- Zahlwortbildung für Endungen 13, 14, 15, 18 und 19 war falsch (z. B. `einhundertdreiundzehn`). Jetzt korrekt `einhundertdreizehn`; die Sonderfälle 11, 12, 16 und 17 bleiben erhalten.
- Textlicher Nachbarzahlen-Schlüssel verwendete strikt aufsteigende Ungleichungen, obwohl NH und NZ oder NZ und Vorgänger/Nachfolger gleich sein können. Jetzt eindeutige beschriftete Werte passend zu den bestehenden Tabellenfeldern, auch etwa bei 109 und 111.

## Neue Prüfbelege

- `node tests/math_orientation1000_regression.test.cjs`: bestanden. Alle 899 unterstützten Zahlen 101–999 gegen getrennt aufgebauten Zahlwort-Schlüssel geprüft; alle 802 zulässigen Nachbarzahlen 105–995 ohne volle Zehner einschließlich gleicher Nachbarwerte geprüft.
- Für alle Endungen 13–19 in jedem unterstützten Hunderter: bestehende `StellenwertHZECard` als Schüler/Lösung in Farbe und Schwarz-Weiß gerendert; korrigiertes Wort nur in Lösung sichtbar.
- `npx tsc --noEmit`: bestanden.
- `npx eslint lib/generators/mathe/klasse3Generator.ts`: keine Fehler, vier bestehende Warnungen (unbenutztes `generateRechendreiecke`, `h1`, `h2`, `prefer-const` bei `hPart`).
- Neue Ergänzung: `node tests/math_orientation1000_reasoning.test.cjs` bestanden, 2.400 Aufgaben in vier Modi. Alle sechs Varianten, Übergänge in beide Richtungen, unabhängig vollständig ermittelte Ziffernsummen-Lösungen, Rundungs-Gegenbeispiele, leere Schülerfelder, Chip-Reihenfolge und Themen-/Klassenisolation geprüft.
- `npx tsc --noEmit` und gezieltes ESLint für neuen Generator, Metadaten, Route und Pagination bestanden, ohne Befund. Die oben genannten alten Generatorwarnungen gehören zur vorausgehenden Korrektur, nicht zur neuen Datei.
- Normaler UI-Weg in allen vier Modi: `node scripts/check_math_demand_flow.mjs --orientation3` bestanden; Beleg `scratch/lehrplan-ab-roadmap/k3_orientierung/ui/result.json`. Acht frische UI-PDFs; sämtliche 14 Seiten mit neuem Abschnitt visuell geprüft: Schreibraum, Antworten und Fortsetzungen ohne Abschneiden.
- Fünf A4-Browserfälle mit 1/6/12/18/24 je gewähltem Typ: bestanden, alle sieben Typen gemeinsam. Aufgabenerhalt und tatsächliche DOM-Grenzen, breite/schmale Vorschau sowie Druckgeometrie geprüft. Beleg `output/math/k3-orientierung/results.json`. Befehl nach Logiktest: PowerShell `$env:QA_REPORT_DIR='output/math/k3-orientierung'; node scripts/check_math_a4_catalog.mjs`.
- `node scripts/check_math_orientation1000_boundaries.mjs`: sechs korrigierte Zahlwörter (813/814/815/818/819/919) und sechs gemischte neue Aufgaben im S/W-Modus geprüft. Vier zusätzliche PDFs, alle sechs Seiten visuell geprüft; korrekte Wörter passen ins Lösungsfeld und bleiben im Schülerblatt verborgen. Belege unter `scratch/lehrplan-ab-roadmap/k3_orientierung/boundaries/`.
- Keine Wiederholung alter Klasse-1/2-Prüfungen oder der vorausgehenden 899/802-Regression. Bestehende Belege übernommen. Dies ist keine vollständige Lehrplanabnahme oder Garantie für jede Kombination.

## Nächster Einstieg

Weiter mit Klasse 3 halbschriftlichem Rechnen (`k3_zr1000_halbschriftlich`): bestehende Aufträge gezielt gegen AB I–III abgleichen, konkrete Lücken ergänzen und neue Aufgaben prüfen. Danach schriftliche Addition/Subtraktion, Multiplikation/Division, Geometrie, Größen, Daten und Sachaufgaben; anschließend Klasse 4. Diese weiteren Themen wurden hier nicht fachlich abgenommen. Für die dokumentierte Orientierungseinheit ist keine Wiederholung nötig.
