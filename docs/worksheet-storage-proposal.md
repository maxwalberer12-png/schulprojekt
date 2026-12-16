# Arbeitsblätter speichern – Vorschlag, noch nicht implementiert

## Ausgangslage

Der Generator ist für Gäste erreichbar und erzeugt lokale Arbeitsblätter samt Vorschau. Drucken und PDF über die App verlangen eine durch Supabase Auth überprüfte Anmeldung. Beim Exportversuch öffnet der Anmeldedialog einen separaten Login-Tab; der bestehende Editor bleibt stehen. PDF wird weiterhin über den Browser-Druckdialog erzeugt, nicht durch einen separaten serverseitigen PDF-Download.

Die neue Rückgängig-Funktion hält Daten nur im geöffneten Editor. Eine dauerhafte Browserablage, eine Arbeitsblatt-Datenbank und eine kontobezogene Cloud-Bibliothek sind im untersuchten Projekt noch nicht implementiert. Dieses Dokument plant sie, legt aber keine Tabellen/Buckets an und verspricht keine bereits vorhandene Speicherung.

## Empfohlenes Produktmodell

### 1. Gast: „Auf diesem Gerät“

- Automatische Sicherung des aktuellen Entwurfs nach Änderungen; sichtbarer Status „Wird gespeichert“, „Auf diesem Gerät gespeichert“ oder „Speichern fehlgeschlagen“.
- Nach Neuladen den letzten Entwurf anbieten, statt ihn ungefragt über ein frisch begonnenes Blatt zu laden.
- Benannte lokale Arbeitsblätter mit Öffnen, Duplizieren, Umbenennen und Löschen; klare Kennzeichnung „Nur in diesem Browser“.
- IndexedDB für strukturierte Dokumente und gegebenenfalls Bild-Blobs, nicht ein immer größerer localStorage-String.
- Abschluss einer IndexedDB-Transaktion abwarten, bevor Erfolg angezeigt wird. Quoten-/Zugriffsfehler dürfen Bearbeiten und Export-Anmeldung nicht blockieren.
- Keine Garantie einer dauerhaften Sicherung: Website-Daten können gelöscht werden; private Browsersitzungen sind kein verlässlicher Ablageort. `navigator.storage.persist()` kann zusätzlich angefragt werden, ersetzt aber kein Backup.
- Auf gemeinsam genutzten Geräten bleiben Gastentwürfe im betreffenden Browserprofil zugänglich. Ein ausgeblendeter Eintrag oder ein lokaler Kontoschlüssel ist kein Zugriffsschutz gegen andere Personen mit Zugriff auf dieses Profil.

### 2. Konto: „Meine Arbeitsblätter“

- Private, geräteübergreifende Bibliothek mit Miniatur, Titel, Fach, Klasse und Änderungsdatum.
- Bearbeiten, Kopie erstellen, Umbenennen, Löschen; später bei Bedarf Ordner/Tags. Keine voreiligen Speicher- oder Tarifversprechen.
- JSON-Dokument in Supabase Postgres; eigene/importierte/generierte Bilddateien nur bei Bedarf in einem privaten Storage-Bucket. Vorhandene öffentliche Bibliotheksmotive brauchen nur stabile Asset-IDs und Platzierungsdaten.
- Besitzerprüfung in Datenbank und gegebenenfalls Storage: `auth.uid() = owner_id`, passende Grants und Policies für SELECT/INSERT/UPDATE/DELETE. Nicht nur im Frontend nach user_id filtern; Besitzerwechsel verhindern. Keine Service-Role-Schlüssel im Browser.
- Nach Anmeldung anbieten: „Diesen lokalen Entwurf in meinem Konto speichern?“ Gastentwürfe nicht ungefragt hochladen und nicht bei jedem Kontowechsel automatisch zuordnen.
- Lokale Caches nach Konto trennen; bei Abmeldung offene Kontodokumente aus dem Editor entfernen und privaten lokalen Cache löschen bzw. ausdrücklich regeln. Nicht behaupten, accountbezogene Browser-Schlüssel seien Verschlüsselung.
- Bei Cloudfehlern den lokalen Stand erhalten und erkennbar zwischen „Lokal gesichert“ und „Mit Konto synchronisiert“ unterscheiden.

## Ein gemeinsames editierbares Dokumentformat

