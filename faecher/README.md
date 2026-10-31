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
* Nachgelagerte visuelle Browser- und PDF-Maßhaltigkeitsabnahme bleibt als TASK-007 offen.

### Stand Smart Defaults & Erweiterte Einstellungen (TASK-002)
* **4 Primäre Entscheidungsgruppen:** Im Arbeitsblatt-Generator sind genau 4 primäre Auswahlbereiche (`data-primary-decision-group` 1 bis 4) klar strukturiert:
  1. Fach & Jahrgangsstufe (Kompakt im 2-Spalten-Grid)
  2. Thema / Lerninhalt (LehrplanPLUS Bayern mit Kompetenzangabe)
  3. Aufgabenauswahl (Aktive Chips mit Mengenzählern und Schnellauswahl)
  4. Blattumfang / Seitenumfang (1 DIN-A4-Seite Kompakt vs. Mehrere DIN-A4-Seiten)
* **Erweiterte Einstellungen im Accordion:** Tastaturbedienbare `<details>`/`<summary>`-Blöcke (standardmäßig eingeklappt, ohne `open`-Attribut, ohne Pflichtfelder) für Differenzierung & Anforderungsbereiche, optionalen thematischen Kontext, fachspezifische Zusatzoptionen (Rechenkästchen, Lineatur, Silbenschrift, Wortspeicher, Lösungsblatt, Notenraster) und Illustration & Bild.
* **Konsistente Deutsch-Unterstützung:** Lehrplanintegration und Chip-Selektion für Deutsch Klasse 1, 2, 3 und 4 vereinheitlicht (inkl. `LEHRPLAN_DEUTSCH_KLASSE_2`).
* **Smart Defaults:** Sofort valide Formularinitialisierung (Mathematik, 1. Klasse, 3 thematische Default-Chips mit Mengenvorgabe 3, 1 DIN-A4-Seite) für verzögerungsfreie Generierung.
