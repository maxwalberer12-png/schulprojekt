# Englisch

- Lokale Generatoren & Verträge: `lib/generators/englisch/` (en-GB Matching, Sätze, Reading, Mini-Dialoge, Teacher Listening, Suchsel & Kreuzworträtsel).
- Darstellung: `components/englisch/` (inkl. `ClassroomSpeechPlayer` für `en-GB`-Hörverstehen).
- Themenkatalog: `lib/curriculum/englisch/englisch.ts` (Klassen 3 & 4, `School` / `Animals` / `In Town` u. a.).
- Gemeinsame A4-/Platz-/Qualitätsregeln: `faecher/README.md`, `ARBEITSBLATT_QUALITAET.md`.

Stand: TASK-043 bis TASK-052 sowie Phase 4/5 (Vorleser `en-GB`, gemeinsame DOM-gemessene A4-Pipeline, `.docx`-Export und Offline-Vorschau) geprüft. Keine vollständige Spracherwerbs- oder Hörverstehens-Studioaudio-Freigabe.

## TASK-043 – Englisch 3/4 und kuratierter Wortschatz
- Offiziellen Fachlehrplan Englisch 3/4 zweistündig live gelesen: E3/4 1.1 Leseverstehen/Schreiben, 1.2 sprachliche Mittel, 3 Wortschatzstrategien, 4.1 Tiere und 4.2 Schule. Die Jahresaufteilung und 16 ausgewählte Wörter sind Produktentscheidungen, keine Vollabdeckung oder vollständige amtliche Wortliste. Hörverstehen/Sprechen werden nicht durch Matching ersetzt.
- Expliziter en-GB-Vertrag mit getrennten Matching-Aufgaben/-Lösungen, stabilen Wort-IDs und Kriterien. Acht Schulwörter und acht Tiere; unabhängiges manuell geprüftes Übersetzungslexikon im Test, keine automatische Übersetzung. British „rubber“ im Schulkontext = Radiergummi zusätzlich live im Cambridge English–German Dictionary geprüft; andere Bedeutungen sind hier nicht gemeint. „rabbit“ = Kaninchen, nicht Hase; „pen“ hier Kugelschreiber, nicht beliebiger Stift.
- Task-Test, Typecheck und Diff-Check bestanden. Noch keine Generator-/UI-Freigabe. Nächster Einstieg TASK-044.

## TASK-044 – deterministisches Vocabulary-Matching
- Zwei kuratierte Themen, Klasse 3 mit vier und Klasse 4 mit sechs eindeutigen Paaren je Übung; 1–6 Übungen, stabile präfixerhaltende Seeds/IDs, getrennte vollständige Lösung. Rechtes Bedeutungsangebot ist eine Derangement-Permutation, keine gleiche Indexreihenfolge.
- 1200 deterministische Testblätter, unabhängiges Übersetzungsorakel, negative verfälschte Lösung und Mengen-/Themen-/Klassenränder geprüft; Typecheck grün. Gemeinsame kleine RNG-/Shuffle-/Mengenhilfe als notwendige Erweiterung unter `lib/generators/localRandom.ts`, nicht zwei konkurrierende Generatorpipelines. Renderer/UI folgen separat.

## TASK-045 – Matching-Darstellung
- Native HTML-/S/W-Darstellung mit en-GB-Wortmarkierung, getrenntem Bedeutungsangebot, mindestens 34 px hohem Antwortfeld und vollständiger Buchstaben-/Bedeutungslösung nach IDs. Schülerausgabe unabhängig vom Lösungsschlüssel; keine externen Bilder oder Fonts.
- SSR-Matrix beider Klassen/Themen und Mengen 1/6 grün, 16 isolierte echte Browser-/PDF-Fälle mit 24 A4-Seiten unabhängig geprüft. Kontaktübersicht angesehen, Antworten/Schreibfelder lesbar. Bestehenden isolierten Prüfer um fachneutrales Exercise-Attribut erweitert; das ist keine normale App-/Gesamtblattfreigabe. Typecheck grün.

## TASK-046 – Suchsel-Engine
- Begrenzte deterministische Platzierung mit expliziten erlaubten Richtungen, identischen Kreuzungsbuchstaben und getrennten Lösungskoordinaten. 4–20 quadratische Zellen, 1–20 Wörter; jede Wortlänge muss passen. Bis 15000 Suchknoten/40 Füllversuche, klare Budget-/Mengenfehler statt Teilrätsel.
- Gemeinsamer neuer Rätselvertrag als notwendige Erweiterung: NFC/Großschreibung, Deutsch behält Ä/Ö/Ü, ß wird explizit SS; en-GB nur A–Z, Satz-/Sonderzeichen und normalisierte Dubletten werden abgewiesen. Vollständiger Scan verhindert zusätzliche erlaubte Fundorte (rückwärts palindromische Pfade gelten als derselbe Zellsatz).
- 80 unabhängig gescannte englische/deutsche Seed-Fälle einschließlich Äpfel/Käse/Öl/Züge/Fuß, jede Koordinate und Richtung sowie manipulierte Lösungen/Unlösbarkeit/Budget geprüft. Typecheck grün. Keine UI-/Print-Freigabe vor TASK-049–051.

