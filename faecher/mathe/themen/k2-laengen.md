# Klasse 2 – Längen: gezielte Ergänzung

Stand: 27.10.2026. Quelle: [LehrplanPLUS Mathematik 1/2, Größen und Messen](https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/mathematik), geprüft am 27.10.2026. Die offiziellen Erwartungen gelten gemeinsam für 1/2; unsere Themenverteilung auf einzelne Klassen ist eine Projektentscheidung.

## Abgleich ohne Doppelprüfung

| Teilanforderung | Bestand / gezielte Ergänzung |
|---|---|
| Zentimeter am Lineal ablesen, m/cm-Beziehungen und Längen vergleichen | vorhandene drei Aufgabentypen samt Prüfbelegen unverändert übernommen |
| Selbst mit einem Messgerät messen und eine Einheit angeben | neu: `measureObject` |
| m/cm gemischt notieren | neu: `mixedNotation`, ohne unnötiges Umrechnen in große cm-Zahlen |
| Eigene Maßeinheiten gegenüber Standards beurteilen | neu: `compareUnits`, `unitClaim` |
| Mit vertrauter Bezugsgröße schätzen und anschließend nachmessen | neu: `estimateCheck` |
| Messfehler erklären und längere Strecken mit kurzem Gerät messen | neu: `measurementError`, `planMeasurement` |

Die Ergänzung liegt in `lib/generators/mathe/lengthReasoning.ts`, Darstellung im vorhandenen `MathReasoningBlock.tsx`. Keine Änderung an den alten Messgrafiken, Linealmaßen oder Routinegeneratoren.

## Neue Prüfbelege

- `node tests/math_length_reasoning.test.cjs`: 2.400 neue Aufgabenvarianten, Kriterien für eigene Messwerte, Einheiten, Anfangs-/Endmarken und leere Schülerfelder bestanden.
- Typprüfung und gezieltes Lint bestanden.
- Normaler Bedienweg `node scripts/check_math_demand_flow.mjs --lengths`: vier AB-Modi, Auswahl und Themen-/Fachwechsel bestanden.
- Nur dieser Themenmix wurde für Mengen 1,6,12,18,24 im Browser geprüft: fünf A4-Fälle bestanden, einschließlich Druckmodus, schmaler Vorschau und vorhandener Linealmaßstäbe. Plan/Belege unter `output/math/k2-laengen/`; keine erneute globale Mengenprüfung.
- Frische repräsentative Schüler-/Lösungs-PDF-Seiten des neuen Messplan-Auftrags visuell geprüft; keine abgeschnittenen Inhalte.

Automatische Prüfungen können eine reale Messhandlung des Kindes nicht bestätigen. Die Lösung nennt deshalb individuelle Werte und überprüfbare Kriterien. Keine feste Gegenstandsgröße und keine pauschale Gesamtlehrplanfreigabe.

## Was du manuell tun musst

- Für diese Implementierung nichts. Im Unterricht benötigen die neuen Handlungsaufträge ein Lineal, Papierstreifen und einen Bleistift; reale Messwerte beurteilt die Lehrkraft anhand der Kriterien.

Nächster offener Themenbereich: Klasse 2, Zeit/Kalender. Vorhandene Zeitaufgaben und Prüfbelege übernehmen.
