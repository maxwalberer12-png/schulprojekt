# Website und Kontorahmen – Implementierungsnachweis

Stand: 11. November 2026. Lokale Umsetzung im vorhandenen Next.js-Projekt, keine Commits, Deployments oder Remote-/Datenbankänderungen. Keine Subagents eingesetzt.

## Umgesetzter Umfang

- Öffentliche Routen `/`, `/funktionen`, `/beispiele`, `/preise`, `/hilfe`, `/kontakt`, `/impressum`, `/datenschutz`, `/nutzungsbedingungen`. Durchgängige Navigation/Footer und native, per Tastatur bedienbare mobile Navigation. Creme-/Waldgrün-Gestaltung mit eigenem CSS-Modul, ausschließlich unter `.site-root`. Das große Blatt zeigt die echte, unveränderte PDF-Ausgabe des Generators mit vier Rechenhäusern und vier Kopfrechenaufgaben; PDF und Raster liegen unter `public/site/`. Keine erfundenen Testimonials, Nutzungszahlen, Tarife oder Datenschutzgarantien.
- `/login` mit Anmeldung und Registrierungsumschalter, zusätzlich `/registrieren`, `/passwort-vergessen`, `/passwort-zuruecksetzen`, `/konto`. Echte bestehende Supabase-Clients und installierte APIs; Fehler werden allgemein und ohne interne Diagnosen angezeigt. Neue Passwörter mindestens 8 Zeichen mit Wiederholung, bestehende Loginpasswörter ohne neue Mindestlänge. Passwortsichtbarkeit, Busy-Zustände und zugängliche Meldungen. Zurücksetzantwort vermeidet Kontobestandsauskunft. Netzwerkfehler erzeugen keinen Erfolg.
- Kontoseite prüft den Benutzer mit `getUser`, zeigt die tatsächliche E-Mail und bietet Abmelden, Passwort- und E-Mail-Änderung. Sensible Änderungen prüfen den Benutzer erneut. Unangemeldete erhalten keinen Änderungsdialog. Kontolöschung ehrlich als manueller Weg; wegen fehlender Betreiberadresse noch nicht öffentlich betriebsbereit. Keine funktionslose Löschschaltfläche, keine Arbeitsblatt-Cloudablage und kein Billing.
- `/auth/callback` unterstützt PKCE-Code-Austausch und explizit unterstützte Token-Hash-Typen. Weiterleitungen ausschließlich an eine kleine Liste relativer bestehender Ziele auf dem anfragenden Origin. Fehler führen zur Anmeldung. Callback-Antworten: `no-store`, `no-referrer`, `noindex`. Kein unkonfigurierter Google-Login.
- Betreiberkonfiguration in `lib/site/config.ts`, klar markierte Rechtsentwürfe mit noindex und fehlenden Pflichtangaben. Kein Tracking, keine neuen externen Fonts oder Consentbanner. Start-Audit als `prebuild`, strenger Audit über `npm run site:audit`, ausführliche [Startcheckliste](site-launch-checklist.md).

## Schutz und Voraussetzungen

Gelesen wurden zuerst `faecher/README.md`, gemeinsame Projektregeln/Qualitätsvorgaben, anschließend gezielt Middleware, Root-Layout/-CSS, bestehende Supabase-Helfer, Login und Dashboardguard, aktiver Werkzeugkatalog und der Einstieg des Mathematikgenerators. Keine Fachänderung; Fachindizes bleiben wegen des Schutzgebots unverändert. Website-Arbeitsindex ist dieser Bericht.

Aktiver Katalog `config/tools.config.ts` exponiert derzeit den Arbeitsblatt-Generator. Frühere Texttools werden deshalb nicht beworben. Keine lokale SQL-Migration/Schemaquelle im Repository gefunden und keine verbundene Supabase-Schemainspektion verfügbar; ein tatsächliches Remote-Schema wird nicht behauptet. Es werden ausschließlich bestehende Auth-APIs genutzt, keine Tabellen vorausgesetzt. Umgebungsdateien wurden zur Bestandsprüfung nur nach Variablennamen ausgewertet, keine Werte ausgegeben. Der Audit lädt die normale Next-Produktionsumgebung intern und gibt ebenfalls keine Werte aus.

SHA256-Prüfung gegen `C:/Users/maxwa/AppData/Local/hermes/cache/scratch/website-generator-baseline.json`: **311 Dateien geprüft, 0 verändert**. Die vielen vorgefundenen akzeptierten Änderungen wurden weder zurückgesetzt noch überschrieben. Bestehende `components/**`, `lib/**`, Dashboard, Typen, Fachindizes, globale Styles, Root-Layout und Middleware bleiben erhalten; nur neue Dateien in `components/site/**` und `lib/site/**`. Bestehende Generatorprüfungen nicht geändert.

