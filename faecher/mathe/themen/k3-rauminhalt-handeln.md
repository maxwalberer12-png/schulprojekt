# Klasse 3 – Rauminhalte durch Bauen vergleichen

Stand 29.10.2026. M3/4 2.5/1 gegen den [offiziellen Lehrplan](https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/mathematik) geprüft: Bauen und Auszählen von Einheitswürfeln mit Rückgriff auf Flächenmessung. Vorhandene Bauplansummen, Körperansichten und Bauhandlungen übernommen; diese verlangten noch keinen ausdrücklichen Rauminhaltsvergleich.

Bestehende AB-III-Variante `allPlans` in `geometry3Reasoning.ts` erweitert, Renderer unverändert: drei lückenlos gefüllte Quader K/L/M nacheinander tatsächlich bauen. K hat a mal b Würfel je Schicht und h Schichten (a,b,h jeweils 2–3); L eine Schicht mehr; M dieselbe Anzahl Schichten auf einer anders geformten Grundfläche 1 mal a·b. Materialmenge für den größten Körper ausdrücklich angegeben (12–36 gleich große Einheitswürfel). Eigenes kariertes Zusatzpapier für Grundflächenzeichnungen und Ergebnisse.

Grundflächen in Einheitsquadraten zählen, sämtliche Würfel einschließlich verdeckter schichtweise auszählen und Rauminhalte vergleichen. Vorhersage und Umbauen derselben Würfel von K zu M prüfen die Erhaltung des Rauminhalts bei anderer Form. Gemeinsame Erklärung: K = M < L; gleiche Grundfläche allein genügt wegen unterschiedlicher Schichtzahl nicht. Kriterienlösung unterscheidet Flächen- und Raumeinheiten. Kein allgemeiner Nachweis für beliebige Körper, keine physische Durchführung technisch beobachtet.

Bestanden: `node tests/math_geometry3_reasoning.test.cjs` mit 2.592 Einträgen/14 Varianten, neuen unabhängigen räumlichen Würfelaufzählungen, Grundflächenprojektionen und Differenzprüfungen; bisherige Bauplan-/Geometrieprüfungen erhalten. Typprüfung und gezieltes Generator-Lint bestanden. Normaler UI-Weg `check_math_demand_flow.mjs --geometry3`: vier AB-Modi, manuelle Mengenwahl und Ansichts-/Chip-/Themenwechsel bestanden. Fünf A4-Mengenfälle 1/6/12/18/24 in Schüler-/Lösungsansicht bestanden (`output/math/k3-geometrie/results.json`).

Frische S/W-PDFs mit `check_math_geometry3_bw.mjs`: 18 gemischte Einträge vollständig; Schüler und Lösung jeweils 18 A4-Seiten. Geänderte Seiten 3 und 15 beider PDFs unter `scratch/lehrplan-ab-roadmap/k3_geometrie/bw/` gerendert und visuell geprüft: vollständiger Auftrag, Bauplan, Antwortbereich und Lösung ohne Überlauf. Unveränderte Seiten und frühere Belege übernommen; kein breiter Mathelauf, kein physischer Ausdruck, keine Gesamtfreigabe.

Nächster Einstieg: Mehrfach-Längenordnung M3/4 3.2/2 im vorhandenen Messauftrag prüfen; Kilometer-Messung, externe Datenquellen und weitere dokumentierte Einzelbefunde bleiben offen.

Was du manuell tun musst: für die Implementierung nichts. Im Unterricht die angegebene Anzahl gleich großer Einheitswürfel und kariertes Zusatzpapier bereitstellen.
