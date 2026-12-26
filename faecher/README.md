# Fächer – hier beginnen

| Fach | Einstieg |
|---|---|
| Mathematik | [Mathe](mathe/README.md) |
| Deutsch | [Deutsch](deutsch/README.md) |
| Sachunterricht / HSU | [Sachunterricht](sachunterricht/README.md) |
| Englisch | [Englisch](englisch/README.md) |

Diese Ordner sind kurze Arbeitsindizes. Code bleibt in den üblichen Next.js-Verzeichnissen, dort ebenfalls nach Fach getrennt. Kein kopierter Codebestand.

Für alle Fächer gelten die [Qualitätskriterien](../ARBEITSBLATT_QUALITAET.md): DIN A4, sinnvoll genutzter Platz, genügend Bearbeitungsraum, lesbare Schrift, Schwarz-Weiß, vollständige Aufgaben und Lösungen.

Gemeinsame Technik nur bei Bedarf: `components/ArbeitsblattPreview.tsx`, `components/useArbeitsblattPreview.tsx`, `components/ArbeitsblattPrintStyles.tsx`, `components/ArbeitsblattPreviewTypes.ts`. Mathe besitzt die historisch benannte gemeinsame DOM-gemessene A4-Pipeline; strukturierte Deutsch-, HSU-, Englisch- und Rätseltypen sind inzwischen explizit integriert. Neue Typen weiterhin nur mit eigener Inhalts-/UI-/PDF-Abnahme aufnehmen.

Ablauf: Fachindex → konkretes Thema → benötigter Generator/Renderer/Test → Prüfung → Status aktualisieren. Gemeinsame Abhängigkeiten können zusätzlich nötig sein; der Index begrenzt den Kontext.

Gemeinsame Generator-Oberfläche (30.10.2026 / TASK-001): `components/GeneratorWorkspace.tsx`, `ToolDetailClient.tsx` und Vorschau-Hook. Leeres A4 beim Einstieg, ResizeObserver-Ganzseitenansicht, unabhängig scrollende Einstellungen, lokale Live-Aktualisierung mit Aufgaben-Cache und Einzelseiten-Navigation. Einstieg zur UI-Prüfung: `node scripts/check_generator_workspace.mjs`; genaue Ergebnisse und Grenzen: `scratch/generator-ui-report.md`. Fachliche Generatoren und Druckmaße wurden in dieser UI-Einheit nicht verändert.

### Erneute Abnahme TASK-001 – sequenzieller Prüflauf

- Vorhandenen Code und SSR-Test selbst geprüft; kein nachgewiesener Produktionsfehler im Task-Umfang, daher keine unnötige Neuentwicklung.
- Frischer normaler Browserweg `/dashboard/tool/aufgaben-differenziert`, Viewports 1440×900, 1280×720 und 390×844: Desktop-Einstellungsspalte jeweils 340 px; mobil eine 366-px-Spalte mit Vorschau unter den Einstellungen. Kein horizontaler Dokumentüberlauf.
- Tatsächliches unabhängiges Scrollen geprüft: Einstellungen um 323 / 503 / 850 px gescrollt, Blattposition jeweils unverändert (Delta 0/0). Neutraler Hintergrund `rgb(250, 250, 249)`, weißes Papier; A4-Seitenverhältnis 794:1122 innerhalb 0,001 erhalten.
- Echter Tab-Tastendruck: fokussiertes Select innerhalb der Shell erfüllt `:focus-visible`; berechnete blaue Kontur 2 px, Abstand 2 px. Mobile Ansicht visuell geprüft.
- Print-Media: Shell, Spalten und Ausgabe berechnet `display: block`, `overflow: visible`; zusätzlich bestehender SSR-/CSS-Printvertrag geprüft. Dies ist keine physische PDF-Abnahme: diese gehört zum ausdrücklich getrennten TASK-007.
- Messbeleg: `C:/Users/maxwa/AppData/Local/hermes/cache/scratch/task001-shell-measurements.json`. Unabhängiges Abschlussreview ohne Blocker bestanden; abschließender SSR-Test, Typecheck und Diff-Check erfolgreich. TASK-001 ist im beschriebenen Shell-Umfang abgenommen. Nächster Einstieg: TASK-002, keine vorgezogene Freigabe späterer Tasks.

### Stand Shell-Design & Testabdeckung (TASK-001)
- Shell-Oberflächen auf neutrale Design-System-Tokens (`bg-stone-50` / `#fafaf9`, `#e4e4e7` neutrale Rahmen) und scoped `:focus-visible` (Outline `2px solid #2563eb`, Offset `2px`) angepasst.
- Realer React-SSR- und CSS-Vertragstest unter `tests/generator_workspace_shell.test.cjs` implementiert (In-Memory TS AST Transpiler mit Stripping von `style[jsx]`/`style[global]`-Attributen für Plain React SSR; validiert BlankWorksheet SSR Accessible Label, leere Initialdimensionen 0x0, rendered CSS neutrale Tokens, scoped Focus-Visible, 280–340px Desktop-Grid, mobiles Stacking, unabhängiges Scrollen und unveränderten Print-Vertrag).
* Die nachgelagerte technische Browser-/PDF-Abnahme TASK-007 ist im unten genannten Umfang bestanden; keine fächerübergreifende Fachfreigabe.

### TASK-007A und TASK-007 – reparierter Druck und geprüfter Umfang

- Der Druckbereich trägt `data-color-mode`. S/W-Print-Regeln setzen Text schwarz, Rahmen dunkel und getönte Hintergründe neutral. SVG-Grafiken behalten unterscheidbare Füllungen; kein pauschales Schwarzfüllen. Farbausgabe und Bildschirm-App-Shell werden separat regressionsgeprüft.
- Die Druck-Isolation entfernt feste Höhen, Overflow und Padding der App-Shell-Vorfahren aus dem Druckfluss und blendet nicht benötigte Geschwister aus. Der reproduzierte PDF-Fehler (leere Anfangsseite, rechts/unten abgeschnittene Aufgaben) ist im geprüften Fall behoben. Bestehende A4-Innenmaße 703 × 1040 px, Generatoren und Pagination wurden dafür nicht verändert.
- `node tests/worksheet_bw_print.test.cjs`: echter CDP-Lauf für Schüler/Lösung/beide, aktive Toolbarzustände, Textkontrast, Rahmen/Hintergründe, erhaltene nicht-schwarze SVG-Füllungen und Wiederherstellung farbiger Lösungsstile bestanden. Der zunächst gelieferte Worker-Test wurde vor Abnahme korrigiert: echter WebSocket statt URL-String, reale Route/Selektoren, Regex-Escaping und Abwarten der Farbtransition.
- `node tests/worksheet_print_geometry.test.cjs`: reine Unit-Fixtures für Geometrie-/PDF-Inspektoren bestanden; Import startet keinen Browser. Leere/komplett versteckte Druckaufträge und bloße MediaBox-Metadaten werden abgewiesen. Diese Fixtures sind keine Exportbelege.
- `node scripts/check_generator_workspace.mjs`: echter Browsercheck bei 1440×900, 1280×720 und 390×844 bestanden. Leeres A4 wird nach Hydration/Resize-Messung geprüft; Einstellungen scrollen unabhängig. Normale Generierung, Mengenwechsel 1→2→1 mit unverändertem Aufgabeninhalt, echte 24 Einträge über Fortsetzungen 20+4, zwei reale Schülerseiten, Tastaturwechsel per Leertaste und Erhalt der ausgewählten Seite 2 sowie Aufgaben-IDs/Reihenfolge/Mengen zwischen Schüler/Lösung sind geprüft.
- Schülerdruck, Lösungsdruck und kombinierter Druck wurden jeweils tatsächlich ausgewählt und mit Print-Media geprüft: keine sichtbaren App-Bedienelemente, keine überlaufenden Aufgabenblöcke, mindestens 4,5:1 Textkontrast im gemessenen DOM. Frische PDFs haben **2 / 2 / 4 physische A4-Seiten**, passend zur logischen Seitenanzahl, ohne Phantom-Leerseiten.
- Die drei PDFs wurden zusätzlich mit einem unabhängigen PDF-Parser gerendert: alle acht Seiten A4 (ca. 594,96 × 841,92 pt), nicht leer, extrahierte Wörter innerhalb der Druckränder; bei der Pixelprüfung keine Farbabweichung zwischen RGB-Kanälen über 5. Alle acht gerenderten Seiten als Kontaktbogen angesehen: keine sichtbaren abgeschnittenen Ränder oder überlappenden Blöcke im geprüften Fall, Diagramme und Fortsetzungen erhalten.
- Belege: `scratch/generator-ui/{student,solution,both}.pdf`, `results.json`, `independent-pdf-check.json`, `verified-contact-sheet.png`. `latest-attempt.json` kennzeichnet den jüngsten Browserlauf ausdrücklich als bestanden/fehlgeschlagen; alte Dateien allein sind kein Erfolgsnachweis.
- **Grenzen:** repräsentative Mathe-Konfiguration Zahlzerlegung ZR10 mit 24 Schüttelboxen und weiteren Default-Aufgaben, keine Gesamtprüfung sämtlicher Fach-/Mengen-/Gerätekombinationen. Physische Messaufgaben, echte Papierdrucker und sämtliche künftigen Deutsch/HSU/Englisch-Blätter sind dadurch nicht abgenommen. Keine vollständige Lehrplan-/Lösungsfreigabe.

