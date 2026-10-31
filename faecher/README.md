# Fächer – hier beginnen

| Fach | Einstieg |
|---|---|
| Mathematik | [Mathe](mathe/README.md) |
| Deutsch | [Deutsch](deutsch/README.md) |
| Sachunterricht / HSU | [Sachunterricht](sachunterricht/README.md) |
| Englisch | [Englisch](englisch/README.md) |

Diese Ordner sind kurze Arbeitsindizes. Code bleibt in den üblichen Next.js-Verzeichnissen, dort ebenfalls nach Fach getrennt. Kein kopierter Codebestand.

Für alle Fächer gelten die [Qualitätskriterien](../ARBEITSBLATT_QUALITAET.md): DIN A4, sinnvoll genutzter Platz, genügend Bearbeitungsraum, lesbare Schrift, Schwarz-Weiß, vollständige Aufgaben und Lösungen.

Gemeinsame Technik nur bei Bedarf: `components/ArbeitsblattPreview.tsx`, `components/useArbeitsblattPreview.tsx`, `components/ArbeitsblattPrintStyles.tsx`, `components/ArbeitsblattPreviewTypes.ts`. Mathe hat zusätzliche fachliche Pagination; diese nicht ungeprüft auf andere Fächer übertragen.

Ablauf: Fachindex → konkretes Thema → benötigter Generator/Renderer/Test → Prüfung → Status aktualisieren. Gemeinsame Abhängigkeiten können zusätzlich nötig sein; der Index begrenzt den Kontext.

Gemeinsame Generator-Oberfläche (30.10.2026 / TASK-001): `components/GeneratorWorkspace.tsx`, `ToolDetailClient.tsx` und Vorschau-Hook. Leeres A4 beim Einstieg, ResizeObserver-Ganzseitenansicht, unabhängig scrollende Einstellungen, lokale Live-Aktualisierung mit Aufgaben-Cache und Einzelseiten-Navigation. Einstieg zur UI-Prüfung: `node scripts/check_generator_workspace.mjs`; genaue Ergebnisse und Grenzen: `scratch/generator-ui-report.md`. Fachliche Generatoren und Druckmaße wurden in dieser UI-Einheit nicht verändert.

### Stand Shell-Design & Testabdeckung (TASK-001)
- Shell-Oberflächen auf neutrale Design-System-Tokens (`bg-stone-50` / `#fafaf9`, `#e4e4e7` neutrale Rahmen) und scoped `:focus-visible` (Outline `2px solid #2563eb`, Offset `2px`) angepasst.
- Realer React-SSR- und CSS-Vertragstest unter `tests/generator_workspace_shell.test.cjs` implementiert (In-Memory TS AST Transpiler mit Stripping von `style[jsx]`/`style[global]`-Attributen für Plain React SSR; validiert BlankWorksheet SSR Accessible Label, leere Initialdimensionen 0x0, rendered CSS neutrale Tokens, scoped Focus-Visible, 280–340px Desktop-Grid, mobiles Stacking, unabhängiges Scrollen und unveränderten Print-Vertrag).
* TASK-007 bleibt offen: Der echte Browsercheck scheitert am S/W-Druck-DOM. PDF-Endabnahme nicht erreicht. Die folgende Liste beschreibt implementierte Prüfpfade, keine vollständig bestandene Abnahme; Mengen-Cache, echte Mehrseitigkeit, Tastaturaktivierung und alle Druckauswahlen sind noch nicht hinreichend nachgewiesen.

### Stand Reale visuelle Browser- und PDF-Maßhaltigkeitsabnahme (TASK-007)
* **Modulare Prüfarchitektur (`scripts/check_generator_workspace.mjs`)**:
  - Import-sicheres Modul mit geschützter CLI-Ausführung (`if (process.argv[1] && fileURLToPath(import.meta.url) === fs.realpathSync(process.argv[1])) main()`).
  - Exportierte Hilfsfunktionen: `inspectPdfGeometry(pdfBuffer)`, `inspectWorkspaceGeometry(pageState)`, `inspectPrintPageGeometry(pageElements, options)`, `inspectMonochromeContrast(fgColor, bgColor)`.
