# Deutsch

- Generatoren/Wortlisten: `lib/generators/deutsch/`, nach Klasse getrennt.
- Darstellung: `components/deutsch/`.
- Themen: `lib/curriculum/deutsch/deutsch.ts`.
- API-Einstieg: `app/api/generate/route.ts`, nur Deutsch-Zweig lesen.
- Gemeinsames A4 und Qualität: `faecher/README.md`, `ARBEITSBLATT_QUALITAET.md`.

Stand: Block 3 Bearbeitung gestartet. Lineatur und fachdidaktische Komponenten werden systematisch getestet.

## Grundschul-Lineaturen 1–4 (TASK-022)
- LehrplanPLUS-Bezug: Schriftspracherwerb und Schreibmotorik Klassen 1 bis 4
- Lineatursysteme:
  - Lineatur 1 (Klasse 1): 4-Linien-System mit Dach, Wohnzimmer, Keller (1:1:1, je 16px bei Mindesthöhe 48px / ca. 12.7 mm) und Orientierungshäuschen.
  - Lineatur 2 (Klasse 2): 4-Linien-System mit 30px Höhe und Orientierungshäuschen.
  - Lineatur 3 (Klasse 3): 2-Linien-System (Grundlinie + obere Begrenzung, 22px Höhe) ohne Haus für freieres Schreiben.
  - Lineatur 4 (Klasse 4): Klassische 1-Linien-Schreiblinie (24px Höhe) ohne Haus.
- Druck- und Farbmodi: Vollständige S/W-Unterstützung (`isBwMode`) mit kontrastreichen Graustufen; keine externen Schriftarten (Google Fonts o.ä.) eingebunden; Vorlagen- und Lösungsanzeige direkt auf der Grundlinie (`dominantBaseline="alphabetic"`).
- Testabdeckung: `tests/deutsch_lineatur.test.cjs`.