### TASK-007B – Druck-Vertragstest nach Hydration

Der bestehende CDP-Test bedient Mehrblatt jetzt erst nach React-Hydration und prüft den ausgewählten Zustand. Zuvor wurde der Klick vor Anbindung des Event-Handlers ignoriert; der Test generierte im Einblatt-Modus und wartete trotz Überfüllungsmeldung auf Druckfreigabe. Keine Produktlogik oder Mengenassertion wurde abgeschwächt. SSR-/CSS-Vertrag und echte CDP-Druckprüfungen für Schüler, Lösung und beide bestehen nach der Korrektur.

### Erneute Abnahme TASK-002 – Smart Defaults und erweiterte Einstellungen

- Vorhandene Produktionshandler für Fach-/Klassen-/Themenwechsel und lokale Mengen selbst gelesen. Keine Produktänderung ohne reproduzierten Defekt vorgenommen.
- Frischer normaler Browserweg: vier primäre Gruppen, zwei zunächst geschlossene Einstellungs-Accordions, keine Pflichtfelder darin; Generieren anfangs aktiviert und außerhalb der Accordions. Beide Accordions per echter Leertaste geöffnet und geschlossen.
- Acht tatsächliche Fach-/Klassenkombinationen (Mathematik und Deutsch, Klassen 1–4) durch UI-Change-Events geprüft: gültiges Thema und nichtleere aktivierte Auswahl mit positiven lokalen Mengen. Themenwechsel innerhalb Mathe 1 ebenfalls geprüft. Hinzufügen eines Chips bewahrt die zuvor erhöhte Menge eines bestehenden Chips und startet den neuen Chip mit 3.
- SSR-Test präzisiert: geschlossene Accordions unabhängig von Attributreihenfolge; Generieren muss wirklich außerhalb der Accordions liegen. Die Gegenprobe verschiebt denselben Button in ein geschlossenes Accordion und muss mit unverändertem Soll fehlschlagen. Registry-Tests prüfen Default-Daten, nicht selbst den React-Zustandswechsel; dafür gilt der gesonderte Live-Nachweis.
- Messbeleg: `C:/Users/maxwa/AppData/Local/hermes/cache/scratch/task002-live-transitions.json`. Fachliche Ausgabequalität und spätere PDF-Abnahme sind keine Freigabe durch diese Einstellungstask. Unabhängiges Abschlussreview ohne Blocker bestanden; Verify, Shell-Regression, Typecheck und Diff-Check erfolgreich. Nächster Einstieg: TASK-003.

### Stand Smart Defaults & Erweiterte Einstellungen (TASK-002)
* **4 Primäre Entscheidungsgruppen:** Im Arbeitsblatt-Generator sind genau 4 primäre Auswahlbereiche (`data-primary-decision-group` 1 bis 4) klar strukturiert:
  1. Fach & Jahrgangsstufe (Kompakt im 2-Spalten-Grid)
  2. Thema / Lerninhalt (LehrplanPLUS Bayern mit Kompetenzangabe)
  3. Aufgabenauswahl (Aktive Chips mit Mengenzählern und Schnellauswahl)
  4. Blattumfang / Seitenumfang (1 DIN-A4-Seite Kompakt vs. Mehrere DIN-A4-Seiten)
* **Erweiterte Einstellungen im Accordion:** Tastaturbedienbare `<details>`/`<summary>`-Blöcke (standardmäßig eingeklappt, ohne `open`-Attribut, ohne Pflichtfelder) für Differenzierung & Anforderungsbereiche, optionalen thematischen Kontext, fachspezifische Zusatzoptionen (Rechenkästchen, Lineatur, Silbenschrift, Wortspeicher, Lösungsblatt, Notenraster) und Illustration & Bild.
* **Konsistente Deutsch-Unterstützung:** Lehrplanintegration und Chip-Selektion für Deutsch Klasse 1, 2, 3 und 4 vereinheitlicht (inkl. `LEHRPLAN_DEUTSCH_KLASSE_2`).
* **Smart Defaults:** Sofort valide Formularinitialisierung (Mathematik, 1. Klasse, 3 thematische Default-Chips mit Mengenvorgabe 3, 1 DIN-A4-Seite) für verzögerungsfreie Generierung.

### Erneute Abnahme TASK-003 – Schüler-/Lösungsumschalter

- Toolbar selbst gelesen: explizite Schüler-/Lösungsbuttons mit `aria-pressed`/`data-active`, mindestens 40 px Höhe, sichtbarem Fokus und nicht ausschließlich farblicher Aktivmarkierung. Druckauswahl ist getrennt.
- Frischer eigener Lauf `node tests/worksheet_toolbar.test.cjs`: SSR-Vertrag und echter Chrome/CDP-Integrationstest bestanden. Mehrseitenblatt generiert, Seite 2 gewählt, auf Lösung und mit echter Leertaste zurück auf Schüler geschaltet; Seite 2 bleibt erhalten, Zustände wechseln korrekt.
- Testlücke behoben: zuvor wurden Mengen zwar ausgelesen, aber nur Blockanzahl und IDs verglichen. Jetzt werden positive ganzzahlige Eintragsmengen und deren Gleichheit zwischen Schüler/Lösung geprüft; beim Zurückschalten werden IDs, Reihenfolge, Mengen und vollständiger Blocktext statt nur eines 60-Zeichen-Präfixes verglichen.
- Getrennte Option „Beide drucken“ und kombinierte Druckbeschriftung bei beiden Ansichten getestet. Typecheck und Diff-Check bestanden. Keine Änderung an Generatoren, Auth, Druckgeometrie oder der Toolbar-Produktion nötig. Ein abschließender Wiederholungslauf scheiterte zunächst vor der Generierung. Diagnose: Die bisherige feste Wartezeit von 500 ms ließ Interaktionen vor angebundenem React-onChange zu; bei drei weiteren Läufen war der Handler zu diesem Zeitpunkt tatsächlich noch nicht bereit. Der Test wartet jetzt explizit auf diesen Handler und liefert bei Timeouts den realen Seitenzustand. Drei eigene aufeinanderfolgende Läufe bestanden, davon einer mit 12-fach CPU-Drosselung. Das belegt die beseitigte Test-Vorbedingung, nicht rückwirkend zweifelsfrei die Ursache des ersten Timeouts. Aktualisiertes unabhängiges Abschlussreview ohne Blocker bestanden; TASK-003 ist im definierten Toolbar-Umfang abgenommen. Nächster Einstieg: TASK-004.

