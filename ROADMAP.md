# ROADMAP.md – Schul-Assistent

## Projekt-Phasen

- [x] Phase 1: Grundgerüst & Auth mit Schul-Code (Registrierung/Login via Supabase)
- [x] Phase 2: Tool-Architektur (tools.config.ts für dynamische Kacheln)
- [x] Phase 3: Dashboard & Benutzeroberfläche (Kacheln, Filter, Zwei-Spalten-Layout)
- [x] Phase 4: KI-Backend & Streaming (/api/generate mit PII-Filter und Vercel AI SDK)
- [x] Phase 4b: Didaktischer Lehrplan-Abgleich (LehrplanPLUS Bayern) & Interaktiver A4-Arbeitsblatt-Editor
- [x] Phase 5: Export-Funktionen & Cloud-Archiv (Word-Export .docx, Supabase-Archiv mit RLS & Ordnern)

---

## Phase 1: Grundgerüst & Auth ✅
**Status:** Abgeschlossen

### Umgesetzt:
- Next.js 14 (App Router, TypeScript, Tailwind CSS) initialisiert
- Supabase Browser- & Server-Client eingerichtet (`/lib/supabase/`)
- `.env.local.example` mit benötigten Variablen erstellt
- Login/Registrierungs-Seite unter `/login` implementiert
- Schul-Zugangscode-Validierung (Pilot-Code: `PILOT-2026`)
- Middleware zum Schutz der `/dashboard`-Route
- Placeholder-Dashboard-Seite

---

## Phase 2: Tool-Architektur ✅
**Status:** Abgeschlossen

### Umgesetzt:
- `tools.config.ts` mit typisierter Tool-Definition und 14 Grundschul-Tools
- Dynamische Kachel-Generierung aus Konfiguration
- Kategorien & Metadaten pro Tool

---

## Phase 3: Dashboard & Benutzeroberfläche ✅
**Status:** Abgeschlossen

### Umgesetzt:
- Vollständiges Dashboard-Layout mit Sidebar und Header
- Kachel-Raster mit Live-Suche und Kategorie-Filtern
- Detailansicht (`/dashboard/tool/[id]`) mit Zwei-Spalten-Layout
- Responsive Design für Desktop und Mobile

---

## Phase 4: KI-Backend & Streaming ✅
**Status:** Abgeschlossen

### Umgesetzt:
- Streaming Route Handler (`/api/generate`) mit Vercel AI SDK
- PII-Filter (`lib/pii-filter.ts`) zur DSGVO-konformen Maskierung von Schülernamen vor LLM-Aufruf
- Provider-Switch: Lokales Modell `qwen2.5:14b` via Ollama (`http://localhost:11434/api`) mit Fallback auf Mistral Cloud
- Steuerbarkeit über Umgebungsvariablen (`AI_PROVIDER`, `OLLAMA_MODEL`, `OLLAMA_BASE_URL`)
- Live-Streaming-UI in `ToolDetailClient.tsx` mit `react-markdown` und `remark-gfm`
- Abbrechen-Button für laufende Generierung, 1-Klick-Kopieren, Zeichen-/Wortzähler und Fehlerbehandlung mit Hinweisen

---

## Phase 4b: Didaktischer Lehrplan-Abgleich & Interaktiver A4-Editor ✅
**Status:** Abgeschlossen

### Umgesetzt:
- **LehrplanPLUS Bayern Datenbank (`lib/curriculum/lehrplanplus-grundschule.ts`):**
  * Verbindliche Grundschul-Operatoren (z. B. *nenne, ordne zu, beschreibe, begründe kurz, ergänze, berechne, vergleiche*)
  * Strikter Ausschluss von Sekundarstufen-Operatoren (*analysiere, erörtere, interpretiere, charakterisiere*)
  * Fachbegriffe & Kernkompetenzen nach LehrplanPLUS für Klassen 1 bis 4 (Deutsch, Mathematik, HSU)
  * Stufenspezifische Schreibhilfen & Lineatur-Empfehlungen (Lineatur 1–4, 5mm Karos, F-R-A-Schema)
- **Dynamische System-Prompt-Anbindung (`app/api/generate/route.ts`):**
  * Fach- und klassengerechte Leitplanken werden beim Generieren automatisch injiziert
  * Sachliche Titel und striktes Grundschulniveau gesichert