* **Reale Headless-Chrome CDP-End-to-End-Abnahme**:
  - **Viewport-Geometrie & Blank Worksheet**: 1440x900 (Desktop), 1280x720 (Laptop) und 390x844 (Mobile). Zentriertes DIN-A4-Einstiegsblatt (`[data-blank-a4="true"]`), keine Viewport-Overflow-Scrollbars (`scrollHeight <= innerHeight`), unabhängig scrollender Einstellungsbereich ohne Verschiebung des Arbeitsblatts.
  - **Tastatur- & Mengenauswahl**: Tastaturfokus und Wertänderungen auf Mengeneingabe (`max="24"`), Cache-Stabilität bei Reduktion/Wiederherstellung (24 -> 6 -> 7 via Stepper).
  - **Mehrseitige Ansicht & Schüler/Lösungs-Identität**: Wechsel zwischen Schüler- und Lösungsansicht über Toolbar-Buttons mit Erhalt exakt identischer Aufgaben-IDs und -Typen in beiden Ansichten.
  - **Druckauswahl & Shell-Ausschluss**: Volle Druckemulation (`Emulation.setEmulatedMedia: print`) für `printBoth`, Ausblendung aller Shell-Elemente (`nav, header, aside, button, .generator-settings, .preview-extras` mit `display: none !important`).
  - **Monochrome Kontrastprüfung**: Verifizierung aller Farben und Rahmen im Druck-DOM auf monochrome Farbwerte (`r == g == b`) und Mindestkontrast 4.5:1.
  - **PDF-Maßhaltigkeit & MediaBox-Validierung**: Physische PDF-Erzeugung via CDP `Page.printToPDF` (A4 8.27x11.69 in). Validierung jeder Seite auf exakte DIN-A4-MediaBox (`595.28 x 841.89 pt` ±0.6pt Toleranz, passend zu Chrome 594.96x841.92 pt), exakte Übereinstimmung der physischen PDF-Seitenzahl mit der DOM-Druckseitenzahl (keine Phantom-Leerseiten) und Satzspiegelgrenzen (max 703x1040 px).
* **Testabdeckung (`tests/worksheet_print_geometry.test.cjs`)**:
  - Unit-Tests für `inspectMonochromeContrast`, `inspectWorkspaceGeometry`, `inspectPrintPageGeometry` und `inspectPdfGeometry` mit synthetischen Valid- und Invalid-Fixtures (Overflow, Farbabweichung, MediaBox-Verletzung, Task-ID-Mismatch).
  - E2E-Integrationstest, der `scripts/check_generator_workspace.mjs` ausführt und Resultate validiert.
* **Prüfergebnisse & Artefakte**:
  - Geometrie-Unit-Assertions bestanden; der kombinierte Befehl `node tests/worksheet_print_geometry.test.cjs` scheitert im nachfolgenden echten Browsercheck. Keine vollständige Abnahme.
  - Keine frischen PDF-Erfolgsartefakte aus dem aktuellen Lauf: Der Browsercheck bricht vor der PDF-Erzeugung ab; eventuell vorhandene Dateien sind keine aktuellen Abnahmebelege.
* **Ehrliche Grenzen & Befunde**:
  - Die bestehende fachliche Pagination (`tests/math_pagination.test.cjs`) bleibt unabhängig mit dem bekannten Split-Verhalten auf Zeile 1027 bestehen und wurde vertragsgemäß nicht berührt.
  - **App-Befund Druck-DOM Monochrome (TASK-007)**: Bei aktiver S/W-Einstellung (`colorMode === 'bw'`) im echten Browser enthält das Lösungsblatt im Druck-DOM (`#arbeitsblatt-print-area`) noch farbige Stile (u. a. `border-emerald-700` rgb(4, 120, 87), `text-emerald-800` rgb(6, 95, 70) und `CheckCircle2` rgb(5, 150, 105) in `components/ArbeitsblattPreview.tsx` Zeilen 436-438). Gemäß TASK-007-Instruktion ("fail loudly on actual app bugs outside scope, do not weaken assertions") wurden diese Assertions in `scripts/check_generator_workspace.mjs` strikt beibehalten und schlagen im realen Browserlauf mit 352 nicht-monochromen Elementen exakt an.

### TASK-007B – Druck-Vertragstest nach Hydration

