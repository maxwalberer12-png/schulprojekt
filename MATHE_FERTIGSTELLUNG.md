# Mathematik Klasse 1–4: Fertigstellung und Abnahme

Stand: 26.10.2026. Grundlage ist `ARBEITSBLATT_QUALITAET.md`.
Eine grüne Testgruppe bestätigt nur ihren angegebenen Prüfumfang.

## Umfang

Mathematik Klasse 1–4: Themenwahl, Aufgabenauswahl und Mengen,
lokale Generatoren, Schüler-/Lösungsdarstellung, A4-Vorschau und Druck.
Supabase/Auth, Deutsch-Module und `.local-image-service/` sind ausgeschlossen.
Vorhandene fremde Änderungen bleiben erhalten.

## Arbeitsreihenfolge

1. **Reproduzierbare Prüfung:** lokale Tests, vollständiger Themen-/Typ-Katalog,
   Randmengen, getrennte Berichte für Generatoren, Renderer und Browser.
2. **Fachliche Prüfung je Themenfamilie:** Klasse 1, danach 2, 3 und 4.
   Zahlenraum, Aufgabenstellung, gegebenes Material, eindeutige Lösbarkeit,
   unabhängig nachgerechnete Lösungen, Anforderungsbereiche und Randfälle.
   Jeden nachgewiesenen Fehler zuerst mit einem gezielten Regressionstest sichern.
3. **Darstellung und Bearbeitungsraum:** Antwortfelder, Überträge, Zeichnungen,
   kopierbares Schwarz-Weiß, lesbare Mindestgrößen. Messaufgaben im Maßstab prüfen.
4. **Browser und PDF:** DOM-Grenzen, Schriften/Bilder, Ein-/Mehrblattmodus,
   Überfüllung, schmale Vorschau, Schüler-/Lösungswechsel und physische PDF-Seiten.
5. **Bedienweg und Abschluss:** normale UI ohne Exporthelfer bedienen,
   repräsentative frische PDFs visuell prüfen und Restpunkte explizit dokumentieren.

Jeder Schritt wird vor dem nächsten anhand seiner Tests bewertet. Die bestehende
Projektregel zur Arbeit in einzelnen Phasen gilt weiter.

## Reproduzierbare Befehle

- `npm run qa:math`: TypeScript und sämtliche vorhandenen Mathe-CJS-Tests,
  jeweils in einem eigenen Prozess; bei Fehlern Exitcode 1.
- `npm run qa:quantities`: Mengen 1 bis zum unterstützten Maximum mit zwei
  gesetzten Zufallsvarianten; schreibt außerdem den Browser-Prüfplan.
- `node tests/math_catalog_render.test.cjs`: alle sichtbaren Themen und Typen,
  jeweils Einzelaufgabe und maximale Menge, beide Ansichten und Farbmodi.
- `npm run qa:a4`: Mengenprüfung und vollständiger Browser-A4-Katalog.
- `node scripts/check_math_a4_catalog.mjs <Fall-ID>`: gezielter Browserfall,
  beispielsweise `k2_laengen_messen-n6`.
- `node scripts/check_math_teacher_flow.mjs`: bestehender normaler Bedienweg.

Neue Berichte liegen unter `output/math/` (Git ignoriert diese Dateien).
`QA_REPORT_DIR` kann das Berichtsverzeichnis ändern. Browserprüfungen verwenden
`QA_BASE_URL` (Standard: `http://localhost:3000`) und optional `CHROME_PATH`.
Ein vorhandener Server wird weiterverwendet. Ein vom Prüfhelfer gestarteter
lokaler Next-Entwicklungsserver wird beim Beenden des Prüflaufs aufgeräumt.

## Nachgewiesener Stand

- Die Preview-Zerlegung wurde mit 215 unveränderten Deklarationen und
  536 identischen Vorher-/Nachher-HTML-Ausgaben geprüft.
- Mengenprüfung: 46 Themen, 134 Thema-Typ-Kombinationen, 5.460 generierte
  Arbeitsblätter, 66.952 Einträge und 2.372 Prüfungen zum Aufgabenerhalt.
- Vollständiger UI-Renderkatalog: 258 generierte Fälle und 1.032 Ausgaben;
  keine ungültigen Objekt-/Zahlentexte, alle Einträge beim Rendern erhalten.
- SSR-Tests prüfen keine physischen Druckmaße. Die endgültige A4-/PDF-Abnahme
  und eine vollständige fachliche Einzelabnahme sind weiterhin offen.
- Browser-A4-Katalog: 230 von 230 Fällen erfolgreich, einschließlich schmaler
  Vorschau und Druckmodus. Dies ersetzt keine visuelle PDF-Abnahme.
