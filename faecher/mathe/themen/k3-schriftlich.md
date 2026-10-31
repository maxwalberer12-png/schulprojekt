# Klasse 3 – Schriftliche Addition und Subtraktion

Stand 27.10.2026. Gezielter AB-I–III-Abgleich für `k3_zr1000_schriftlich`; keine Gesamtlehrplanabnahme.

## Befund und Ergänzung

Die vier bisherigen Typen `schriftlich_addition`, `schriftlich_subtraktion`, `schriftlich_fehlende_ziffern` und `ueberschlag_kontrolle` in `klasse3Generator.ts` bieten Stellenwertverfahren, Überträge/Entbündeln, eindeutige Ziffernergänzung und gerundete Kontrollrechnungen. Die Aufträge verlangen bislang keine begründete Fehleranalyse, keine Untersuchung der Aussagekraft eines Überschlags und keine vollständige Suche mit Begründung. Vorhandene Routineaufgaben und ihre Prüfbelege wurden übernommen.

Zusätzlich frei wählbar: `schriftlich_entdecken_k3`, Generator `lib/generators/mathe/written1000Reasoning.ts`. Die drei bisherigen Standard-Chips bleiben unverändert; Überschlag bleibt optional. Reihenfolge und Mengen der gewählten Chips bleiben verbindlich.

- AB I: zwei aufeinanderfolgende Überträge bei Addition; Entbündeln über zwei Nullstellen bei Subtraktion mit vollständiger H/Z/E-Darstellung.
- AB II: vorgegebenen Rechenweg mit vergessenem Einerübertrag erklären, verbessern und mit Minusprobe prüfen; zwei benachbarte Ergebnisvorschläge durch genaues Rechnen prüfen und die Grenzen des Überschlags begründen.
- AB III: alle geordneten Einerziffernpaare für zwei verwandte Additionen ohne/mit Übertrag finden und Vollständigkeit über alle ersten Ziffern begründen. Auch leere Lösungsmengen (Zielziffer 9 mit Übertrag) berücksichtigt. Alternative vollständige Ordnungen und schlüssige Begründungen zulässig.

Darstellung im bestehenden `MathReasoningBlock`, einzeln gemessen. Nur Typzuordnung in beiden Dispatcherzweigen, Auswahlmetadaten und gezielte Pagination ergänzt; gemeinsames Layout unverändert. AB I nutzt nur die benötigten Antwortfelder; AB II/III erhalten Begründungsraum.

## Neue Prüfbelege

- `node tests/math_written1000_reasoning.test.cjs`: 2.400 Aufgaben über 100 Seeds und vier Modi plus 192 minimale/maximale Zufallsparameter bestanden. Fünf Varianten, Überträge, Entbündeln, exakte Rechnungen/Proben, alle zehn Zielziffern durch unabhängige vollständige Suche über 100 Ziffernpaare, Schülerfelder in Farbe/S/W, Auswahlreihenfolge, unveränderte Standards und Themen-/Klassenisolation geprüft.
- `npx tsc --noEmit` und gezieltes ESLint für neuen Generator, `mathDemand.ts`, `mathTaskLabels.ts`, `mathTopicRoutes.ts`, `mathWorksheetPagination.ts`: bestanden. Bekannte Dispatcher-Direktivenposition unverändert.
- `node scripts/check_math_demand_flow.mjs --written3`: normaler UI-Weg in vier Modi, beide AB-II-Varianten, vier gewählte Chips, Schüler-/Lösungswechsel und Themenwechsel bestanden. `scratch/lehrplan-ab-roadmap/k3_schriftlich/ui/result.json`.
- PowerShell `$env:QA_REPORT_DIR='output/math/k3-schriftlich'; node scripts/check_math_a4_catalog.mjs`: fünf Fälle (1/6/12/18/24 je Typ), alle fünf Typen gemeinsam, breite/schmale Vorschau und tatsächliche DOM-/Druckgrenzen sowie Aufgabenerhalt bestanden. `output/math/k3-schriftlich/results.json`. Nach Entfernen unnötigen AB-I-Leerraums gezielt erneut bestanden.
- Acht frische UI-PDFs mit 20 physischen A4-Seiten; alle 14 Seiten mit neuen Abschnitten gerendert und visuell geprüft. Vollständige Aufgaben und Lösungen, leere Schülerfelder, lesbare Schrift, zugeordneter Begründungsraum und stabile Fortsetzungen ohne Abschneiden. Übersicht `scratch/lehrplan-ab-roadmap/k3_schriftlich/ui/review-manifest.json`.
- `node scripts/check_math_written1000_bw.mjs`: sechs gemischte Aufgaben, Schüler/Lösung im S/W-Modus, DOM-Grenzen und Erhalt bestanden. Zwei frische PDFs mit sechs physischen A4-Seiten vollständig gerendert und visuell geprüft. Antwortfelder und Symbole lesbar; Ergebnisziffer 9 zeigt korrekt die leere Paarmenge mit Übertrag. Belege `scratch/lehrplan-ab-roadmap/k3_schriftlich/bw/results.json` und `review-manifest.json`. Farbige gemeinsame Kopfzeile bleibt bestehendes Verhalten; neue Inhalte sind ohne Farbinformation verständlich.

Grenzen: Stichproben belegen den genannten Umfang, keine Garantie für jede Mischung und keine vollständige Kompetenzabnahme. Bestehende Routinegeneratoren nicht erneut breit geprüft. Kein physischer Papierausdruck geprüft. Frühere Klassen-1/2- und Klasse-3-Belege gelten unverändert.

## Nächster Einstieg

Klasse 3 `k3_mult_div`: `zehner_einmaleins`, `halbschriftlich_multiplikation`, `halbschriftlich_division` gezielt auf AB I–III abgleichen. Einstieg in `lib/generators/mathe/klasse3Generator.ts` bei `generateZehnerEinmaleinsTask`, `generateHalbschriftlichMultiplikationTask` und `generateHalbschriftlichDivisionTask`; nur zugehörigen Renderer in `components/mathe/items/Klasse34Items.tsx` und gezielten Test hinzunehmen. Danach weitere Klasse-3-Themen und Klasse 4. Bestandene Prüfungen dieser Einheit nicht wiederholen.

Was du manuell tun musst: nichts für diese geprüfte Einheit. Ein physischer Ausdruck kann ergänzend die Kopierbarkeit bestätigen.