## TASK-047 – verbundenes Kreuzworträtsel
- Deterministischer Backtracking-Suchlauf (6000 Knoten, explizite Obergrenze), identische Kreuzungen nur zwischen verschiedenen Richtungen, freie Vor-/Nachfelder und keine unzulässigen parallelen Nachbarn. Zeilenweise Startnummern, geteilte Nummer bei gemeinsamem Anfang, getrennte vollständige Hinweis-/Antwort-IDs. Dieselbe dokumentierte Umlaut-/ß-Normalisierung wie Suchsel.
- 80 unabhängige vollständige Zeilen-/Spalten-Scans prüfen sämtliche tatsächlichen Runs, Nummern, Koordinaten und Zusammenhang; deutsche schwierige Wörter und alle acht englischen Tierwörter enthalten. Dubletten/leere Hinweise/disjunkte Wörter und Budgetgrenze geprüft; Typecheck grün.
- Grenzen ehrlich: kein mathematisch vollständiger Unlösbarkeitsbeweis. Die zunächst als Positivfixture angenommene Sechsermenge CAT/DOG/HORSE/BIRD/FISH/DUCK fand auch mit größerem Budget keine Lösung; sie bleibt als ausdrücklich begrenzter Fehlerfall erhalten. Die Achtwortmenge mit RABBIT/MOUSE liefert dagegen unabhängig vollständig geprüfte zusammenhängende Gitter. Keine Wörter werden still entfernt, kein Teilrätsel ausgegeben; UI verwendet später überprüfte Wortmengen.

## TASK-048 – koordinatengetreue Rätseldarstellung
- Lokale quadratische SVG-Zellen (32 px, bei >14 Feldern 28 px), nummerierte Schreibfelder, vollständige zweispaltige Hinweise und Sprachkennzeichnung. Suchsel zeigt ausschließlich die geprüften Zellkoordinaten mit zusätzlichem schwarzem Innenrahmen; Kreuzwortbuchstaben werden ausschließlich aus vollständigen ID-/Koordinatenlösungen aufgebaut. Schülerausgabe bleibt unverändert bei gelöschtem Lösungsschlüssel, kein Farbsignal allein und keine externen Ressourcen.
- 16 isolierte reale PDF-Fälle (beide Sprachen, Suchsel/Kreuzwort, 12×12/20×20 und beide Ansichten) unabhängig geprüft, maximale deutsche PDFs groß angesehen; Ä/Ö/Ü und SS sichtbar, keine abgeschnittenen Gitter. SSR prüft jede tatsächliche Markierung und jeden Lösungsbuchstaben. Typecheck grün; diese isolierten Clue-Fixtures sind noch keine normale App-Abnahme.
- Notwendiger Integrationsfix mit eigener vorher roter Regression: PEN steckt in PENCIL; die Suchsel-Engine priorisiert jetzt vorhandene passende Überlappungen statt ein zweites PEN zu erzeugen. Zusätzlich 20 Schulwort-Seeds mit vollständigem unabhängigem Scan bestanden. Neue diskriminierte Rätsel-Taskverträge liegen gemeinsam neben den Engines.

## TASK-049 – echte lokale Fach-/Themenauswahl
- Englisch ist auf Klasse 3/4 mit School/Animals begrenzt; Matching/Suchsel/Kreuzwort wählbar. Deutsch behält sämtliche alten Themen und ergänzt ab Klasse 2 Natur-/Alltagsrätsel sowie ab 3 Umlaute/ß. Eigene deutsche Hinweislexika, englische Hinweise nutzen das unabhängig geprüfte Übersetzungslexikon. Brauchbare Defaults: drei Matchingübungen oder ein Rätsel, Mengen 1–6; klare Fehler statt Teilrätsel. Keine Lernendendaten oder automatische Übersetzung.
- Rein lokaler, explizit typverzweigter Adapter vor Bild-/Serverpfad, gemeinsame bestehende Cache-/Live-Mengenlogik. Notwendige Erweiterung: Adapter und eigener Offline-Browserprüfer. Vorher roter realer UI-Mengenfall deckte fehlendes Englisch-Opt-in am Live-Gate auf; repariert. Vorläufiger ehrlicher Generierungsstatus, gemeinsame Vorschau erst TASK-050.
- Tatsächliche hydratisierte App offline: 31 einzelne/gemischte Fach-/Klassen-/Themen-/Typauswahlen, 93 Mengenstände (1→6→2), null Generierungs-/Bild-API-Anfragen und keine Runtime-Ausnahme. Englische Klassenliste exakt 3/4, Rückwechsel zu altem Deutsch/Mathe bestanden. Unit-Routing, Generator-Settings, HSU-/Deutsch-Regression und Typecheck grün. Zahlen behaupten keine vollständige Fachabdeckung.

