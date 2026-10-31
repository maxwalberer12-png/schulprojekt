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

Gemeinsame Generator-Oberfläche (30.10.2026): `components/GeneratorWorkspace.tsx`, `ToolDetailClient.tsx` und Vorschau-Hook. Leeres A4 beim Einstieg, ResizeObserver-Ganzseitenansicht, unabhängig scrollende Einstellungen, lokale Live-Aktualisierung mit Aufgaben-Cache und Einzelseiten-Navigation. Einstieg zur UI-Prüfung: `node scripts/check_generator_workspace.mjs`; genaue Ergebnisse und Grenzen: `scratch/generator-ui-report.md`. Fachliche Generatoren und Druckmaße wurden in dieser UI-Einheit nicht verändert.
