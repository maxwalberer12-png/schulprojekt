# Klasse 1 – Flächenhandlungen und Formenvergleich

Stand 29.10.2026. Fortsetzung des Lehrplanabgleichs M1/2 2.1/4 und 2.2/1–4 im bestehenden optionalen `formen_entdecken`. Offizielle Quelle erneut gezielt geprüft: https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/mathematik .

Vier neue Varianten in `geometryReasoning.ts`: `sortPlaneShapes` (vorgegebenes/eigenes Sortieren und Benennen), `planeActions` (Vorstellen, Falten, Zerlegen, Drehen, Zusammenfügen, Ergebnisvergleich), `planeBodyRelations` (ebene Formen und Körperflächen, Fachbegriffe), `quadrilateralFamily` (Viereck–Rechteck–Quadrat, Winkelprüfung, Gruppen und Gegenbeispiele). Materialkarten und Modelle sind ausdrücklich bereitzustellen. Vorlesen, Skizzen und mündliche Erklärungen erlaubt. Individuelle Lösungen mit Kriterien statt erfundener Materialergebnisse. Bestehender Renderer unverändert; `action` nutzt bereits geprüfte Einzelhöhenmessung und Schreibraum.

Gezielte Prüfungen bestanden: `math_geometry_reasoning.test.cjs` 4.800 Aufgaben, jetzt 15 Varianten einschließlich bestehender unabhängiger Weg-/Musterprüfungen, neuer Auftrags-/Kriterienassertions und S/W-Rendering. `npx tsc --noEmit`, gezieltes ESLint bestanden. Normaler Formen-UI-Weg in allen vier AB-Modi einschließlich Themenwechsel und Auswahl bestanden. Fünf A4-Fälle mit 1/6/12/18/24 Aufgaben, jeweils Schüler/Lösung und vollständigem Aufgabenerhalt: `output/math/k1-formen-handeln/results.json`.

S/W-Drucklauf `scripts/check_math_forms1_hands_on_bw.mjs`: 24 gemischte Aufgaben mit allen vier neuen Varianten, je zwölf A4-Seiten Schüler/Lösung, DOM-Grenzen und Aufgabenerhalt bestanden. PDFs und PNGs unter `scratch/lehrplan-ab-roadmap/k1_formen_handeln/bw/`. Seiten 1–8 beider PDFs visuell geprüft; alle vier neuen Varianten sind darin enthalten, vollständige Aufträge/Kriterien und ausreichender Bearbeitungsraum ohne Abschneiden. Verbleibende Seiten enthalten Wiederholungen dieser Varianten und sind nicht visuell neu abgenommen.

Übernommen: frühere Raum-/Formenbelege, K2-Körper-/Symmetriebelege und gemeinsamer Mathelauf 70/70 vor den beiden K1-Handlungsergänzungen. Keine Wiederholung unveränderter breiter Prüfungen. Grenzen: tatsächliche Materialhandlungen, Fachsprache und Benennungsroutine individuell beobachten; kein physischer Ausdruck, keine Gesamtfreigabe.

Anschließend M1/2 2.3/1 und /3 sowie 2.4/1 ergänzt/geprüft: siehe [Symmetrie/Muster](k1-symmetrie-muster.md). Der gemeinsame Druckbeleg wurde dabei neu erzeugt (jetzt je 13 Seiten); obige Seitenangaben beschreiben den ersten Lauf.

Was du manuell tun musst: für die Implementierung nichts. Im Unterricht Formenkarten, quadratisches Papier sowie Würfel-, Quader- und Zylindermodelle bereitstellen.