### Stand Schüler-/Lösungsumschalter & Toolbar-Semantik (TASK-003)
* **Semantische Umschalter:** Toolbar-Umschalter für Schülerblatt und Lösungsblatt (`components/ArbeitsblattToolbar.tsx`) mit `role="group"`, eindeutigem `aria-label="Ansichtsmodus: Schülerblatt oder Lösungsblatt"`, `aria-pressed`, `data-active`, Mindesthöhe `min-h-[40px]` für Touch/Target-Barrierefreiheit, sichtbarem Nicht-Farb-Indikator (Rahmen- und Schatten-Betonung, Schriftschnitt) sowie einheitlichem blauem Akzent in beiden Modi und tastaturbedienbarem Fokus (`focus-visible:ring-2`). Bereinigtes Label "Schülerblatt" (ohne redundanten "(Standard)"-Zusatz).
* **Eindeutige Druckauswahl:** Der Druck-Button reagiert dynamisch und unmissverständlich auf `printBoth` ("Schüler- und Lösungsblatt drucken / PDF" vs. Einzelauswahl "Schülerblatt drucken / PDF" bzw. "Lösungsblatt drucken / PDF"). Die Option "Beide drucken" ist separat semantisch zugänglich mit `aria-label` und Tastaturfokus hinterlegt.
* **Reale Hook- & DOM-Integration:** In `tests/worksheet_toolbar.test.cjs` wird über Headless-Browser-CDP eine echte mehrseitige Arbeitsblattgenerierung, stabile Seitennavigation auf Nicht-Startseiten (Seite 2) über den gesamten Ansichtswechsel (`student` → `solution` → `student`), exakte `aria-pressed="true"|"false"`-Zustände, Aufgabenblockidentität und unabhängiges Schalten von `printBoth` verifiziert.
* **Ehrliche Grenzen & nachgelagerte Abnahme:** Die visuelle Browser- und PDF-Maßhaltigkeitsabnahme (inkl. echter Pixelmessung im headless Chrome und DIN-A4-Print-Rendering beider Blätter) bleibt vertragsgemäß für TASK-007 reserviert.

### Erneute Abnahme TASK-004 – A4-Print-CSS und Rendervertrag

- Produktionsregeln selbst geprüft: A4 mit 10/12-mm-Seitenrändern, keine zusätzlichen Papier-Innenränder oder Rahmen, unveränderter Mathe-Satzspiegel 703×1040 px; Vorschau-Transforms und App-Bedienflächen werden im Druck neutralisiert. Keine Produktionsänderung ohne nachgewiesenen CSS-Defekt.
- Test verbessert: kein optionaler Audit-Generator-Fallback mehr; das Mehrseitenblatt muss über die normale UI entstehen. Ein vorhandener CSS-Klassenname genügt nicht länger als Ersatz für einen tatsächlichen Seitenumbruch. Alle Folgeseiten werden anhand ihres berechneten `break-before` geprüft.
- Echte negative Browserprobe: Auf der zweiten Schülerseite wurde der berechnete Umbruch per Inline-CSS auf `auto` gesetzt, bei erhaltener Klasse. Dieselbe Prüfassertion muss scheitern; nach Rücknahme muss sie wieder bestehen.
- Eigener frischer Chrome/CDP-Lauf für Schüler, Lösung und beide bestanden: Sichtbarkeit, Seitenumbrüche, 703×1040-px-Fläche, alle vier Padding-/Margin-Seiten und verschwindende Papierrahmen. Typecheck und Diff-Check bestanden. Physische PDF-Seiten und sichtbare Druckartefakte sind weiterhin gesonderte Anforderungen von TASK-007, nicht durch Print-Media allein bewiesen.
- Unabhängiges Review ohne Blocker bestanden. Der abschließende Wiederholungslauf scheiterte zunächst vor der Druckprüfung an `Page.navigate`; auch ein separater HTTP-Aufruf antwortete innerhalb von 15 Sekunden nicht. Nach gezieltem Neustart ausschließlich des lokalen Projekt-Devservers: HTTP 200 und vollständiger eigener Druckvertragstest, Typecheck und Diff-Check wieder erfolgreich. Keine Produktassertion wurde abgeschwächt. TASK-004 ist im definierten CSS-/DOM-Druckvertragsumfang abgenommen; nächster Einstieg TASK-005.

### Stand A4-Print-CSS & Druck-Rendervertrag (TASK-004)
* **@page & DIN-A4-Ränder**: Konsistente `@page { size: A4 portrait; margin: 10mm 12mm 10mm 12mm; }` physische Ränder ohne Doppelmargen. Die Seitenfläche `.arbeitsblatt-page` setzt `margin: 0 !important; padding: 0 !important; border: 0 !important; border-radius: 0 !important; outline: none !important; box-shadow: none !important;` im `@media print`.
* **HTML/Body Reset**: Weißer Hintergrund (`#ffffff !important`), schwarze Schrift (`#000000 !important`), Margin/Padding 0 und `print-color-adjust: exact !important`.
* **Ausblendung von Shell, Controls & Preview-Extras**: `nav, header, aside, button, .no-print, .generator-settings, .preview-extras, [data-blank-a4]` sind im Druck vollständig ausgeblendet (`display: none !important`).
* **Preview-Transforms neutralisiert**: `.arbeitsblatt-scale-wrapper` und alle Kind-Container heben Zoom-/Transform-Skalierungen auf (`transform: none !important; position: static !important; width: 100% !important; height: auto !important`).
* **Print-Area & Page-Flow**: `#arbeitsblatt-print-area` überschreibt das absolute Layout aus `globals.css` mit `position: static !important; left: auto !important; top: auto !important; border-radius: 0 !important; box-shadow: none !important;`. Interaktive Contenteditable-Ringe werden neutralisiert (`outline: none !important; box-shadow: none !important; background: transparent !important`).
* **Bestehende Maße exakt bewahrt**: Math-Worksheet-Satzspiegel behält unverändert `width: 703px !important` und `height: 1040px !important` (Screen 794x1122 px, Satzspiegel 703x1040 px).
* **Rendervertrag & View-Visibility (Schüler/Lösung/beide & Mehrseiten)**:
  - `student`-only (`printBoth = false`): Schülerseiten sichtbar (`display: flex`), Lösungsseiten ausgeblendet (`display: none !important`).
  - `solution`-only (`printBoth = false`): Lösungsseiten sichtbar (`display: flex`), Schülerseiten ausgeblendet (`display: none !important`). Erste Lösungsseite hat keinen Seitenumbruch davor, Folgeseiten haben `break-before: page`.
  - `printBoth = true`: Schüler- und Lösungsseiten vollständig im Druck (`display: flex`). Erste Schülerseite startet ohne Umbruch, Folgeseiten und die erste Lösungsseite brechen jeweils sauber um (`break-before: page`).
  - Inaktive/Mess-Seiten (`.math-measure-only`, `.hidden`) sind im Druck mit `display: none !important; break-before: auto !important;` vollständig von der Layoutberechnung ausgeschlossen, um ungewollte Leerseiten zu verhindern.
  - Auf dem Bildschirm inaktive Mehrseiten (`[data-screen-hidden="true"]`) werden im Druck normal in den Fluss integriert (`position: static !important; visibility: visible !important`).
* **Testabdeckung**: `tests/worksheet_print_contract.test.cjs` prüft SSR/CSS-Regeln sowie echte Headless-Chrome-CDP-Print-Emulation (`Emulation.setEmulatedMedia: print`) für alle drei Modi und Eigenschaften.
* **Hinweis**: Die tatsächliche visuelle PDF-/MediaBox-Endabnahme folgt in TASK-007.