- **Interaktiver Inline-Editor (`components/ArbeitsblattPreview.tsx`):**
  * Direktes Bearbeiten aller Textbereiche (`contentEditable="true"` für Titel, Unterzeile, Aufgabenstellungen, Aufgabentexte, Wortspeicher, Lösungen)
  * Subtile `:focus`-Outlines und Hover-Zustände
  * Änderungen werden live direkt im A4-Drucklayout übernommen
- **Flexible Bild-Slots & Hover-Toolbar:**
  * 3 feste Positionen: Slot 1 (Header oben rechts), Slot 2 (neben Aufgabe 1), Slot 3 (Kasten unter Aufgabe 1/2)
  * Dezente Hover-Toolbar am Bild: `[ Nach oben | Nach unten | Ausblenden ]`
  * Toolbar-Schnellwahltasten & Reaktivierungs-Option
- **Layout-Schutz & A4-Druckoptimierung:**
  * Strikte Begrenzung auf genau 1 DIN-A4-Seite im Kompaktmodus
  * CSS-Klasse `.no-print` sowie `@media print` Bereinigung (keine Outlines/Toolbars beim PDF-Export)

---

## Phase 5: Export-Funktionen & Cloud-Archiv ✅
**Status:** Umgesetzt (Druck-/PDF-Export, nativer Word-Export `.docx` für alle 4 Fächer, lokale IndexedDB-Ablage & Supabase-Cloud-Archiv mit RLS und Ordnern)

### Umgesetzt:
- Nativer bearbeitbarer Word-Export (`.docx`) für alle 4 Fächer inkl. SVG-/MOSS-Grafiken & Auth-Gate
- Lokale Browser-Ablage („Auf diesem Gerät“) über IndexedDB (`lib/localWorksheetStore.ts`)
- Supabase-Cloud-Archiv („Meine Arbeitsblätter“) mit RLS (`auth.uid() = owner_id`), Ordnern, Suche, Duplizieren und optimistischer Konfliktprüfung (`supabase/migrations/20261222_worksheets_archive.sql`, `app/api/worksheets/`, `components/CloudWorksheetArchive.tsx`)

### Offen vor öffentlichem Pilotstart:
- Einmaliges Ausführen der SQL-Migration in der Ziel-Supabase-Instanz & Live-Test mit zwei getrennten Konten
- Launch-Checkliste abarbeiten (`docs/site-launch-checklist.md`)

---

## Phase 6: Grundschul-Lehrmittel-Atelier Komplettausbau ✅
**Status:** Implementiert & per Build/Test-Matrix verifiziert (26.12.2026)

### Umgesetzt:
- **Sicherheit & Konsistenz (Phase 0):** Auth/Rate-Limit in `/api/worksheet-assistant`, defensive `middleware.ts`, Alt-Tool-404, bereinigte Website-/Konto-Widersprüche, Sprachhygiene, echte Lichttisch-Deep-Links (`topic`, `cards`, `openLocal`, `openCloud`).
- **Praxis-Superpowers (Phase 1A):** Probearbeit Gruppe A/B, Knick-Kontrollstreifen (`Knick-Lösung`), Zero-PII Teilen-Link, 5-cm-Maßstabs-Kontrollbalken.
- **DACH, Klassen-DNA & Inklusion (Phase 1B):** 9 Regionen (DE/AT/CH mit Notenskalen 1–6 / 1–5 / 6–1), `ClassDnaDialog`, Inklusionsmodi (`lrs` / `large_print`), 7-sprachige Eltern-Brücke (inkl. `rtl` für Arabisch), 3-Smiley-Einschätzungsleiste.
- **Zwillingsdruck, Formate & 3-Tab-Werkbank (Phase 1B/2):** Stigmatisierungsfreie 3-fach-Differenzierung (`○ Basis | ◇ Regel | △ Profi`), `A5 (2×)` Halbblatt, `A6-Karten` (gespiegelter Duplexdruck), `SmartboardPresenter` (16:9), `ProbearbeitEvaluator` (anonymer Notenspiegel + 5-Min.-Förderblatt), `UnifiedWorksheetArchive`, schwebende Block-Mikro-Toolbar & Tastaturkürzel (`Alt+P`, `Alt+S`, `Alt+R`).
- **Werkzeuge, SEO-Katalog & Schulleitungs-Hub (Phase 2):** `/werkzeuge/notenschluessel`, `/werkzeuge/lineatur`, `/werkzeuge/vertretung` (20-s-Paket), `/arbeitsblatt` + 128 SSG-Seiten `/arbeitsblatt/[slug]`, `/schulen` (Lizenz-Ampel, Datenschutz-Steckbrief & Förderverein-Antrag), `sitemap.ts`, `robots.ts`.
- **DSGVO-Export, PWA & EU-Blueprint (Phase 3):** `/api/account/export` (401-geschützt, JSON-Download), sicheres Caching in `public/sw.js` + `manifest.webmanifest` + `PwaRegistrar`, `Dockerfile`, `docker-compose.eu.yml`, `docs/deployment-eu-hetzner.md`.

