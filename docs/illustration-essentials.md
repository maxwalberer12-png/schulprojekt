# Arbeitsblatt-Bibliothek: 32 neue Motive

## Fertiger Umfang

Die lokale App-Bibliothek enthält jetzt 52 Einträge: die bisherigen 20 Motive bleiben erhalten, ergänzt um 16 neue MOSS-Illustrationen und 16 echte SVG-Vektorsymbole.

- Zehn Pfeile: vier Richtungen, zwei Doppelpfeile, zwei Bogenpfeile, Winkelpfeil und gestrichelter Pfeil.
- Sechs Markierungen: Häkchen, Kreuz, Ausrufezeichen, Fragezeichen, Stern und Herz.
- Sechzehn Illustrationen: Schere, Klebestift, Radiergummi, Pinsel, Farbkasten, Lupe, Glühbirne, Sanduhr, Puzzleteil, Sprechblase, Wolke, Sonne, Baum, Haus, Auto und Luftballon.

Kategorien und tatsächliche Anzahlen: Tiere 13, Pflanzen & Natur 5, Essen 2, Schulmaterial 13, Alltag & Dinge 3, Pfeile & Verbindungen 10, Symbole & Markierungen 6.

## Herstellung und Qualität

MOSS lief lokal über den bereits vorhandenen nativen Workflow, sequenziell ohne parallele GPU-Jobs. Alle sechzehn Originale wurden tatsächlich gerendert und mit Prompts, Seeds und Job-IDs protokolliert. Nach vollständigem Rendern wurde der weiße Hintergrund entfernt. Die zwei eingeschlossenen Scherengriff-Löcher wurden separat transparent gesetzt; geschlossene weiße Objektdetails in anderen Motiven bleiben erhalten. Alle 32 finalen Motive wurden am Schachbrett-Kontaktbogen visuell kontrolliert.

Die Pfeile und Zeichen sind geometrisch konstruierte, eigenständige SVGs mit Pfaden, keine MOSS-Generierungen und keine SVG-Hüllen um Rasterbilder. Transparente PNG-Kopien und WebP-Vorschaubilder liegen zusätzlich vor. In farbigen realen PDF-Exporten bleiben SVG-Pfeil und Häkchen vektoriell (keine eingebetteten Rasterbilder). Die vorhandene S/W-Filterung kann Chromium zur Rasterung bringen; deren gedruckte Graustufen sind geprüft.

## Integration

- `lib/illustrationLibrary.ts`: 32 zusätzliche eindeutige Einträge, Suchbegriffe und sieben Kategorien insgesamt.
- `components/WorksheetIllustrationLibrary.tsx`: WebP-Vorschauen für PNG- und SVG-Quellen, passende Bedienhinweise. Platzierungs-/Dreh-/Größenlogik unverändert.
- `public/illustrations/moss/26-...` bis `41-...`: neue PNGs und Vorschaubilder; `essentials-provenance.json` mit bereinigter Herkunft.
- `public/illustrations/symbols/`: 16 SVGs, PNG-Kopien, WebP-Thumbnails und Herkunftsmanifest.

## Tatsächlich ausgeführte Prüfungen

- `node tests/illustration_essentials.test.mjs`: erst erwarteter Fehler bei noch 20 statt 52 Einträgen; abschließend PASS für alle 32 Neuzugänge, Quellidentität, Abmessungen, Alpha, transparente Ecken, Vorschaubilder und echte eigenständige SVGs.
- `node tests/illustration_catalogue_categories.test.cjs`: PASS für 52 eindeutige Einträge, sieben Kategorien, 13 unveränderte Tiermotive und keine alten Szenen.
- `node tests/illustration_library_geometry.test.cjs`: PASS für reale Dateien, Vorschaubilder und druckbare Grenzen.
- `node tests/illustration_single_objects.test.mjs`: PASS für alle bisherigen 20 PNG-Motive; keine Regression an den Bestandsbildern.
- `node tests/illustration_rotation.test.cjs`: PASS.
- `npx tsc --noEmit`: PASS.
- `uv run --with pypdf --with pypdfium2 --with pillow node tests/worksheet_illustration_library.test.mjs`: PASS; alle 52 Einträge tatsächlich einzeln eingefügt und wieder entfernt, alle sieben Filter, Suche, Zeilen-/Seitenzuordnung, echtes Maus-/Touch-Verschieben, Skalieren, Tastatur, Dark/SW sowie physische Schüler-/Lösungs-PDFs.
- `uv run --with pymupdf python tests/illustration_essentials_pdf.py`: PASS für sechs tatsächliche PDF-Exporte (Schere, Pfeil rechts, Häkchen; Farbe und S/W), tatsächliche sichtbare Druckregion und Graustufen; SVG-Exporte in Farbe bleiben vektoriell. Repräsentative PDF-Raster visuell geprüft.
- `node tests/worksheet_illustration_rotation.test.mjs` und `uv run --with pymupdf python tests/illustration_rotation_pdf.py`: PASS für Drehung, Grenzen und echte PDF-Matrizen, Größen und Schüler-/Lösungs-Parität.
- `uv run --with pillow python scripts/package_worksheet_essentials.py`: PASS; 32 Motive, 102 ZIP-Dateien, alle PNGs/WebPs dekodiert, CRC und jede SHA-256-Prüfsumme verifiziert; ZIP-Größe 18847448 Bytes.
- Gezieltes `git diff --check`: Exit 0.

## Belege und Download

`scratch/worksheet-essentials-review/contact-sheet.png` zeigt alle 32 Neuzugänge. `arbeitsblatt-illustrationen-erweiterung.zip` im selben Ordner enthält die transparenten Ausgaben, tatsächlichen weißen MOSS-Originale, editierbare SVGs, Vorschaubilder, Kontaktbogen und Manifeste. UI-/PDF-Belege liegen unter `scratch/illustration-library/`, insbesondere `arrows-category.png`, `essentials-*.pdf` und `essentials-pdf-results.json`.

Die Erweiterung ist lokal in die App eingebunden, nicht auf eine externe Bereitstellung hochgeladen. Die Motive sind Gestaltungsobjekte, keine automatisch geprüften Zähl- oder Messaufgaben. Der existierende Editor speichert freie Bildplatzierungen nicht dauerhaft über das Neuladen des Dokuments.
