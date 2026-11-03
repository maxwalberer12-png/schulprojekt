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

Stand: 03.11.2026. Diese erneute Abnahme ersetzt den bisherigen TASK-021-Abschnitt,
nicht die historischen Einzelbelege oben oder im Fachindex. Direkt als einzelner
Agent ausgeführt; keine bereits abgenommenen Fachaufgaben neu implementiert.

### Offizieller fachlicher Bezug

Beide ISB-Fachlehrpläne am 03.11.2026 im Browser live gelesen:
- https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/mathematik
- https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/mathematik

Bezugsbereiche: 1.1 Stellenwerte/Zahlenraum, 1.2 Rechenverfahren und Fehlerprüfung,
1.3 Sachrechnen und systematische Kombinatorik, 2 Raum/Form, 3 Größen/Messen,
4.1 Daten und 4.2 Zufall. Die Quellen planen Doppeljahrgänge 1/2 und 3/4;
einzelne Klassen sind Produktzuordnungen. Durchschnitt, numerische Chancenbrüche
und Kreisdiagramme sind Konkretisierungen/Erweiterungen des Produkts, keine
wörtlich vorgeschriebenen Jahreskompetenzen. Die geprüfte schriftliche Division
bis einschließlich Divisor 10 ist keine Freigabe beliebiger zweistelliger Teiler.

### Frische Ausführung und Änderungen

- Ausgangslauf: 72/72 Checks bestanden. Dabei fehlte `task_type_selection.test.cjs`
  trotz seines Mathe-Inhalts im Runner. Neuer Regressionstest wurde an genau
  dieser fehlenden Ausführung rot; explizite Aufnahme repariert die Lücke.
- Abschlusslauf `npm run qa:math`: **73/73 Checks bestanden**, bestehend aus
  TypeScript und allen 72 entdeckten Offline-Mathe-CJS-Suiten, jeweils separat
  ausgeführt. 16 andere CJS-Suiten sind separat aufgelistet, nicht als bestanden
  gezählt. `output/math/checks.json` enthält nun auch eingeschlossene und
  ausgeschlossene Suiten sowie die ausdrückliche Offline-Grenze; Einzellogs
  liegen daneben. Diese Artefakte sind ignoriert, kein Ersatz für den Commit.
- Eigenständiger Typecheck `node node_modules/typescript/bin/tsc --noEmit`
  und `git diff --check` bestanden. Der Orchestrierungs-Vertragstest simuliert
  ausschließlich Prozessausführung/Berichtsschreiben, damit er nicht rekursiv
  sich selbst startet: fehlgeschlagene Suite muss Exitcode 1 und Fehlerbericht
  ergeben; weitere Suiten müssen trotzdem abgearbeitet werden. Die vorgenannte
  Gesamtzahl stammt dagegen aus wirklich gestarteten Testprozessen.
- `math_applied_correctness`: weiterhin 21.600 unabhängige Größen-/Zeit-/Sach-
  gleichheiten aus 100 deterministischen Batches zu je 24 Einträgen. Lösungen
  werden aus sichtbaren Angaben hergeleitet und mit Aufgabenlücken abgeglichen;
  fehlende Lösungseinträge werden jetzt zusätzlich über gleiche Längen erkannt.
  Beobachtet: je 600 Lkw-/Band-/Bäckerei-/Wanderfälle, Bandfehlmenge 305 und
  Überschuss 295, 1.516 Klasse-2-Zeitspannen mit Stundenwechsel. Das sind keine
  100 unabhängigen Seeds, sondern ein fortlaufender gesetzter Zufallsstrom.
- Zusätzliche Daten-Klasse-4-Prüfung über den echten öffentlichen Generator:
  288 Einträge, alle sieben Varianten und vier AB-Modi; minimale/maximale
  Zufallswerte und ein gesetzter Zufallsstrom. Unabhängig nachgerechnet:
  Durchschnitt einschließlich Nulltag, Viertelsektoren, unterschiedliche Skalen,
  vollständige geordnete Tagespaare und vollständige nummerierte Radbelegungen.
  Auch ausgeschriebene Lösungsmengen, Anzahlen und Begründungskriterien geprüft.
  Tatsächlich gesehen: Mittelwerte 2/8, Nullwerte, A-Feldanzahlen 1/3 und
  Balkenhöhen 2/5. 14 gezielte Beschädigungen realer Antwortfelder/Lösungstexte
  scheitern am jeweils benannten positiven Prüfer. Zwei andere vollständige
  Suchreihenfolgen bestehen. Mutationen/Umordnungen zählen nicht als neue Items.
