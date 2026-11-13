# Öffentlicher Start: offene Freigaben

Die Website ist lokal implementiert. Ein erfolgreicher Build ist keine Freigabe zum öffentlichen Betrieb. Keine Remote-, Datenbank-, SMTP- oder Deploymentänderungen gehören zu diesem Auftrag.

## Konfiguration

Zentrale Darstellung: `lib/site/config.ts`. Leere Werte werden sichtbar als fehlend ausgegeben. Rechtstexte bleiben ausdrücklich Entwürfe, auch nach Befüllung; erst nach rechtlicher Prüfung überarbeiten.

Erforderlich: `SITE_OWNER_NAME`, `SITE_OWNER_ADDRESS`, `SITE_CONTACT_EMAIL`, `SITE_URL` (kanonische HTTPS-Domain), `SITE_HOSTING_PROVIDER`, `SITE_HOSTING_REGION`, `SITE_SUPABASE_REGION`, bestehende `NEXT_PUBLIC_SUPABASE_URL` und `NEXT_PUBLIC_SUPABASE_ANON_KEY`. Keine Service-Role-Schlüssel. Die Providerregion ist in der tatsächlichen Projektkonfiguration zu bestätigen; eine README-Vorgabe ist kein Betriebsnachweis.

`node scripts/site-launch-audit.mjs` listet fehlende Werte ohne Geheimnisse auszugeben. `node scripts/site-launch-audit.mjs --strict` endet bei fehlenden Angaben mit Exit 1. `npm run build` führt den Audit als prebuild aus; für den verbindlichen Launchbuild `SITE_LAUNCH_STRICT=true` setzen. Der Audit lädt dieselben Produktions-Umgebungsdateien wie Next. `--env-only` überspringt diese Dateien für isolierte Tests. Der Audit prüft Vollständigkeit/Formate und Bestätigungen, keinen tatsächlichen Providerbetrieb.

## Vor öffentlichem Betrieb zu erledigen

- Betreiberidentität, ladungsfähige Anschrift, Rechtsform/Vertretung, einschlägige Register-/Steuerangaben und Kontakt verifizieren. Impressum, Datenschutz und Nutzungsbedingungen mit qualifizierter Rechtsprüfung fertigstellen. Rechtsgrundlagen, Empfänger, Fristen, Betroffenenrechte und zuständige Aufsicht konkretisieren. Danach `SITE_LEGAL_REVIEWED=true`.
- Auftragsverarbeitungsverträge (DPA), tatsächliche Regionen, Unterauftragsverarbeiter, Drittlandtransfers und gegebenenfalls Garantien für Hosting, Supabase und Maildienst dokumentieren. EU-Frankfurt ist Projektvorgabe; tatsächlicher Standort ungeprüft. Danach `SITE_DPA_VERIFIED=true`.
- Supabase Site URL und Redirect-Allowlist auf dieselbe endgültige Domain beschränken: `/auth/callback?next=/konto` und `/auth/callback?next=/passwort-zuruecksetzen`. Keine offenen Wildcards im Produktivbetrieb. Standard-PKCE mit Code-Austausch wird unterstützt. Bei Token-Hash-Templates `{{ .SiteURL }}/auth/callback?token_hash={{ .TokenHash }}&type=signup&next=/konto` bzw. `type=recovery&next=/passwort-zuruecksetzen` verwenden; E-Mail-Änderung `type=email_change`. Templates, Expiry, Bestätigungspflicht und tatsächliche Cookies über echten Testaccount prüfen. Benutzerlinks nie mit echten Tokens protokollieren. Danach `SITE_AUTH_URLS_VERIFIED=true`.
- Eigenes geeignetes SMTP, Absenderdomain/DNS, Zustellbarkeit, Mailvorlagen und Limits prüfen. Echte Registrierung, Bestätigung, Login, E-Mail-Änderung, Rücksetzlink (auch abgelaufen/erneut verwendet), Passwortänderung, Logout und Sitzungsablauf mit eigens autorisiertem Testkonto abnehmen. Hier wurden keine echten Registrierungsmails oder Rücksetzmails ausgelöst. Danach `SITE_SMTP_VERIFIED=true`.
- Serverseitige Rate Limits, Abuse-Schutz und gegebenenfalls CAPTCHA konfigurieren und testen. Pilotcode bleibt als bestehende Frontendprüfung erhalten; er ist öffentlich auslesbar und keine wirksame Zugriffskontrolle. Benötigt der Pilot eine echte Einladungssperre, muss sie separat in Supabase serverseitig eingerichtet werden. Kein stiller Ersatz der bestehenden Generatorzugangskontrolle. Danach `SITE_ABUSE_PROTECTION_VERIFIED=true`.
- Barrierefreiheit mit Tastatur, Screenreader, Zoom, Kontrast und echten mobilen Geräten prüfen. Browser-Stichproben ersetzen keine vollständige Prüfung. Danach `SITE_ACCESSIBILITY_REVIEWED=true`.
- Backup-/Wiederherstellungsverfahren, Aufbewahrung/Löschung von Authkonten, Identitätsprüfung bei Auskunft/Löschanfragen und erreichbaren manuellen Support festlegen. Ohne bestätigte Kontaktadresse ist der manuelle Löschweg nicht betriebsbereit.
- Keine Cloud-Arbeitsblattablage in diesem Umfang. Vor jeder späteren Ablage: bestätigtes Schema, RLS mit Benutzertrennung, Speicherlimits, Backup/Löschung und zusätzliche Autorisierung für Generatoränderungen. Keine Tabellen oder Policies wurden hier angelegt.
- Die geschützte Middleware erzeugt ihren Supabase-Client für sämtliche Routen. Ohne gültige öffentliche Supabasevariablen können daher auch öffentliche Seiten vor der eigenen Konfigurationsmeldung scheitern. Dies lässt sich unter dem Änderungsverbot nicht beheben. Die neuen Kontokomponenten selbst behandeln fehlende Konfiguration verständlich.
- Geschützte Root-Metadaten enthalten ältere KI-/DSGVO-Aussagen. Neue Seiten überschreiben Titel/Beschreibung/Keywords; eine Bereinigung der Root-Datei ist gesondert zu autorisieren. Vorhandene Root-Schriftintegration wurde nicht geändert; neue Website fügt keine externen Fonts hinzu.

## Referenzen (Implementierung, keine Rechtsgarantie)

- [Supabase: SSR-Clients](https://supabase.com/docs/guides/auth/server-side/creating-a-client)
- [Supabase: Passwortauthentifizierung](https://supabase.com/docs/guides/auth/passwords)
- [§ 5 DDG](https://www.gesetze-im-internet.de/ddg/__5.html)

Keine kostenpflichtigen Dienste, Tracking- oder Consentplattformen ergänzt. Die neuen öffentlichen Seiten benötigen keine optionale Tracking-Einwilligung. Bestehende Generator-Datenflüsse sind unabhängig zu prüfen.
