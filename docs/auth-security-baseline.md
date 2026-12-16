# Anmeldung und Zugriffsschutz: Bestandsprüfung

## Umfang
Lokale Quellcodeprüfung und `npm run test:site`. Keine Freigabe für einen öffentlichen Produktstart, kein Penetrationstest. Keine Änderungen an produktiver Supabase-Konfiguration oder Benutzerkonten. Keine Zugangsdaten im Bericht.

## Ausgeführte Prüfung
`npm run test:site`: Exit 0. Die vorhandenen Tests prüfen SSR-Verträge, Validierung, erlaubte Weiterleitungsziele und Fehlerbehandlung mittels SDK-Testdoubles. Sie beweisen keine realen Anmeldeabläufe, E-Mail-Zustellung, Datenbankberechtigungen oder Benutzertrennung.

## Befunde

### Hoch: Pilotcode ist keine belastbare Zugangssperre
`lib/site/auth.ts:14,29-30`: Fest eingebauter Code wird im Client geprüft; danach direkter Aufruf von Supabase signUp. Der Code wird lediglich als Benutzermetadatum übertragen. Im untersuchten Repository ist keine serverseitige Einladungskontrolle für diesen Ablauf nachgewiesen. Ohne Prüfung der Supabase-Konfiguration ist nicht bekannt, ob direkte Registrierungen beim Dienst erlaubt sind.

Empfehlung für den Pilotbetrieb: Neue Selbstregistrierungen im Supabase-Auth-Dienst deaktivieren, Testpersonen kontrolliert einladen. Eine bloße Entfernung der Registrierungsoberfläche genügt nicht. Vor Änderungen bestehende Nutzer und gewünschte Einladungsabläufe berücksichtigen.

### Mittel: Lokaler Entwicklungsmodus umgeht die Dashboard-Anmeldung
`middleware.ts:40-43` lässt nicht angemeldete Besucher im Entwicklungsmodus passieren. `app/dashboard/layout.tsx:17-25` erzeugt eine Entwicklungsidentität. Produktion hat diese expliziten Ausnahmen nicht. Auth-Abnahmen dürfen deshalb nicht ausschließlich gegen `next dev` stattfinden. Entscheidung für spätere Änderung: explizit aktivierbarer, standardmäßig ausgeschalteter lokaler Bypass oder vollständige Entfernung.

### Konto ist noch kein vollständiges Profil
`app/konto/page.tsx` verwendet ein Client-AuthPanel. Dieses ruft getUser auf und zeigt bei fehlender Sitzung keine Kontoverwaltung. Kein eigener serverseitiger Schutz für /konto im Middleware-Matcherzweig; vorhandene Ansicht allein enthält keine nachgewiesenen fremden Kontodaten. Es fehlen ein persistentes Profilmodell und eine nachgewiesene Besitzerberechtigung dafür. Kontolöschung ist derzeit nur eine Kontaktanfrage, keine implementierte Selbstbedienung.

### Vorhandene Schutzmechanismen
- Dashboard prüft getUser in Middleware und Serverlayout; anonyme Benutzer werden in Produktion umgeleitet.
- POST /api/generate und POST /api/generate-image prüfen getUser vor Verarbeitung und antworten ohne Nutzer mit 401.
- Weiterleitungsziele werden über safeNext auf eine feste Liste begrenzt.
- Sensible Änderungen in AuthPanel verlangen erneut getUser.

Diese Quellcodebefunde ersetzen keine Integrationstests.

## Noch nicht überprüft
- Tatsächliche Supabase-Einstellungen: erlaubte Signups, E-Mail-Bestätigung, Redirect-Allowlist, SMTP, Limits, CAPTCHA, MFA für Administratoren.
- Live-Anmeldung, Abmeldung, abgelaufene Links und Passwortzurücksetzung.
- Datenbanktabellen, aktivierte RLS, Policies, Storage-Buckets und Test mit zwei getrennten Konten.
- Live-Zugriff ohne Session auf geschützte Routen und APIs.
- Vollständige Dependency-, Header-, Cookie-, CSRF- und Eingabeprüfung.

## Reihenfolge der Abnahme
1. Supabase-Projekt und Einladungskonfiguration prüfen; keine produktive Änderung ohne klare Freigabe.
2. Pilotzugang serverseitig absichern und Registrierungstexte passend gestalten.
3. Produktionsmodus ohne lokalen Auth-Bypass mit anonymem und angemeldetem Testkonto prüfen.
4. Reale E-Mail-Bestätigung und Rücksetzung mit durch den Nutzer bedienten Testkonten prüfen.
5. Profilfunktion implementieren, sofern benötigt; Besitzerregeln vor Oberfläche definieren und mit zwei Konten testen.
6. Erst danach freigegebenen Stand veröffentlichen.

Offizielle Referenzen:
- https://supabase.com/docs/guides/auth/general-configuration
- https://supabase.com/docs/guides/security/production-checklist
