# Klasse 3 – Multiplikation und Division

Stand 27.10.2026. Gezielter AB-I–III-Abgleich für `k3_mult_div`; keine Gesamtlehrplanabnahme.

## Befund und Ergänzung

`generateZehnerEinmaleinsTask`, `generateHalbschriftlichMultiplikationTask` und `generateHalbschriftlichDivisionTask` in `lib/generators/mathe/klasse3Generator.ts` geben Grundrechnungen, Zerlegungen und Teilrechnungen vor. Die vorhandenen Renderer in `components/mathe/items/Klasse34Items.tsx` stellen diese mit Antwortfeldern dar. Begründeter Strategievergleich, Analyse eines trotz richtiger Probe unzulässigen Rests und vollständige Untersuchungen fehlten in den Arbeitsaufträgen.

Neu: optionaler Typ `mult_div_entdecken_k3`, Generator `lib/generators/mathe/multDiv1000Reasoning.ts`. Die drei bisherigen Standard-Chips und Routinegeneratoren bleiben unverändert. Auswahl, Reihenfolge und Mengen bleiben verbindlich.

- AB I: Multiplikation über Zehner-/Einerzerlegung mit Teilprodukten; Division mit Rest einschließlich Rest 0 und vollständig ausgefüllter Probe im Schlüssel.
- AB II: Zerlegung gegen Hilfsaufgabe bei einer Malaufgabe nahe am vollen Zehner vergleichen und Korrekturrichtung erklären; zwei passende Dividendzerlegungen mit demselben Teiler begründet vergleichen; zu großen Rest trotz passender Probe erkennen und berichtigen. Beide Restbedingungen ausdrücklich erläutert.
- AB III: alle Ausgangszahlen für vorgegebenen Teiler und Quotienten vollständig über sämtliche zulässigen Reste suchen; Verdoppeln/Halbieren der Faktoren mit zwei eigenen verschiedenen Beispielen und allgemeiner Gruppenbegründung untersuchen. Wirkung einseitigen Verdoppelns erklären. Alternative Beispiele, vollständige Ordnungen und schlüssige Zeichnungen zulässig; Beispiele ersetzen keine allgemeine Begründung.

Vorhandener `MathReasoningBlock` mit Einzelmessung wiederverwendet, nur Zuordnung in beiden Dispatcherzweigen, Auswahlmetadaten und gezielte Pagination ergänzt. Keine Änderung am gemeinsamen Layout.

## Neue Prüfbelege

- `node tests/math_multdiv1000_reasoning.test.cjs`: 2.400 Aufgaben über 100 Seeds/vier Modi plus 192 Aufgaben mit minimalen/maximalen Zufallsparametern bestanden. Sieben Varianten, sämtliche erzeugten Rechnungen im Schlüssel, Zahlenraum, beide Strategievergleiche, Probe und Restbedingungen geprüft. Alle passenden Ausgangszahlen unabhängig durch Suche von 0 bis 1.000 nachgerechnet, alle Teiler 2–9 sowie Rest 0 und maximaler Rest abgedeckt. Produktregel, leere Schülerfelder in Farbe/S/W, unveränderte Standard-Chips, Auswahlreihenfolge und Themen-/Klassenisolation bestanden.
- `npx tsc --noEmit`: bestanden. Erster paralleler Lauf kollidierte beim Browser-Serverstart mit erneuerten `.next/types`; nach Ende der Browserläufe separat bestanden. Kein Produktcode zur Umgehung geändert.
- Gezieltes ESLint für neuen Generator, `mathDemand.ts`, `mathTaskLabels.ts`, `mathTopicRoutes.ts`, `mathWorksheetPagination.ts`: bestanden. Bekannte Dispatcher-Direktivenposition unverändert.
- `node scripts/check_math_demand_flow.mjs --multdiv3`: normaler UI-Weg in vier Modi, alle drei AB-II-Varianten, vier gewählte Chips, Schüler-/Lösungswechsel und Themenwechsel bestanden. Beleg `scratch/lehrplan-ab-roadmap/k3_multdiv/ui/result.json`.
- PowerShell `$env:QA_REPORT_DIR='output/math/k3-multdiv'; node scripts/check_math_a4_catalog.mjs`: fünf Fälle (1/6/12/18/24 je Typ), alle vier Typen gemeinsam, tatsächliche DOM-/Druckgrenzen, breite/schmale Vorschau und Aufgabenerhalt bestanden. Beleg `output/math/k3-multdiv/results.json`.
- Acht frische UI-PDFs mit 22 physischen A4-Seiten; alle 14 Seiten mit neuen Abschnitten gerendert und visuell geprüft: lesbare Aufgaben und vollständige Lösungen, leere Schülerfelder, zugeordneter Rechen-/Begründungsraum und stabile Fortsetzungen ohne Abschneiden. Übersicht `scratch/lehrplan-ab-roadmap/k3_multdiv/ui/review-manifest.json`.
- `node scripts/check_math_multdiv1000_bw.mjs`: sechs gemischte Aufgaben, Schüler/Lösung im S/W-Modus, DOM-Grenzen und Aufgabenerhalt bestanden. Zwei PDFs mit sechs physischen A4-Seiten vollständig gerendert und visuell geprüft; neue Inhalte ohne Farbinformation verständlich. Belege `scratch/lehrplan-ab-roadmap/k3_multdiv/bw/results.json` und `review-manifest.json`. Gemeinsame farbige Kopfzeile bleibt bestehendes Verhalten.

Grenzen: Belege gelten für den genannten Umfang; keine Garantie jeder Kombination und keine vollständige Kompetenzabnahme. Bestehende Routinegeneratoren und alte Prüfungen nicht erneut breit geprüft. Kein physischer Papierausdruck geprüft. Frühere Klassen-1/2- und Klasse-3-Belege gelten unverändert.

## Nächster Einstieg

Klasse 3 `k3_geometrie`: `wuerfelnetze`, `wuerfelgebaeude_bauplan`, `achsensymmetrie_k3`, `rechte_winkel_parallelen` gezielt auf AB I–III abgleichen. Einstieg in `lib/generators/mathe/klasse3Generator.ts` bei `generateWuerfelnetzeTask`, `generateWuerfelgebaeudeTask`, `generateAchsensymmetrieK3Task`, `generateRechteWinkelParallelenTask`; zugehörige Renderer in `components/mathe/items/Klasse34Items.tsx` nur gezielt hinzunehmen. Danach Größen, Daten und Sachaufgaben sowie Klasse 4. Bestandene Prüfungen dieser Einheit nicht wiederholen.

Was du manuell tun musst: nichts für diese geprüfte Einheit. Ein physischer Ausdruck kann ergänzend die Kopierbarkeit bestätigen.
