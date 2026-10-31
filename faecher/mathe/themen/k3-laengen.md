# Klasse 3 – Längen

Stand 27.10.2026. Gezielter AB-I–III-Abgleich für `k3_groessen_laengen`; keine Gesamtlehrplanabnahme.

## Befund und Ergänzung

`generateLaengenUmrechnenK3Task`, `generateLaengenKommaK3Task` und `generateRechnenLaengenK3Task` in `lib/generators/mathe/klasse3Generator.ts` bieten geschlossene Umrechnungs- und Rechenaufgaben. Ihre bisherigen Aufgaben und Prüfbelege bleiben unverändert. Explizite Fehlerbegründungen und vollständige Suchaufträge fehlten.

Optionaler neuer Chip `laengen_entdecken_k3`, Generator `lib/generators/mathe/length3Reasoning.ts`, vorhandener `MathReasoningBlock` mit Einzelvermessung im Dispatcher. Die drei bisherigen Standard-Chips und ihre Reihenfolge bleiben erhalten. Thema, Klassenstufe, gewählte Mengen und Schüler-/Lösungszuordnung sind geprüft.

- AB I: m/cm in Kommaschreibweise und mm übertragen, auch 0 cm; fehlende Strecke bis 1 km, auch 0 m bereits gegangen.
- AB II: typische Verwechslung von 5 cm und 0,5 m korrigieren und mit Zehntel-/Hundertstelmeter begründen; Kommalänge und 95 cm addieren und gleiche Einheiten erklären, einschließlich Zentimeterübertrag und Rest 0.
- AB III: alle ungeordneten Bandpaare in 50-cm-Schritten für eine vorgegebene Gesamtlänge 3–10 m suchen, Gleichheit beider Bänder zulassen und Vollständigkeit begründen; Faktoren beim Wechsel cm/mm und m/cm an eigenen Beispielen prüfen und allgemein erklären. Andere richtige Beispiele und vollständige Ordnungen gelten.

Antwortfelder sind gestrichelt, Schülerfelder leer, Begründungsraum bei AB II 176 px und AB III 224 px. Keine Messgrafik und damit kein neuer physischer Maßstab. Die Reserve kurzer AB-I-Aufgaben ist für diesen Typ auf 160 px angepasst; AB II/III behalten die konservative vorhandene Reserve. Gemeinsame Layoutlogik bleibt unverändert.

## Prüfbelege

- `node tests/math_length3_reasoning.test.cjs`: 2.400 Aufgaben über 100 Seeds/vier Modi plus 192 erzwungene Minimal-/Maximalvarianten bestanden. Sechs Varianten; Umrechnungen, Ergänzung, Addition und sämtliche Bandpaare durch unabhängige Suche geprüft; Farbe/S/W, leere Schülerfelder, unveränderte Standards und Klassenisolation geprüft. Anfangs fehlende Typnormalisierung und Chipbezeichnung im UI vor erfolgreichem Endlauf ergänzt. Ein Gleitkommaartefakt der unabhängigen Testrechnung wurde durch Rundung auf ganze mm beseitigt; Generator arbeitet mit ganzen cm.
- `npx tsc --noEmit`: bestanden.
- Gezieltes ESLint: keine Fehler. Bestehend: zwei `no-explicit-any`-Warnungen im Dispatcher; im Universal-Generator zwei `prefer-const` und eine `no-explicit-any`-Warnung. Neue Datei und geänderte Metadaten ohne Befund.
- `node scripts/check_math_demand_flow.mjs --length3`: normaler UI-Weg in vier Modi, eigener Chip, beide AB-II-Varianten, Schüler-/Lösungs- und Themenwechsel bestanden. Beleg `scratch/lehrplan-ab-roadmap/k3_laengen/ui/result.json`.
- PowerShell `$env:QA_REPORT_DIR='output/math/k3-laengen'; node scripts/check_math_a4_catalog.mjs`: fünf Fälle mit Eingabemengen 1/6/12/18/24 und allen vier Chips gemeinsam bestanden; vorhandene Mengenbegrenzungen übernommen. DOM-/Druckgrenzen, Aufgabenerhalt, schmale/breite Vorschau geprüft. Beleg `output/math/k3-laengen/results.json`.
- Acht frische UI-PDFs: 16 physische A4-Seiten mit neuen Abschnitten vollständig gerendert und visuell geprüft. Lesbar, keine abgeschnittenen Inhalte, vollständige Lösungen, leere Schülerfelder und stabile Fortsetzungen. Übersicht `scratch/lehrplan-ab-roadmap/k3_laengen/ui/review-manifest.json`.
- `node scripts/check_math_length3_bw.mjs`: sechs gemischte neue Aufgaben in Schüler-/Lösungsansicht, DOM-Grenzen und Aufgabenerhalt bestanden. Zwei PDFs mit vier physischen A4-Seiten vollständig gerendert und visuell geprüft. Belege unter `scratch/lehrplan-ab-roadmap/k3_laengen/bw/`. Neue Inhalte in S/W verständlich; gemeinsame Lösungskopfzeile bleibt farbig.

## Nachprüfung der Seitendichte

Der offene AB-I-Dichtebefund ist behoben. Tatsächliche DOM-Höhen zeigten: Die drei Routineblöcke zusammen liegen knapp unter der bisherigen 500-px-Mindesthöhe, sind aber sinnvoll gefüllt. Die Ausgleichsregel verweigerte deshalb das Zusammenführen des gesplitteten Untersuchungsblocks auf Seite 2. Nur diese Zusammenführungsbedingung verwendet jetzt die bereits vorhandene 440-px-Grenze für geteilte Seiten. Budget, Schrift, Aufgaben und Sicherheitsabstand bleiben erhalten. Regression in `tests/math_pagination.test.cjs` prüft die ursprünglichen Proportionen und vollständige Aufgaben-/Lösungsfolge.

Nach Änderung: Typprüfung, Paginationstest, vier UI-Modi, fünf A4-Fälle und S/W-Prüfung bestanden. Acht frische UI-PDFs mit insgesamt 16 A4-Seiten; alle 14 Seiten mit Untersuchungsaufgaben visuell geprüft, darunter der vollständige AB-I-Block auf Seite 2. Vier frische S/W-Seiten ebenfalls vollständig geprüft. Breiter Mathe-Lauf siehe aktuellen Fachstatus. Zwei bestehende Klasse-2-Labelzuordnungen bei Daten/Zufall und Sachaufgaben bis 100 nach Befund der Mengenprüfung ergänzt; Mengenprüfung danach bestanden.

Grenzen: Stichprobenabnahme für den dokumentierten Umfang, keine vollständige Lehrplanabnahme und kein physischer Papierausdruck. Frühere unveränderte Belege bleiben gültig.

## Nächster Einstieg

Längen-Dichtebefund erledigt. Gewichte wurden anschließend ergänzt, siehe [k3-gewichte.md](k3-gewichte.md). Nächster Einstieg Hohlmaße; konkrete Dateien im Gewichte-Beleg.

Was du manuell tun musst: nichts. Ein Papierausdruck kann die Kopierbarkeit ergänzend bestätigen.
