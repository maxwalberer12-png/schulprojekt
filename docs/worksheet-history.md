# Rückgängig und Wiederholen

Die beiden Schaltflächen stehen oberhalb der Werkzeuge in der rechten Einstellungsleiste, auch beim noch leeren Arbeitsblatt.

- Rückgängig: Strg+Z (macOS: Cmd+Z).
- Wiederholen: Strg+Umschalt+Z oder Strg+Y (macOS: Cmd+Umschalt+Z).
- In Textfeldern und editierbaren Überschriften bleiben die nativen Text-Undo-Tastenkürzel erhalten. Die Schaltflächen stellen den dokumentweiten Verlauf wieder her.
- Bis zu 50 abgeschlossene Bearbeitungsschritte im geöffneten Editor; kein Speichern des Verlaufs über Neuladen hinaus.
- Neue Änderungen nach Rückgängig verwerfen den noch möglichen Wiederholen-Zweig.

## Erfasste Daten

Formular und Aufgabenauswahl/-anzahl, generierte Aufgaben samt ursprünglichen Zahlen und Generierungscaches, gemerkte Themen, Seitendaten und Seitentitel, Aufgabenüberschriften/-anweisungen, Name/Klasse/Datum, Schriftart, Farbmodus, gemeinsamer Druckmodus, Rechenkästchen-Anpassungen, Objektstile und platzierte Bibliotheksillustrationen einschließlich Position, Größe, Drehung und Löschung. UI-Navigation wie Zoom, Bibliothekssuche und aufgeklappte Menüs gehört nicht zum Dokumentverlauf. Kopieren, Drucken und externe Netzwerkaktionen werden nicht rückgängig gemacht.

Zusammenhängende Eingaben werden nach 600 ms Pause abgeschlossen. Vor dem nächsten Pointer-Schritt wird die vorherige Änderung abgeschlossen; während eines Pointer-Drags wird nicht zwischendurch abgeschlossen, auch nicht bei einer Bewegungspause.

## Implementierung

`lib/worksheetHistory.ts` hält geklonte, begrenzte Daten-Snapshots mit Map-Unterstützung. `components/WorksheetHistory.tsx` registriert bestehende Datenbesitzer, gruppiert Änderungen und stellt Bedienelemente/Tastenkürzel bereit. Dokument, Vorschauoptionen, Grafikstile und Illustrationen behalten ihre bisherigen State-Besitzer. Ein Restore überspringt die automatische Neugenerierung und stellt die gespeicherten Caches statt neuer Zufallszahlen wieder her. Messdaten und Schriftlade-Status werden neu ermittelt, nicht historisiert.

Später montierte Vorschauquellen bekommen einen Ausgangswert in vorhandenen Snapshots und stellen ihren gespeicherten Zustand beim erneuten Mounten wieder her. Verschachtelte Grafikstil-Provider registrieren nicht mehrfach dieselbe Quelle.

## Prüfungen

- `node tests/worksheet_history.test.cjs`: unveränderliche Map-Snapshots, direkte Undo-Möglichkeit, Redo, Verzweigung, Gruppierung, spätere Mounts und Verlaufslimit.
- `node tests/worksheet_undo.test.mjs`: echte Browseraktionen für Name, Schriftart, globale Objektstile, Bild einfügen/ziehen/löschen, Seiten hinzufügen/entfernen, neue Zufallszahlen, Tastenkürzel, gruppierte Texteingaben, Anzahländerungen, mobile Erreichbarkeit und Printausschluss. Vollständiger Undo bis zum leeren Blatt und Redo zurück zum exakt gleichen Dokument inklusive Illustrationen und Schrift.
- Angrenzend: TypeScript, `worksheet_toolbar.test.cjs`, `worksheet_global_header.test.mjs`, `worksheet_side_layout.test.mjs`, `worksheet_text_editing.test.mjs`.

Browser-Belege: `scratch/worksheet-undo/desktop.png` und `mobile.png`.