## TASK-050 – gemeinsame Sprach-/Rätselvorschau
- Vorläufigen Generierungsstatus ersetzt: Matching/Suchsel/Kreuzwort durch denselben Dispatcher und dieselbe gemessene A4-/Lösungs-/Fortsetzungspipeline wie bestehende Fächer. Drei explizite Typen, ein validierter unknown[]-Übergang mit tatsächlichen Shape-Guards statt any-Kaskade; fehlerhafte Payloads werden abgewiesen. Individuelle Exercise-IDs treiben Messhöhen, keine geschätzten Dreierspalten für Rätsel.
- Notwendiger gemeinsamer Scope: Hook/Layoutprädikat/Dispatcher und Client-Prop-Grenze. AST-Prüfung führt genau die normale JSX-Mengenexpression aus (1/6/2), tatsächlicher Preview-Hook erhält alle sechs Items/Lösungen trotz globalem Drei-Standard. Alter Deutsch-AST-Test erhielt ausschließlich optionale Kontextparameter für die erweiterte Expression; seine bisherigen Assertions und Erwartungen bleiben unverändert.
- Tatsächliche gemeinsame Vorschau erneut offline über 31 Einzelauswahlen/Mischungen und 93 Mengenstände, keine Generierungs-/Bild-API-Anfrage. Alle unterstützten Typen/Klassen/Themen und beide SSR-Ansichten, unbekannte Shapes, HSU-/Mathe-/Deutsch-Regressionen, Generator-Settings, echte Workspace-Geometrie-/PDF-Checks und Typecheck bestanden. Vorhandene rohe SSR-styled-jsx-Warnungen im alten Mathetest sind keine Browserfehler. Vollständige physische Sprach-/Rätselmatrix folgt TASK-051.

## TASK-051 – normale UI und physische PDF-Abnahme
- Vollständiger frischer Normal-UI-Lauf: 31 einzelne/gemischte Fach-/Klassen-/Themen-/Typauswahlen × Mengen 1/6 × Schüler/Lösung/beide = 186 PDF-Exporte, 1112 physische A4-Seiten. Überfüllung sperrt den Einblattdruck; Mehrblatt erhält sämtliche Übungen. Alle unterstützten englischen Klassen3/4 und deutschen Rätselthemen enthalten; keine Generierungs-/Bild-API-Anfrage oder Runtime-Ausnahme.
- Physische unabhängige PDF-Prüfung: 1008 Gitter, 159040 tatsächlich aus PDF-Zellbereichen gelesene Buchstabenfelder, 6240 tatsächliche S/W-Lösungsmarkierungen, 560 vollständig übersetzungsgeprüfte Matchingantworten und 3360 Hinweisprüfungen. Richtungen/Wortvorkommen werden neu aus gedruckten Gittern gescannt; Kreuzwortantworten gegen getrenntes manuelles Hinweislexikon geprüft. Startnummern, quadratische Zellflächen, leere Schülerfelder, sämtliche Seitenformate/Seitenzahlen/Fußzeilen/Ränder und neutrale Raster bestanden. Echte PDF-Mutation entfernt einen Lösungsring und wird vom unveränderten Positivprüfer abgewiesen.
- Notwendiger Produktfix nach rotem physischem Test: neutral gezeichnete Rätsel-SVGs vom allgemeinen grayscale-Filter ausgenommen, damit Buchstaben als suchbarer Vektortext statt unsichtbarer Textschicht hinter einem Rasterbild erhalten bleiben. Palette bleibt vollständig neutral; andere SVGs bleiben unverändert. Versuch einer separaten OCR-Hilfe wurde verworfen und nicht ausgeliefert. Pixel-Ringprüfung toleriert ausschließlich die schmale physische Strichzone statt eine einzige rundungsabhängige Pixelzeile.
- Große reale Umlaute-/SS-Suchsel- und englische Kreuzwortlösungsseiten angesehen: vollständige Felder, Hinweise und Fußzeilen, kein sichtbarer Beschnitt. 20×20-Enginegrenze separat bereits TASK-048 geprüft; normale UI nutzt bewusst kleinere 10/12-/14er Gitter. Wiederholungslauf exit0, Typecheck und relevante Regressionen grün. Unabhängiges Abschlussreview ohne Blocker; nichtblockierender Hinweis zu möglichen künftig doppelten Übersetzungen betrifft den derzeit eindeutigen Wortschatz nicht.
- Belege: `scratch/englisch-raetsel-a4/{results,latest-attempt,independent-pdf-check,physical-solution-check}.json`, PDFs/PNG und `scratch/language-negative-mark/`. Keine vollständige Lehrplanabdeckung, kein physischer Papierdrucker-Test. Nächster Einstieg TASK-052.


