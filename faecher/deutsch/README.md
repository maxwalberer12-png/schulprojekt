# Deutsch

- Generatoren/Wortlisten: `lib/generators/deutsch/`, nach Klasse getrennt.
- Darstellung: `components/deutsch/`.
- Themen: `lib/curriculum/deutsch/deutsch.ts`.
- API-Einstieg: `app/api/generate/route.ts`, nur Deutsch-Zweig lesen.
- Gemeinsames A4 und Qualität: `faecher/README.md`, `ARBEITSBLATT_QUALITAET.md`.

Stand: TASK-022 im unten dokumentierten Komponenten-Umfang geprüft. Spätere Deutsch-Tasks und vorhandene Entwürfe sind dadurch nicht abgenommen.

## Grundschul-Lineaturen 1–4 (TASK-022, Abnahme 03.11.2026)
- Offizielle Quellen live geprüft: [Deutsch 1/2, D1/2 3.1](https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/deutsch) (lesbares, sicheres Schreiben, Abstände, geeignete Schreibwerkzeuge) und [Deutsch 3/4, D3/4 3.1](https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/deutsch) (gleichmäßige persönliche Handschrift, zweckgerechte Schriftgröße und Gestaltung). Die Klassen-Zuordnung und folgenden Maße sind **Produktentscheidungen**, keine jährlichen Lehrplanpflichten und keine Zusicherung genormter Heftlineaturen.
- Bestehende Props bleiben erhalten: `jahrgangsstufe: 1 | 2 | 3 | 4`, optionale numerische `height`, `showHouse`, `dotted`, `isBwMode`, getrennte Vorlage/Lösung; keine zusätzlichen Typen, Bibliotheken oder Schriftdateien erforderlich.

| Typ / Standardzuordnung | Mindest-Zeilenhöhe bei 100 % | Hilfslinien / Grundlinie (y in px) | Gedruckte Beispielschrift |
|---|---|---|---|
| 1 / Klasse 1 | 48 px ≈ 12,70 mm | 1 / 16 / **32** / 47; Dach–Mittelband–Keller annähernd gleich groß | 29 px |
| 2 / Klasse 2 | 30 px ≈ 7,94 mm | 1 / 10 / **20** / 29; drei Schreibbänder | 18 px |
| 3 / Klasse 3 | 22 px ≈ 5,82 mm | obere Begrenzung 2 / **Grundlinie 16**; 6 px freier Unterlängenraum | 16 px |
| 4 / Klasse 4 | 24 px ≈ 6,35 mm | nur **Grundlinie 17**; 7 px freier Unterlängenraum | 17 px |

- Größen beziehen sich auf die gesamte Zeile, nicht ausschließlich auf die Mittelbandhöhe. Umrechnung mit 96 CSS-px/Zoll, Ausdruck ohne zusätzliche Skalierung. Für größere Handschrift `height` erhöhen und genügend Zeilen im aufrufenden Renderer vorsehen; keine automatische Verkleinerung. Kleine/negative Höhen werden bei allen Typen auf das Minimum angehoben, `NaN`/Unendlich verwenden den Standard.
- Haus nur bei Typ 1/2, explizit abschaltbar; Kellerkontur vollständig innerhalb der SVG. Grundlinie immer durchgezogen und kräftiger, Hilfslinien optional gestrichelt. S/W-Füllungen und Konturen sind wirklich neutral (RGB-Kanäle gleich); Hilfslinien `#555555`, Grundlinie `#111111`, Linienkontrast auf Weiß mindestens 3:1. Die Unterscheidung benötigt keine Farbe.
- Vorlagen-/Lösungstext liegt alphabetisch auf der Grundlinie, ohne gestreckte Glyphen oder pauschales `textLength`. Verkleinerte Beispielschrift für Typ 1/2 hält normale Kleinbuchstaben im Mittelband. System-/lokale Fallbackschriften, kein Font-Download. Leere Zeilen bleiben leer, reine Lösungstexte erscheinen nicht auf Schülerzeilen.
- TDD-Belege: neue Regressionen scheiterten vor den Korrekturen an Unterlängenraum (3/4), ungültiger Höhe, S/W-Neutralität, abgeschnittener Kellerkontur und im echten Browser an Kleinbuchstaben außerhalb des Mittelbands.
- `node tests/deutsch_lineatur.test.cjs`: explizite Linienanzahl/-positionen 4/4/2/1, durchgezogene Grundlinien, gestrichelte Hilfslinien, Hauskonturen/-Abwahl, Mindest-/Zusatzhöhen, ungültige Höhen, neutrale S/W-Farben und Kontrast, freie Schülerzeilen, genaue Vorlagen-/Lösungstrennung und unverzerrte Text-SVGs.
- `node tests/deutsch_lineatur.test.cjs --browser`: isolierte reale React-Komponentenausgabe in Chrome; 48 Zeilen in Bildschirm- und Druckmedium (Farbe/S/W × Vorlage/Lösung × vier Typen × zwei Textzeilen plus eine freie Zeile). Reale Glyphenmetriken für Ober-/Mittel-/Unterlängen, Umlaute und `Frühlingsspaziergang`; keine nachgeladene Ressource. Frisches PDF mit vier physischen A4-Seiten unabhängig mit pypdf/PDFium geprüft und alle Seiten als Kontaktbogen angesehen: Texte vollständig, keine sichtbaren Überlappungen/abgeschnittenen Konturen, S/W-Pixel neutral. Chrome legt Vorlagentext mit Füllung und Kontur als zwei deckungsgleiche Textoperationen ab; die PDF-Textextraktion enthält dort doppelte Zeichenfolgen, nicht doppelte sichtbare Zeilen.
- Belege außerhalb des Repos: `C:/Users/maxwa/AppData/Local/hermes/cache/scratch/task022-lineatur/` (`lineaturen.pdf`, `measurements.json`, `independent-pdf-check.json`, `pdf-contact-sheet.png`, `page-1.png` bis `page-4.png`).
- Grenzen / nächster Einstieg: keine Gesamtfreigabe für Schriftarten auf allen Betriebssystemen, beliebig lange Texte oder vollständige Generatorblätter. Zeilenaufteilung/zusätzlicher Schreibraum in TASK-024, normaler UI-Weg in TASK-030, vollständige Deutsch-A4-Abnahme in TASK-031. Sequenziell als Nächstes TASK-023; diese Einheit startet ihn nicht.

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
