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
