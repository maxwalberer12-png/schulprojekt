# Zahlenrätsel Klasse 1–4

Stand 29.10.2026. Nutzerergänzung nach Fotovorlage: Rechenketten in Worten und gesuchte Zahlen mit mehreren Bedingungen. Eigene Themen `k1_zr10_zahlenraetsel`, `k1_zahlenraetsel`, `k2_zahlenraetsel`, `k3_zahlenraetsel`, `k4_zahlenraetsel`; dort neuer Chip `zahlenraetsel` direkt vorausgewählt. Kopfrechnen optional. Bestehende Themenreihenfolge und Standardauswahl bleiben erhalten.

Generator: `lib/generators/mathe/numberRiddles.ts`. Darstellung über vorhandenen `MathReasoningBlock`, Schüler-/Lösungszuordnung im Dispatcher; einzelne Aufgaben vermessen und bei Bedarf auf mehrere A4-Seiten verteilt. Zahlenräume 10/20/100/1.000/1.000.000, alle Zwischenergebnisse ganzzahlig und im jeweiligen Bereich.

- AB I: Rechenketten in Worten mit Zwischenergebnissen. Klasse 1 Verdoppeln/Halbieren und Minus, ohne formale Mal-/Geteiltzeichen auf dem Schülerblatt; ab Klasse 2 Multiplikation, Division und Addition, ab Klasse 3 vier Schritte.
- AB II: rückwärts rechnen und Vorwärtsprobe; eindeutige Zahlenbedingungen mit begrenztem Suchbereich. Klasse 1 gerade/ungerade über Zweierpaare, ab Klasse 2 Teilbarkeit/Einmaleinsreihe. Ab Klasse 3 zusätzlich Reihenbedingung plus benachbarte Quadratzahl. Klasse 4 außerdem sechsstellige Zahlen über Beziehungen der Stellenziffern, einschließlich Nullziffern. Quadratzahlrätsel bleiben bewusst im kleinen Einmaleinsbereich.
- AB III: eigene Rätsel zu variabler Zielzahl, mindestens zwei Hinweise/Schritte, getrennte Lösung, tatsächliche Partnerprüfung und Prüfung/Verbesserung der Eindeutigkeit. Individuelle Antworten mit Kriterien statt angeblicher Einzellösung. In Klasse 1 Zeichnen/Diktieren ausdrücklich erlaubt; Begleitung beim Lesen der längeren Aufträge einplanen.

Fachtest `tests/math_number_riddles.test.cjs`: 24.960 Einträge über fünf Zahlenräume, vier AB-Modi, 50 Seeds plus beide Zufallsgrenzen. Unabhängige Auswertung jeder Rechenkette und Rückrechnung, vollständige Kandidatensuche für Zahlen-/Quadratzahlbedingungen, Stellenwertrekonstruktion, Null-/Bereichsgrenzen, Mengen-/Reihenfolgetreue, Themenisolation und Schüler-/Lösungsrendering. Nach finaler Klasse-1-Formulierung und Standardauswahl erneut bestanden; Typprüfung und gezieltes Lint ebenfalls bestanden. Lint der mitberührten großen Altdateien: keine Fehler, fünf bestehende Warnungen außerhalb der neuen Zweige.

Breiter Lauf mit dem neuen Typ nach Wiederherstellung der bisherigen Themenreihenfolge: 72/72 bestanden (`output/math/checks.json`). Anschließende lokale Anpassungen an Klasse-1-Verdoppeln/Halbieren und neuer Standardauswahl gezielt nachgeprüft; kein dritter breiter Lauf. Technische Tests sind keine vollständige fachliche Lehrplanabnahme.

UI: `check_math_demand_flow.mjs --riddles1` bis `--riddles4`, alle vier AB-Modi, Themen-/Klassenwechsel und Auswahl erfolgreich. A4-Katalog: 25 Fälle (fünf Zahlenräume × Mengen 1/6/12/18/24), jeweils Schüler/Lösung, ohne Fehler; nach letzter Klasse-1-Änderung deren zehn Fälle erneut bestanden. Berichte und Pläne unter `output/math/zahlenraetsel/`, archivierte `results-all.json` und `results-k1_zahlenraetsel_k1_zr10_zahlenraetsel.json`.

Frische S/W-PDFs: `node scripts/check_math_riddles_bw.mjs`, 18 gemischte Aufgaben je Klassenstufe vollständig, Schüler/Lösung jeweils gleiche Seitenzahl; letzter Lauf 8/6/8/9 Seiten für Klasse 1/2/3/4. DOM-Grenzen bestanden. Dateien unter `scratch/lehrplan-ab-roadmap/zahlenraetsel/bw/`. Visuell geprüft: erste Seite beider Ansichten aller Klassen sowie Quadratzahlseiten und Klasse-4-Stellenwertseite; nach letzter Klasse-1-Änderung deren Halbierungsseiten 2/5/7 beider Ansichten erneut geprüft. Texte, Antwortfelder, Rechenschritte und Begründungsraum vollständig, keine abgeschnittenen Inhalte. Nicht jede PDF-Seite visuell abgenommen, kein physischer Ausdruck.

Nächster Einstieg im Lehrplanabgleich bleibt reale Lageplanorientierung M3/4 2.1/1 sowie Körperfachsprache/-modelle 2.2/1–2. Zahlenrätsel schließen andere dokumentierte Restbefunde nicht pauschal.

Was du manuell tun musst: nichts für die Implementierung. In der App Mathematik → Klasse → „Zahlenrätsel (bis …)“ wählen; AB-Modus und Menge nach Bedarf einstellen.