- Keine neuen TypeScript-Typen nötig: bestehende Aufgaben-/Reasoning-Verträge
  bleiben unverändert. Nur Runner, angewandter Test, dieser Bericht und der
  einzelne TASK-021-Status sind Taskänderungen; keine Generator-/Rendereränderung.

### Abdeckungsmatrix des vollständig ausgeführten Fachbestands

Die Beispiele nennen konkrete Suiten, keine Behauptung erschöpfender Varianten:

| Bereich | Klasse 1/2 | Klasse 3/4 | Unabhängige Prüfung und Grenzen |
|---|---|---|---|
| Arithmetik/Lösungen | `m1_01_zerlegung`, `math_generator_invariants`, `math_double_half_reasoning`, `math_sequence_reasoning`, `math_arithmetic100_reasoning`, `math_multiplication_reasoning` | `math_written1000_reasoning`, `math_written_million_reasoning`, `math_orientation_million_reasoning`, `math_multiplication4_reasoning`, `math_division4_reasoning` | Summen/Produkte, Überträge/Entbündeln, vollständige Suchmengen, Restgleichung und Grenzen; akzeptierte TASK-009–020 bleiben erhalten. |
| Größen/Geld | `math_money_reasoning`, `math_money100_reasoning`, `math_length_reasoning`, `laengen_k2` | `math_length3_reasoning`, `math_weight3_reasoning`, `math_volume3_reasoning`, `math_measure4_reasoning`, `math_applied_correctness` | Cent, Dezimalkomma, Einheitenfaktoren, Bruchteile, Ergänzungen und Rundungsgrenzen; keine Hardware-Kalibrierung. |
| Zeit/Kalender | `math_time_reasoning`, `math_time_calendar_reasoning`, `uhrzeit_k2` | `math_time3_reasoning`, `math_applied_correctness`, `math_word_problem4_reasoning` | Minutenrechnung, Stundenwechsel, Uhr-/Kalendergrenzen; nicht sämtliche denkbaren Termine. |
| Daten/Zufall | `math_data_reasoning`, `math_data100_reasoning`, `diagramm_k2_scale` | `math_data3_reasoning`, `math_data4_reasoning`, zusätzlicher angewandter Prüfer | Summen, Nullwerte/Gleichstände, Skalen, vollständige Codes/Paare; reale Erhebungen und Zufallsexperimente haben Kriterien statt erfundener Beobachtungen. |
| Geometrie | `math_geometry_reasoning`, `math_body_symmetry_reasoning`, `achsensymmetrie_k2` | `math_geometry3_reasoning`, `math_area4_reasoning`, `math_space4_reasoning`, `math_area_perimeter_reasoning` | Wege/Gegenwege, Spiegelung, Körpermerkmale, Faltung, Parkettierung und Flächen; freie Modelle/Zeichnungen bleiben kriterial. |
| Sachaufgaben/offen | `math_word_problem_reasoning`, `math_word_problem100_reasoning` | `math_word_problem3_reasoning`, `math_word_problem4_reasoning` | Eingaben, Zwischenrechnung, Einheiten, Antwortsätze, fehlende Angaben, Vollständigkeit und zulässige Alternativen; nicht bloß Vergleich kopierter Lösungsarrays. |

Zusätzlich frische Katalogergebnisse: 52 Themen, 185 Thema-Typ-Paare;
360 generierte Renderfälle und 1.440 SSR-Ausgaben (beide Ansichten/Farbmodi,
Menge 1 und jeweiliges Maximum). Mengenprüfung: 7.908 Blätter, 97.552 Einträge,
3.392 Pagination-Prüfungen, jede ganzzahlige Menge bis zum unterstützten Maximum
mit zwei gesetzten Varianten. Der breite Generatorlauf meldet 41.360 erzeugte
Einträge und 20.520 Invariantenprüfungen; dessen gesonderte gezielte Prüfungen
einschließlich Mutationen sind keine zusätzlichen unabhängigen Produktionsitems.

