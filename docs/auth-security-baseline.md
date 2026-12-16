# Anmeldung und Zugriffsschutz: Bestandsprüfung

## Umfang
Lokale Quellcodeprüfung und `npm run test:site`. Keine Freigabe für einen öffentlichen Produktstart, kein Penetrationstest. Keine Änderungen an produktiver Supabase-Konfiguration oder Benutzerkonten. Keine Zugangsdaten im Bericht.

## Ausgeführte Prüfung
`npm run test:site`: Exit 0. Die vorhandenen Tests prüfen SSR-Verträge, Validierung, erlaubte Weiterleitungsziele und Fehlerbehandlung mittels SDK-Testdoubles. Sie beweisen keine realen Anmeldeabläufe, E-Mail-Zustellung, Datenbankberechtigungen oder Benutzertrennung.

## Befunde

### Hoch: Pilotcode ist keine belastbare Zugangssperre
`lib/site/auth.ts:14,29-30`: Fest eingebauter Code wird im Client geprüft; danach direkter Aufruf von Supabase signUp. Der Code wird lediglich als Benutzermetadatum übertragen. Im untersuchten Repository ist keine serverseitige Einladungskontrolle für diesen Ablauf nachgewiesen. Ohne Prüfung der Supabase-Konfiguration ist nicht bekannt, ob direkte Registrierungen beim Dienst erlaubt sind.

Empfehlung für den Pilotbetrieb: Neue Selbstregistrierungen im Supabase-Auth-Dienst deaktivieren, Testpersonen kontrolliert einladen. Eine bloße Entfernung der Registrierungsoberfläche genügt nicht. Vor Änderungen bestehende Nutzer und gewünschte Einladungsabläufe berücksichtigen.

### Mittel (im Code behoben): Lokaler Entwicklungsmodus umgeht die Dashboard-Anmeldung nicht mehr automatisch
`middleware.ts` und `app/konto/page.tsx` prüfen auch im lokalen Entwicklungsmodus standardmäßig die Sitzung. Ein lokaler Bypass ist nur noch mit explizitem Opt-in (`ALLOW_DEV_AUTH_BYPASS=true` bei `NODE_ENV=development`) möglich und in Produktion wirkungslos. Auth-Abnahmen gehören dennoch zusätzlich in den Produktionsmodus (`next build && next start`).

### Konto: serverseitiger Schutz aktiv, Profilmodell weiterhin offen
`middleware.ts` und `app/konto/page.tsx` schützen `/konto` jetzt serverseitig und leiten nicht angemeldete Besucher auf `/login?next=%2Fkonto` um; fehlgeschlagene `getUser()`-Prüfungen werden abgewiesen. Ein persistentes Profilmodell mit RLS und eine Selbstbedienungs-Kontolöschung bleiben weiterhin als eigener Schritt offen.

### Online-Pilot-Schutz & PII-Filter gehärtet
- `POST /api/generate` und `POST /api/generate-image` weisen abgelaufene/fehlerhafte Sitzungen (`authError || !user`) mit `401` ab und schalten lokale KI-/ComfyUI-Dienste auf Vercel bzw. bei `ALLOW_LLM_GENERATION=false` / `ALLOW_AI_IMAGE_GENERATION=false` sauber mit `503` ab.
- `lib/pii-filter.ts` maskiert neben Vornamen auch E-Mail-Adressen, deutsche Telefonnummern, IBANs, Geburtsdaten mit Kontext, Anreden mit Nachnamen sowie Straßenadressen; auch `thema` und `kontext` durchlaufen den Filter vor jedem LLM-Aufruf. Ein heuristischer Filter ersetzt keine Datensparsamkeit.
- `next.config.mjs` setzt grundlegende HTTP-Sicherheitsheader (`X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`).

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
