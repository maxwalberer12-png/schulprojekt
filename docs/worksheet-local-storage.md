# Lokales Speichern („Auf diesem Gerät“)

Arbeitsblätter werden lokal im Browser über **IndexedDB** gespeichert (`schulassistent-worksheets`), aufbauend auf dem versionierten Dokumentformat `lib/worksheetProject.ts` (`schemaVersion: 1`). Keine Cloud-Datenbank, keine Konto-Synchronisierung und keine Verschlüsselung auf gemeinsam genutzten Browserprofilen.

## Funktionsumfang

- **Automatische Entwurfssicherung:** Änderungen an generierten Arbeitsblättern werden nach kurzer Pause (~800 ms) lokal als Entwurf gesichert. Ist ein benanntes Arbeitsblatt geöffnet, wird dieses mit aktualisiert.
- **Sichtbarer Status:** „Wird gespeichert …“, „Auf diesem Gerät gespeichert (Uhrzeit)“ oder „Speichern fehlgeschlagen“ mit klarem Hinweis (z. B. bei vollem Speicher oder blockiertem privaten Modus). Fehler blockieren weder das Bearbeiten noch den Export.
- **Kein stilles Überschreiben nach Neuladen:** Nach einem Reload startet der Editor regulär und bietet den letzten Entwurf ausdrücklich über „Letzten Entwurf verfügbar → Wiederherstellen / Verwerfen“ an.
- **Lokale Bibliothek („Gespeicherte Blätter“):** Benannte Arbeitsblätter speichern, öffnen, inline umbenennen, duplizieren und löschen (ohne Browser-`prompt`/`confirm`). Beim Öffnen bleiben Aufgaben, Zahlen, Lösungen, Maps, Stile, Kopffelder und Illustrationen unverändert ohne Neuwürfeln erhalten.
- **Sichere Versionierung & Transaktionen:** Jeder Schreibvorgang wartet auf den Abschluss der IndexedDB-Transaktion (`tx.oncomplete`). Unbekannte künftige `schemaVersion`-Einträge werden als nicht lesbar markiert und weder überschrieben noch automatisch gelöscht.
- **Mehrere Tabs:** Änderungen werden über `BroadcastChannel` an geöffnete Tabs weitergegeben.

## Grenzen

- Website-Daten können durch Browser-Bereinigung oder im privaten Modus verloren gehen; lokale Speicherung ersetzt kein Backup.
- Auf gemeinsam genutzten Geräten sind lokale Entwürfe innerhalb desselben Browserprofils sichtbar.
- Die spätere Cloud-Bibliothek („Meine Arbeitsblätter“ in Supabase mit RLS) bleibt separat in `docs/worksheet-storage-proposal.md` geplant und ist hier noch nicht umgesetzt.

## Implementierung

- `lib/localWorksheetStore.ts`: IndexedDB-Wrapper (`projects` + `meta`), strikte `tx.oncomplete`-Absicherung, Metadaten-Extraktion, Fehlerübersetzung und `BroadcastChannel`-Benachrichtigung.
- `components/LocalWorksheetStorage.tsx`: Bedienkarte in der rechten Einstellungsleiste (`.no-print`, über `useWorksheetHistory()` angebunden).
- `components/dashboard/ToolDetailClient.tsx`: Einbindung oberhalb des Werkzeug-Slots im Arbeitsblatt-Generator.

## Prüfungen

- `node tests/worksheet_local_storage.test.cjs`: IndexedDB-CRUD, exakter Map-/Aufgaben-Roundtrip, Autosave, Schutz unbekannter Schema-Versionen, Ablehnung bei abgebrochenem Transaktions-Commit, Quota-/SecurityError- und Offline-Behandlung.
- `node tests/worksheet_local_storage.test.mjs`: echter Headless-Chrome-Test mit Reload, nicht-intrusivem Entwurfs-Banner, exakter Wiederherstellung ohne Reroll, Speichern/Umbenennen/Duplizieren/Löschen und Print-Ausschluss.
