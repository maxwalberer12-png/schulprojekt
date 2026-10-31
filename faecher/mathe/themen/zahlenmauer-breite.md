# Zahlenmauern – Anzahl der Basissteine

Stand 29.10.2026. Für den ausgewählten Zahlenmauer-Chip kann die Zahl der Basissteine gewählt werden: im Zahlenraum bis 10 drei, bis 20 drei oder vier, ab 100 drei bis sechs; bei Aufgaben ohne Zehnerübergang höchstens vier. Standard bleibt drei. Beim Themenwechsel wird die Auswahl auf das zulässige Maximum begrenzt. Größere Mauern zeigen die Basis und lassen alle darüberliegenden Steine schrittweise berechnen. Die Lösung enthält dieselben Mauern mit allen Ergebnissen.

Generator prüft Zahlenraum, erstellt jede Reihe aus den Summen benachbarter Steine und verwendet bei Bedarf einen gültigen Fallback. Größere Mauern werden zweispaltig mit unveränderter Steingröße gesetzt; Paginierung berücksichtigt Breite und Höhe. S/W-Modus verwendet auch für die Lösungen schwarze Linien und Schrift.

Prüfungen: `math_zahlenmauer_breite.test.cjs` prüft je 100 Fälle der Breiten 3–6 in den passenden Zahlenräumen, positive Zahlen, Summen, Zahlenraum, Übertrag, Lücken und K3-Routing. Typprüfung und `math_pagination.test.cjs` bestanden; gezieltes Lint ohne Fehler (bestehende Warnungen). Neun Browser-A4-Fälle für 4/5/6 Steine und je 1/4/12 Mauern, Schüler und Lösung, Aufgabenerhalt und Seitenbegrenzungen bestanden: `output/math/zahlenmauer-breite/results.json`. Normaler UI-Weg prüft die Auswahl in ZR 10 und 1.000 und erzeugt sechssteinige Mauern; Schüler-/Lösungs-PDF je zwei Seiten, betroffene Druckseiten visuell geprüft. Kein physischer Ausdruck; die Browserfälle sind Stichproben.

Für die Implementierung ist manuell nichts erforderlich. Der nächste Einstieg für den fortlaufenden Lehrplanabgleich bleibt im Fachindex dokumentiert.
