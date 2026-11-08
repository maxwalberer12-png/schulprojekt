# Englisch

- Gemeinsamer Generierungsweg: `app/api/generate/route.ts`, nach Fach suchen.
- Konfiguration gezielt mit `rg -n 'Englisch' app lib` finden.
- Noch kein eigener lokaler Generator-/Rendererbestand eingerichtet; keine Fachabnahme behaupten.
- Neue lokale Logik unter `lib/generators/englisch/`, eigene Darstellung unter `components/englisch/` anlegen.
- Gemeinsame A4-/Platz-/Qualitätsregeln: `faecher/README.md`, `ARBEITSBLATT_QUALITAET.md`.

Der aktuelle Umsetzungsschwerpunkt bleibt Mathe. Dieser Index ist kein Nachweis fertiger Fachfunktionen.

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