### Stand Lehrer-Diagnostik & Barrierefreie Wording-Klarheit (TASK-006)
* **Lehrkraftgerechte Diagnostik**: Technische Begriffe wie `Einblatt-Budget`, `Überhoher Einzelblock`, `Netto-Seitenhöhe` oder `JSON geparst` wurden im sichtbaren UI der Druck- und Layoutvorschau durch verständliche, pädagogisch sinnvolle Hinweise ersetzt (z. B. konkrete Handlungsoptionen zur Wahl von Mehrblatt oder Anpassung von Rechenkästchen/Zahlenraum/Aufgabenmenge).
* **Diagnostik-Integrität**: Bestehende technische Datenattribute bleiben erhalten; ergänzende Attribute halten rohe Diagnosen außerhalb des sichtbaren und vorgelesenen Meldungstextes. Unbekannte Diagnosemeldungen erhalten einen allgemeinen Hinweis ohne Übernahme interner Kennungen.
* **Pädagogische Begriffe**: Hinweise zu Zahlenraum, Zehnerübergang und Lineatur verwenden diese Bezeichnungen, ohne Aufgabeninhalte umzuschreiben.
* **Barrierefreie Status- und Live-Regionen**: Druckhinweise, Seitenanzahlanzeigen und Fallback-Mitteilungen sind mit zugänglicher Semantik (`role="status"`, `aria-live="polite"`, `aria-atomic="true"`, `role="navigation"` für Seitennavigation) ausgestattet.
* **Aufgaben- & Pagination-Integrität**: Originalinhalte, Aufgaben-IDs, Aufgabeninstruktionen, Lösungsstrukturen sowie die genaue Seitenaufteilung (Pagination) bleiben über alle Modi (Schülerblatt/Lösungsblatt) hinweg exakt unverändert.
* **Testabdeckung**: `tests/worksheet_wording.test.cjs` verifiziert die React-Renderer-Ausgabe, Wording-Übersetzungen, Barrierefreiheitsattribute und Aufgabenintegrität.
* **Offene Browser-/PDF-Grenzen**: Die endgültige visuelle PDF-Ausgabe mit Druckdialog-Abnahme und Pixelvermessung im Chrome-Druck bleibt TASK-007 vorbehalten.

### TASK-052 – fächerübergreifende Abschlussmatrix

- `node scripts/check_swarm_acceptance.mjs` beendet mit Exit 0: **59/59 sequenzielle Prüfungen bestanden**. Alle ausdrücklichen Verify-Kommandos bis TASK-051, doppelte identische Kommandos nur einmal, zusätzlich echte Offline-HSU-/Sprach-UI-Prüfungen, Negativverträge und Typecheck. Der Runner führt keine Statusumschreibungen oder Testabschwächungen aus; Fehler stoppen den Lauf, Teilergebnisse bleiben als running/failed erkennbar. Eigener Vertragstest hat fehlende/duplizierte/fehlgeschlagene Ergebnisse und falsche Vollabdeckungsbehauptungen als Gegenproben.
- Geprüfter Produktstand: `b98f586d6e45a31829e87cb7dca6782000b7756d` plus die beiden neuen TASK-052-Prüfdateien; Dokumentations-/Statusabschluss liegt im anschließenden TASK-052-Commit. Vorgefundene fremde Änderungen an Runner/Masterplan bleiben getrennt und wurden nicht übernommen. Maschinenlesbarer vollständiger Lauf mit genauen Kommandos, Exitcodes, Zeiten und Logpfaden: `scratch/swarm-acceptance/results.json`, frischer Abschlussmarker `latest-attempt.json`.

| Bereich | Tatsächlich erneut geprüft | Aussagegrenze |
|---|---|---|
| Gemeinsame Oberfläche/Druck | Shell, Defaults, Toolbar, Druckvertrag, S/W, Workspace bei drei Viewports und echten PDF-Modi | Keine Aussage über jeden Browser oder physischen Drucker |
| Mathematik 1–4 | Alle Plan-Fachtests; `qa:math` meldet 72 entdeckte Kernsuiten plus Typecheck = 73 interne Prüfungen, 43 aus diesem Unterlauf ausgeschlossene Tests ausdrücklich gelistet | Unterlauf allein ist keine UI-/PDF-Freigabe; dafür separate gemeinsame Checks |
| Deutsch 1–4 | Fach-/Renderertests, Routing, **99 frische normale UI-/PDF-Fälle** für die elf integrierten strukturierten Typen | Keine vollständige Deutschkompetenz-/Textsortenabdeckung |
| HSU 1–4 | Generator-/Renderer-/Vorschautests, **84 Exporte / 244 physische A4-Seiten**, erneute Offline-Auswahl: 14 Klassen-/Themenfälle und 42 Mengenstände | Kuratierte Themen; teils Wiederholung, ausdrücklich erfundene Ortsgeschichte; kein Regionalgeschichtsersatz |
| Englisch 3/4 und deutsche Rätsel | **186 Exporte / 1112 physische A4-Seiten**, 31 Einzelauswahlen/Mischungen, erneute Offline-Auswahl mit 93 Mengenständen | Kuratierter britischer Wortschatz, nicht vollständiger Spracherwerb; Hörverstehen/Sprechen nicht durch Rätsel ersetzt |
| Gedruckte Sprach-/Rätsellösungen | Aus echten PDF-Zellen 159040 Glyphenfelder, 6240 S/W-Ringe, 560 Matchingantworten, 3360 Hinweise; unabhängiges Wort-/Hinweisorakel und echte beschädigte PDF-Gegenprobe | Automatische Vollprüfung dieser Matrix, manuelle Rasteransicht nur repräsentativer Seiten |

- **Getrennte Freigaben:** technische Funktion im dokumentierten Umfang bestanden; fachliche Richtigkeit durch unabhängige Orakel und kuratierte/seedbasierte Stichproben gestützt; **vollständige Lehrplan-/Kompetenzabdeckung ausdrücklich nicht behauptet**. Physische Papierdrucker, jede mögliche freie Wortmenge/Seedkombination, externe pädagogische Gesamtbegutachtung und formale Barrierefreiheitszertifizierung bleiben ungeprüft. Begrenzte Rätselsuche darf ehrlich mit Diagnose scheitern statt eine vollständige Lösung zu versprechen.
- Unabhängiges Abschlussreview des Runners/Vertragstests ohne Blocker. Nichtblockierende Hinweise: seltene virtuelle argv-Pfade und vollständige Windows-Prozessbaum-Bereinigung im 30-Minuten-Timeout; der echte Lauf hatte keinen Timeout/Fehler. Keine erneute Produktänderung nach bestandener Matrix. Alle Planaufgaben bis TASK-052 sind im jeweils dokumentierten Umfang abgeschlossen.

### Phase 0 – Sicherheits-Härtung, Website-Konsistenz & Lichttisch-Deep-Links (26.12.2026)

- **API- & Routing-Schutz:** `app/api/worksheet-assistant/route.ts` trennt jetzt strikt zwischen kostenlosem deterministischem Lokalplaner (für Gäste nutzbar) und geschütztem LLM-Pfad (nur mit geprüfter Sitzung, `ALLOW_LLM_GENERATION`-Schalter, Vercel-Loopback-Guard und Sliding-Window-Rate-Limit 30/Min gesamt bzw. 8/Min LLM). `middleware.ts` umgeht Supabase auf öffentlichen Marketing-/Rechtsseiten und crasht nicht bei fehlenden Env-Vars. `app/dashboard/tool/[id]/page.tsx` lässt nur noch aktive `TOOLS` zu (versteckte Alt-Tools liefern `notFound()`).
- **Widersprüche & Sprachhygiene:** Öffentliche Seiten (`/funktionen`, `/preise`, `/hilfe`, `/datenschutz`, `/nutzungsbedingungen`), `/konto` (`AuthPanel.tsx`) und Root-Metadaten (`app/layout.tsx`) sind auf den realen Funktionsumfang (inkl. Word-Export & Archiv, unter Erhalt der Entwurfs-Kennzeichnung) abgestimmt. Entwickler-Jargon im KI-Helfer (`WorksheetAssistantPanel.tsx`) und Emojis in der Farbmodus-Toolbar (`ArbeitsblattToolbar.tsx`) entfernt.
- **Lichttisch-Deep-Links:** Alle 12 Editionen in `DashboardQuickStart.tsx` übergeben jetzt `fach`, `klasse`, `topic` und `cards` (sowie `openCloud`/`openLocal` für „Zuletzt bearbeitet“); `ToolDetailClient.tsx`, `LocalWorksheetStorage.tsx` und `CloudWorksheetArchive.tsx` öffnen exakt das gewählte Thema bzw. gespeicherte Arbeitsblatt.
- **Prüfbelege:** `tsc --noEmit`, `tests/phase0_hardening.test.cjs`, alle 5 `test:site`-Suiten, `tests/generator_guest_access.test.cjs`, `tests/worksheet_assistant_planner.test.cjs`, `tests/worksheet_wording.test.cjs`, `tests/worksheet_cloud_archive.test.cjs`, `tests/worksheet_local_storage.test.cjs`, `tests/worksheet_docx_export.test.cjs` und `git diff --check` bestanden.