### Aufgaben pro Zeile je Aufgabentyp (10.11.2026)
Explizites Auto und unabhängige Raster für wiederholbare Einzelaufgaben; gemeinsame Quellen, zusammenhängende Texte und maßhaltige Messaufträge bleiben mit erklärtem Hinweis geschützt. Einstellungen laufen durch Themenmix, Seitenentwürfe, Fortsetzungen, Parser, Vorschau und Druck. Geprüfter Stand und nächster Einstieg: [Abschluss und Grenzen](../../scratch/row-density/completion.md), Tests `tests/worksheet_row_density.test.cjs` und `.mjs`. Keine fachliche Gesamtfreigabe; neue Formate gegen die Dichte- und DOM-Prüfung prüfen.

## Phase 4 – Ausbau en-GB-Wortschatzpakete & MOSS-Objektstil (17.12.2026)
- `lib/curriculum/englisch/englisch.ts` von 2 auf **7 kuratierte en-GB-Themen (56 eindeutige Wortpaare)** für Klasse 3/4 erweitert: neben `school` und `animals` neu `colours_numbers` (Colours), `family_body` (Family & Body), `food_drinks` (Food & Drinks), `clothes_weather` (Clothes & Weather inkl. britisch `trousers`/`jumper`) und `hobbies` (Hobbies & Free Time inkl. `football`).
- `lib/generators/englisch/vocabularyMatching.ts` mit themenbezogenen Titeln für alle 7 Themen erweitert; alle 7 Wortsets lösen Suchsel (10×10/12×12) und verbundene 14×14-Kreuzworträtsel deterministisch über alle geprüften Seeds.
- `english_matching`, `raetsel_suchsel` und `raetsel_kreuzwort` im MOSS-Image-`Objektstil` (`lib/mathe/grade1IllustrationCatalog.ts`) registriert.
- Geprüft: `tsc --noEmit`, `tests/grade1_illustrated_styles.test.cjs --check-assets`, sämtliche bestehenden `tests/englisch_*.test.cjs` & `tests/raetsel_*.test.cjs` (inkl. aktualisiertem 56-Wort-Orakel in `englisch_curriculum.test.cjs` und 71-Szenarien-Matrix in `englisch_raetsel_print.test.cjs`) sowie echter Headless-Chrome-PDF-Test `tests/english_all_topics_pdf.test.mjs` über K3/K4 und alle 3 Aufgabentypen (4 A4-PDFs, 100 % geladene MOSS-Illustrationen, 0 Konsolenfehler, PNG-Sichtprüfung ohne Beschnitt). Weiterhin keine vollständige amtliche Wortliste und kein physischer Papierdrucker-Test. Nächster Einstieg: Produktions-Build & Gesamtabnahme auf `feature/ki-helfer`.

## Phase B – Englisch Vollausbau: 12 en-GB-Themen (96 Wörter) + Satz- & Leseverständnis (18.12.2026)
- `lib/curriculum/englisch/englisch.ts` von 7 auf **12 kuratierte en-GB-Themen (96 eindeutige Wortpaare)** erweitert: neu `numbers_time`, `days_seasons`, `at_home`, `in_town` und `festivals` (alle 12 Wortsets kompatibel mit Matching, Suchsel 10×10/12×12 und verbundenem 14×14-Kreuzworträtsel).
- Zwei neue Satz- und Leseverständnis-Formate nach LehrplanPLUS E3/4 1.1 ergänzt (`lib/generators/englisch/sentencesReading.ts` + `components/englisch/EnglishSentencesReadingSection.tsx`):
  - **`english_sentences`** (*Sätze vervollständigen* mit Word Bank, 34-px-Schreiblinien und deutschen Hilfewörtern)
  - **`english_reading`** (*Leseverständnis* mit kurzem en-GB-Lesetext und True/False-Ankreuztabelle)
