# Sachunterricht / HSU

- Gemeinsamer Generierungsweg: `app/api/generate/route.ts`, nach Fach suchen.
- Konfiguration gezielt mit `rg -n 'Sachunterricht|HSU|Heimat' app lib` finden.
- Typisierter lokaler Vertrag: `lib/curriculum/sachunterricht/hsu.ts`; Generatoren/Renderer folgen sequenziell. Keine UI-/Fachgesamtfreigabe.
- Neue lokale Logik unter `lib/generators/sachunterricht/`, eigene Darstellung unter `components/sachunterricht/` anlegen.
- Gemeinsame A4-/Platz-/Qualitätsregeln: `faecher/README.md`, `ARBEITSBLATT_QUALITAET.md`.

## TASK-033 – Kompetenzrahmen und Aufgabenvertrag
- Offizielle LehrplanPLUS-Fachlehrpläne HSU 1/2 und 3/4 live gelesen: sechs Lernbereiche mit Referenzen für beide Doppeljahrgänge. Typisierte, unterscheidbare Verträge für Zuordnung, Beschriftung, Quiz und Zeitstrahl mit zugeordneten Lösungseinträgen, Kriterien und Quellen; keine Lernendendaten.
- Themenkatalog ist bewusst ein kleiner Produktumfang: äußere Körperteile, Pflanzenorgane, Tiere/Pflanzen ordnen, Naturquiz und eine ausdrücklich erfundene Ortsgeschichte. Klassenverteilung ist Produktentscheidung, kein Nachweis vollständiger amtlicher Kompetenzen. Äußere Körperteile sind in 3/4 Wiederholung; eine Modell-Zeitleiste ersetzt keine reale Regionalgeschichte aus HSU3/4 4.1. Bereiche 1/5/6 sind im Rahmen dokumentiert, nicht als fertige Aufgaben implementiert.
- `node tests/hsu_curriculum.test.cjs`, TypeScript `--noEmit` und Diff-Check bestanden: alle sechs Bereiche, beide Quellenbänder, Themen/Klassen/Typen sowie Mengen- und Klassenrandfälle. Generatoren und UI noch nicht angebunden. Nächster Einstieg TASK-034.

## TASK-034 – lokale Zuordnungen Klasse 1/2
- Deterministischer lokaler Generator, keine Netzwerk-/Kostenabhängigkeit: 16 eindeutige Tier-/Pflanzenwörter, vier Wörter je Klasse-1-Block bzw. sechs in Klasse 2. Stabile Aufgaben-/Eintrags-IDs, explizite getrennte Kategorien und vollständiger zugeordneter Lösungsschlüssel. Anzahl 1–6; unbekanntes Thema und fachfremde Klasse werden abgewiesen. Keine Lernendendaten.
- Unabhängiges testeigenes Klassifikationslexikon prüft 600 deterministische Blätter, den gesamten Wortbestand, Mengen/IDs, Dubletten innerhalb jedes Blocks, Wiederholbarkeit und prefixstabile Mengenänderung. Verfälschte/fehlende Lösungen scheitern. Typecheck und Diff-Check bestanden. Die eigenständigen Übungsblöcke dürfen Wörter erneut aufgreifen; keine behauptete Gesamtblatt-Dublettenfreiheit oder automatische Bewertung freier Kategorien.
- Keine UI-/Rendererfreigabe; nächster Einstieg TASK-035.

