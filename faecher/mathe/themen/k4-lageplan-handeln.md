# Klasse 4 – mit eigenem Lageplan im Raum orientieren

Stand 29.10.2026. Fortsetzung M3/4 2.1/1. Vorhandenen Maßstabsauftrag `scaleError` in `area4Reasoning.ts` gezielt geprüft: Er verlangte einen berechneten Rechteckplan, aber keine Orientierung vor Ort. Den Auftrag im optionalen Chip `flaechen_entdecken_k4` ergänzt; Renderer und Routing unverändert.

Nach der bisherigen Maßstabsrechnung erstellen Kinder zu zweit auf Zusatzpapier eine Draufsicht ihres tatsächlichen Klassenraums mit Tür, Tafel, drei festen Gegenständen und Legende. Start, Ziel und freier Weg werden markiert. Plan vor Ort ausrichten, ein anderes Kind allein anhand des Plans gehen lassen, Orientierungshilfen und Unklarheiten besprechen, Plan verbessern und erneut prüfen. Lösungskriterien verlangen passende gegenseitige Lagen und mindestens zwei feste Bezugspunkte; keine erfundenen Raumdaten oder angeblich einzige Lösung. Freie Lageplanskizze ausdrücklich ohne Maßstab, berechneter Rechteckplan weiterhin 1:100/1:200.

Bestanden: `node tests/math_area4_reasoning.test.cjs` (2.592 Einträge, sieben Varianten, 100 Seeds/vier Modi und Randwerte; bestehende unabhängige Rechenprüfungen plus neue Auftrags-/Kriterienassertions und Schüler-/Lösungstrennung), `npx tsc --noEmit`, gezieltes ESLint des Generators. Normaler UI-Weg `node scripts/check_math_demand_flow.mjs --area4`: alle vier AB-Modi, Chipauswahl, Ansichts-/Themenwechsel bestanden. Fünf A4-Mengenfälle 1/6/12/18/24 mit beiden Chips und Schüler-/Lösungsansicht bestanden (`output/math/k4-flaechen/results.json`).

Frischer S/W-Lauf `node scripts/check_math_area4_bw.mjs`: sechs gemischte Aufgaben vollständig, Schüler/Lösung jeweils vier A4-Seiten, DOM-Grenzen bestanden. PDFs unter `scratch/lehrplan-ab-roadmap/k4_flaechen/bw/`; geänderte Seite 3 beider PDFs gerendert und visuell geprüft (`review_1.png`): vollständiger Auftrag, Antwortfelder, Zeichenraum und Lösungskriterien ohne Abschneiden oder Überlappung. Unveränderte Seiten nicht erneut visuell abgenommen. Kein physischer Ausdruck; reale Planqualität, Durchführung und Gespräch bleiben Unterrichtsbeobachtung. Keine allgemeine Landkarten-/Außenraumfreigabe, kein neuer breiter Mathelauf und keine Gesamtfreigabe.

Nächster Einstieg: Körperfachsprache und Vergleich eigener Kanten-/Flächenmodelle M3/4 2.2/1–2. Weitere dokumentierte Restbefunde bleiben offen.

Was du manuell tun musst: für die Implementierung nichts. Im Unterricht Zusatzpapier und Zeichengeräte bereitstellen.
