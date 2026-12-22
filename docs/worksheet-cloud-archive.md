# Cloud-Arbeitsblatt-Archiv („Meine Arbeitsblätter“)

Lehrkräfte mit Konto können Arbeitsblätter dauerhaft in Supabase Postgres speichern, in Ordnern/Sammlungen organisieren, suchen, öffnen, umbenennen, duplizieren und löschen – ohne bestehende Aufgaben neu auszuwürfeln.

## Bestandteile

- **Datenbank & RLS:** `supabase/migrations/20261222_worksheets_archive.sql`
  - Tabelle `public.worksheets` mit `id`, `owner_id`, `title`, `subject`, `grade`, `topic`, `folder`, `page_count`, `schema_version`, `document jsonb`, `revision`, `created_at`, `updated_at`.
  - Strikte Row Level Security (`auth.uid() = owner_id`) für `SELECT`, `INSERT`, `UPDATE`, `DELETE` ausschließlich für `authenticated`; `anon`/`public` haben keinerlei Rechte.
  - Trigger verhindert das nachträgliche Ändern von `owner_id`.
- **Vertrag & Validierung:** `lib/cloudWorksheetContract.ts`
  - Wiederverwendung des versionierten Formats `lib/worksheetProject.ts` (`schemaVersion: 1`, maximal 4 MB).
  - Optimistische Nebenläufigkeit über `revision` (`expectedRevision`); Konflikte liefern `409 CONFLICT` mit `serverRevision` statt stillem Überschreiben.
- **Authentifizierte API-Routen:** `app/api/worksheets/route.ts` und `app/api/worksheets/[id]/route.ts`
  - Prüfen `supabase.auth.getUser()` und filtern zusätzlich explizit auf `owner_id = user.id`; kein Service-Role-Schlüssel.
  - Fehlende Migration (`42P01` / `PGRST205`) wird mit `503 SCHEMA_NOT_READY` und verständlichem Hinweis gemeldet.
- **Client-Store & UI:** `lib/cloudWorksheetStore.ts`, `components/CloudWorksheetArchive.tsx` (eingebunden in `components/dashboard/ToolDetailClient.tsx`).
  - Gast-Entwürfe werden nicht ungefragt hochgeladen; Speichern im Konto erfolgt explizit.
  - Bei Konflikten stehen „Als Kopie speichern“ und „Cloud-Stand laden“ direkt inline bereit.
  - Bei Abmeldung wird der geladene Cloud-Zustand sofort aus dem Editor-Panel geleert.

## Einrichtung in Supabase

Vor dem ersten produktiven Speichern einmalig im Supabase SQL Editor (oder via Supabase CLI) die Migration `supabase/migrations/20261222_worksheets_archive.sql` ausführen.

## Prüfungen & Grenzen

- `node tests/worksheet_cloud_archive.test.cjs`: prüft SQL-RLS-Vertrag, API-Sicherheitsvertrag, `WorksheetProject`-Roundtrip inkl. `Map`-Daten, Revisionskonflikte (`409`), Ordner-/Titelvalidierung, Client-Store und React-SSR (abgemeldet & angemeldet).
- Grenze: Unit-/Vertrags- und SSR-Tests ersetzen keinen Live-Test gegen zwei echte getrennte Supabase-Nutzerkonten in der Produktivinstanz (vgl. `docs/worksheet-storage-proposal.md`).
