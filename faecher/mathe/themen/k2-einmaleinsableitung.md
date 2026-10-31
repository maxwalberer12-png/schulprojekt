# Klasse 2 – Quadratsätze und Ableiten weiterer Reihen

Stand 29.10.2026. Bestehender `generateQuadratzahlenTask` über `einmaleins_quadratzahlen` in der Kernaufgabenroute regulär erreichbar gemacht. Die ersten drei Standard-Chips bleiben unverändert. Kein neuer Quadratzahlgenerator und kein neuer Routine-Renderer.

`deriveFromCore` in `multiplicationReasoning.ts` ergänzt: 3/4 aus 2, 6/7 aus 5, 8/9 aus 10, jeweils mit 1er-/2er-Korrektur; alternativ Quadrataufgabe plus eine Reihe für das benachbarte Rechteck. Bekannte Kernaufgaben werden vorgegeben, der Rechenweg und seine Begründung mit Gruppen/Plättchen oder Zeichnung verlangt. Bestehende Division unverändert.

Prüfung: `math_multiplication_reasoning.test.cjs` 4.800 Aufgaben, neun Varianten; alle sechs zusätzlichen Reihen sowie Additions-, Subtraktions- und Quadratableitung abgedeckt. Ergebnisidentitäten, Gruppen-/Faktorbezug, reguläre Quadratsatz-Auswahl und bestehende Division geprüft. Typprüfung und gezieltes Lint bestanden. Normaler UI-Weg in vier Modi wählt ausdrücklich den zusätzlichen Quadratsatz-Chip; fünf A4-Fälle 1/6/12/18/24 mit Untersuchung und Quadratsätzen bestanden. Sechs AB-II-Aufgaben im S/W-Lauf enthalten Kern- und Quadratableitung; vier betroffene PDF-Seiten visuell geprüft. Zwei repräsentative normale UI-Seiten mit Quadratsätzen zusätzlich geprüft. Belege: `output/math/k2-einmaleinsableitung/results.json`, `scratch/lehrplan-ab-roadmap/k2_einmaleinsableitung/bw/review-manifest.json`, `scratch/lehrplan-ab-roadmap/k2_einmaleins/ui/result.json`.

Grenzen: kein physischer Ausdruck und keine automatische Messung der Automatisierung beim Kind. Frühere unveränderte Belege übernommen. Nächster Einstieg: Zahlenstrahl im großen Zahlenraum, Anzahlschätzung und freie Wahl der Berechnungsart M3/4. Sonstige teilweise/offene Kompetenzzeilen bleiben offen.

Was du manuell tun musst: für die Implementierung nichts; bei Bedarf Plättchen bereithalten.