## Prüfläufe und Artefakte

Neue vertikale Tests zuerst rot ausgeführt: öffentliche SSR-Ausgabe (fehlendes `PublicPage`), Authvalidierung/Fehlerpfade (fehlendes Authmodul), Start-Audit (fehlendes Skript). Anschließend jeweils grün umgesetzt. Weitere Callback- und Browserregressionen ergänzen die Abdeckung. Keine Testassertion am Generator abgeschwächt.

| Kommando | Ergebnis / Aussage |
| --- | --- |
| `node tests/site_public.test.cjs` | Bestanden: echte React-SSR-Ausgabe aller öffentlichen Seitentypen, Navigation, genau ein h1, Entwürfe, direkte Anmeldung im Header und echte Generator-PDF-Vorschau |
| `node tests/site_auth.test.cjs` | Bestanden: Eingabevalidierung, Redirect-Allowlist einschließlich Angriffsstrings; explizite Unit-Fehlerdoubles für Login, Signup, Reset, Passwort/E-Mail-Update, Logout und geworfenen Netzwerkfehler |
| `node tests/site_callback.test.cjs` | Bestanden: ungültige/fehlende Links und Konfiguration, Providerfehler und Ausnahme; keine fremde Weiterleitung, keine internen Diagnosen; ausschließlich Fehlerdoubles |
| `node tests/site_launch.test.cjs` | Bestanden: Audit meldet fehlende Einstellungen, strikter Modus endet mit Exit 1 |
| `node tests/generator_workspace_shell.test.cjs` | Unveränderte bestehende SSR-/Layout-/Printregression bestanden |
| `node node_modules/typescript/bin/tsc --noEmit` | Bestanden |
| `node tests/site_browser.test.mjs` | Entwicklungsserver: 38 Prüfungen bestanden, siehe `scratch/site-qa/development-results.json`; direkter Generatoraufruf behält vorhandene Shell und Entwicklungszugang |
| `npm.cmd run build` | Erfolgreicher vollständiger Next-Produktionsbuild, 22 statische Seiten, Callback/Middleware dynamisch. Vorhandene Lintwarnungen und Webpack-Cachewarnung, kein Buildfehler. Log: `scratch/site-qa/build.log` |
| `node scripts/run_site_production_qa.mjs` | Bestanden: **44 Prüfungen** gegen echten `next start`, einschließlich anonymem Produktionsguard, Konto-/Reset-Sperre ohne Sitzung und noindex der Rechtsentwürfe. `scratch/site-qa/production-results.json`, Serverlog `production-server.log` |
| `node scripts/check_site_protected.mjs C:/Users/maxwa/AppData/Local/hermes/cache/scratch/website-generator-baseline.json` | 311/311 byteidentisch |
| `node scripts/site-launch-audit.mjs --strict` | Erwartet Exit 1: fehlende Betreiber-/Domain-/Providerangaben und ausstehende Betriebsfreigaben. Öffentliche Supabase-Variablen lokal vorhanden. Log: `scratch/site-qa/launch-audit.log` |

Browser: Chrome/CDP, Desktop 1440×1000 und mobil 390×844. Alle 14 öffentlichen/Auth-/Kontorouten mit HTTP 200 und ohne horizontalen Dokumentüberlauf. Passwortwiederholung und falscher Pilotcode lokal abgewiesen, keine Live-Registrierung. Sichtbarkeitssteuerung und native Pflichtfeldprüfung getestet. Der Resetfehler ist ausdrücklich eine simulierte blockierte Netzwerkanfrage, keine Live-Auth-Abnahme. Der Test sendet keine Mail: die Auth-Netzwerkroute ist vor dem Klick browserseitig gesperrt.

Der erste Browserversuch scheiterte an der Tastaturaktivierung der nativen `summary`-Steuerung im Test. Der erneute Lauf prüft den tatsächlichen Fokus, sendet die Leertaste mit vollständigen Key-Events und wartet auf den offenen Zustand. Die Produktnavigation musste nicht geändert werden. Der erste rote Versuch wurde nicht als Abnahme gewertet.

