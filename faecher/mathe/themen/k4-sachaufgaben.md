# Klasse 4 – mehrschrittige Sachaufgaben

Stand 28.10.2026. Vorhandene vier Szenarien `generateSachaufgabenK4Task` in `grade34Generator.ts` und Darstellung über `SachaufgabeStructuredCard` gezielt geprüft; Routinen unverändert. Optional ergänzt: `sachaufgaben_entdecken_k4`, `wordProblem4Reasoning.ts`, vorhandener `MathReasoningBlock` mit Einzelvermessung.

AB I: Ausflugskosten aus Eintritt je Kind und gemeinsamem Buspreis; Fahrt, Fußweg und Viertelstundenpause als Zeitkette. AB II: volle Packungen und tatsächliche Gesamtkosten vergleichen; fehlende Erwachsenenpreise durch zwei mögliche Ergänzungen nachweisen; Divisionsrest als zusätzliche Fahrgäste deuten und Mindestbuszahl begründen. AB III: alle exakten Picknick-Packungspläne samt Kosten und allen günstigsten Plänen suchen; eigene zweischrittige Geschichte mit vollständigen Angaben, Einheiten und begründeter Rechenreihenfolge verfassen. Lösung nennt Kriterien für zulässige Alternativen.

Belege: `tests/math_word_problem4_reasoning.test.cjs` 2.592 Aufgaben, sieben Varianten, 100 Seeds/vier Modi plus Randwerte. Centrechnungen, Zeitkette, Mindestpackungen/-busse, fehlende Angabe, vollständige Planungssuche und optimale Kosten unabhängig geprüft. Farbe/S/W, freie Schülerfelder, Mengen und Isolation bestanden. Gezieltes ESLint und Typprüfung bestanden. UI `--stories4` in vier Modi mit allen drei AB-II-Varianten bestanden. Fünf A4-Fälle unter `output/math/k4-sachaufgaben/results.json` bestanden.

Alle 16 neuen UI-PDF-Abschnitte und sechs S/W-Seiten vollständig visuell geprüft. Einzahl „1 Stift“ korrigiert, Fach-/UI-/S/W-Prüfungen danach bestanden; frische Seiten erneut geprüft. Manifeste unter `scratch/lehrplan-ab-roadmap/k4_sachaufgaben/ui/` und `bw/`. S/W-Helfer `scripts/check_math_word_problem4_bw.mjs`. Vollständige Lösungen, Rechen-/Schreibraum und freie Schülerfelder ohne Abschneiden.

Abschluss dieses Fortsetzungsumfangs: Alle elf vorhandenen Klasse-4-Themen bieten jetzt einen expliziten Untersuchungsbaustein. Zehn neue Bausteine nach Orientierung ergänzt, je 2.592 Aufgaben. Insgesamt 50 neue A4-Mengenfälle und je vier UI-Modi pro Thema bestanden; sämtliche neuen UI-/S/W-Seiten geprüft. Gemeinsamer Mathe-Lauf 69/69 einschließlich Typprüfung bestanden; anschließende reine Grammatikänderung zusätzlich gezielt und mit Typprüfung geprüft. Mengenprüfung: 174 Thema-Typ-Paare, 7.380 Blätter/90.952 Einträge, 3.172 Paginationprüfungen.

Grenzen: Stichproben, kein physischer Ausdruck und keine Gesamtlehrplanabnahme. Packungsvergleich AB II beschränkt sich ausdrücklich auf reine A-/B-Einkäufe; AB III untersucht Mischkäufe ohne Überschuss. Freie Geschichten nach Kriterien, keine automatische Bewertung von Schülerantworten. Frühere unveränderte Belege übernommen. Kein Commit/PR beauftragt oder erstellt.

Nächster Einstieg: fachlicher Kompetenzabgleich über die einzelnen Themen hinaus anhand `MATHE_FERTIGSTELLUNG.md`, zunächst nur dessen offenen Klasse-4-Abschnitt gezielt suchen. Die dokumentierten Grenzen der Themenbelege übernehmen: insbesondere Orientierung ohne neuen Zahlenstrahl, Größen ohne allgemeine Messabnahme, Kreisdiagramme mit vier Vierteln und Raumansichten aus Bauplänen. Vor neuen Änderungen konkrete Kompetenzlücken belegen; keine erneuten breiten Tests ohne neue Änderung. Das ist eine nächste Prüfeinheit, keine bestehende Gesamtfreigabe.

Was du manuell tun musst: nichts.