### Offen (manuelle Freigaben & Betrieb):
- Betreiberdaten, Rechtsprüfung (Impressum/Datenschutz/AVV/Nutzungsbedingungen) & `SITE_LAUNCH_STRICT=true` Audit
- Ziel-Hosting (Hetzner/EU), SMTP (SPF/DKIM/DMARC), Live-Supabase-Migration & physischer Papierdrucktest (A5, A6-Duplex, Knick-Lösung, 5-cm-Balken)

---

## Phase 7: Härtung, Atelier Studio UI/UX, Korrekturhilfe & Klassenraum Live ✅
**Status:** Implementiert & per Build/E2E-Matrix verifiziert (26.12.2026)

### Umgesetzt:
- **Härtung & Konsistenz:** Alle 13 `LiveLandingPlayground`-Deep-Links korrigiert, `/api/textbook-scan` (EU-first Mistral Pixtral + `sharp`-EXIF-Stripping + UI-Top-Level-Parsing), `Permissions-Policy` (`camera=(self), microphone=(self)`) & `Content-Security-Policy` in `next.config.mjs`, `/api/generate` (`hasSupabaseConfig`, Rate-Limit 20/Min, Alt-Tool-Block), lokale Fonts (`AtelierSans`/`AtelierSerif`) inkl. `Type0`-Druck-Fallback.
- **Atelier Studio UI/UX:** Einheitliche Light/Dark `--atelier-*`-Tokens, strukturierte Toolbar-Zonen (alle `data-*`/`aria-*`-Verträge erhalten), `CommandPalette` (`Strg+K` / `Cmd+K`, 138 Einträge).
- **Atelier Korrektur (`/werkzeuge/korrektur`):** Anonyme Stapelkorrektur (Aufgaben/Proben, Diktat, Aufsatz), DACH-Notenskalen, Fehler-Heatmap, 1-Klick-Förderblatt, druckbare A4-Rückmeldezettel inkl. QR-Code und lokales On-Device-Kamera-Overlay („Röntgen-Folie“, 0 Upload).
- **Klassenraum Live (`/lernraum` & `/lernraum/beitreten`):** Kahoot-Lernraum für Klasse 1–4 ohne Schülerkonten (16 Tier-Avatare, 4 S/W-sichere Formkarten, `Klassen-Mission`, `Lern-Duell`, serverlose `#q=`-Selbstlern-Station), Supabase-Realtime-EU + lokaler `BroadcastChannel`/`localStorage`-Fallback.

### Offen (manuelle Freigaben & Praxis-Tests):
- Live-Supabase-Multi-Device-Test im echten Schul-WLAN (physische Tablets)
- Echter 20-Minuten-Praxistest mit Grundschullehrkräften
- Externe Launch-Checkliste (`docs/site-launch-checklist.md`) & optionales Refactoring der Alt-Monolithen

### Ergänzung Alltagstauglichkeit (26.12.2026) ✅
- **Fokus-Modus** als Standard in `components/ArbeitsblattToolbar.tsx` (`Weitere Optionen` klappbar)
- **Einheitlicher Arbeitsplatz** unter `/dashboard/werkzeug/[slug]` (alle 7 Werkzeuge innerhalb derselben Dashboard-Sidebar, inkl. freiem Druck ohne Login-Gate)
- **Schulbuch-Vertretungspaket** mit gestrichelten Rechenkästchen, echter `GrundschulLineatur` 1–4 und quadratischen HSU-Ankreuzkästchen
- **Eigene Lernwörter & Texte** (`/dashboard/werkzeug/eigene-woerter` & `/werkzeuge/eigene-woerter`): Abschreiben, Silben, Buchstabensalat, Suchsel, Vokabel-Matching, Lückentext mit Wortspeicher + 1-Klick-Live-Quiz
