# Rechenkästchen pro Teilaufgabe

Stand 28.10.2026. Zusatzfunktion für bestehende Mathematikblätter, keine Änderung der Generatoraufgaben.

## Bedienung

In der Vorschau „Rechenkästchen hinzufügen“ öffnen. Nur geeignete Teilaufgaben werden angeboten. Je Teilaufgabe: ohne Raster, klein (4 Zeilen), mittel (8), groß (12) oder eigene Anzahl 0–40. „Für diesen Block“ übernimmt die Größe nur für geeignete Teilaufgaben; 0/Entfernen entfernt das Raster. Eigene Zeilen können direkt im Zahlenfeld geändert werden.

Freie Rechen-/Sachaufgaben und ausgewählte arithmetische Untersuchungsvarianten sind über eine ausdrückliche Positivliste zugelassen. Keine zusätzlichen Raster bei bestehenden schriftlichen Rechenrastern, Geometrie, Uhr-/Diagrammablesen oder sonstigen reinen Zuordnungs-/Zeichenaufgaben. Unbekannte Typen/Varianten erhalten zunächst keine Option. Auswahlregeln in `lib/mathWorkGrid.ts`; kein allgemeines Titel-Schlagwortmatching.

Raster direkt unter der gewählten Teilaufgabe, volle verfügbare Breite in vollständigen 5-mm-Spalten; SVG-Linien funktionieren auch ohne gedruckte Hintergründe. Auf dem Lösungsblatt keine Zusatzraster. Aktivierte Blöcke werden untereinander dargestellt. Aufgabe und Raster werden als Einheit vermessen/umgebrochen. Überhohe Einzelaufgaben blockieren den Druck mit Hinweis auf Verkleinern des Rasters; kein Abschneiden oder stilles Verkleinern.

Unveränderte Aufgaben behalten beim Aktualisieren ihre Kästchen. Zuordnung anhand Aufgabenposition und Inhaltsidentität verhindert Übertragung auf ersetzte Aufgaben. Komplett neu generieren beziehungsweise Fach-/Klassen-/Themenwechsel setzt sie zurück. Einstellungen gelten im aktuellen Vorschauzustand und werden ins PDF gerendert; kein neuer dauerhafter Speicher eingeführt.

## Dateien

- Daten/Zulassung: `lib/mathWorkGrid.ts`, optionale Metadaten in `types/tools.ts`.
- UI/Raster: `components/mathe/MathWorkGridPanel.tsx`, `MathWorkGrid.tsx`.
- Integration: `useArbeitsblattPreview.tsx`, `ArbeitsblattPreview.tsx`, `MathTaskDispatcher.tsx`.
- A4-Zuordnung: `mathWorksheetPagination.ts` (Zeilenmetadaten und Position bei Split/Merge erhalten, Einzelvermessung und maßhaltige Raster).

## Prüfbelege

- `node tests/math_work_grid.test.cjs`: Zulassung/Ausschlüsse einschließlich gemischtem Block, Grenzen, Raster nur unter b), 5-mm-SVG, kein Lösungsraster, einspaltige Darstellung, maßhaltige Aufgaben, mehrseitige Mengen-/Zeilen-/Lösungszuordnung bestanden.
- `node scripts/check_math_work_grid.mjs`: normaler UI-Generierungsweg; drei Sachaufgaben, Raster nur b), eigene Zeilen, Sammelübernahme und Einzelüberschreibung, Entfernen, schmale Vorschau, S/W, Aufgabenerhalt, Druckblockade bei 40 Zeilen und Wiederherstellung, Aktualisieren versus komplett neu, Geometrie ohne Bedienelemente bestanden. `scratch/math-work-grid/results.json`.
- Schüler-/Lösungs-PDFs mit zusammen sechs A4-Seiten vollständig visuell geprüft. 4/12/4 Rasterzeilen auf Schülerseiten, keine Raster auf Lösungsseiten, lesbare Linien und vollständige Inhalte ohne Abschneiden. `scratch/math-work-grid/review-manifest.json`.
- `python scripts/check_math_work_grid_pdf.py`: Rasterabstand unabhängig im gerenderten PDF gemessen, innerhalb 0,1 mm von 5 mm; A4-Format bestätigt. `scratch/math-work-grid/pdf-scale.json`. DOM-Prüfung kontrolliert zusätzlich exakte CSS-Abstände und volle Spalten bei geänderter Vorschaugröße.
- `npm run qa:math`: 70/70 einschließlich Typprüfung bestanden. Neue Dateien gezielt ohne ESLint-Befund; bestehende Warnungen im Vorschauhook nicht geändert.

Grenzen: repräsentativer Browser-/PDF-Test, kein physischer Papierausdruck und keine Prüfung jedes zugelassenen Aufgabentyps in jeder möglichen Kombination. Fachliche frühere Prüfbelege bleiben unverändert. Generatormengen und Thema-Typ-Paare unverändert.

Nächster Einstieg: fachlicher Kompetenzabgleich laut `AB_STATUS.md`; Zulassung zusätzlicher Kästchentypen nur bei konkretem didaktischem Bedarf erweitern. Bei Layoutänderungen den fokussierten Raster-Browsertest wiederholen.

Was du manuell tun musst: nichts. Für die Nutzung den neuen Bereich in der Vorschau öffnen.
