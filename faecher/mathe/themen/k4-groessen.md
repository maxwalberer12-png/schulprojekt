# Klasse 4 – Längen, Gewichte und Hohlmaße

Stand 28.10.2026. Gezielter AB-I–III-Abgleich der drei Größen-Themen. Vorhandene Komma-/Umrechnungs-/Rechenroutinen, Gewichtsbruchteile und Hohlmaßroutine in `grade34Generator.ts` sowie zugehörige Text-/Größenpfade im Dispatcher gezielt geprüft. Routine-Chips unverändert übernommen.

Optional ergänzt: `laengen_entdecken_k4`, `gewichte_entdecken_k4`, `hohlmasse_entdecken_k4`; gemeinsamer deterministischer Generator `measure4Reasoning.ts`, bestehender `MathReasoningBlock` mit Einzelvermessung.

- AB I: gemischte Einheiten und Kommaschreibweise mit gezielten Nullstellen; dynamische 1/2-, 1/4- und 3/4-Anteile verschiedener ganzer Größen, Umrechnen und Teilen/Multiplizieren erklären.
- AB II: ausgelassene Nachkommanullen durch Rückumrechnung widerlegen; zwei Rechenwege bei gemischten Einheiten und Übergang zur nächsten ganzen Einheit vergleichen und begründen.
- AB III: alle Kombinationen von Viertel-/Halbstücken zu einer Gesamtgröße, auch Nullstücke und Gesamtmenge 0; inklusive Grenzen und Anzahl ganzer kleiner Einheiten zu einer gerundeten großen Einheit bestimmen. Bereichsgrenzen bei 0 und 10 großen Einheiten ausdrücklich berücksichtigt.

Neue Einheitenpaare: km/m, m/cm, m/dm, cm/mm; t/kg, kg/g; l/ml. Faktoren 10/100/1000. Keine neuen Messgrafiken.

Prüfbelege:

- `tests/math_measure4_reasoning.test.cjs`: je 2.592 Aufgaben, insgesamt 7.776; 100 Seeds/vier Modi plus Randwerte pro Thema. Einheitenfaktoren unabhängig anhand einer Basiseinheit geprüft, Bruchteile, Kommanullen und beide Rechenwege nachgerechnet, Kombinationen und sämtliche Rundungswerte unabhängig vollständig durchsucht. Farbe/S/W, freie Schülerfelder, Mengen, Standard-Chips und Klassen-/Themenisolation bestanden.
- Typprüfung nach Browserläufen und gezieltes ESLint des Generators bestanden.
- UI-Fälle `--length4`, `--weight4`, `--volume4` in `scripts/check_math_demand_flow.mjs`: je vier Modi, beide AB-II-Varianten, eigener Chip, Ansichts-/Themenwechsel bestanden.
- A4-Katalog: je fünf Fälle 1/6/12/18/24 mit sämtlichen Chips, tatsächliche DOM-Grenzen und Aufgabenerhalt bestanden. Berichte `output/math/k4-laengen/results.json`, `k4-gewichte/results.json`, `k4-hohlmasse/results.json`.
- Je alle 16 neuen UI-PDF-Abschnitte und sechs S/W-Seiten vollständig gerendert und visuell geprüft: Nullstellen, Brüche, Rundungsgrenzen und vollständige Lösungen lesbar; freie Schülerfelder und Begründungsraum ohne Abschneiden. Manifeste unter `scratch/lehrplan-ab-roadmap/k4_laengen/`, `k4_gewichte/`, `k4_hohlmasse/` jeweils `ui/` und `bw/`. S/W-Helfer `check_math_length4_bw.mjs`, `check_math_weight4_bw.mjs`, `check_math_volume4_bw.mjs`.

Grenzen: Stichproben, kein physischer Ausdruck, keine Gesamtlehrplanabnahme. Keine allgemeine Bruchrechnung oder Mess-/Schätzwertabnahme. Bestehende statische Routine-Bruchteile unverändert; neue Bruchteile werden dynamisch erzeugt. Frühere Belege übernommen.

Nächster Einstieg: `k4_daten_tabellen`, Chip `tabellen` → `generateDiagrammTask` in `grade34Generator.ts`, `DiagrammCard` in `Klasse34Items.tsx`. Kreisdiagramme, Skalenvergleich, Durchschnitt einschließlich 0, Zufall und vollständige Suche prüfen. Danach `k4_sachaufgaben_komplex`.

Was du manuell tun musst: nichts.
