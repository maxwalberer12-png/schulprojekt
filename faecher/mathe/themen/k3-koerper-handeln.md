# Klasse 3 – nach Bauplan bauen und Körper verändern

Stand 29.10.2026. Gezielte Fortsetzung M3/4 2.1/3–4. Vorhandene Bauplan-/Netzaufträge in `geometry3Reasoning.ts` und Ansichts-/Drehaufträge in `space4Reasoning.ts` geprüft. Letztere bleiben unverändert; kein pauschaler Abschluss räumlicher Handlungen.

`countPlan` im optionalen `geometrie_entdecken_k3` verlangt jetzt tatsächliches Bauen mit gleich großen Würfeln, Partnerprüfung jeder Turmhöhe, eine vorhergesagte Vierteldrehung und anschließende praktische Kontrolle. Danach einen obersten Würfel entfernen: zuerst veränderten Plan und Gesamtzahl vorhersagen, dann handeln und Abweichungen besprechen. Die Vorderkante des Papiers bleibt fest; Zusatzpapier und Material sind ausdrücklich angegeben. Lösung nennt den gedrehten Plan und Kriterien für jede zulässige Würfelentnahme, einschließlich leer werdender Felder. Bearbeitungsraum erweitert; Renderer unverändert.

Bestanden: `node tests/math_geometry3_reasoning.test.cjs` (2.592 Einträge, 13 vorhandene Varianten; Drehplan unabhängig über Koordinatentransformation geprüft, Anzahl bleibt erhalten, Wegnahme/Kriterienassertions), `npx tsc --noEmit`, gezieltes ESLint. Normaler UI-Weg `check_math_demand_flow.mjs --geometry3`: vier AB-Modi sowie Auswahl-/Themenwechsel bestanden. Fünf A4-Mengenfälle 1/6/12/18/24 in Schüler-/Lösungsansicht bestanden (`output/math/k3-geometrie/results.json`).

Frischer S/W-Lauf `check_math_geometry3_bw.mjs`: 18 gemischte Aufgaben vollständig, Schüler/Lösung jeweils 14 A4-Seiten, DOM-Grenzen bestanden. PDFs unter `scratch/lehrplan-ab-roadmap/k3_geometrie/bw/`; Seiten 1 und 11 beider PDFs mit dem geänderten Auftrag visuell geprüft: vollständiger Text, Bauplan, Antwortfelder, Begründungsraum und Lösungskriterien ohne Überlauf. Übrige unveränderte Inhalte nicht erneut visuell abgenommen. Kein physischer Ausdruck; tatsächliches Bauen und Unterrichtsgespräch bleiben Unterrichtsbeobachtung. Kein neuer breiter Mathelauf, keine Gesamtfreigabe.

Nächster Einstieg: reale Lageplanorientierung M3/4 2.1/1, Körperfachsprache und Vergleich eigener Kanten-/Flächenmodelle 2.2/1–2; weitere Körperoperationen nicht pauschal belegt.

Was du manuell tun musst: für die Implementierung nichts. Im Unterricht Bauwürfel und zusätzliches kariertes Papier bereitstellen.
