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

## Deutsch Klasse 1: Silben und Lautzuordnung (TASK-023)
- LehrplanPLUS-Bezug: Sprechen und Zuhören (Phonologische Bewusstheit) und Schriftspracherwerb Klasse 1/2 (Silben schwingen, Laut-Buchstaben-Zuordnung)
- Wortschatz-Integrität: Eindeutige Silbenzerlegung und konsistente Anlaute für den Grundwortschatz `DEUTSCH_WORTLISTE_KLASSE_1`; jedes Wort besitzt gültigen Artikel und geprüfte Vokale/Silben
- Aufgabengeneratoren:
  - `generateSilbenboegenTask`: Rhythmische Silbenanalyse, Ausbalancierung nach 1-, 2- und 3-Silbern, getrennte Lösung mit Mittelpunkt (` · `) und genaue Silbenzählung
  - `generateAnlauteTask`: Gezielte Hör- und Lautschulung mit 4 distinkten Optionen (1 Ziel-Anlaut, 3 Distraktoren), Ausschluss von Zufalls-Dubletten
- SSR-Prüfung: Schüler- und Lösungsblätter fehlerfrei in Farbe und Schwarz-Weiß (`isBwMode`), vollständige Entkopplung von externen Webfonts
- Testabdeckung: `tests/deutsch1_silben.test.cjs`.

## Deutsch Klasse 1: Abschreibtexte rendern (TASK-024)
- LehrplanPLUS-Bezug: Texte verfassen und Sprache untersuchen Klasse 1/2 (Richtiges Abschreiben, Wortgrenzen, Satzzeichen, Schreibmotorik)
- Renderer `AbschreibUebungSection`:
  - Vorlagensätze in Silbenschrift (zweifarbig rot/blau im Farbmodus bzw. fett/normal im S/W-Modus) ohne Box-Clipping (`break-words`)
  - Nahtlose Anbindung der `GrundschulLineatur` mit konfigurierbarer Jahrgangsstufe (1–4) und optionalen Zusatzzeilen (`extraZeilen`) für Kinder mit größerer Schrift
  - Vollständige Unterstützung von Umlauten (ä, ö, ü, ß) und langen Sätzen
  - Strikte Trennung von Schüleransicht (leere Schreibzeilen) und Lösungsansicht (grüne Musterbeschriftung auf der Grundlinie)
- Testabdeckung: `tests/deutsch_abschreiben.test.cjs`.

## Deutsch Klasse 2: Silbentrennung und Rechtschreibung (TASK-025)
- LehrplanPLUS-Bezug: Sprache und Sprachgebrauch untersuchen Klasse 2 (Sprechsilben als Trennhilfe, Wortbausteine und Wortstamm, Groß- und Kleinschreibung)
- Silbentrennung (`generateSilbentrennung2Task`): Trennung nach Sprechsilben am Zeilenende mit `-`, geprüfte mehrsilbige Nomen/Verben/Adjektive, Lösungstext mit Zeilenumbruchmarkierung
- Wortbausteine (`generateWortbausteine2Task`): Morphologische Zerlegung und Synthese (Vorsilben vor-, um-, an-, ab-, ein-; Nachsilben -ig, -lich, -en) mit exakter Invarianz `vorsilbe + stamm + nachsilbe = ergebnis`
- Groß-/Kleinschreibung (`generateGrossKleinschreibung2Task`): Didaktische Fehlersätze mit systematischer Korrektur von Satzanfängen und Nomen in Lineatur 2
- Lineatur & SSR: Automatische Einbindung der `GrundschulLineatur` (Klasse 2, Höhe 30px); fehlerfreies SSR-Rendering in Farbe und Schwarz-Weiß ohne Schrift-Spoiling
- Testabdeckung: `tests/deutsch2_rechtschreibung.test.cjs` und `tests/deutsch2_morph_silben.test.cjs`.
