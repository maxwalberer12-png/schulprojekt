# Klasse 3 – mehrere reale Längen ordnen

Stand 30.10.2026. Fortsetzung M3/4 3.2/2. Bestehender Auftrag `estimateRealLength` in `length3Reasoning.ts` verlangte Schätzen, Messen und unabhängige Prüfung einer Strecke, aber keine Ordnung mehrerer realer Längen. Bestehende Messbelege übernommen; Renderer unverändert.

Ergänzung: denselben Ablauf mit zwei weiteren Strecken durchführen. Auf Zusatzpapier Tabelle mit Namen, Schätzungen und Messwerten aller drei Strecken erstellen. Schätzungen und Messwerte jeweils von kurz nach lang ordnen, gleiche Werte zulassen, vor dem Vergleich dieselbe Einheit verwenden. Mit „kürzer als“, „länger als“ und „gleich lang wie“ beschreiben; beide Reihenfolgen zu zweit vergleichen, Unterschiede begründen und zweifelhafte Messungen wiederholen. Kriterienlösung verlangt wertbezogene Ordnung und Korrektur, gibt ohne tatsächliche Werte keine feste Reihenfolge vor.

Bestanden: `node tests/math_length3_reasoning.test.cjs` (2.592 Einträge/acht Varianten, neue Auftrags-/Kriterienassertions, bisherige Umrechnungs-/Such-/Renderprüfungen), Typprüfung und gezieltes Generator-Lint. `check_math_demand_flow.mjs --length3`: vier AB-Modi, manuelle Mengenwahl, Ansichts-/Chip-/Themenwechsel bestanden. Fünf A4-Mengenfälle 1/6/12/18/24 in beiden Ansichten bestanden (`output/math/k3-laengen/results.json`).

Frischer S/W-Lauf `check_math_length3_measure_bw.mjs`: zwölf gemischte Aufgaben vollständig, Schüler und Lösung jeweils fünf A4-Seiten. Geänderte Seite 5 beider PDFs unter `scratch/lehrplan-ab-roadmap/k3_laengen_messen/bw/` gerendert und visuell geprüft: vollständiger Text, Antwortfelder, Schreibraum und Lösung ohne Überlauf. Zusatzpapier trägt die dreiwertige Tabelle. Unveränderte Seiten und bestehende Belege übernommen. Kein breiter Mathelauf, kein physischer Ausdruck, keine Gesamtfreigabe. Durchführung und tatsächliche Messwertordnung bleiben Unterrichtsbeobachtung.

Nächster Einstieg: praktische Kilometer-Messung M3/4 3.1/1; bestehenden Kilometerbaustein zuerst gezielt prüfen. Externe Datenquellen und weitere dokumentierte Restbefunde bleiben offen.

Was du manuell tun musst: für die Implementierung nichts. Im Unterricht Metermaß/Maßband, Papier für die 1-m-Bezugsstrecke und Zusatzpapier bereitstellen.
