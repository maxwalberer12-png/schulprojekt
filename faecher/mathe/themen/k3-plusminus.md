# Klasse 3 – Halbschriftliche Addition und Subtraktion

Stand 27.10.2026. Neuer AB-I–III-Baustein für `k3_zr1000_halbschriftlich` ergänzt und im beschriebenen Umfang geprüft. Keine Gesamtlehrplanabnahme.

## Gezielter Abgleich und Ergänzung

Die bisherigen Typen `halbschriftlich_k3`, `kopfrechnen_k3` und `zahlenmauern_k3` geben im Generator `klasse3Generator.ts` ab `HalbschriftlichK3ItemData` im Wesentlichen bekannte Rechenschritte bzw. geschlossene Rechnungen vor. Eigene Strategiewahl, begründeter Strategievergleich und systematisches Untersuchen fehlten in diesen Aufträgen.

Neu: `lib/generators/mathe/arithmetic1000Reasoning.ts`, Typ `plusminus_entdecken_k3`. Die drei bisherigen Standard-Chips bleiben unverändert. Der zusätzliche Untersuchungs-Chip ist frei wählbar; Auswahl und Reihenfolge bleiben verbindlich.

- AB I: Addition und Subtraktion in Hunderter-/Zehner-/Einerschritten mit ausgefülltem Lösungsschlüssel für jeden Zwischenschritt.
- AB II: Zerlegen gegen Hilfsaufgabe mit vollem Hunderter vergleichen, bei Addition und Subtraktion die jeweils entgegengesetzte Korrekturrichtung begründen. Fehler mit Additionsprobe prüfen; Abweichung um 100 beschreiben und zwischen gesicherter Feststellung und vermuteter Fehlerursache unterscheiden.
- AB III: Alle geordneten Hunderterpaare für Summen 600–1.000 einschließlich 0 finden und Vollständigkeit begründen. Gleichsinniges Verändern bei Minusaufgaben mit zwei eigenen Beispielen und allgemeiner Abstandsbegründung untersuchen; zusätzlich das alleinige Erhöhen der ersten Zahl erklären. Alternative passende Beispiele, Ordnungen und Zeichnungen sind im Schlüssel ausdrücklich zulässig; Beispiele allein ersetzen keine allgemeine Begründung.

Darstellung im vorhandenen `MathReasoningBlock` mit Einzelmessung; neue Typzuordnung nur in Schüler-/Lösungsdispatcher, Metadaten und gezielten Pagination-Zweigen. Gemeinsames Layout unverändert.

## Neue Prüfbelege

- `node tests/math_arithmetic1000_reasoning.test.cjs`: 2.400 Aufgaben in vier Modi sowie 192 weitere Aufgaben mit minimalen/maximalen Zufallsparametern bei Menge 24 bestanden. Sieben Varianten, Zwischenrechnungen, beide Korrekturrichtungen, Probe und Abweichung, unabhängig vollständig gesuchte Hunderterpaare sowie Veränderungsregel geprüft. Alle erzeugten Rechnungen im Lösungstext nachgerechnet und Zahlenraum geprüft; Schülerfelder in Farbe/S/W leer; Chip-Reihenfolge und Themen-/Klassenisolation geprüft.
- `npx tsc --noEmit`: bestanden. Der erste parallele Lauf kollidierte beim Start zweier Testserver mit neu erzeugten `.next/types`; nach Ende des Browserlaufs erneut bestanden. Kein Produktcode zur Umgehung geändert.
- Gezieltes ESLint für neuen Generator, `mathDemand.ts`, `mathTaskLabels.ts`, `mathTopicRoutes.ts` und `mathWorksheetPagination.ts`: ohne Befund. Bekannte Dispatcher-Direktivenposition unverändert.
- Normaler UI-Weg: `node scripts/check_math_demand_flow.mjs --arithmetic3` bestanden. Alle vier Modi, alle drei AB-II-Varianten, vier ausgewählte Chips, Lösungswechsel und Themenwechsel geprüft. Beleg `scratch/lehrplan-ab-roadmap/k3_plusminus/ui/result.json`.
- Fünf A4-Browserfälle mit 1/6/12/18/24 je gewähltem Typ bestanden, alle vier Typen gemeinsam. Tatsächliche DOM-Grenzen, Aufgabenerhalt sowie breite/schmale Vorschau und Druckgeometrie geprüft. Beleg `output/math/k3-plusminus/results.json`. Befehl nach dem Logiktest: PowerShell `$env:QA_REPORT_DIR='output/math/k3-plusminus'; node scripts/check_math_a4_catalog.mjs`. Beim ersten parallelen Start scheiterte nur der zusätzliche Serverstart; der separate vollständige A4-Lauf bestand mit 5/5.
- Acht frische UI-PDFs mit insgesamt 22 physischen A4-Seiten. Alle 14 Seiten mit neuem Abschnitt gerendert und visuell geprüft: lesbare Aufgaben, genügend zugeordneter Begründungsraum, vollständige Lösungen und stabile Fortsetzungsbuchstaben ohne Abschneiden. Renderübersicht `scratch/lehrplan-ab-roadmap/k3_plusminus/ui/review-manifest.json`. Unveränderte alte Abschnitte nicht erneut visuell abgenommen.

Grenzen: Diese Stichproben sind keine Garantie für jede Kombination und keine vollständige Kompetenzabnahme. Die bestehenden Routinegeneratoren wurden nicht breit neu geprüft. Ältere Klasse-1/2-Belege und die unmittelbar vorausgehende Orientierungseinheit gelten unverändert weiter.

## Nächster Einstieg

Klasse 3 `k3_zr1000_schriftlich`: die vier bestehenden Typen `schriftlich_addition`, `schriftlich_subtraktion`, `schriftlich_fehlende_ziffern`, `ueberschlag_kontrolle` gezielt auf AB I–III abgleichen. Einstieg im Generator `klasse3Generator.ts` bei schriftlichen Rechnungen; nur betroffenen Renderer und Test hinzunehmen. Danach Multiplikation/Division, Geometrie, Größen, Daten und Sachaufgaben sowie Klasse 4. Keine Wiederholung der hier bestandenen Prüfungen erforderlich.