Nicht ausschließlich PDFs oder Screenshots speichern. Ein PDF ist ein Ausgabeformat, aber kein ausreichendes Quelldokument für spätere Bearbeitung.

Versioniertes `WorksheetProject` mit:

- `schemaVersion`, stabiler Dokument-ID, Titel und Zeitstempeln;
- echten erzeugten Aufgaben und Lösungen einschließlich stabiler Item-/Stil-Identitäten: beim Öffnen keine neue Zufallsgenerierung;
- expliziten Seiten-/Topic-Drafts, Aufgabenanzahlen und Formeinstellungen;
- Dokument-/Aufgabentexten, Name/Klasse/Datum-Einstellungen, Schrift, Farbe und Druckoptionen;
- Diagrammstilen, individuellen Overrides, Größen, Zeilendichten und Rechenkästchen-Anpassungen;
- Bild-Asset-Referenzen und Platzierungen inklusive logischer Seitenzuordnung, Position, Breite/Höhe und Drehung;
- Referenzen auf eigene Bild-Blobs/Cloud-Dateien, sofern diese künftig unterstützt werden.

Weder DOM-Messungen und Ladestatus noch den kompletten Undo-Stack speichern. Vorschau und Pagination beim Laden neu messen. Für Map-basierte Generierungscaches einen definierten Codec verwenden oder diese aus gespeicherten Aufgaben korrekt rekonstruieren; `JSON.stringify(new Map())` würde Inhalt verlieren. Der momentane History-Snapshot ist ein hilfreiches Inventar der Datenbesitzer, aber noch kein langlebiges Dateiformat.

## Cloud-Datenmodell und Konflikte

Geplant: Tabelle `worksheets` mit `id`, `owner_id`, `title`, `subject`, `grade`, `schema_version`, `document jsonb`, `revision`, `created_at`, `updated_at`. Optional separate `worksheet_assets`/Storage-Referenzen. Größen und Dokumentstruktur validieren; IDs und Besitzer serverseitig prüfen.

Für mehrere Tabs/Geräte optimistische Revisionen: Update nur bei der zuletzt geladenen Revision, Konflikt sichtbar melden und einen Stand als Kopie sichern. Keine stillen Überschreibungen durch „letzter Schreibvorgang gewinnt“. Ein geöffneter Gastentwurf muss den Login-Wechsel überleben, ohne das fremde Dokument einer anderen Sitzung zu übernehmen.

## Reihenfolge und Abnahme

1. Dauerhaftes Dokumentformat plus Roundtrip-Tests: gleiche Aufgaben, Lösungen, Texte, Seiten, Bilder und Stile nach Speichern/Laden, ohne Reroll.
2. IndexedDB und Browser-Bibliothek: echte Reload-/Browserneustart-Tests, leere und mehrseitige Dokumente, fehlende/alte Schema-Version, Quota-/Storagefehler, mehrere Tabs, Gast/Kontowechsel.
3. Konto-Bibliothek erst nach eingerichteter Datenbank und freigegebenen Besitzerregeln: echte Tests mit zwei getrennten Konten sowie anonymen/abgelaufenen Sitzungen für alle CRUD- und Asset-Operationen. Erfolgreiche SDK-Testdoubles sind kein Beweis für Benutzertrennung.
4. Konfliktbehandlung, Lösch-/Assetbereinigung und Gastübernahme prüfen. Rechts-/Datenschutztexte, tatsächliche Hostingregion und Aufbewahrung vor Veröffentlichung an den echten Betrieb anpassen; keine ungeprüfte DSGVO-Zusage.

## Referenzen

Primärquellen im Browser geprüft. MyBlatt dient als Produktreferenz, nicht als Beleg für dessen interne Speicherimplementierung.

- MyBlatt beschreibt Gast-Erstellung, Browser-Sicherung und anmeldepflichtigen PDF-Export: `https://myblatt.com/worksheet-generator`
- MDN IndexedDB: strukturierte Daten und Dateien/Blobs im Browser: `https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API`
- MDN Speichergrenzen, Eviction und Persistence: `https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria`
- Supabase RLS, Grants und Besitzerregeln: `https://supabase.com/docs/guides/database/postgres/row-level-security`
- Supabase private/public Buckets und Download-Zugriff: `https://supabase.com/docs/guides/storage/buckets/fundamentals`