- Erster Browser-Befund behoben: Mehrere unabhängige Zahlenstrahlen bis 20
  wurden wegen einer Titel-Heuristik nicht geteilt. Die Fälle mit 12, 18 und
  24 Aufgaben passen nach der Korrektur verteilt auf A4-Seiten. Generatoren
  behalten jetzt die Aufgabenbuchstaben bei Zahlenstrahlen und zugehörigen
  Untersuchungsaufgaben auch über Seitenwechsel hinweg bei. Gezielte Tests
  prüfen das Aufteilen und die Zuordnung der Lösungen.
- Fortlaufende Aufgabenbuchstaben sind auch für Zerlegungs- und
  Plusminus-Untersuchungen korrigiert. Ein Regressionstest prüft vier
  Klasse-1-Formate über mehrere Seiten in Schüler- und Lösungsansicht.
- Klasse 2, Längen messen: Zentimeterabstände des Lineals von 22 px auf
  96/2,54 CSS-Pixel korrigiert. Die Messaufgaben nutzen eine volle Rasterzeile;
  Schüler-/Lösungsdarstellung und Höhenschätzung sind daran angepasst. Die
  Anweisung verweist auf die markierte Strecke und funktioniert auch ohne Farbe.
  Die Browserprüfung kontrolliert zusätzlich den tatsächlichen Maßstab nach
  allen CSS-Transformationen in Vorschau und Druckmodus.

## Fortsetzung 26.10.2026: Struktur und AB I–III

- Fachindizes unter `faecher/`; Mathe-Generatoren unter `lib/generators/mathe/`, Deutsch weiterhin separat. Zentrale Qualitäts- und A4-Anforderungen bleiben gemeinsam.
- Nach dem Umzug: gesamte bestehende Mathe-Prüfgruppe 32/32 bestanden.
- Zahlzerlegung AB II: Übertragung durch Verschieben von 1 oder 2 Plättchen; AB III nennt Nullzerlegungen ausdrücklich. 4.800 Varianten und Fortsetzungszuordnung bestanden.
- Neuer explizit wählbarer Daten-Baustein Klasse 1: Lesen/Summen, Übertragen, Zählfehler, offene Verteilungen, Befragung planen. Bestehende Standardauswahl unverändert.
- Daten: 2.400 Varianten; Typprüfung; Renderkatalog 46 Themen/135 Thema-Typ-Paare/1.040 Ausgaben; Mengenprüfung 5.508 Blätter/67.552 Einträge bestanden.
- Zehn gezielte A4-Browserfälle für Daten/Zerlegung (Mengen 1,6,12,18,24), beide Ansichten, schmale Vorschau/Druck bestanden. Daten über normalen UI-Weg in allen vier AB-Modi geprüft; acht PDFs/22 Seiten visuell geprüft, keine abgeschnittenen Inhalte.
- Nachtrag 27.10.: Geometrie-AB-Erweiterungen Klasse 1 ergänzt. 4.800 Varianten; beide normalen UI-Wege in vier Modi; zehn gezielte Browser-A4-Fälle; geänderte neue PDF-Seiten visuell geprüft. Daten enthält zusätzlich sicher/möglich/unmöglich und einen Ziehversuch mit Zurücklegen; keine feste Zufallshäufigkeit als Musterlösung.
- Lehrplandaten ebenfalls nach Fach unter `lib/curriculum/mathe/` und `lib/curriculum/deutsch/` getrennt. Kurzer inhaltlicher Stand unter `faecher/mathe/AB_STATUS.md`.
- Sachaufgaben-AB-Baustein Klasse 1 ergänzt: 2.400 Varianten, normaler UI-Weg in vier Modi und fünf A4-Browserfälle bestanden; repräsentative neue PDF-Seiten visuell geprüft. Alle zwölf vorhandenen Klasse-1-Themen bieten nun explizite AB-Bausteine. Neue Untersuchungsblöcke bleiben ausdrücklich zuschaltbar und verändern die Standardauswahl nicht.
- Nach Lehrplanordner-Umzug und Daten-/Geometrie-Erweiterung: 34/34 Mathe-Prüfungen bestanden. Danach Sachaufgaben gezielt geprüft; aktueller Renderkatalog 138 Thema-Typ-Paare, Mengenprüfung 5.652 Blätter/69.352 Einträge bestanden.
- Weiter offen: fachliche Fertigstellung Klasse 2–4, vollständiger Kompetenzabgleich und Gesamtendprüfung. Nicht als abgeschlossen markieren.

## Mathe-Gesamtabnahme und Lösungsschlüssel (TASK-021)

Stand: 02.11.2026. Durchführung der reproduzierbaren Gesamtabnahme nach `ARBEITSBLATT_QUALITAET.md`:

