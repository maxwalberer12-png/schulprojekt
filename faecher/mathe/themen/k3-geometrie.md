# Klasse 3 – Geometrie

Stand 27.10.2026. Gezielter AB-I–III-Abgleich für `k3_geometrie`; keine Gesamtlehrplanabnahme.

## Befund und Ergänzung

Die vier bisherigen Typen `wuerfelnetze`, `wuerfelgebaeude_bauplan`, `achsensymmetrie_k3`, `rechte_winkel_parallelen` in `klasse3Generator.ts` verlangen Erkennen von Netzen/Linienpaaren, Würfelzählen/Baupläne und vorgegebenes Spiegeln an senkrechter Achse. Ihre Aufträge verlangen bislang keine begründete Netzanalyse, Fehlerprüfung an schräger Spiegelachse und vollständige Suche mit Begründung. Vorhandene Routinen und ihre Prüfbelege wurden übernommen.

Neu: optionaler Typ `geometrie_entdecken_k3`, Generator `lib/generators/mathe/geometry3Reasoning.ts` und eigener Materialrenderer `components/mathe/Geometry3ReasoningBlock.tsx` auf Basis des vorhandenen `MathReasoningBlock`. Die bisherigen drei Standard-Chips bleiben unverändert: Netze, Würfelgebäude und Achsensymmetrie. Rechte Winkel/Parallelen und der Untersuchungsbaustein sind zusätzlich wählbar. Reihenfolge und Mengen bleiben verbindlich.

- AB I: Würfelanzahl und besetzte Bodenfelder aus einem 2×2-Bauplan unterscheiden; Punkt an einer schrägen Achse spiegeln und im beschrifteten Gitter eintragen.
- AB II: faltbares Kreuznetz gegen nicht faltbares 2×3-Rechteck begründet prüfen (sechs Quadrate allein genügen nicht); falschen Spiegelpunkt an schräger Achse korrigieren und Abstands-/Senkrechtbedingung erklären; parallel, senkrecht und weder noch an gedrehten Linienpaaren mit Geodreieck unterscheiden und begründen.
- AB III: alle Baupläne auf zwei unterscheidbaren Bodenfeldern bei Höhen 0–3 und Gesamtzahl 0–6 vollständig suchen; alle festen Gitterpunkte der schrägen Spiegelachse markieren, nennen und Vollständigkeit begründen. Nullhöhen und leere Baupläne ausdrücklich zulässig. Andere vollständige Ordnungen und schlüssige Begründungen gelten.

Material ist schwarz-weiß und durch Labels, Linien und gestrichelte Achse eindeutig. Schülergrafiken zeigen keine Bildpunkte aus dem Lösungsschlüssel. Neue Items werden einzeln vermessen; Zeichengitter und Begründungsraum bleiben zugeordnet. Gemeinsames Layout unverändert.

Beim ersten Browserlauf wurde die bekannte falsch platzierte `use client`-Direktive im Dispatcher durch den neuen Laufzeitimport zum Compilerfehler. Direktive an den Dateianfang verschoben; danach normaler UI-Weg und A4 erfolgreich. Keine Umgehung in Compiler- oder Testkonfiguration. Der zweite gleichzeitig versuchte Serverstart scheiterte am belegten Port; vollständiger A4-Lauf anschließend separat bestanden.

## Neue Prüfbelege

