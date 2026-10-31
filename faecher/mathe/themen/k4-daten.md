# Klasse 4 – Daten und Zufall

Stand 28.10.2026. Routine `generateDiagrammTask` / `DiagrammCard` gezielt geprüft: Säulendiagramm mit Sporthäufigkeiten und drei Auswertungsfragen; kein expliziter Durchschnitts-, Kreisdiagramm- oder Zufallsbaustein. Standard-Chip unverändert.

Optional ergänzt: `daten_entdecken_k4`, `data4Reasoning.ts`, Materialrenderer `Data4ReasoningBlock.tsx` (Tabellen, vier gleiche Kreissektoren, getrennte Balkenskalen).

AB I: Summe/Durchschnitt und gleichmäßiges Verteilen; Kreisdiagrammanteile und absolute Häufigkeiten. AB II: Nulltag beim Durchschnitt mitzählen; gleiche Felder gegenüber ungleichen Buchstabenchancen unterscheiden, keine garantierte Versuchshäufigkeit; gleich hohe Balken mit unterschiedlichen Achsenschritten vergleichen. AB III: alle fehlenden Tageswerte zu gegebenem Durchschnitt sowie alle Glücksradbeschriftungen mit fest nummerierten Feldern suchen und Vollständigkeit begründen.

Belege: `tests/math_data4_reasoning.test.cjs` 2.592 Aufgaben, sieben Varianten, 100 Seeds/vier Modi plus Randwerte. Mittelwerte, Sektoren, tatsächlich gerenderte Balkenhöhen/Skalen und vollständige Suchmengen unabhängig geprüft. Freie Schülerfelder, Farbe/S/W, Mengen und Isolation bestanden. Typprüfung und gezieltes ESLint bestanden. UI `--data4` in vier Modi samt drei AB-II-Varianten bestanden; fünf A4-Fälle unter `output/math/k4-daten/results.json` bestanden. Grammatik bei Durchschnitt 1 Buch korrigiert und betroffene UI-/S/W-PDFs frisch erzeugt und geprüft.

Alle 22 neuen UI-PDF-Abschnitte und zehn S/W-Seiten vollständig visuell geprüft: Tabellen, Kreissektoren, unterschiedliche Achsenskalen, freie Schülerfelder und vollständige Lösungen ohne Abschneiden. Manifeste unter `scratch/lehrplan-ab-roadmap/k4_daten/ui/` und `bw/`; S/W-Helfer `scripts/check_math_data4_bw.mjs`.

Grenzen: Stichproben, kein physischer Ausdruck, keine Gesamtlehrplanabnahme. Kreisdiagramme mit vier gleichen Sektoren; kein allgemeiner Kreissektor-/Prozentrenderer. Zufall unter ausdrücklich fairer Feldannahme, kein realer Versuch abgenommen. Frühere unveränderte Belege übernommen.

Nächster Einstieg: `k4_sachaufgaben_komplex`, `generateSachaufgabenK4Task` und vier Szenarien in `grade34Generator.ts`, `SachaufgabeStructuredCard` über Dispatcher. Preis-/Mengen-/Zeitbezüge, begründete Restdeutung, fehlende Angaben und vollständige Planungssuche abgleichen.

Was du manuell tun musst: nichts.