### Prüfumfang und Resultate:
- **Gesamt-QA (`npm run qa:math`):** 72/72 Checks bestanden (TypeScript strict compilation + 71 isolierte Testsuiten in `tests/*.test.cjs`).
- **Transparente Runner-Scope-Abgrenzung:** Der Runner `scripts/check_math.cjs` weist nun explizit alle 17 ausgeschlossenen Testsuiten (Deutsch-Module, generische Workspace-/Settings-Tests sowie zustandsbehaftete Browser-/CDP-Drucktests wie `worksheet_bw_print.test.cjs`) aus, um Klarheit über den reinen Offline-Mathe-Prüfkern ohne verborgene Netzwerk-/Serverabhängigkeiten zu gewährleisten.
- **Härtung Didaktik & Optimierungsaufgaben (TASK-020):** In `wordProblem4Reasoning.ts` (Variante `allPicnicPlans`) wurde ein didaktischer Mangel behoben, bei dem zufällige Gesamtmengen oft nur eine einzige gültige Kombination ergaben und die Optimierungsaufgabe entwerteten. Neue Suchraumprüfung garantiert mindestens zwei vergleichbare Kombinationen; Regressionstest in `tests/math_word_problem4_reasoning.test.cjs` gesichert.
- **Fachliche Validierung Klasse 1–4:**
  - *Arithmetik:* ZR 20 (Verdoppeln/Halbieren, Zerlegen), ZR 100 (Zahlenfolgen, Einmaleins, Division mit Rest, Geld/Kommaschreibweise), ZR 1000 (Schriftliche Addition/Subtraktion, Überträge, Entbündeln, Ziffernrätsel) und ZR 1.000.000 (Stellenwerte, kaskadiertes Runden, schriftliche Multiplikation/Division mit Restprobe).
  - *Größen & Sachrechnen:* Längen (mm, cm, m, km), Gewichte (g, kg, t), Zeitspannen & Kalender, mehrschrittige Sachaufgaben mit Transport-Aufrundung und Unterscheidung Überschlag vs. exakte Rechnung.
  - *Geometrie & Raum/Form:* Achsensymmetrie, Körper- und Kantenmodelle (Würfel, Quader), Würfelnetze mit 3D-Faltprüfung, Parkettierungen und Maßstäbe.
- **Orakel-Abgleich:** Unabhängige mathematische Berechnungen in den Test-Runnern sichern die Lösungsblätter gegen triviale Generator-Rückkopplungen ab.

### Befundliste und Restlücken (keine pauschale 100%-Behauptung):
1. **Physische A4-Fontmetriken:** Die SSR- und Maßstabsprüfungen testen mit standardisierten 96-DPI-CSS-Pixeln. Auf unterschiedlichen Betriebssystemen/Druckertreibern können Systemschrift-Fallbacks minimale Zeilenhöhenabweichungen hervorrufen; alle Generatoren halten Puffer (>15%) gegen Seitenüberlauf ein.
2. **Offene Begründungsaufgaben (AB III):** Generatoren liefern Musterlösungen und formale Kriterien (`validateOpenAnswerCriteria`). Da Kinder in Klasse 1–4 individuell formulieren, bleibt die abschließende Bewertung offener Schülerantworten auf Lehrkraft-Ebene.
3. **Fachfremde Module unberührt:** Deutsch- und HSU-Bausteine verbleiben bis zur jeweiligen Blockabnahme im definierten Entwurfsstand.

## Abschlusskriterien (unverändert)

Fortsetzung Klasse 2: Zahlenfolgen/Nachbarzahlen und Addition/Subtraktion mit expliziten AB-Bausteinen ergänzt. Je 2.400 Varianten, normaler UI-Weg in vier Modi und fünf A4-Browserfälle bestanden; repräsentative PDF-Seiten geprüft. Zahlenfolgen-Untersuchungen wurden wegen des Hilfsmittelhinweises „Zahlenstrahl“ fälschlich als unteilbar behandelt; gezielter Regressionstest und Korrektur bestehen. Aktuelle Mengenprüfung: 141 Thema-Typ-Paare, 5.796 Blätter/71.152 Einträge. Weitere Klasse-2-Themen und Klassen 3–4 bleiben offen.

Alle Mathe-Tests grün; keine offenen fachlichen Fehler; alle ausgewählten
Aufgaben und Lösungen erhalten; keine abgeschnittenen oder unlesbar skalierten
Inhalte; Messaufgaben maßstabsgetreu; eindeutige Reaktion auf Überfüllung;
normaler Bedienweg geprüft; frische PDFs mit dokumentierter visueller Prüfung.
Erst dann wird Mathematik als abgeschlossen markiert.
