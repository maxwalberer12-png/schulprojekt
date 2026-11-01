# Architektur und autonomer Entwicklungsbetrieb

## Geprüfter Bestand

Next.js 14.2.35 (App Router), React 18, TypeScript 5 im Strict-Modus, Tailwind 3 und Lucide. `tsconfig.json` bindet `app/`, `components/`, `lib/`, `types/` über `@/*` ein. **Es gibt hier kein `src/`**; keine parallele Ersatzstruktur anlegen. Baseline vor Swarm-Setup: `npx tsc --noEmit` erfolgreich. Backup: Commit `d0e7aac` auf `main`; Weiterentwicklung auf `swarm/auto-dev`.

## Generator-Datenfluss

1. `components/dashboard/ToolDetailClient.tsx` hält Fach/Klasse/Thema, sichtbare Aufgabentypen und Mengen. `components/GeneratorWorkspace.tsx` bietet bereits Split-Screen, getrenntes Scrollen und ein leeres A4 beim Einstieg. Bestand verbessern, nicht neu erfinden.
2. Themenauflösung für Mathe: `lib/curriculum/mathe/{mathUiTopics,mathTopicRoutes,mathTaskLabels,mathDemand}.ts`; fachliche Daten unter `mathe.ts`, `lehrplanplus_mathe.ts`, `resolver.ts`. `topic` setzt fachlichen Rahmen und Defaults; die expliziten aktiven Chips bestimmen die tatsächlichen Blöcke.
3. Lokale deterministische Generatoren unter `lib/generators/mathe/` und `lib/generators/deutsch/`. Der Client verwendet lokale Generierung und Aufgaben-Caches; API-Rückfall/weitere Fächer unter `app/api/generate/route.ts`. Nur den relevanten Zweig öffnen. Ein API-Aufruf ist nicht automatisch Voraussetzung einer Mathe-Vorschau.
4. Strukturierte Aufgaben/Lösungen gelangen über `components/ArbeitsblattPreviewTypes.ts` zum Hook `components/useArbeitsblattPreview.tsx` und zu `components/ArbeitsblattPreview.tsx`. Mathe-Dispatch: `components/mathe/MathTaskDispatcher.tsx`, Fachrenderer unter `components/mathe/` und `components/deutsch/`.
5. Mathe-Pagination: `lib/mathWorksheetPagination.ts`, gemessene Schüler-/Lösungsansicht und Überfüllungsdiagnose. Gemeinsame Druckregeln: `components/ArbeitsblattPrintStyles.tsx`. Toolbar: `components/ArbeitsblattToolbar.tsx`. Bildschirmzoom darf niemals reale Messstrecken oder Druckumbrüche ändern. 794 × 1122 CSS-Pixel sind der bestehende Näherungsmaßstab; physisches A4 muss unabhängig im PDF geprüft werden.

## Fachlicher Stand und Quellen

Mathe besitzt einen umfangreichen Bestand mit gezielten Fach-/A4-Prüfungen; Einstieg `faecher/mathe/README.md` und `LEHRPLAN_ABGLEICH.md`. Deutsch besitzt klassengetrennte Generatoren/Wortlisten und Renderer; deren Existenz ist keine Abnahme. HSU und Englisch haben laut Fachindizes noch keinen eigenen lokalen Generator-/Rendererbestand.

LehrplanPLUS plant in Doppeljahrgangsstufen 1/2 und 3/4. Die Aufteilung auf einzelne Klassen ist eine pädagogische Produktentscheidung und muss dokumentiert werden. Eine Checkliste oder ein bestandener TypeScript-Lauf beweist keine vollständige Lehrplanabdeckung. Fachaufgaben müssen aktuelle offizielle Kompetenzseiten prüfen und genaue Kompetenzbezüge in Tests/Abnahme dokumentieren.