### Phase 1A – Praxis-Superpowers: Gruppe A/B, Knick-Kontrollstreifen, Teilen-Link & 5-cm-Prüfbalken (26.12.2026)

- **Probearbeit Gruppe A / B:** Bei aktiviertem Probearbeit-Modus erscheint in `ArbeitsblattToolbar.tsx` ein direkter Umschalter `Gruppe A | Gruppe B`. `ToolDetailClient.tsx` puffert beide Parallelversionen ohne Datenverlust und generiert für Gruppe B sofort neue Aufgaben bei gleichem Punkteschlüssel und bayerischem Notenspiegel; `WorksheetStudentHeader.tsx` und `ArbeitsblattPreview.tsx` kennzeichnen Schüler- und Lösungsblatt eindeutig (`Gruppe A` / `Gruppe B`).
- **Knick-Kontrollstreifen (`Knick-Lösung`):** Opt-in-Schalter im Übungsblatt-Modus (bei Probearbeit automatisch ausgeschlossen/ausgeblendet). Rendert am rechten Rand der Schülerseite einen 96-px-Selbstkontrollstreifen mit gestrichelter Knicklinie (`✂ Knick-Lösung`) und kompakten Kurzlösungen (`lib/worksheetEnhancements.ts`).
- **Teilen-Link für Parallelklassen:** `Teilen-Link`-Button in der Toolbar kopiert eine datenschutzfreie Rezept-URL (Fach, Klasse, Thema, Karten, Mengen, Probearbeit, Lineatur – keine Datenbank, keine Schülerdaten), die beim Öffnen im Editor direkt hydriert wird.
- **5-cm-Maßstabs-Kontrollbalken:** Bei Mess- und Geometrieaufgaben erscheint in der Schüler-Fußzeile eine exakt `50mm` lange S/W-Prüfstrecke (`5 cm`) zur sofortigen Schulkopierer-Skalierungskontrolle.
- **Prüfbelege:** `tsc --noEmit`, `tests/phase1a_enhancements.test.cjs`, `tests/phase0_hardening.test.cjs`, alle 5 `test:site`-Suiten, `tests/generator_guest_access.test.cjs`, `tests/worksheet_assistant_planner.test.cjs`, `tests/worksheet_wording.test.cjs`, `tests/worksheet_cloud_archive.test.cjs`, `tests/worksheet_local_storage.test.cjs`, `tests/worksheet_docx_export.test.cjs` und `git diff --check` bestanden.

### Phasen 1B, 2 & 3 – Komplettausbau zum Grundschul-Lehrmittel-Atelier (26.12.2026)

- **DACH-Regional-Layer, Klassen-DNA & Inklusion/Eltern-Brücke:** `lib/regionalProfile.ts` (9 Regionen: BY, BW, NRW, NI, HE, BE, DE_ALL, AT 1–5, CH 6–1 inkl. anonymem Klassenspiegel), `lib/teacherProfile.ts` (SSR-sichere `localStorage`-Klassen-DNA + `ClassDnaDialog.tsx` im Header von `DashboardShell.tsx`), `lib/inclusionAndParents.ts` (`lrs`/`large_print` + 7 Sprachen inkl. `dir="rtl"` für Arabisch + optionale 3-Smiley-Einschätzungsleiste).
- **Stigmatisierungsfreier 3-fach-Zwillingsdruck & Multi-Format-Atelier:** `lib/differentiationTriplet.ts` (`○ Basis | ◇ Regel | △ Profi`), `lib/worksheetFormats.ts` & `components/formats/WorksheetAltFormats.tsx` (`A5 (2×)` mit Schnittlinie, `A6-Karten` inkl. gespiegelter Duplexdruck-Rückseite, `SmartboardPresenter` 16:9-Tafelmodus), in `ArbeitsblattToolbar.tsx` und `ArbeitsblattPreview.tsx` integriert.
- **3-Tab-Werkbank, Block-Aktionen & Anonymer Förder-Regelkreis:** `ToolDetailClient.tsx` fasst die rechte Seitenleiste in `Helfer | Format | Archiv` (`UnifiedWorksheetArchive.tsx` vereint lokal + Cloud in einem Dialog), ergänzt Tastaturkürzel (`Alt+P`, `Alt+S`, `Alt+R`), schwebende Block-Mikro-Toolbar (`↑ / ↓ / ✕`) und `ProbearbeitEvaluator.tsx` („Notenspiegel & 5-Minuten-Förderblatt“). Bestehende `LocalWorksheetStorage.tsx`/`CloudWorksheetArchive.tsx` bleiben für alte Tests unverändert.
- **Kostenlose Alltags-Werkzeuge, SEO-Katalog & Schulleitungs-Hub:** `/werkzeuge/notenschluessel`, `/werkzeuge/lineatur`, `/werkzeuge/vertretung` (20-s-Vertretungspaket via `lib/substitutePack.ts`), `/arbeitsblatt` + **128 statisch vorgerenderte Themen-Seiten** `/arbeitsblatt/[slug]` (`lib/site/publicCatalog.ts`), `/schulen` (`SchoolProposalBuilder.tsx` mit Lizenz-Ampel, Datenschutz-Steckbrief & Förderverein-Antrag), `app/sitemap.ts` & `app/robots.ts`, erweiterte 4-Fächer-Galerie auf `/beispiele`, Navigation/Footer aktualisiert.
- **DSGVO-Datenexport, Offline-PWA & EU-Hosting-Vorlage:** `app/api/account/export/route.ts` (Auth-401, `.eq('owner_id', user.id)`, `no-store`) inkl. Link in `AuthPanel.tsx`; `public/manifest.webmanifest`, `public/sw.js` (cached strikt nur `/fonts/`, `/site/fonts/`, `/illustrations/`), `components/PwaRegistrar.tsx` in `app/layout.tsx`; `Dockerfile`, `docker-compose.eu.yml`, `docs/deployment-eu-hetzner.md`.
- **Prüfbelege:** `tsc --noEmit` (Exit 0), alle **20 Testsuiten** (6 neue Phase-0–2-Suiten + 14 Kern-Regressionen inkl. Deutsch/HSU/Englisch-Routing, Cloud/Lokal-Archiv, DOCX-Export, Wording & Site-Contracts) PASS, `next build` (Exit 0, alle 128 SSG-Seiten erzeugt) und `git diff --check` ohne Fehler.
- **Offene manuelle Launch-Schritte (nicht durch Code ersetzbar):** Betreiberdaten & anwaltliche Prüfung (Impressum/Datenschutz/AVV/Nutzungsbedingungen), Produktiv-Domain/SMTP/Supabase-Konfiguration (`docs/site-launch-checklist.md`), SQL-Migration in Ziel-Supabase ausführen, echtes Hetzner-Deployment (`docs/deployment-eu-hetzner.md`) sowie physische Papierdruck-Abnahme für Knick-Lösung, 5-cm-Balken, A5-Halbblatt und A6-Duplexdruck.

### Phase 4 – Forensische Tiefenprüfung, Grafik-/DOCX-Parität, Audio/Sprache & echte Chrome-E2E-/PDF-Abnahme (26.12.2026)

