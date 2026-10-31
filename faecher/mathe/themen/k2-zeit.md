# Klasse 2 – Zeit und Kalender: gezielte Ergänzung

Stand: 27.10.2026. Grundlage: [LehrplanPLUS Mathematik 1/2, Größen und Messen sowie Daten](https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/mathematik). Die Erwartungen betreffen 1/2 gemeinsam.

## Vorhandenes übernommen

Analoge Uhrzeiten lesen, Zeiger zeichnen, einfache Zeitdauern berechnen und Kalender-Grundwissen samt bestehenden Belegen. Keine erneute Gesamtprüfung dieser Routinen.

## Belegte Lücken / Änderungen

- Der alte Kalenderbaustein stellt Wissensfragen ohne ein Kalenderblatt. Neu ist das Ablesen aus einem echten Monatsraster mit passenden Wochentagsspalten.
- Ergänzt: Zeitspannen begründet vergleichen, Stundenwechsel-Fehler erklären, Dauer mit bekannter Bezugsgröße schätzen und tatsächlich messen, alle zulässigen Startzeiten finden und Monatsgrenzen untersuchen.
- Beim gezielten Lesen gefundener Fehler: Zeigerstellung 12 wurde als 12/24 statt 00/12 digitalisiert. Nur die beiden betroffenen Umrechnungsstellen korrigiert; 20 gezielte Grenztests bestehen.
- Neuer Kalenderblock: verschiedene Aufgabenhöhen dürfen nicht gemittelt werden. Einzelhöhen werden nur für diesen Baustein aktiviert, pro stabilem Aufgabenbuchstaben und mit dem Maximum aus Schüler-/Lösungsansicht erfasst. Fortsetzungen behalten ihre zugehörige Höhe. Alte Bausteine bleiben beim bisherigen Verfahren.

## Neue Belege / Grenzen

- `math_time_calendar_reasoning.test.cjs`: 2.400 neue Varianten, zusätzlicher Dezember-/Jahreswechsel, Schaltfebruar, vollständige Startzeitlisten, Kalenderzellen und Regression für unterschiedlich hohe Einzelaufgaben bestanden. Bestehender Messpfad ohne Einzelhöhen bleibt im Regressionstest unverändert.
- `math_clock_twelve_boundary.test.cjs`: 20 Fälle für 00/12, keine 24:xx-Ausgabe.
- TypeScript bestanden; neue Dateien ohne Lint-Befund. Im berührten gemeinsamen Hook bleiben vier bestehende Warnungen außerhalb der Änderung.
- Normaler UI-Weg: alle vier AB-Modi, Auswahl und Themen-/Fachwechsel bestanden.
- Nur dieser Themenmix: fünf Browser-A4-Fälle (1,6,12,18,24), schmale Vorschau und Druckmodus bestanden. Die zunächst beobachtete Überfüllung ist nach der Einzelhöhenkorrektur behoben. Belege unter `output/math/k2-zeit/`.
- Frische repräsentative Schüler-/Lösungsseiten des Monatskalenders visuell geprüft. Eine reale Zeitmessung durch ein Kind ist kein automatisch prüfbares Rechenergebnis; dafür gelten individuelle Werte und Kriterien.

Dateien: `timeCalendarReasoning.ts`, `TimeCalendarReasoningBlock.tsx` und die zwei genannten Tests. Kein Gesamtabschluss von Mathematik 1–4.

## Was du manuell tun musst

- Für die Implementierung nichts. Für die eigene Zeitmessung wird im Unterricht eine Uhr benötigt; die Lehrkraft beurteilt Vorgehen und Vergleich.
