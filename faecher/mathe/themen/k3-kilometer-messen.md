# Klasse 3 – einen Kilometer praktisch messen

Stand 30.10.2026. Fortsetzung M3/4 3.1/1. Bisheriger `kilometre`-Baustein in `length3Reasoning.ts` berechnete nur die fehlenden Meter bis 1 km. Bestehende mm-/m-Messungen und übrige Größenbelege übernommen; Renderer unverändert.

Ergänzter Auftrag: mit der Lehrkraft einen geeigneten realen Weg oder eine Schulhofrunde auswählen und mit Meterzähler/Messrad tatsächlich 1 km messen. Gerät zuerst an einer mit Maßband gemessenen 10-m-Strecke prüfen. Start, Abschnitte und Ziel markieren, jeden Abschnitt und laufende Summe auf Zusatzpapier dokumentieren. Bei Runden Rundenlänge messen, volle Runden zählen und Rest gesondert messen. Gemeinsame Kontrolle und Erklärung möglicher Messabweichungen. Kriterienlösung fordert 1.000 m Gesamtlänge, Rest kleiner als Rundenlänge einschließlich 0 m und reale Messung statt nur berechneter Rundenzahl; keine erfundenen individuellen Messwerte.

Bestanden: `node tests/math_length3_reasoning.test.cjs` (2.592 Einträge/acht Varianten; neue Handlungs-/Kriterienassertions und bestehende Zahlen-/Umrechnungs-/Suchprüfungen), Typprüfung und gezieltes Generator-Lint. Normaler UI-Weg `check_math_demand_flow.mjs --length3`: erster Versuch scheiterte beim Start mit leerem Thema; Wiederholung mit vier AB-Modi, manueller Mengenwahl und Ansichts-/Chip-/Themenwechsel bestanden. Fünf A4-Mengenfälle 1/6/12/18/24 in beiden Ansichten bestanden (`output/math/k3-laengen/results.json`).

Frischer S/W-Lauf `check_math_length3_measure_bw.mjs`: zwölf gemischte Aufgaben vollständig, Schüler/Lösung jeweils sechs A4-Seiten. Geänderte Seiten 2 und 4 beider PDFs unter `scratch/lehrplan-ab-roadmap/k3_laengen_messen/bw/` gerendert und visuell geprüft: vollständige Texte, Antwort-/Schreibräume und Kriterien ohne Überlauf. Unveränderte Seiten und frühere Belege übernommen. Kein breiter Mathelauf, kein physischer Ausdruck, keine Gesamtfreigabe. Tatsächliche Gerätehandhabung, Wegmessung und Genauigkeit bleiben Unterrichtsbeobachtung.

Nächster Einstieg: externe Datenquellen M3/4 4.1/1 und ausdrücklich angeleiteter Quellenvergleich bei Größen M3/4 3.3/1; vorhandene Daten-/Sachaufgaben zuerst gezielt prüfen. Weitere dokumentierte Einzelbefunde bleiben offen.

Was du manuell tun musst: für die Implementierung nichts. Im Unterricht geeigneten Weg, Messrad, Maßband, Markierungen und Zusatzpapier bereitstellen; Wegmessung gemeinsam mit der Lehrkraft durchführen.
