# Klasse 4 – Zahlenstrahl bis Million

Stand 29.10.2026. Teilnachweis M3/4 1.1/1 ergänzt im bestehenden optionalen `orientierung_entdecken_k4`: `numberLineMillion` in `orientationMillionReasoning.ts`. Echter Zahlenstrahl mit zehn gleichen Abschnitten, variablen Bereichen innerhalb 0–1.000.000 und Schrittweiten 100/1.000/10.000/100.000. Kinder bestimmen Schrittweite/Pfeilzahl, zählen zwei Schritte vorwärts/rückwärts mit Zwischenwerten und begründen. Kein neuer Standard-Chip.

Materialwrapper `OrientationMillionReasoningBlock.tsx` nutzt bestehenden gemeinsamen Renderer mit Einzelhöhenmessung; die übrigen Varianten bleiben erhalten. Dispatcherzuordnung nur für diesen Typ ergänzt. Schülergrafik enthält Endbeschriftungen und Ablesepfeil, keine Zielzahl.

Prüfung: Fachtest 2.592 Aufgaben, acht Varianten; Schrittweiten, Zahlenraum, alle Ziel-/Zwischenzahlen sowie tatsächliche Tickabstände und Pfeilposition geprüft. Typprüfung und gezieltes Lint bestanden. Vier normale UI-Modi, fünf A4-Fälle mit allen Orientierungs-Chips bestanden (`output/math/k4-orientierung/results.json`). `check_math_numberline4_bw.mjs`: sechs AB-I-Aufgaben, beide Ansichten/S/W, A4 und Aufgabenerhalt bestanden. Zwei betroffene PDF-Seiten visuell geprüft, vollständige Endbeschriftungen einschließlich 1.000.000, freie Schülerfelder und lesbare Lösungen (`scratch/lehrplan-ab-roadmap/k4_zahlenstrahl/bw/review-manifest.json`).

Grenzen: ausgewählte Schrittweiten, keine beliebigen Zwischenabstände und kein physischer Ausdruck. Teiler-/Vielfachbeziehungen aus 1.1/1 bleiben offen. Frühere unveränderte Belege übernommen. Nächster Einstieg: reale große Anzahlen schätzen/bestimmen und freie Wahl der Berechnungsart.

Was du manuell tun musst: für die Implementierung nichts.