- **Aufgedeckte und behobene reale Fehler (12 Funde):**
  1. Versteckte Druck-/Export-Toolbar (`#worksheet-tools-slot` lag im ausgeblendeten Format-Tab in `ToolDetailClient.tsx`) → über die Tabs gehoben, immer sichtbar.
  2. Defekte `?openLocal=`/`?openCloud=`-Deep-Links nach Wechsel auf `UnifiedWorksheetArchive.tsx` → `useEffect`-Hydrierung + URL-Bereinigung ergänzt.
  3. Unverdrahtete `ClassDna`-Einstellungen (`preferredFont`, `preferredColorMode`, `classLabel`) → in `ArbeitsblattPreviewTypes.ts`, `useArbeitsblattPreview.tsx` und `ToolDetailClient.tsx` angebunden.
  4. Flachtext statt echter Aufgaben-/SVG-Grafiken in `A5HalfSheetView` & `SmartboardPresenter` → optionale `renderTask`-Prop in `WorksheetAltFormats.tsx` und Übergabe von `renderMathTask(...)` in `ArbeitsblattPreview.tsx`.
  5. Fehlende `@media print`-Regeln für A5, A6, Knick-Streifen, 5-cm-Balken und Inklusion in `ArbeitsblattPrintStyles.tsx` ergänzt.
  6. DOCX-Export-Parität in `lib/docx/worksheetDocxBuilder.ts` + `useArbeitsblattPreview.tsx` (`regionId`, `probearbeitGroup`, `tripletTier`, `parentFooterLang`).
  7. `/schulen` hatte 11 px horizontalen Overflow bei 390×844 mobil → `@media (max-width: 640px)` in `SchoolProposalBuilder.tsx`.
  8. `A5 (2×)` und `A6-Karten` waren im Druck ausgeblendet (`data-math-print-ready="false"`) → in `ArbeitsblattPreview.tsx` und `ArbeitsblattToolbar.tsx` für Nicht-A4-Formate freigegeben.
  9. Globales Print-CSS (`aside, header { display: none !important; }`) löschte `<aside data-fold-solution-strip>` sowie A5-/A6-Kopfzeilen im Druck → Knick-Streifen auf `<div role="complementary">` umgestellt und A5-/A6-Header im Druck explizit sichtbar gesetzt.
  10. React-Hydration-Mismatch (`#425/#418/#423`, 7×/Load) auf `/schulen` → `<style>` mit `dangerouslySetInnerHTML` + deterministische `formatEur` in `app/schulen/page.tsx` und `SchoolProposalBuilder.tsx`.
  11. Regression in `worksheet_toolbar.test.cjs`: S/W-Button nutzte `<Printer>`-Icon → auf `<Contrast>` umgestellt.
  12. 6 px mobiler Höhenüberlauf bei 390×844 in `DashboardShell.tsx` → kompaktere mobile Abstände (`py-3 sm:py-4`, `px-2 sm:px-3`).
- **Ergänzte Audio-/Sprachfunktionen:**
  - `en-GB` Browser-Vorlesefunktion (`0,8× / 1,0× / Stopp`, `.no-print`) im Lehrer-Vorleseskript (`components/englisch/EnglishSentencesReadingSection.tsx`).
  - Feature-detektierte `de-DE` Spracheingabe im KI-Helfer (`components/dashboard/WorksheetAssistantPanel.tsx`).
- **Verifizierte Prüfbelege (alle Exit 0 gegen frischen `next build`):**
  - `node .\node_modules\typescript\bin\tsc --noEmit` (Exit 0)
  - `node .\node_modules\next\dist\bin\next build` (Exit 0, 158/158 statische Seiten inkl. 128 `/arbeitsblatt/[slug]`)
  - `node tests/phase4_e2e_browser_pdf.test.mjs` (Exit 0, echter Headless Chrome CDP + PDF-Export: 6 neue öffentliche Seiten Desktop+Mobil 0 Overflow / 0 Hydration-/Konsolenfehler; Lichttisch Fahrrad-Deep-Link + sofort sichtbare Toolbar; reale Chrome-PDFs unter `scratch/phase4-fold.pdf` 102 KB / 1 S., `scratch/phase4-a5.pdf` 160 KB / 1 S., `scratch/phase4-a6.pdf` 107 KB / 2 S. Duplex; Gruppe B, Evaluator, Triplet, Smartboard-Grafiken, Klassen-DNA AT + Arabisch RTL)
  - `node tests/worksheet_toolbar.test.cjs` & `node tests/worksheet_assistant_ui.test.mjs` gegen `next start -p 3000` (Exit 0)
  - Alle 20 Unit-/SSR-/Vertrags-Suiten (6 neue Phase-0–2-Suiten + 14 Kern-Regressionen) bestanden.
- **Ehrliche Grenzen & Alt-Skripte:**
  - `tests/worksheet_bw_print.test.cjs` erwartet `window.__generateAuditWorksheet` (absichtlich nur in `NODE_ENV === 'development'` aktiv).
  - `scripts/check_generator_workspace.mjs` besteht den 390×844-Viewport-Check, scheitert danach an vorbestehendem Selektor `Arbeitsblatt generieren` (historische Umstellung auf Live-Karten).
  - Unverändert offen bis zum öffentlichen Livegang: Betreiberdaten/Rechtsprüfung (`site-launch-audit.mjs` = `NICHT STARTBEREIT`), Domain/DNS/SMTP, Live-Supabase-Migration + 2-Konten-RLS-Test, Hetzner-Deployment und physischer Papierdrucktest an einem echten Schulkopierer.

### Phase 5 – Das unerreichte Grundschul-Atelier (26.12.2026)

- **8 umgesetzte Durchbrüche (ohne neue npm-Abhängigkeiten):**
  1. **Zero-Server QR-Selbstkontrolle:** Reiner ISO/IEC-18004 Byte-Mode QR-Generator (`lib/qrSvg.ts`, V1–V12, ECC-L, GF(256) Reed-Solomon, alle 8 Masken), kindgerechte Touch-Seite `/loesung` (`components/site/QrSolutionCheckClient.tsx`, 100 % clientseitig via `#d=...`, `robots: noindex`) und `QR-Check`-Toggle in Toolbar & Schülerblatt.
  2. **Schulbuch-Import / Aufgaben-Kloner:** Deterministischer Parser (`lib/textbookCloneParser.ts`) erkennt Fach, Jahrgang, Zahlenraum, Rechenarten, exakten Zehnerübergang, Größen & Seitenzahl; im KI-Helfer (`WorksheetAssistantPanel.tsx`) als „Schulbuch-Klon“ integriert inkl. geschütztem optionalem Foto-Endpoint `/api/textbook-scan` (Auth-401, 8/Min-Rate-Limit, 4-MB-Limit, ehrlicher Live-Text/Lens-Fallback bei fehlendem Vision-Key).
  3. **Echter Server-PDF-Renderer:** `lib/pdf/serverPdfRenderer.ts` (XSS-/SSRF-Sanitizer, FIFO-Semaphor max. 2 Chrome-Worker, `--host-resolver-rules`, garantiertem Cleanup), geschützter Endpoint `POST /api/export-pdf` (`401`/`413`/`429`/`503` + `no-store`), Chromium im `runner`-Stage von `Dockerfile` und `PDF direkt`-Button mit nahtlosem Fallback auf `window.print()`.
  4. **1-Klick-Klassensatz-Sammeldruck:** `lib/batchPrintPacket.ts`, `components/BatchPacketPrintLayer.tsx`, synchrone Snapshot-Erzeugung in `ToolDetailClient.tsx` für **`Paket ○◇△`** (Basis + Regel + Profi, optional + Lösungen) und **`A + B Paket`** (Gruppe A + B, optional + Lösungen) in einem Druckauftrag.
  5. **5-Tage-Wochenplan & Stationen-Laufzettel:** `lib/weeklyPlan.ts`, `components/site/WeeklyPlanBuilder.tsx`, `/werkzeuge/wochenplan` (Klasse 1–4, 3 Presets, Klassen-DNA-Übernahme, Zeilentausch, 1-Klick-Atelier-Links, 1-Seiten-A4-Druck) inkl. Footer- & Sitemap-Integration.
  6. **Geführter Klassenraum-Vorleser:** Wiederverwendbarer `ClassroomSpeechPlayer` (`components/audio/ClassroomSpeechPlayer.tsx`) für `en-GB` (Englisch Listening in `EnglishSentencesReadingSection.tsx`) und `de-DE` (Deutsch Diktat/Abschreiben in `AbschreibUebungSection.tsx`) mit satzweiser Hervorhebung, konfigurierbarer Pause (`0–6 s`) und Tempo (`0,75× / 1,0×`).
  7. **Interaktiver Live-Landing-Playground:** `components/site/LiveLandingPlayground.tsx` auf `/` (unterhalb `.subject-strip`, `SiteDemo` unverändert, 0 zusätzliche `<h1>`, deterministischer Start-Seed für 0 Hydration-Mismatch, 4 Fächer × Klasse 1–4, `Neu würfeln`, `Schüler | Lösung`, Atelier-Deep-Link).
  8. **Launch-Env-Template-Generator:** `scripts/generate-launch-env.mjs` (liest niemals echte `.env*`-Dateien, dokumentiert alle 9 Required-Keys + 6 Confirmations aus `site-launch-audit.mjs`).
