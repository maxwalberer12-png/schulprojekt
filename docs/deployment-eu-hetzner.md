# EU-Deployment-Anleitung (Hetzner Nürnberg / Falkenstein)

Diese Anleitung beschreibt eine Vorlage für den datensparsamen Betrieb von **Schul-Assistent** auf einem deutschen Server (z. B. Hetzner Cloud in **Nürnberg `nbg1`** oder **Falkenstein `fsn1`**). Alle konkreten Betreiberdaten, Domains, E-Mail-Adressen und Rechtsfreigaben müssen vor einem öffentlichen Start real ergänzt und geprüft werden.

> **Wichtiger Hinweis:** Diese Vorlage ersetzt keine Rechtsberatung und keinen abgeschlossenen Auftragsverarbeitungsvertrag (AVV). Sie dokumentiert einen sauberen technischen Ausgangspunkt.

---

## 1. Server & Firewall vorbereiten

1. Bei einem EU-/DE-Hoster (z. B. Hetzner Cloud, Standort `nbg1` oder `fsn1`) einen Ubuntu-24.04-LTS-Server anlegen (Empfehlung für Pilotbetrieb: 2–4 vCPU, 4–8 GB RAM, 40–80 GB NVMe).
2. **Auftragsverarbeitungsvertrag (AVV)** im Kundenkonto des Hosters abschließen und dokumentieren.
3. SSH-Zugang nur per SSH-Key erlauben, Root-Passwort-Login deaktivieren.
4. Firewall konfigurieren:
   - Eingehend nur **TCP 22** (SSH, idealerweise auf eigene Admin-IP beschränkt), **TCP 80** (HTTP → HTTPS-Redirect) und **TCP 443** (HTTPS/TLS).
   - Port `3000` (App), `3001` (optionales Umami) und der optionale `pdf-worker` dürfen **nicht** öffentlich erreichbar sein.
5. Docker Engine und das Docker-Compose-Plugin installieren sowie automatische Sicherheitsupdates (`unattended-upgrades`) aktivieren.

---

## 2. Umgebungsvariablen (`.env`) einrichten

Eine `.env`-Datei im Projektverzeichnis auf dem Server anlegen (Dateirechte `chmod 600 .env`, niemals ins Repository committen):

```env
# Öffentliche Website-/Betreiberkonfiguration (real ausfüllen!)
SITE_URL=https://deine-domain.tld
SITE_OWNER_NAME=
SITE_OWNER_ADDRESS=
SITE_CONTACT_EMAIL=
SITE_HOSTING_PROVIDER=Hetzner Online GmbH
SITE_HOSTING_REGION=Deutschland (nbg1/fsn1)
SITE_SUPABASE_REGION=EU (konkrete Region aus Supabase-Projekt prüfen!)

# Freigabe-Flags (erst nach echter Prüfung auf true setzen)
SITE_LEGAL_REVIEWED=false
SITE_AUTH_URLS_VERIFIED=false
SITE_SMTP_VERIFIED=false
SITE_DPA_VERIFIED=false
SITE_ABUSE_PROTECTION_VERIFIED=false
SITE_ACCESSIBILITY_REVIEWED=false

# Supabase (EU-Projekt!)
NEXT_PUBLIC_SUPABASE_URL=https://DEIN-PROJEKT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=DEIN_ANON_KEY

# Optional: App-Port (lokal gebunden)
APP_PORT=3000

# Optional: Profil "analytics" (Umami, cookie-frei)
UMAMI_DB_NAME=umami
UMAMI_DB_USER=umami
UMAMI_DB_PASSWORD=BITTE_STARKES_PASSWORT_GENERIEREN
UMAMI_APP_SECRET=BITTE_LANGEN_ZUFALLSWERT_GENERIEREN
UMAMI_PORT=3001

# Optional: Profil "pdf-worker" (Platzhalter für künftigen PDF-Dienst)
PDF_WORKER_IMAGE=gotenberg/gotenberg:8
PDF_WORKER_URL=http://pdf-worker:3000
```

Vor dem öffentlichen Start lokal/auf dem Server prüfen:

```bash
npm run site:audit
```

*(Schlägt bewusst fehl, solange Pflichtangaben oder Freigabe-Flags fehlen.)*

---

## 3. Container mit Docker Compose starten

Standardbetrieb (nur die Next.js-App):

```bash
docker compose -f docker-compose.eu.yml up -d --build
```

Mit optionaler cookie-freier Analyse (Umami) **oder** optionalem PDF-Worker-Platzhalter:

```bash
docker compose -f docker-compose.eu.yml --profile analytics up -d --build
docker compose -f docker-compose.eu.yml --profile pdf-worker up -d --build
```

Status und Healthcheck prüfen:

```bash
docker compose -f docker-compose.eu.yml ps
docker compose -f docker-compose.eu.yml logs -f app
```

---

## 4. Reverse Proxy mit TLS (Beispiel: Caddy)

Caddy kümmert sich automatisch um Let's-Encrypt-Zertifikate und HTTP→HTTPS-Weiterleitung:

```caddyfile
deine-domain.tld {
    encode gzip zstd

    header {
        Strict-Transport-Security "max-age=31536000; includeSubDomains"
        X-Content-Type-Options "nosniff"
        Referrer-Policy "strict-origin-when-cross-origin"
        X-Frame-Options "SAMEORIGIN"
        Permissions-Policy "camera=(), microphone=(), geolocation=()"
    }

    reverse_proxy 127.0.0.1:3000
}
```