Der zusätzliche Produktionslauf deckte eine tatsächliche Origin-Abweichung auf: Next normalisierte die interne Request-URL auf `localhost`, obwohl der Aufruf über `127.0.0.1` erfolgte. Der Callback verwendet jetzt eine relative HTTP-Location aus der festen Zielauswahl. Dadurch bleibt die Weiterleitung unabhängig von interner Hostnormalisierung beim Browser-Origin. Nach dieser Korrektur erneut vollständig gebaut und alle 44 Produktionsbrowserprüfungen bestanden. Ein vorheriger Browserstart scheiterte am wiederverwendeten Testprofil; jeder Lauf verwendet jetzt ein frisches isoliertes Profil. Das sind dokumentierte Fehlversuche, keine bestandenen Abnahmen. Im erfolgreichen finalen Lauf wurden **0 unbehandelte Browser-Ausnahmen** erfasst.

Visuell betrachtete Screenshots: `scratch/site-qa/home-desktop.png`, `home-mobile.png`, `register-validation-desktop.png`, `menu-mobile.png`. Zusätzlich Entwicklungsbeleg `generator-unchanged-mobile.png`; Produktionsbeleg `generator-production-guard.png`. Keine sichtbaren Überlappungen in diesen Ansichten. Keine vollständige Screenreader-/Geräte-/Barrierefreiheitszertifizierung.

## Unabhängige Abschlussprüfung

- Die konstruierte Beispielgrafik wurde durch einen frisch über die unveränderte Generatoroberfläche exportierten Beleg ersetzt: `public/site/mathematik-klasse1-beispiel.pdf`, genau eine A4-Seite, vier Rechenhäuser und vier Kopfrechenaufgaben. Der Inhalt wurde aus dem PDF extrahiert und das Raster visuell geprüft. Die ersten Aufnahmeversuche scheiterten an noch nicht abgeschlossener Hydrierung; es wurde kein fehlgeschlagener Versuch als Produktbeleg verwendet.
- Die Anmeldung steht nun direkt im Desktop-Header und im mobilen Menü; Registrierung bleibt ebenfalls erreichbar. Die SSR-Regressionsprüfung wurde vor diesen Änderungen rot und danach grün ausgeführt.
- Die Browserprüfung wartet nun auf eine neue Dokumentinstanz (`performance.timeOrigin`) UND den gewünschten Pfad. Für Start- und Beispielseite wird zusätzlich das tatsächlich geladene Generatorbild geprüft; so kann nicht die vorige Seite als neue Seite abgenommen werden.
- Nach diesen Änderungen erneut `npm run test:site`, vollständiger Produktionsbuild und Produktionsbrowserprüfung ausgeführt: bestanden, **44 Browserprüfungen, keine unbehandelten Browserausnahmen**. Desktop- und Mobilansicht sowie das Originalblatt visuell angesehen. Ausschließlich vorbestehende Lintwarnungen in geschützten Dateien, keine Warnungen aus den neuen Website-Komponenten.
- Abschließender SHA256-Abgleich: **311 vorhandene geschützte Dateien unverändert**. Das Dokumentieren und Anzeigen eines Exportbeispiels hat weder Generatorquellen noch den gespeicherten Nutzerzustand verändert.

## Grenzen und nächster Einstieg

Live-Registrierung, E-Mail-Zustellung, Bestätigung, erfolgreicher Login, Passwort-/E-Mail-Änderung und Logout mit echtem Konto bleiben ohne autorisierten Testaccount und verifizierte Providerkonfiguration ungeprüft. Fehlerdoubles werden ausdrücklich nicht als Beleg echter erfolgreicher Authentifizierung ausgegeben. Kein Schema-/RLS-/Backupnachweis für eine Cloudablage; eine solche wurde nicht eingebaut.

Die geschützte Middleware benötigt Supabasevariablen bereits vor dem Rendern jeder Route. Fehlende Variablen können deshalb trotz eigener verständlicher Konfigurationsmeldung die gesamte Anfrage vorher scheitern lassen. Unter dem absoluten Middleware-Änderungsverbot bleibt das ein dokumentierter Blocker. Vorhandener Pilotcodecheck bleibt eine Frontendprüfung und ist keine serverseitige Einladungssperre. Produktionsguard und Entwicklungsfreigabe werden erhalten.

Öffentlicher Start ist **nicht freigegeben**. Nächster Einstieg: [Startcheckliste](site-launch-checklist.md), Betreiber-/Domain-/Providerfelder vervollständigen, Rechtstexte prüfen, Supabase-Mail-/URL-/Abuseschutz konfigurieren und echte Accountabläufe separat autorisieren und prüfen. Keine manuelle Aktion ist nötig, um die abgeschlossene lokale Umsetzung weiter zu bearbeiten.
