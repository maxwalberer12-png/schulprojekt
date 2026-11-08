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
