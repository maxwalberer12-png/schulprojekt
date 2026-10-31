# Klasse 3 – Sachaufgaben

Stand 28.10.2026. Gezielter AB-I–III-Abgleich für `k3_sachaufgaben`; keine Gesamtlehrplanabnahme.

## Befund und Ergänzung

`generateSachaufgabenK3Task` delegiert an `generateRechengeschichtenTask` in `lib/generators/mathe/rechengeschichtenGenerator.ts`; vorhandene Routine bietet Addition/Subtraktion bis 1.000 mit Rechnung und Antwortsatz. Bestehende Aufgaben und Antwortfelder unverändert übernommen. Modellierung mit Gruppen, sachliche Restdeutung, fehlende Angaben, vollständige Suche und eigene Fragen fehlten.

Optionaler Chip `sachaufgaben_entdecken_k3`, Generator `lib/generators/mathe/wordProblem3Reasoning.ts`, vorhandener `MathReasoningBlock` mit Einzelvermessung. Standard bleibt `sachaufgaben_k3`.

- AB I: nötige Angaben wählen, Addition sachlich deuten; Gruppen mit Skizze/Tabelle darstellen und multiplizieren.
- AB II: Busbedarf mit Rest sachlich deuten, aufrunden nur bei positivem Rest, freie Plätze berechnen und prüfen; fehlende Packungsgröße erkennen, ausdrücklich angenommene Größe einsetzen und Vorrat vergleichen.
- AB III: alle 20er-/30er-Packungskäufe für eine genaue Gesamtzahl suchen, Nullanzahlen und Reihenfolge eindeutig geregelt, Vollständigkeit begründen. Zwei eigene Rechenfragen zu Ausleihzahlen mit Antworten und Darstellung; fehlenden Anfangsbestand/Rückgaben für Restbestandsfrage erkennen. Alternative richtige Annahmen, Fragen, Darstellungen und Suchordnungen ausdrücklich zulässig.

## Prüfbelege

- `node tests/math_word_problem3_reasoning.test.cjs`: 2.592 Aufgaben über 100 Seeds/vier Modi und Randwerte bestanden. Gruppen-/Busrechnung einschließlich Rest 0 und vollständige Packungssuche unabhängig geprüft; sechs Varianten, leere Schülerfelder, Farb-/S/W-Render, Mengen, Standard-Chips und Klassenisolation geprüft.
- `npx tsc --noEmit`: bestanden. Gezieltes ESLint ohne Befund.
- `node scripts/check_math_demand_flow.mjs --stories3`: vier UI-Modi, beide AB-II-Varianten, eigener Chip, Ansichts-/Themenwechsel bestanden. Beleg `scratch/lehrplan-ab-roadmap/k3_sachaufgaben/ui/result.json`.
- `$env:QA_REPORT_DIR='output/math/k3-sachaufgaben'; node scripts/check_math_a4_catalog.mjs`: fünf Fälle 1/6/12/18/24 mit beiden Chips, tatsächliche DOM-Grenzen, Aufgabenerhalt und Vorschaugrößen bestanden. Beleg `output/math/k3-sachaufgaben/results.json`.
- Alle 16 neuen Seitenabschnitte der acht UI-PDFs vollständig gerendert und visuell geprüft; keine abgeschnittenen Inhalte, ausreichender Bearbeitungsraum, vollständige Lösungen. Sichtbeleg `scratch/lehrplan-ab-roadmap/k3_sachaufgaben/ui/review-manifest.json`.
- `node scripts/check_math_word_problem3_bw.mjs`: sechs gemischte Aufgaben, beide Ansichten und A4-Grenzen bestanden; sechs neue S/W-PDF-Seiten vollständig gerendert und visuell geprüft. Belege unter `scratch/lehrplan-ab-roadmap/k3_sachaufgaben/bw/`.
- Mengenprüfung: 163 Thema-Typ-Paare, 6.852 Blätter/84.352 Einträge, 2.952 Paginationprüfungen bestanden. `npm run qa:math`: 60/60 Prüfungen einschließlich Typprüfung nach allen fünf Klasse-3-Ergänzungen bestanden. Frühere unveränderte Sichtbelege übernommen.

Grenzen: Stichproben für diesen Umfang, kein physischer Papierausdruck und keine Gesamtfreigabe. S/W-Auditkopf enthält den Themen-Schlüssel; normaler UI-Weg zeigt den lesbaren Titel.

## Nächster Einstieg

Klasse 4 Orientierung bis 1.000.000 (`k4_zr1m_orientierung`): Themen-Chips in `lib/curriculum/mathe/mathTopicRoutes.ts` gezielt lesen und zugehörige Generatoren per `rg -n` in `universalMathGenerator.ts` finden. Stellenwerte, Zahlwörter, Nachbarn, Rundungsgrenzen, AB I–III prüfen. Danach übrige Klasse-4-Themen in Indexreihenfolge. Alte unveränderte Prüfungen nicht wiederholen.

Was du manuell tun musst: nichts.
