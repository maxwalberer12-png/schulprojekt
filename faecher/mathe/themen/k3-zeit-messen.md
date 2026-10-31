# Klasse 3 – Sekunden messen und Abfahrt rückwärts bestimmen

Stand 29.10.2026. `measureAndEstimateTime` ergänzt reale Bezugszeiten 10 s/1 min, Schätzung zweier Tätigkeiten vor dem Stoppen, Sekundenmessung und min/s-Notation, Ordnung, Wiederholung und gemeinsamen Plausibilitätsvergleich. `findStartTime` ergänzt gesuchte Abfahrt über Mitternacht, Vorwärtsprobe und gemischte h/min-Schreibweise mit Dauern über einer Stunde. Bestehender Generator `time3Reasoning.ts` und gemeinsamer Renderer mit Einzelhöhenmessung; Standardauswahl unverändert.

Prüfung: `math_time3_reasoning.test.cjs` 2.592 Aufgaben/acht Varianten, individuelle Messfelder, Bezugszeiten, Sekundenrest 0–59 sowie Abfahrtsrechnung/Tageswechsel und wertgleiche Dauerangaben unabhängig geprüft. Typprüfung/gezieltes Lint bestanden. Vier normale UI-Modi und fünf A4-Fälle bestanden. Nach Erweiterung der neuen Abfahrtsdauern auf über 60 min Fachtest/A4/S/W erneut bestanden. S/W-Helfer `check_math_time3_measure_bw.mjs` mit zwölf gemischten Aufgaben umfasst beide neuen Varianten. Je zwei betroffene Mess-/Abfahrts-PDF-Seiten visuell geprüft: vollständige Texte, Felder und Lösungen, ausreichend Rechen-/Schreibraum (`scratch/lehrplan-ab-roadmap/k3_zeit_messen/bw/`). A4-Beleg `output/math/k3-zeit/results.json`.

Grenzen: tatsächliche Tätigkeitsdauer/Reaktion ist individuell; keine feste Schreib-/Aufräumzeit als Musterlösung. Kein physischer Ausdruck. Frühere unveränderte Belege übernommen. Nächster Einstieg: reale Datenerhebung und handelnde Zufallsprüfung M3/4; Kilometer-Messung und übrige Teilnachweise mitführen.

Was du manuell tun musst: für die Implementierung nichts; im Unterricht Uhr/Stoppuhr bereitstellen.