- **Im echten Headless Chrome aufgedeckte und behobene Bugs (Phase 5):**
  1. `/werkzeuge/wochenplan` druckte leer (1.404 B), weil `app/globals.css` `body * { visibility: hidden; }` und `header { display: none !important; }` setzte → `.arbeitsblatt-page`, `visibility: visible !important`, `.page-intro` ausgeblendet und `#wochenplan-print-area header` wiederhergestellt (`SchoolProposalBuilder.tsx` auf `/schulen` präventiv mitrepariert).
  2. `applyAssistantPlan` in `ToolDetailClient.tsx` löste `plan.topicId` vom Schulbuch-Kloner nicht über `resolveMathTopicRoute` auf → behoben inkl. Standard-Aufgabenkarten bei leerem `plan.cardKeys`.
  3. `[data-math-print-ready="false"]` blendete `Paket ○◇△`- und `A + B`-Sammeldruckseiten im Druck komplett aus + Flex-Container ignorierte `break-before: page` → `data-math-print-ready="true"` bei `activeBatchPrint`, `display: block !important` via `:has([data-batch-print-page="true"])` und kompaktere QR-Fußzeile (`sizePx: 60`).
- **Verifizierte Prüfbelege (alle Exit 0 gegen finalen `next build`):**
  - `node .\node_modules\typescript\bin\tsc --noEmit` (Exit 0)
  - `node .\node_modules\next\dist\bin\next build` (Exit 0, inkl. `/api/export-pdf`, `/api/textbook-scan`, `/loesung`, `/werkzeuge/wochenplan`, 128 `/arbeitsblatt/[slug]`)
  - `node tests/phase5_master_e2e.test.mjs` (Exit 0):
    - Startseite `/` + `LiveLandingPlayground` (Desktop+Mobil 0 Overflow, `Neu würfeln`, `Lösung`, exakt 1 `<h1>`)
    - `/werkzeuge/wochenplan`: **1 Seite, 218.369 B** (`scratch/phase5-wochenplan.pdf`), Desktop+Mobil 0 Overflow
    - Schulbuch-Kloner (`S. 42: 14+8, 27+6, 39+5`) + Gast-Drucksperre verifiziert + QR-Blatt: **1 Seite, 163.143 B** (`scratch/phase5-qr-sheet.pdf`) + **`Paket ○◇△`: 3 Seiten, 288.954 B** (`scratch/phase5-triplet-packet.pdf`) + **`A + B Paket`: 2 Seiten, 223.836 B** (`scratch/phase5-ab-packet.pdf`)
    - QR-Ziel `/loesung#d=...` im echten Chrome auf 390×844 dekodiert (0 Overflow) + `/api/export-pdf` Gast-Block (`401`) + **0 Konsolen-/Hydration-Fehler**
  - `scratch/phase5-server-direct.pdf`: **1 Seite, 80.014 B** direkt via `lib/pdf/serverPdfRenderer.ts`
  - `node tests/phase4_e2e_browser_pdf.test.mjs` (Exit 0)
  - `node tests/worksheet_toolbar.test.cjs` & `node tests/worksheet_assistant_ui.test.mjs` (gegen finalen Produktions-Server `next start -p 3000`, Exit 0)
  - Alle 19 Unit-/SSR-/Vertrags-Suiten (5× `test:site`, Phase 0–2, 4× Phase 5, `worksheet_docx_export`, `generator_guest_access`, `worksheet_assistant_planner`, `worksheet_wording`) & `git diff --check` (Exit 0).
- **Verbleibende rein externe/organisatorische Launch-Schritte (nicht durch Code ersetzbar):** Betreiberdaten (§ 5 DDG), anwaltliche Prüfung (Impressum/Datenschutz/AVV/AGB), finaler Markenname & Zahlungs-/Go-to-Market-Entscheidung, Domain/DNS/SMTP, Live-Supabase-Migration + 2-Konten-RLS-Test, Hetzner-EU-Deployment sowie physischer Papierdrucktest an einem echten Schulkopierer (inkl. iPad-QR-Scan vom Papier). Optionales späteres Architektur-Refactoring der Alt-Monolithen (`MathTaskDispatcher.tsx`, `ToolDetailClient.tsx`, `Klasse34Items.tsx`) und echte britische Studio-Audios (`.mp3`/`.opus`).

### Phase 6 – Unabhängige Härtung, Atelier Studio UI/UX, Atelier Korrektur & Klassenraum Live (26.12.2026)

- **Phase A – Härtung, Bugfixes, DSGVO & Konsistenz:**
  - Alle 13 `buildDeepLink`-Aufrufe in `components/site/LiveLandingPlayground.tsx` auf echte Registry-Topic-/Card-IDs korrigiert (`k1_zr20_ohne_uebergang`, `k2_einmaleins_kern`, `k3_zr1000_halbschriftlich`, `k4_zr1m_schriftlich_add_sub`, `k1_de_silben`, `k2_de_wortarten`, `k3_de_satzglieder`, `k4_de_rechtschreibung`, `sinne12`, `pflanze`, `wasser34`, `verkehr34`, `school`).
  - `components/dashboard/WorksheetAssistantPanel.tsx` liest `/api/textbook-scan`-Antworten vom Top-Level (`data?.result ?? data`).
  - `app/api/textbook-scan/route.ts`: EU-First Mistral Pixtral (`MISTRAL_API_KEY` vor explizitem US-Opt-in `ALLOW_US_VISION_FALLBACK === 'true'`) + `sharp`-EXIF-/GPS-Stripping (`stripExifAndNormalize`).
  - `next.config.mjs`: `Permissions-Policy: camera=(self), microphone=(self), geolocation=()` und `Content-Security-Policy` (`object-src 'none'`, `frame-ancestors 'self'`, `base-uri 'self'`, `form-action 'self'`).
  - `app/api/generate/route.ts`: `hasSupabaseConfig()` (503), `consumeGenerateRateLimit` (20/Min, 429) und `ACTIVE_TOOL_IDS`-Allowlist (404 für Alt-Tools).
  - `app/layout.tsx`, `app/globals.css`, `tailwind.config.ts`: `next/font/google` entfernt; lokale `AtelierSans` (`manrope.ttf`) & `AtelierSerif` (`newsreader.ttf`) und `--atelier-*` Tokens eingebunden; `@media print` setzt `--font-sans`/`--font-inter` auf statische TrueType-Schriften, damit Chrome-PDFs durchsuchbare `Type0`-Texte statt `Type3`-Pfade einbetten.
  - `components/dashboard/DashboardShell.tsx`: `/werkzeuge/wochenplan`, `/werkzeuge/korrektur` und `/lernraum` verlinkt, dynamisches `curriculumLabel` statt Bayern-Hardcode; `components/ArbeitsblattToolbar.tsx` neutral; `faecher/englisch/README.md` aktualisiert.
- **Phase B – Atelier Studio UI/UX:**
  - Einheitliche Light/Dark `--atelier-*` Tokens in `app/dashboard-theme.css`; strukturierte Toolbar-Zonen (`primary` + `controls` mit Karten `view-format` und `differentiation`) in `components/ArbeitsblattToolbar.tsx` bei vollständigem Erhalt aller bestehenden `data-*`/`aria-*`-Verträge; `.worksheet-toolbar-heading`-Selektor in `components/worksheet-header.css` korrigiert.
  - Globale Schnellsuche `components/dashboard/CommandPalette.tsx` (`Strg+K` / `Cmd+K`, 138 Einträge: Werkzeuge, Navigation & 128 Themen) in `DashboardShell.tsx` integriert.
