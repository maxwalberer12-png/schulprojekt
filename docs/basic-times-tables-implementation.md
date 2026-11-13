# Einfaches Einmaleins und getrennte Division

## Umfang

Unter Mathematik, 2., 3. und 4. Klasse stehen zusätzlich `Einmaleins · Multiplikation` und `Teilen · Division` bereit. Bestehende Einmaleins-/Entdeckeraufgaben und das Zehner-Einmaleins in Klasse 3 bleiben erhalten.

- Reihen 1–10 einzeln/mehrfach, Schnellwahl 1–9, Alle, Auswahl leeren.
- Unabhängiger Faktorenbereich bzw. Quotientenbereich 1–9 (Standard) oder 1–10.
- Aufsteigend oder gemischt; ausgewogene Reihenverteilung, vollständige endliche Pools vor Wiederholung.
- Multiplikation Ergebnis/fehlender Faktor, optional vertauschte Faktoren; Division Ergebnis/fehlender Dividend, positiver ganzzahliger Quotient ohne Rest, ausgewählte Reihe ist der Divisor.
- Reihen und Aufgabentypen starten leer; Generierung ohne Auswahl gesperrt.
- Themenmix, themenspezifische Einstellungen/Caches, Seitenentwürfe, physische Fortsetzungsseiten, Schüler-/Lösungsblatt und Spaltenauswahl integriert.
- Neue inverse Aufgabenfamilien wurden nicht zusätzlich dupliziert: die bestehenden weiterführenden Aufgaben bleiben verfügbar.

## Geänderte Produktionsdateien für dieses Feature

- components/dashboard/BasicTablesControls.tsx (neu)
- components/dashboard/TaskTypeCards.tsx (explizite Beispielreihen für Karten)
- components/dashboard/ToolDetailClient.tsx (Bedienung, Validierung, Kontext/Caches, Wiederherstellung)
- components/mathe/BasicTablesBlock.tsx (neu, Antwortfelder/Spalten)
- components/mathe/MathTaskDispatcher.tsx (Routing)
- lib/curriculum/mathe/mathTaskLabels.ts (beide Richtungen)
- lib/curriculum/mathe/mathTopicRoutes.ts (zusätzliche Themen)
- lib/generators/mathe/basicTimesTables.ts (neu)
- lib/generators/mathe/universalMathGenerator.ts (Optionen und Routing)
- lib/mathTopicWorksheet.ts (Settings im Cachekontext, Kopie der Reihen)

Der vorhandene, umfangreich geänderte Arbeitsbaum wurde beibehalten; kein Reset und kein Commit.

## Verifikation – tatsächlich ausgeführt

- `node tests/math_basic_times_tables.test.cjs`: PASS, 192 Kombinationen, alle vier Typen, Rechenergebnisse, Mengen über Poolgröße, jede Präfixverteilung, aufsteigende Faktoren, Extrem-RNG, Schüler-/Lösungs-SSR, leere Auswahl, Tauschoption, Cachewechsel, Zehner-Regression.
- `node tests/math_basic_tables_density.test.cjs`: zunächst gezielt fehlgeschlagen, nach Renderer-Korrektur PASS für echte einspaltige Darstellung in beiden Ansichten.
- `node tests/worksheet_basic_times_tables.test.mjs`: PASS im normalen Browsereditor; getrennte/leere Auswahl, Mehrfachreihen und ausgewogene tatsächliche Ausgabe, Faktorenbereich, fehlender Faktor, echte Spaltenänderung ohne neue Zahlen, Themenwechsel/-mix, Seiteninhaltserhalt, Desktop/390px, PDF-Export beider Ansichten und vorhandenes Zehner-Einmaleins.
- `node tests/worksheet_empty_selection.test.mjs`: PASS.
- `npx tsc --noEmit`: PASS.
- `node scripts/check_math.cjs`: abschließend 80/80 Checks bestanden (79 Suiten plus TypeScript). Katalogprüfungen wählen Reihen nun ausdrücklich in ihren Testdaten; keine Produktions-Vorauswahl eingeführt.
- `git diff --check`: Exit 0; nur vorhandene Git-Zeilenendenhinweise.
- Unabhängige PyMuPDF-Prüfung der real exportierten PDFs: Schüler und Lösung je eine physische A4-Seite; genau 24 Multiplikations- und 12 Divisionsgleichungen in der Lösung, mathematisch korrekt, je sechs Divisionsaufgaben mit Teiler 3 und 7, keine ausgefüllten Ergebnisgleichungen im Schüler-PDF. Beide PDF-Raster sowie Desktop-/Mobilansicht visuell kontrolliert.