Der bestehende CDP-Test bedient Mehrblatt jetzt erst nach React-Hydration und prüft den ausgewählten Zustand. Zuvor wurde der Klick vor Anbindung des Event-Handlers ignoriert; der Test generierte im Einblatt-Modus und wartete trotz Überfüllungsmeldung auf Druckfreigabe. Keine Produktlogik oder Mengenassertion wurde abgeschwächt. SSR-/CSS-Vertrag und echte CDP-Druckprüfungen für Schüler, Lösung und beide bestehen nach der Korrektur.

### Stand Smart Defaults & Erweiterte Einstellungen (TASK-002)
* **4 Primäre Entscheidungsgruppen:** Im Arbeitsblatt-Generator sind genau 4 primäre Auswahlbereiche (`data-primary-decision-group` 1 bis 4) klar strukturiert:
  1. Fach & Jahrgangsstufe (Kompakt im 2-Spalten-Grid)
  2. Thema / Lerninhalt (LehrplanPLUS Bayern mit Kompetenzangabe)
  3. Aufgabenauswahl (Aktive Chips mit Mengenzählern und Schnellauswahl)
  4. Blattumfang / Seitenumfang (1 DIN-A4-Seite Kompakt vs. Mehrere DIN-A4-Seiten)
* **Erweiterte Einstellungen im Accordion:** Tastaturbedienbare `<details>`/`<summary>`-Blöcke (standardmäßig eingeklappt, ohne `open`-Attribut, ohne Pflichtfelder) für Differenzierung & Anforderungsbereiche, optionalen thematischen Kontext, fachspezifische Zusatzoptionen (Rechenkästchen, Lineatur, Silbenschrift, Wortspeicher, Lösungsblatt, Notenraster) und Illustration & Bild.
* **Konsistente Deutsch-Unterstützung:** Lehrplanintegration und Chip-Selektion für Deutsch Klasse 1, 2, 3 und 4 vereinheitlicht (inkl. `LEHRPLAN_DEUTSCH_KLASSE_2`).
* **Smart Defaults:** Sofort valide Formularinitialisierung (Mathematik, 1. Klasse, 3 thematische Default-Chips mit Mengenvorgabe 3, 1 DIN-A4-Seite) für verzögerungsfreie Generierung.

### Stand Schüler-/Lösungsumschalter & Toolbar-Semantik (TASK-003)
* **Semantische Umschalter:** Toolbar-Umschalter für Schülerblatt und Lösungsblatt (`components/ArbeitsblattToolbar.tsx`) mit `role="group"`, eindeutigem `aria-label="Ansichtsmodus: Schülerblatt oder Lösungsblatt"`, `aria-pressed`, `data-active`, Mindesthöhe `min-h-[40px]` für Touch/Target-Barrierefreiheit, sichtbarem Nicht-Farb-Indikator (Rahmen- und Schatten-Betonung, Schriftschnitt) sowie einheitlichem blauem Akzent in beiden Modi und tastaturbedienbarem Fokus (`focus-visible:ring-2`). Bereinigtes Label "Schülerblatt" (ohne redundanten "(Standard)"-Zusatz).
* **Eindeutige Druckauswahl:** Der Druck-Button reagiert dynamisch und unmissverständlich auf `printBoth` ("Schüler- und Lösungsblatt drucken / PDF" vs. Einzelauswahl "Schülerblatt drucken / PDF" bzw. "Lösungsblatt drucken / PDF"). Die Option "Beide drucken" ist separat semantisch zugänglich mit `aria-label` und Tastaturfokus hinterlegt.
* **Reale Hook- & DOM-Integration:** In `tests/worksheet_toolbar.test.cjs` wird über Headless-Browser-CDP eine echte mehrseitige Arbeitsblattgenerierung, stabile Seitennavigation auf Nicht-Startseiten (Seite 2) über den gesamten Ansichtswechsel (`student` → `solution` → `student`), exakte `aria-pressed="true"|"false"`-Zustände, Aufgabenblockidentität und unabhängiges Schalten von `printBoth` verifiziert.
* **Ehrliche Grenzen & nachgelagerte Abnahme:** Die visuelle Browser- und PDF-Maßhaltigkeitsabnahme (inkl. echter Pixelmessung im headless Chrome und DIN-A4-Print-Rendering beider Blätter) bleibt vertragsgemäß für TASK-007 reserviert.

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
