# Klasse 2 – Mengenstruktur und Schätzen bis 100

Stand 29.10.2026. M1/2 1.1/3 und /5 ergänzt: `estimateQuantity100` im vorhandenen optionalen Stellenwertbaustein. Links 21–100 schwarze Punkte erst schätzen; rechts gleiche Menge im Hunderterfeld über Fünfergruppen/Zehnerreihen bestimmen, Zählweg erklären, mit 50 sowie der eigenen Schätzung vergleichen. Rechte Darstellung zunächst abdecken; leere Kreise zählen nicht.

Generator `placeValueReasoning.ts`; neuer schmaler Materialwrapper `PlaceValueReasoningBlock.tsx` nutzt unverändert `MathReasoningBlock` und vorhandene Einzelhöhenmessung. Nur Schüler-/Lösungszuordnung des betroffenen Typs geändert; Standard-Chips bleiben erhalten.

Fachtest `math_place_value_reasoning.test.cjs`: 2.400 Aufgaben, acht Varianten einschließlich Zahlwortwechsel. Neue tatsächliche Punktanzahlen, eindeutige Positionen, Abstände ohne Überschneidung und verborgene Schülerlösungen geprüft. Typprüfung und gezieltes Lint bestanden. Normaler UI-Weg in vier Modi bestanden. Fünf A4-Fälle 1/6/12/18/24 für den geänderten Baustein bestanden (`output/math/k2-zahlwoerter/results.json`). `check_math_quantity100_bw.mjs`: acht AB-II-Aufgaben mit beiden neuen Mengenaufgaben, S/W, Schüler/Lösung und A4-Grenzen bestanden. Vier betroffene PDF-Seiten visuell geprüft: freie Schätz-/Antwortfelder, vollständige Punktbilder und Lösungen (`scratch/lehrplan-ab-roadmap/k2_mengenstruktur/bw/review-manifest.json`).

Grenzen: Punktmengen statt beliebiger Gegenstandssammlungen, kein physischer Ausdruck, tatsächliche Schätzqualität wird nicht automatisch bewertet. Frühere unveränderte Variantenbelege übernommen. Nächster Einstieg: reguläre Erreichbarkeit der Quadratsätze und Ableiten weiterer Einmaleinsreihen. Keine Gesamtfreigabe.

Was du manuell tun musst: für die Implementierung nichts; im Unterricht Papier zum Abdecken bereithalten.