### Befunde, Grenzen und nächster Einstieg

1. Runner-Lücke behoben, ausgeschlossene Suiten maschinenlesbar gemacht.
   Zusätzliche Daten-Orakel erkennen fehlende, zusätzliche und doppelte
   Lösungszeilen sowie falsche Zahlen im Text. Im ausgeführten Umfang wurde
   kein weiterer Produktionsfehler reproduziert; das ist keine Allquantifizierung.
2. Die alte pauschale Behauptung eines Layoutpuffers von über 15 Prozent und
   der unbelegte Verweis auf `validateOpenAnswerCriteria` sind entfernt.
   Ebenso wird hier keine frühere Picknick-Generatoränderung als neue Arbeit
   ausgegeben. Offene Antworten werden anhand konkreter Kriterien in den
   Fachtests geprüft, nicht automatisch als freie Kindersprache bewertet.
3. `math_catalog_render` protokolliert bestehende React-SSR-Warnungen zu den
   JSX-Style-Attributen `jsx`/`global`; Exitcode 0, kein verschwiegenes sauberes
   Log. Korrektur des fremden Renderharness ist nicht für TASK-021 freigegeben.
4. Keine Änderung an Renderer, Pagination oder Druckgeometrie, daher kein neuer
   Browser-/PDF-Lauf. Unveränderte reale Nachweise von TASK-007 und TASK-009–020
   im Fachindex werden übernommen, insbesondere die physische Geometrieprüfung
   TASK-016 und Divisions-PDFs TASK-019. SSR und CSS-Einheitentests werden nicht
   als frische physische Messung ausgegeben. Alle Mengen, Geräte, Systemfonts
   und realen Drucker sind dadurch weiterhin nicht visuell/physisch abgenommen.
5. Lehrplan-Vollabdeckung und vollständige Bewertung aller offenen Antworten
   bleiben getrennte Restaufgaben. Die alten chronologischen Arbeitsstände
   oben sind keine aktuelle Gesamtfreigabe. TASK-021 erfüllt die dokumentierte
   Offline-Gesamtabnahme und Befundliste, markiert aber Mathematik nicht pauschal
   als fertig. Keine fachfremden Änderungen; Einführung des Plans bleibt erhalten.
6. Der Fachindex ist außerhalb der erlaubten Dateien und wurde nicht geändert.
   Dieser Abschnitt ist der aktuelle Abnahmeeinstieg; Integration des Indexlinks
   bei einer später ausdrücklich freigegebenen Dokumentationsaufgabe. TASK-022
   wird in dieser Sitzung weder begonnen noch abgenommen.

## Abschlusskriterien (unverändert)

Fortsetzung Klasse 2: Zahlenfolgen/Nachbarzahlen und Addition/Subtraktion mit expliziten AB-Bausteinen ergänzt. Je 2.400 Varianten, normaler UI-Weg in vier Modi und fünf A4-Browserfälle bestanden; repräsentative PDF-Seiten geprüft. Zahlenfolgen-Untersuchungen wurden wegen des Hilfsmittelhinweises „Zahlenstrahl“ fälschlich als unteilbar behandelt; gezielter Regressionstest und Korrektur bestehen. Aktuelle Mengenprüfung: 141 Thema-Typ-Paare, 5.796 Blätter/71.152 Einträge. Weitere Klasse-2-Themen und Klassen 3–4 bleiben offen.

Alle Mathe-Tests grün; keine offenen fachlichen Fehler; alle ausgewählten
Aufgaben und Lösungen erhalten; keine abgeschnittenen oder unlesbar skalierten
Inhalte; Messaufgaben maßstabsgetreu; eindeutige Reaktion auf Überfüllung;
normaler Bedienweg geprüft; frische PDFs mit dokumentierter visueller Prüfung.
Erst dann wird Mathematik als abgeschlossen markiert.
