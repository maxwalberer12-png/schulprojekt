# Klasse 2 – Daten und Zufall

Stand 27.10.2026. Gezielter Abgleich mit [LehrplanPLUS 1/2, 4.1/4.2 und 1.3](https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/mathematik). Vorhandene Diagramm-/Tabellen-/Kombinatorikaufgaben bleiben unverändert. Ergänzt: eigene Diagramme mit Skala, eigene Rechenfragen, Maßstabsfehler einschließlich Nullfall, Chancenvergleich zweier gleich großer Beutel, Befragung mit drei Darstellungen, vollständige Kombinationen mit Begründung und zwei reale Ziehversuche mit Zurücklegen. Offene Lösungen erhalten Kriterien statt verbindlicher Versuchsergebnisse.

Dateien: `data100Reasoning.ts`, gemeinsamer `MathReasoningBlock` mit Einzelhöhenmessung nur für den neuen Typ, `math_data100_reasoning.test.cjs`. Standardauswahl bleibt erhalten.

Belege: 2.400 Aufgaben mit Nullhäufigkeiten/Gleichständen, Skalen und unabhängig gebildeten Paarlisten bestanden. Typprüfung bestanden. Vier normale UI-Modi (`scratch/lehrplan-ab-roadmap/k2_daten/ui/result.json`), fünf A4-Fälle mit Mengen 1/6/12/18/24 (`output/math/k2-daten/results.json`) bestanden. 16 neue Abschnittsseiten aus acht UI-PDFs visuell geprüft (`review-manifest.json` im UI-Ordner): keine abgeschnittenen neuen Inhalte, Zeichenraum vorhanden. Schülerfelder leer, Lösungen getrennt, Schwarz-Weiß im Render-Fachtest geprüft. Keine Gesamtlehrplanabnahme.

Lint: neue Generator-/Metadaten-Dateien ohne Befund; beim Dispatcher vorhandene Direktive hinter Import (`no-unused-expressions`, Zeile 3) und vorhandene any-Warnungen. Nicht als vollständig bestandenen Lintlauf ausweisen.

Was du manuell tun musst: für die Implementierung nichts. Für Befragung fünf Personen und für Ziehversuche undurchsichtige Beutel sowie runde/eckige Plättchen bereitstellen. Keine Namen erheben.

Nächster Einstieg: Klasse 2 Sachaufgaben.