- **Phase C – Atelier Korrektur (`/werkzeuge/korrektur`):**
  - Deterministische Engine `lib/correctionAssistant.ts` + Split-Screen-Desk `components/site/CorrectionDeskClient.tsx` + 1-Klick-Übergabe `Korrektur` aus `ToolDetailClient.tsx`.
  - Aufgaben-/Probearbeits-Korrektur (inkl. Gruppe A/B), Diktat-Fehleranalyse, Aufsatz-Kriterienraster, DACH-Notenskalen (BY/AT/CH), Fehler-Heatmap, Top-Stolperstellen, 1-Klick-Förderblatt-Deep-Link, druckbare A4-Rückmeldezettel (6 Karten/Seite inkl. lokalem QR-Code) und lokales On-Device-Kamera-Lösungs-Overlay („Röntgen-Folie“, 0 Upload, Zero-PII).
- **Phase D – Klassenraum Live (`/lernraum` & `/lernraum/beitreten`):**
  - Deterministischer Konverter `lib/liveRoom/worksheetToQuiz.ts` (didaktische Mathe-Distraktoren, 16 Starter-Decks für alle 4 Fächer × Klassen 1–4, serverloser `#q=`-Selbstlern-Link), `lib/liveRoom/liveRoomEngine.ts` (16 Zero-PII Tier-Avatare, 4 S/W-sichere Formkarten `● ▲ ■ ◆`, Modi `Klassen-Mission`, `Lern-Duell`, `Selbstlern-Station`) und `lib/liveRoom/realtimeTransport.ts` (Supabase Realtime EU mit `SUBSCRIBED`-Queue + lokalem `BroadcastChannel`/`localStorage`-Spiegel inkl. Message-ID-Deduplizierung).
  - Smartboard-Host `LiveRoomHostClient.tsx` (`data-liveroom-ready`, PIN + QR-Code, Vollbild, Förder-Rückkopplung) und ablenkungsfreie Touch-Kinderansicht `LiveRoomPlayerClient.tsx` (`noindex`), 1-Klick-Übergabe `Live-Raum` aus `ToolDetailClient.tsx`, in `SiteNavigation.tsx` (mit erhaltenem `/preise`-Link), `SiteFrame.tsx`-Footer und `app/sitemap.ts` integriert.
- **Verifizierte Prüfbelege (alle Exit 0 gegen finalen Build):**
  - `node .\node_modules\typescript\bin\tsc --noEmit` (Exit 0)
  - `node .\node_modules\next\dist\bin\next build` (Exit 0, inkl. `/werkzeuge/korrektur`, `/lernraum`, `/lernraum/beitreten`, 128 SSG `/arbeitsblatt/[slug]`)
  - `node tests/phase6_master_e2e.test.mjs` (Exit 0): CSP/Permissions-Policy & Playground-Deep-Link, CommandPalette (10 Standard-Einträge), Atelier Korrektur inkl. PDF **1 S. / 87.439 B** (`scratch/phase6-correction-cards.pdf`, 0 Overflow Desktop+Mobil), Klassenraum Live Zwei-Tab-Sync (`join`, `start`, `1 / 1 Antworten`, `reveal`, 0 Overflow Mobil), `#q=`-Selbstlern-Station auf 390×844 (0 Overflow), **0 Laufzeit-/Hydration-/CSP-Fehler**.
  - `node tests/phase4_e2e_browser_pdf.test.mjs` (Exit 0: Knick-Lösung, Gruppe B, Evaluator, Triplet, A5, A6-Duplex, Smartboard, Klassen-DNA AT+AR RTL).
  - `node tests/phase5_master_e2e.test.mjs` (Exit 0: Playground, Wochenplan 1 S. / 218.369 B, QR-Blatt 1 S. / 162.834 B wieder `Type0`, Triplet 3 S. / 288.932 B, A+B 2 S. / 223.833 B, `/loesung` 390×844, `/api/export-pdf=401`, 0 Fehler).
  - `node tests/worksheet_toolbar.test.cjs` (Exit 0 gegen Produktions-Server Port 3000).
  - `cmd /c npm run test:site`, `node tests/site_polish.test.cjs`, `phase6a`–`phase6d`, `phase1a`, `phase1b`, `worksheet_wording` & `git diff --check` (alle Exit 0).
- **Ehrliche offene Grenzen:** Live-Supabase-Multi-Device-Test im echten Schul-WLAN (mehrere physische Tablets), optionales Refactoring der Alt-Monolithen (`MathTaskDispatcher.tsx`, `ToolDetailClient.tsx`, `Klasse34Items.tsx`), `tests/generator_workspace_shell.test.cjs` (vorbestehender fehlender Mock für `./WorksheetToolsPortal` im Test-Loader) sowie alle rein externen/organisatorischen Launch-Schritte (§ 5 DDG, Rechtsprüfung, Domain/SMTP, Live-Supabase-Migration, Hetzner-Deployment, physischer Papierdrucktest).

### Alltagstauglichkeits-Upgrade: Fokus-Modus, Einheitlicher Arbeitsplatz, Eigene Lernwörter & Schulbuch-Vertretung (26.12.2026)

- **Fokus-Modus in `components/ArbeitsblattToolbar.tsx`:** Öffnet standardmäßig als ruhige 1-Zeilen-Leiste (Ansicht, Übungsblatt/Probearbeit, Beide drucken, Drucken/PDF, `Weitere Optionen`-Toggle `data-toggle-pro-options`). Profi-Optionen (`Export & Klassenraum`, `Ausgabe & Ansicht`, `Differenzierung & Kontrolle`) bleiben im DOM montiert, klappen automatisch bei aktivem Profi-Zustand auf und persistieren per `localStorage`.
- **Einheitlicher Arbeitsplatz (`app/dashboard/werkzeug/[slug]/page.tsx`):** Alle 7 Alltags-Werkzeuge (`eigene-woerter`, `vertretung`, `wochenplan`, `korrektur`, `lernraum`, `notenschluessel`, `lineatur`) laufen nahtlos innerhalb der persistenten `DashboardShell`-Sidebar (inkl. `middleware.ts`-Freigabe für Gäste, freiem Druck ohne `WorksheetExportGate` auf `/dashboard/werkzeug/*` bei unverändertem Gate auf `/dashboard/tool/*`, `inAtelier`-Links in `CommandPalette.tsx` und direkten Brücken aus `ToolDetailClient.tsx`). Öffentliche SEO-Routen `/werkzeuge/*` bleiben erhalten.
- **Schulbuch-Upgrade Vertretungspaket (`components/site/SubstitutePackClient.tsx`):** Gestrichelte Rechenkästchen (Mathe), echte `GrundschulLineatur` 1–4 (Deutsch) und quadratische Ankreuzkästchen (HSU).
- **Eigene Lernwörter & Texte (`lib/customWordsStudio.ts`, `components/site/CustomWordsStudioClient.tsx`, `/werkzeuge/eigene-woerter` & `/dashboard/werkzeug/eigene-woerter`):** Eigene Lernwörter (`·`-Silben oder Heuristik → Lineatur-Abschreiben, Silben schwingen, Buchstabensalat, Suchsel via `generateSuchsel`), eigene Vokabelpaare (`Matching` mit Derangement, Schreiben, Suchsel), eigener Lesetext (klickbare Lücken + Wortspeicher) und 1-Klick-Brücke in `Klassenraum Live`.
- **Verifizierte Prüfbelege:** `tsc --noEmit` (Exit 0), `next build` (Exit 0), `phase7_alltagstauglich.test.cjs` (PASS), `phase7_e2e.test.mjs` (Exit 0: Fokus-Modus, 4 In-Atelier-Tools ohne Marketing-Header, Eigene Wörter PDF **1 S. / 96.946 B** + Suchsel + Lückentext + 0 Overflow Mobil, Schulbuch-Vertretung PDF **2 S. / 181.513 B**, 0 Laufzeit-/Hydration-Fehler), `phase6_master_e2e.test.mjs` (Exit 0), `phase5_master_e2e.test.mjs` (Exit 0), `phase4_e2e_browser_pdf.test.mjs` (Exit 0), `worksheet_toolbar.test.cjs` (Exit 0), `test:site` (Exit 0) und `git diff --check` (Exit 0).
- **Offener Praxis-Schritt:** Echter 20-Minuten-Test mit zwei Grundschullehrkräften am Live-System (bewusst nicht durch automatisierte Tests ersetzbar).
