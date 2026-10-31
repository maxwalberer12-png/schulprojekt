# Klasse 2 – Sachaufgaben bis 100

Stand 27.10.2026. Gezielter Abgleich mit [LehrplanPLUS 1/2, 1.3 und 3.3](https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/mathematik). Bestehende Rechengeschichten bleiben unverändert.

Neuer optionaler Baustein `sachaufgaben_entdecken_k2`: relevante Angaben auswählen, Gruppen darstellen, zwei sachlich passende Rechenwege vergleichen, falsche Divisionsdeutung mit Probe erklären, fehlende Preise ausdrücklich ergänzen, eigene Rechenfragen mit Darstellungswechsel, alle Einkaufsmöglichkeiten systematisch finden und eine Größenbehauptung mit eigenen Annahmen prüfen. Kriterien erlauben alternative Darstellungen, Rechnungen und Begründungen. Keine Preise stillschweigend voraussetzen; keine bestimmte Trinkmenge als einzig richtige Lösung festlegen.

Dateien: `wordProblem100Reasoning.ts`, gemeinsamer `MathReasoningBlock` mit Einzelhöhenmessung für den neuen Typ, `math_word_problem100_reasoning.test.cjs`. Standardauswahl und alte Renderer bleiben erhalten.

Prüfung: 2.400 Aufgaben in vier Modi; Rechnungen unabhängig nachgerechnet, Einkaufspaare durch unabhängige Doppelschleife vollständig geprüft, Budget reicht/reicht exakt/reicht nicht sowie Nullkäufe abgedeckt. Fehlerbeispiel verwendet mindestens drei Tische, damit falsches einmaliges Abziehen nicht zufällig die richtige Becherzahl ergibt. Typprüfung und Lint der neuen Generatoren/gezielten Metadaten bestanden. Bekannter Dispatcher-Lintfehler wie im Datenbericht bleibt bestehen.

Normaler UI-Weg in vier AB-Modi bestanden (`scratch/lehrplan-ab-roadmap/k2_sachaufgaben/ui/result.json`). Fünf A4-Fälle 1/6/12/18/24 bestanden (`output/math/k2-sachaufgaben/results.json`). 16 neue Abschnittsseiten aus acht UI-PDFs visuell geprüft: vollständige Texte und Lösungen, eindeutige Zuordnung und Bearbeitungsraum. Schwarz-Weiß im Render-Fachtest geprüft. Diese Stichprobe ist keine vollständige Lehrplanabnahme.

Was du manuell tun musst: für die Implementierung nichts. Im Unterricht Plättchen und bei Bedarf Papier für zusätzliche Skizzen bereitstellen; mündliche Begründungen sind zugelassen.

Nächster Einstieg: Klassen 3–4 gezielt abgleichen; für Klasse 2 bleibt ein abschließender Gesamtkompetenzabgleich offen. Vorhandene Themenbelege nicht wiederholen.