## TASK-035 – Zuordnungsrenderer
- Semantische Tabelle, 16-px-Systemschrift, mindestens 34-px-Antwortflächen, vollständige Eintrags-IDs. Schüler-Markup ist unabhängig vom gesamten Lösungsschlüssel; Lösungen werden über IDs statt Listenposition zugeordnet, mit Text und Fettdruck statt Farbe allein. Leere Ausgabe bleibt leer; fehlende Musterlösung wird nicht erfunden.
- SSR-Matrix Klassen 1/2, Mengen 1/3/6, Farbe/S/W und beide Ansichten; vollständige Wörter/IDs, Antwortfelder und absichtlich umgeordnete/entfernte Lösungen geprüft. Zusätzlicher wiederverwendbarer isolierter Browserprüfer `scripts/check_hsu_renderer.mjs` nötig für reale Layoutbelege: `node tests/hsu_zuordnung_render.test.cjs --browser` erzeugt 24 PDFs mit insgesamt 32 A4-Seiten. DOM-Breiten/Einzelhöhen, unabhängig extrahierte Wörter und pixelneutrale S/W-Ausgabe geprüft; Kontaktbogen angesehen.
- Typecheck/Diff-Check bestanden. Belege ignoriert unter `scratch/hsu-035/`. Isolierte Rendererprüfung ist ausdrücklich keine normale UI-/Gesamtblattabnahme; diese bleiben TASK-041/042. Nächster Einstieg TASK-036.

## TASK-036 – Beschriftungsdaten Klasse 1–4
- Getrennte beschriftbare Körper-/Blütenpflanzenmodelle mit lokalen 700×360-Koordinaten, stabilen Ziel-/Aufgaben-IDs und vollständig zugeordneten Lösungen. Jüngere Klassen bekommen vier Körperbegriffe, ältere sechs; Pflanzenmodell vier Organe. Begriffs-/Klassenwahl ist Produktentscheidung, nicht Schwierigkeit nach Wortlänge oder vollständige Anatomie/Botanik. Vereinfachte äußere Körperteile in 3/4 sind Wiederholung.
- Kompetenzbezug der live gelesenen offiziellen Seiten: HSU1/2 2.1 (mein Körper), 3.1 (Bau und Aufgaben der Pflanzenorgane); keine private Gesundheitsinformation. Erlaubte Alternativen wie Sprossachse/Stängel ausdrücklich als Kriterien, Sachwissen nicht mit identischer Handschrift verwechseln. Gefährliche Versuche oder reale Personendaten gibt es nicht.
- `node tests/hsu_beschriftung.test.cjs`: 720 deterministische Blätter über vier Klassen, zwei Themen, 30 Seeds und Mengen 1/3/6. Unabhängige Sollbegriffe, eindeutige Zielpunkte/Wortspeicher, begrenzte Koordinaten, stabile IDs, exakte zugeordnete Lösungen, manipulierte/fehlende Schlüssel geprüft. Typecheck/Diff-Check bestanden. Grafische Plausibilität und tatsächliche Führungslinien folgen TASK-037; noch keine UI-Freigabe.

## TASK-037 – lokale SVG-Beschriftung
- Eigene lokale Vektormodelle für Körper/Blütenpflanze, neutrale Konturen und unterscheidbare Füllungen, 194×36-px-Schreibfelder, 16/17-px-Nummern/Lösungen und Wortspeicher. Vollständige SVG-Titel/Alternativtexte und eindeutige IDs. Führungssegmente werden paarweise unabhängig auf Kreuzungen geprüft; Fußmarkierung trifft den gezeichneten Fußendpunkt. Schüler-Markup verrät keine konkrete Zuordnung und bleibt bei entfernten Lösungen identisch.
- SSR über vier Klassen, beide Modelle, Mengen 1/3/6, Farbe/S/W und beide Ansichten. Lösungen per Ziel-ID statt Listenindex, umsortierte Lösungen bleiben identisch; alle Zielgruppen und Lösungsmarken gezählt. `node tests/hsu_beschriftung_render.test.cjs --browser`: 32 isolierte reale Rendererfälle, 48 A4-PDF-Seiten, vollständige Wortbanktexte, DOM-Geometrie und S/W-Pixel unabhängig geprüft. Kontaktbogen beider Modelle und Ansichten angesehen; keine sichtbaren Überlappungen oder abgeschnittenen Labels in diesen Fällen.
- Typecheck/Diff-Check bestanden. Belege `scratch/hsu-037/`; noch keine normale UI-/Gesamtblattfreigabe. Nächster Einstieg TASK-038.
