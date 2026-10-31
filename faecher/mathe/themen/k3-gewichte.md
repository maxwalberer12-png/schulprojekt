# Klasse 3 – Gewichte

Stand 27.10.2026. Gezielter AB-I–III-Abgleich für `k3_groessen_gewichte`; keine Gesamtlehrplanabnahme.

## Befund und Ergänzung

`generateGewichteUmrechnenK3Task` und `generateWaagenAblesenTask` in `lib/generators/mathe/klasse3Generator.ts` decken Umrechnen, Gewichtsstücke summieren und Ergänzen bis 1 kg ab. Explizite Gleichgewichtsbegründung, Fehlerprüfung und vollständige Suche fehlten. Bestehende Aufgaben unverändert übernommen.

Optionaler Chip `gewichte_entdecken_k3`, Generator `lib/generators/mathe/weight3Reasoning.ts`, vorhandener `MathReasoningBlock` mit Einzelvermessung. Beide bisherigen Standard-Chips bleiben unverändert; keine neue Grafik und keine Änderung am gemeinsamen Renderer.

- AB I: auf 1 kg ergänzen, auch Ausgangsmasse 0 g; Tonnen in Kilogramm übertragen.
- AB II: Beutelmasse auf ausgeglichener Balkenwaage mit Zusatzgewicht bestimmen, Fehler erklären und Probe geben; gemischte kg/g-Angabe mit g-Angabe vergleichen und konstanten Unterschied begründen.
- AB III: alle Kombinationen aus 100-g- und 200-g-Stücken für 200–800 g suchen, Nullanzahlen zulassen, Reihenfolge ausschließen und Vollständigkeit begründen; Erhaltung des Gleichgewichts bei gleicher Zusatzmasse allgemein begründen, gleiche Stückzahl durch Gegenbeispiel widerlegen.

Alternative richtige Beispiele und vollständige Suchordnungen sind ausdrücklich zugelassen. Begründungsraum 176/224 px, gestrichelte leere Schülerfelder, Lösungen nur im Lösungsmodus.

## Prüfbelege

- `node tests/math_weight3_reasoning.test.cjs`: 2.400 Aufgaben über 100 Seeds/vier Modi plus 192 Minimal-/Maximalvarianten bestanden. Sechs Varianten; Massen, Ergänzungen, Differenzen und Gewichtskombinationen unabhängig nachgerechnet bzw. vollständig durchsucht. Schüler-/Lösungsrender in Farbe/S/W, leere Felder, Mengen, unveränderte Standard-Chips und Klassenisolation geprüft.
- `npx tsc --noEmit`: bestanden. Gezieltes ESLint für neuen Generator, Pagination und Labelmetadaten ohne Befund.
- `node scripts/check_math_demand_flow.mjs --weight3`: vier UI-Modi, eigener Chip, beide AB-II-Varianten, Schüler-/Lösungs- und Themenwechsel bestanden. Beleg `scratch/lehrplan-ab-roadmap/k3_gewichte/ui/result.json`.
- PowerShell `$env:QA_REPORT_DIR='output/math/k3-gewichte'; node scripts/check_math_a4_catalog.mjs`: fünf Fälle mit Eingabemengen 1/6/12/18/24, alle drei Chips gemeinsam, tatsächliche DOM-/Druckgrenzen, Aufgabenerhalt und schmale/breite Vorschau bestanden. Beleg `output/math/k3-gewichte/results.json`.
- Acht frische UI-PDFs mit 20 physischen A4-Seiten; alle 14 Seiten mit neuen Abschnitten vollständig gerendert und visuell geprüft. Lesbar, keine abgeschnittenen Inhalte, genug Begründungsraum, vollständige Lösungen. Übersicht `scratch/lehrplan-ab-roadmap/k3_gewichte/ui/review-manifest.json`.
- `node scripts/check_math_weight3_bw.mjs`: sechs neue gemischte Aufgaben, Schüler-/Lösungsansicht, DOM-Grenzen und Aufgabenerhalt bestanden. Zwei frische PDFs mit vier physischen A4-Seiten vollständig gerendert und visuell geprüft. Belege unter `scratch/lehrplan-ab-roadmap/k3_gewichte/bw/`.

`npm run qa:math`: 55/55 Prüfungen einschließlich Typprüfung bestanden. Mengenprüfung: 158 Thema-Typ-Paare, 6.612 Blätter/81.352 Einträge und 2.852 Paginationprüfungen.

Grenzen: Stichproben für diesen Umfang, keine Garantie jeder Kombination, kein physischer Papierausdruck und keine Gesamtfreigabe. Neue Balkenwaagen-Situationen sind Textaufgaben mit zulässiger eigener Zeichnung, keine neue Waagengrafik. Unveränderte frühere Belege übernommen.

## Nächster Einstieg

Klasse 3 Hohlmaße (`k3_groessen_hohlmasse`), Typ `messbecher_ablesen`: Einstieg `generateMessbecherAblesenTask` in `lib/generators/mathe/klasse3Generator.ts` bei Zeile 1695 (per `rg -n` prüfen). Renderer über `components/mathe/MathTaskDispatcher.tsx` gezielt finden. AB I–III, Liter/ml-Umrechnung, Skalenverständnis und vollständige Suche abgleichen. Danach Zeit/Geld, Daten/Sachaufgaben, Klasse 4. Alte Prüfungen nicht wiederholen.

Was du manuell tun musst: nichts.