> **Hinweis zum Service Worker:** `/api/`, `/auth/`, `/konto`, `/login` und `/dashboard` dürfen weder vom Reverse Proxy noch vom Service Worker gecacht werden. Die App setzt auf `/api/account/export` ausdrücklich `Cache-Control: no-store`, und `public/sw.js` cacht ausschließlich statische Assets unter `/fonts/`, `/site/fonts/` und `/illustrations/`.

Falls das optionale **Umami**-Profil genutzt wird, sollte es unter einer eigenen Subdomain hinter demselben TLS-Proxy liegen und ohne Cookies betrieben werden.

---

## 5. Backups & Wiederherstellung

- **Server-Snapshots/Backups:** Hetzner Automated Backups (täglich, Aufbewahrung mind. 7 Tage) aktivieren.
- **Supabase-Datenbank:** Regelmäßige Backups der Tabelle `public.worksheets` und der Auth-Daten prüfen; Migration `supabase/migrations/20261222_worksheets_archive.sql` versioniert mitführen.
- **Optionales Umami:** Täglichen `pg_dump` per Cronjob/Systemd-Timer erstellen und verschlüsselt auf EU-Storage ablegen:
  ```bash
  docker exec schul-assistent-umami-db pg_dump -U umami umami | gzip > /backups/umami-$(date +%F).sql.gz
  ```
- **Wiederherstellungstest:** Mindestens einmal pro Quartal testen, ob sich Backups tatsächlich wieder einspielen lassen.

---

## 6. Transaktions-E-Mails (SMTP, SPF, DKIM, DMARC)

Supabase Auth versendet Bestätigungs- und Passwort-Reset-Mails. Für zuverlässige Zustellung an Schul-Postfächer (z. B. `mebis`, kommunale Domains):

1. Eigenen EU-SMTP-Anbieter (mit AVV) in den Supabase-Auth-Einstellungen hinterlegen.
2. Im DNS der Absenderdomain einrichten:
   - **SPF-Record (`TXT`)**: Nur autorisierte Mailserver freigeben (z. B. `v=spf1 include:<smtp-host> ~all`).
   - **DKIM-Record (`TXT`/`CNAME`)**: Vom SMTP-Anbieter bereitgestellte Schlüssel eintragen.
   - **DMARC-Record (`TXT` auf `_dmarc.deine-domain.tld`)**: Zunächst mit `p=none` und eigenem Report-Postfach starten, nach erfolgreicher Prüfung auf `p=quarantine` oder `p=reject` verschärfen.
3. Redirect-URLs und Site-URL in Supabase Auth exakt auf `https://deine-domain.tld` und `/auth/callback` begrenzen.
4. Echten Test-Durchlauf (Registrierung, Bestätigungslink, Passwort-Reset) prüfen.

---

## 7. DSGVO-Checkliste vor öffentlichem Start

- [ ] Vollständiges Impressum (§ 5 DDG) und geprüfte Datenschutzerklärung hinterlegt (`SITE_LEGAL_REVIEWED=true`).
- [ ] AVV mit Hoster, Supabase und ggf. SMTP-/KI-Anbieter abgeschlossen (`SITE_DPA_VERIFIED=true`).
- [ ] Tatsächliche Supabase-Region (EU) im Projekt-Dashboard verifiziert und in `.env` eingetragen.
- [ ] Keine Eingabe von Schülerdaten notwendig und in Hilfe/Oberfläche klar kommuniziert.
- [ ] Keine externen Fonts/CDNs, keine Werbe-/Tracking-Cookies.
- [ ] DSGVO-Datenexport unter `GET /api/account/export` mit echtem Testkonto geprüft (401 ohne Login, JSON-Download mit Login, `Cache-Control: no-store`).
- [ ] Dokumentierter Prozess für Auskunfts- und Kontolöschungsanfragen (inkl. Fristen und Kontaktweg).
- [ ] Rate-Limiting / Missbrauchsschutz am Reverse Proxy oder API-Gateway aktiv (`SITE_ABUSE_PROTECTION_VERIFIED=true`).
- [ ] Barrierefreiheit und Tastaturbedienung geprüft (`SITE_ACCESSIBILITY_REVIEWED=true`).
- [ ] Log-Aufbewahrung und IP-Anonymisierung im Reverse Proxy dokumentiert und kurz gehalten.

---

## 8. Ausblick: Umstellung auf echten 1-Klick-PDF-Worker

Aktuell erzeugen Nutzer PDFs sauber über den Browser-Druckdialog („Als PDF speichern“). Für einen künftigen serverseitigen 1-Klick-PDF-Export ist im Compose-File bereits das optionale Profil `pdf-worker` vorbereitet:

1. **Worker starten:** `docker compose -f docker-compose.eu.yml --profile pdf-worker up -d` (läuft ausschließlich im internen Netz `atelier-net`, kein öffentlicher Port).
2. **Dedizierte API-Route ergänzen:** z. B. `app/api/export/pdf/route.ts`, die:
   - strikt `supabase.auth.getUser()` prüft (sonst `401`),
   - Rate-Limiting und maximale HTML-/Seitengröße erzwingt,
   - das druckfertige HTML ohne externe Requests/Skripte (SSRF-Schutz!) an `process.env.PDF_WORKER_URL` sendet (z. B. Gotenberg `/forms/chromium/convert/html`),
   - das erzeugte PDF mit `Content-Type: application/pdf`, `Content-Disposition: attachment` und `Cache-Control: no-store` zurückgibt.
3. **Sicherheit:** Im Worker ausgehende Netzwerkverbindungen zu internen IPs/Metadaten-Endpunkten blockieren, da Chromium niemals ungeprüfte Dritt-URLs laden darf.
4. **Speicher & Timeout:** CPU-/RAM-Limits für `pdf-worker` im Compose-File setzen und gleichzeitige Render-Jobs begrenzen.