- Beide Formate in `localTaskContract.ts`, `localLanguageGenerator.ts`, `LocalLanguageTaskDispatcher.tsx` und `grade1IllustrationCatalog.ts` (MOSS-Objektstil) verdrahtet.
- Geprüft: `tsc --noEmit`, `englisch_curriculum.test.cjs` (96-Paar-Orakel), `englisch_matching.test.cjs`, `englisch_raetsel_ui.test.cjs`, `englisch_raetsel_preview.test.cjs`, `englisch_raetsel_print.test.cjs` (159 Szenarien) sowie Chrome-PDF-Test `tests/english_all_topics_pdf.test.mjs` inkl. `english-k3-at-home-sentences` & `english-k4-festivals-reading` (PNG-Sichtprüfung ohne Beschnitt, 0 Konsolenfehler). Nächster Einstieg: Phase C (Deutsch Vollausbau).

### Pro-Karte-Differenzierung & einheitliche MOSS-Karten (18.12.2026)
- Englisch nutzt jetzt dieselben visuellen Aufgabenkarten mit MOSS-Illustrationen, Mengen-Stepper und Pro-Karte-Niveau-Wähler (`Alle / AB I / AB II / AB III`) wie Deutsch und Mathe (`SubjectTaskTypeCards.tsx`).
- In `EnglishSentencesSection.tsx` blendet `AB III (Profi)` automatisch die deutschen Übersetzungshilfen `(Küche)` aus und zeigt einen S/W-tauglichen Differenzierungs-Badge im Arbeitsblatt-Kopf.


## Phase 4 – Mini-Dialoge & Teacher-Listening (18.12.2026)

- Zwei en-GB-Formate für Klasse 3/4 in allen 12 Themen: `english_dialogue` (Sprechblasen-Lückendialog mit Word Bank) und `english_listening` (Hörverstehen A/B/C; Lehrkraft liest vor).
- Generator: `lib/generators/englisch/dialogueListening.ts`; Komponenten `EnglishDialogueSection` / `EnglishListeningSection` in `components/englisch/EnglishSentencesReadingSection.tsx`.
- Schülerblatt enthält **kein** Hörskript; das *Teacher Read-Aloud Script* steht nur auf der Lösungsseite.
- Geprüft: `tsc`, `englisch_raetsel_preview/ui/print/curriculum/matching_render` und Chrome-PDF (`english_all_topics_pdf.test.mjs` inkl. Dialog- und Listening-Fall).
- Offen: keine echten Audiodateien; die Hörtexte sind Vorlesetexte für die Lehrkraft.

### Mini-Dialoge über Seitenumbrüche (18.12.2026)

Die gemeinsame Wortliste bleibt auf jeder Fortsetzungsseite sichtbar, auch bei gespeicherten Arbeitsblättern, die sie nur in der ersten Aufgabe enthalten. Ein Regressionstest erzwingt den Umbruch und prüft Wortliste, leere Schülerfelder und Zuordnung der Lösungen. Typprüfung und sechs Englisch-A4-PDF-Szenarien im Browser bestanden, darunter Mini-Dialoge und Hörverstehen. Die Fortsetzung wurde im Regressionstest mit simulierten DOM-Maßen geprüft.

### Sechs unterschiedliche Dialoge und Hörtexte je Thema (18.12.2026)

Je zwei neue Mini-Dialoge und Hörtexte pro Thema ergeben 48 neue Vorlagen über alle zwölf Themen. Bei jeder wählbaren Menge von eins bis sechs bleiben die Aufgaben desselben Typs innerhalb eines Blatts verschieden. Der Generierungstest deckt 864 Kombinationen aus Thema, Klasse, Menge und Startwert ab und prüft unter anderem die Wortlisten, die Lösungszuordnung und getrennte Hörskripte.

Die Wortliste wird bei Mengenänderungen aus den sichtbaren Dialogen aktualisiert und auf Fortsetzungsseiten als gemeinsame Angabe weitergegeben. Mengenwechsel- und Umbruchtests prüfen die unveränderte Aufgaben-/Lösungszuordnung. Typprüfung und sechs Chrome-PDF-Fälle bestanden. Der Browser prüfte alle sechs Aufgaben bei School und In Town sowie alle sechs Wörter auf beiden Dialogseiten. Die gerenderte Fortsetzungsseite wurde zusätzlich visuell geprüft.

Nächster Einstieg ist bei Bedarf die Variation über mehrere Blätter zum selben Thema. Ein Blatt mit sechs Aufgaben verwendet alle sechs Vorlagen des jeweiligen Typs.