## Belege

Unter `scratch/basic-times-tables/`: `results.json`, `pdf-results.json`, `student.pdf`, `solution.pdf`, `student-pdf.png`, `solution-pdf.png`, `desktop-multiplication.png`, `mobile-division.png`, `zehner-retained.png`.

## Ergänzung für Klasse 3 und 4

- Eigene Routen `k3_basic_multiply`, `k3_basic_divide`, `k4_basic_multiply`, `k4_basic_divide`; gemeinsame Titel und gleiche Reihenbedienung, getrennte Identitäten für Themenmix und Cache.
- Klassenwechsel setzt die Reihen/Faktorenoptionen zurück, auch wenn der Themenname in der neuen Klasse ebenfalls existiert.
- `node tests/math_basic_tables_grades.test.cjs`: erst erwarteter Fehler für fehlendes Klasse-3-Thema, danach PASS für Klasse 2/3/4, vier Aufgabentypen, beide Zahlenbereiche, leere Auswahl und Themenmix.
- Erweiterter normaler Browserlauf `node tests/worksheet_basic_times_tables.test.mjs`: PASS; beide neuen Themen in Klasse 3 und 4 tatsächlich ausgewählt, Reihen 3/7 und Bereich 1–10 erzeugt, Einstellungserhalt geprüft und jeweils Schüler-/Lösungs-PDF exportiert.
- `uv run --with pymupdf python tests/basic_tables_grades_pdf.py`: PASS für alle vier Themenkombinationen, je eine physische A4-Seite pro Ansicht, je 20 korrekte Gleichungen, je zehn Aufgaben pro ausgewählter Reihe, keine Ergebnisgleichungen im Schülerblatt. Belege: `grade-results.json`, `grade-pdf-results.json`, `grade-{3,4}-basic_{multiply,divide}*.{png,pdf}` im gleichen Belegordner.
- `node scripts/check_math.cjs`: 81/81 Checks bestanden. Nach dem Klassenwechsel-Fix erneut `npx tsc --noEmit` und beide Browserprüfungen einschließlich `worksheet_empty_selection.test.mjs`: PASS.

## Mehr Aufgaben nebeneinander

- Für alle vier einfachen Multiplikations-/Divisionstypen sind Auto sowie 1, 2, 3 und 4 Aufgaben pro Zeile wählbar, in Klasse 2–4. Auto bleibt unverändert; Spaltenänderungen erhalten Aufgaben und Lösungen.
- `tests/math_basic_tables_density.test.cjs`: erwarteter Fehler für fehlende Auswahl 3/4, nach Erweiterung PASS für Schlüssel, sichtbare Labels und beide Ansichten.
- `tests/worksheet_basic_tables_density.test.mjs`: PASS für 64 reale Kombinationen aus Klassen, Typen, Spalten und Ansichten; tatsächliche Rasterspalten, unveränderte Aufgaben, vollständige Mengen, kein Überlaufen und skalierungsbereinigte Antwortfeldbreiten geprüft.
- `uv run --with pymupdf python tests/basic_tables_density_pdf.py`: PASS für acht physische PDFs (vier Typen, Schüler/Lösung), jeweils 24 Aufgaben in vier Spalten und sechs Zeilen auf einer A4-Seite, vollständig lesbare Texte innerhalb der Seitenränder und korrekte Lösungen. Repräsentativen PDF-Raster visuell kontrolliert.
- Allgemeiner `worksheet_row_density.test.cjs`: PASS nach expliziter Reihenauswahl in den Katalog-Testdaten und Ergänzung der Zellmarker im Basic-Renderer; 183 unabhängige Mathematikfälle sowie 51 andere Fachformate. `npx tsc --noEmit` und gezieltes `git diff --check`: PASS. Vollständige Mathematikprüfung: 81/81.
- Belege im gleichen Ordner: `density-results.json`, `density-pdf-results.json`, `density-*.pdf`, `density-*.png`.

## Grenzen

Neue Grundthemen sind in Klasse 2–4 einsortiert. Einstellungen werden innerhalb des geöffneten Editors/Themen-/Seitenkontexts erhalten; keine neue dauerhafte Speicherung über einen Browser-Neustart. UI-Mengen bleiben bei den bestehenden unterstützten Grenzen; die Generatorlogik wurde zusätzlich mit größeren Mengen geprüft. Nicht bereitgestellt/deployt.