Offizielle Einstiegspfade (vor Fachumsetzung erneut prüfen):
- `https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/mathematik`
- `https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/mathematik`
- `https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/deutsch`
- `https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/deutsch`
- `https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/hsu`
- `https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/hsu`
- `https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/englisch/zweistuendig` (offizieller Fachlehrplan 3/4; beim Setup zusammen mit Mathematik 1/2 geöffnet).

## Grenzen

**Supabase bleibt unverändert:** keine Migrationen, Schema-/RLS-/Auth-/Storage-Änderungen, keine Anpassung an `supabase/`, `lib/supabase/`, Auth-Routen, Middleware oder Umgebungsdateien. Keine echten Schülerdaten, keine neuen kostenpflichtigen Dienste, Fonts oder CDNs. Bestehende Zugangs-/Auditmechanismen nicht abschalten, um Tests zu erleichtern.

## Qualitätsschranken

- Vor jedem Task `AGENTS.md`, `faecher/README.md`, Fachindex, `PROJECT_RULES.md`, `ARBEITSBLATT_QUALITAET.md` und `DESIGN_SYSTEM.md` beachten; nur relevante Dateien lesen.
- Test zuerst: erwartetes Scheitern belegen, minimal implementieren, Test und Regression erneut ausführen. Maximal drei im Task ausdrücklich erlaubte Dateien plus aktueller Status in `SWARM_TASKS.md`.
- Immer `npx tsc --noEmit` mit null Fehlern, Task-Test, `git diff --check` und inhaltliche Diff-Prüfung. Bestehende Checks nicht abschwächen. Kein `@ts-nocheck`, keine breite Exclude-Erweiterung, keine falschen `[DONE]`.
- Layoutänderungen zusätzlich mit Browser/Print prüfen (`node scripts/check_generator_workspace.mjs`, relevante A4-Checks); Auth-/Serverprobleme offen benennen. Bei fehlenden Belegen Task offen lassen. Keine fachliche Vollabnahme aus Stichproben ableiten.
- Fachindex mit tatsächlichem Umfang aktualisieren, sofern im Task freigegeben. Andernfalls im Task-Abnahmetext dokumentieren; der nächste Integrations-/Abnahmetask pflegt den Index.

## Runner-Betrieb

`swarm-runner.sh` startet den Python-Standardbibliothek-Runner. Jeder Versuch startet einen neuen Hermes-CLI-Prozess ohne Resume. Während des `openai-codex`-Cooldowns startet jede Pipeline primär mit Argon (`gemini-4-argon`, `antigravity`) und wechselt bei Quota-/Limit-Fehlern automatisch auf Claude 5.5 (`[COMPLEX]`: `claude-opus-5-5-high` → `claude-sonnet-5-5-high`; `[STANDARD]`: `claude-sonnet-5-5-high` → `claude-opus-5-5-high`, jeweils über `antigravity`). Flash (`gemini-3.8-flash`, `antigravity`) ist über die aktive Hermes-Delegationsconfig als Coder festgelegt. Ein CLI-Modelloverride braucht den korrekten Provider.

Laufzeitdaten/Logs liegen in `.swarm/`, nicht im Commit. Sperre, Timeout, begrenzte Fehlversuche und Cooldown verhindern Doppelstarts und heiße Endlosschleifen. STOP-Datei `.swarm/STOP` beendet den Lauf zwischen Versuchen. Nach unvollständigen Änderungen wird nichts automatisch gelöscht oder zurückgesetzt; der Runner hält zur sicheren Wiederaufnahme an. Ein OS-Neustart startet den Runner nicht automatisch: dies ist ein überwachter Prozessworkflow, kein Versprechen von Unsterblichkeit.

Start einzelner Abnahmelauf: `bash swarm-runner.sh --task TASK-001 --once`.
Plan anzeigen: `bash swarm-runner.sh --dry-run`.
Fortsetzen aller offenen Tasks: `bash swarm-runner.sh` (erst nach Prüfung des ersten Abnahmelaufs).
