# Klasse 3 – Netzformen systematisch ordnen

Stand 29.10.2026. Fortsetzung M3/4 2.2/3. Bestehende Variante `createCuboidNets` in `geometry3Reasoning.ts` erstellt zwei Quadernetze, ordnete bisher aber keine Sammlung nach Deckungsgleichheit. Renderer unverändert.

AB-III-Auftrag erweitert: zwei Netze desselben nicht würfelförmigen Quaders Q1/Q2 und zwei verschiedene Würfelnetze W1/W2 zeichnen und prüfen. Zu jedem Netz eine gedrehte Kopie abpausen. Sammlung zuerst nach Körperart, dann nach deckungsgleicher Netzform ordnen und durch Aufeinanderlegen prüfen. Drehen/Wenden des gesamten Netzes erlaubt, Umlegen einzelner Flächen ausgeschlossen. Gruppen mit dem Begriff deckungsgleich beschreiben und mit einem anderen Kind vergleichen; erklären, warum verschiedene Netze denselben Körper ergeben können. Kariertes Papier und Pauspapier ausdrücklich genannt.

Lösung: vier Gruppen mit je Original und Kopie. W1/W2 unterscheiden sich durch gegenüberliegende beziehungsweise versetzte Anhänge; Q1/Q2 durch Deckel am selben beziehungsweise an verschiedenen Streifenrechtecken. Gleiche Körperform bedeutet keine Deckungsgleichheit des Netzes. Beschränkter Nachweis mit zwei Formen je Körperart; keine vollständige Enumeration aller Würfel-/Quadernetze.

Endgültiger Stand bestanden: `node tests/math_geometry3_reasoning.test.cjs` (2.592 Einträge, 14 Varianten). Beide Würfelnetze unabhängig über räumliche Faltorientierungen geprüft; Nichtdeckungsgleichheit der Würfelnetze und gerasterten Quadernetze unter allen acht Dreh-/Spiegeltransformationen mit Translationsnormalisierung geprüft. Gedrehte/gespiegelte Kopien bleiben in ihrer Klasse; bestehende Flächen-/Kanten-/Nichtüberlappungsprüfungen erhalten. Typprüfung und gezieltes Generator-Lint bestanden.

Normaler UI-Lauf `check_math_demand_flow.mjs --geometry3`: vier AB-Modi mit sechs Untersuchungsaufgaben, Chip-/Ansichts-/Themenwechsel bestanden. Fünf A4-Mengenfälle 1/6/12/18/24 in Schüler-/Lösungsansicht bestanden (`output/math/k3-geometrie/results.json`). Erster Layoutversuch war zu lang; endgültigen Auftrag und Lösung verdichtet, Zeichenraum auf 144 px angepasst. Zusatzpapier trägt die Netzsammlung.

Frischer S/W-Lauf `check_math_geometry3_bw.mjs`: 18 gemischte Aufgaben vollständig, Schüler/Lösung jeweils 14 A4-Seiten. Seite 7 beider PDFs unter `scratch/lehrplan-ab-roadmap/k3_geometrie/bw/` gerendert und visuell geprüft: vollständiger Text, Netzgrafik, Antwort-/Zeichenraum und Lösung ohne Überlauf. Übrige unveränderte Seiten nicht erneut visuell abgenommen. Kein physischer Ausdruck; tatsächliche Zeichnungen, Faltprüfung und Austausch bleiben Unterrichtsbeobachtung. Kein breiter Mathelauf, keine Gesamtfreigabe.

Nächster Einstieg: freie Strecken-/Flächenzeichnungen M3/4 2.2/5 und ausdrückliche Symmetriebegriffe 2.3/2 im vorhandenen Bestand prüfen. Weitere Restbefunde bleiben offen.

Was du manuell tun musst: für die Implementierung nichts. Im Unterricht kariertes Papier, Pauspapier und Zeichengeräte bereitstellen.