- `node tests/math_geometry3_reasoning.test.cjs`: 2.400 Aufgaben über 100 Seeds/vier Modi plus 192 Aufgaben mit minimalen/maximalen Zufallsparametern bestanden. Sieben Varianten; Würfelsummen und besetzte Felder, Spiegelpositionen/Fehler, Netze durch unabhängiges räumliches Falten und Linienrelationen direkt anhand der gerenderten SVG-Vektoren geprüft. Sämtliche Höhenpaare unabhängig durchsucht (alle Gesamtzahlen 0–6), feste Punkte durch Suche über alle 49 Gitterpunkte geprüft. Alle drei Drehungen (0/15/30 Grad), leere Schülerfelder/Farbe/S/W, Lösungen nur im Lösungsmodus, Typreihenfolge, unveränderte Standards und Themen-/Klassenisolation bestanden.
- `npx tsc --noEmit`: vor und nach Browserläufen bestanden.
- Gezieltes ESLint für neuen Generator/Renderer, Auswahlmetadaten, Pagination und Dispatcher: keine Fehler; zwei bestehende `no-explicit-any`-Warnungen im Dispatcher (Schriftlich-Zweige). Neue Dateien und übrige gezielte Dateien ohne Befund. Frühere Direktiven-Lintgrenze behoben.
- `node scripts/check_math_demand_flow.mjs --geometry3`: normaler UI-Weg in vier Modi, alle drei AB-II-Varianten, vier gewählte Chips, Schüler-/Lösungswechsel und Themenwechsel bestanden. Beleg `scratch/lehrplan-ab-roadmap/k3_geometrie/ui/result.json`.
- PowerShell `$env:QA_REPORT_DIR='output/math/k3-geometrie'; node scripts/check_math_a4_catalog.mjs`: fünf Fälle (Eingabemengen 1/6/12/18/24 je Typ, bestehende themenspezifische Mengenbegrenzungen übernommen), alle fünf Typen gemeinsam, tatsächliche DOM-/Druckgrenzen, breite/schmale Vorschau und Aufgabenerhalt bestanden. Beleg `output/math/k3-geometrie/results.json`.
- Acht frische UI-PDFs mit 26 physischen A4-Seiten; alle 18 Seiten mit neuen Abschnitten gerendert und visuell geprüft: Netze, Linienpaare und beschriftete Gitter lesbar, genügend Zeichen-/Begründungsraum, vollständige Lösungen, leere Schülerfelder und stabile Fortsetzungen ohne Abschneiden. Übersicht `scratch/lehrplan-ab-roadmap/k3_geometrie/ui/review-manifest.json`.
- `node scripts/check_math_geometry3_bw.mjs`: sechs gemischte Aufgaben in Schüler-/Lösungsansicht, S/W-Modus, DOM-Grenzen und Aufgabenerhalt bestanden. Zwei frische PDFs mit acht physischen A4-Seiten vollständig gerendert und visuell geprüft. Belege `scratch/lehrplan-ab-roadmap/k3_geometrie/bw/results.json` und `review-manifest.json`. Neue Materialien ohne Farbinformation verständlich; bestehende gemeinsame Kopfzeile behält ihre Farbe.

Grenzen: Belege gelten für den genannten Umfang, keine Garantie jeder Kombination und keine vollständige Kompetenzabnahme. Neuer Baustein untersucht Würfelnetze, keine zusätzlichen Quadernetze. Schräge Achse im neuen Material ist die Gitterdiagonale; andere schräge Achsen nicht abgenommen. Bestehende Routinen nicht breit erneut geprüft. Kein physischer Papierausdruck geprüft. Frühere Klassen-1/2- und Klasse-3-Belege bleiben gültig.

## Nächster Einstieg

Klasse 3 `k3_groessen_laengen`: `laengen_umrechnen_k3`, `laengen_komma_k3`, `rechnen_laengen` gezielt auf AB I–III abgleichen. Einstieg in `lib/generators/mathe/klasse3Generator.ts` bei `generateLaengenUmrechnenK3Task`, `generateLaengenKommaK3Task`, `generateRechnenLaengenK3Task`. Renderer erst über Typzuordnung in `components/mathe/MathTaskDispatcher.tsx` gezielt hinzunehmen, dazu nur passenden Test. Danach Gewichte/Hohlmaße, Zeit/Geld, Daten und Sachaufgaben sowie Klasse 4. Bestandene Prüfungen dieser Einheit nicht wiederholen.

Was du manuell tun musst: nichts für diese geprüfte Einheit. Ein physischer Ausdruck kann ergänzend die Kopierbarkeit bestätigen.
