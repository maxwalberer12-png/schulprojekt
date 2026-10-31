# Klasse 3 – freie Zeichnungen und Symmetriebegriffe

Stand 29.10.2026. M3/4 2.2/5 und 2.3/2 gegen den [offiziellen Fachlehrplan](https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/3/mathematik) geprüft. Vorhandene Rechteck-/Kreisaufträge und Spiegelungen bleiben übernommen; nur `geometry3Reasoning.ts` und dessen Fachtest geändert, Renderer unverändert.

`lineRelations` ergänzt auf unliniertem Zusatzpapier freie Skizzen von Strecke, Rechteck und Kreis ohne Zeichengeräte, anschließend genaue Zeichnungen mit Lineal, Geodreieck und Zirkel. Variable Streckenlänge 3–5 cm, Rechteckbreite 6–8 cm, Kreisradius 2–3 cm. Endpunkte, rechte Winkel und Mittelpunkt markieren; Formeigenschaften vergleichen, zu zweit prüfen und korrigieren. Lösung unterscheidet erkennbare Freihandformen von maßgenauen Zeichnungen. Die Maße beziehen sich auf eigenes Zusatzpapier, nicht auf die skalierte Druckgrafik.

`extendBand` verlangt ausdrücklich die Begriffe Symmetrieachse, deckungsgleich und achsensymmetrisch, Beschreibung von Dreieck und Spiegelbild sowie Spiegel- oder Abpaus-/Faltprüfung der eingezeichneten Achse. Kriterienlösung erklärt Deckung, gleiche Abstände und entgegengesetzte Orientierung. Die Aussage gilt jeweils für den Zweierbaustein; nicht jede lokale Achse ist Achse des gesamten endlichen Bandes. Weitere Figuren nicht pauschal abgenommen.

Bestanden: `node tests/math_geometry3_reasoning.test.cjs` (2.592 Einträge, 14 Varianten; neue Maße-/Auftrags-/Begriffsassertions und bisherige geometrische Prüfungen), `npx tsc --noEmit`, gezieltes Generator-Lint. Normaler UI-Weg `check_math_demand_flow.mjs --geometry3`: vier AB-Modi, manuelle Mengenwahl, Ansichts-/Chip-/Themenwechsel. `QA_REPORT_DIR=output/math/k3-geometrie node scripts/check_math_a4_catalog.mjs`: fünf Mengenfälle 1/6/12/18/24 bestanden, Schüler und Lösung.

Frischer S/W-Lauf `check_math_geometry3_bw.mjs`: 18 gemischte Einträge vollständig, Schüler/Lösung jeweils 16 A4-Seiten. Geänderte Seiten 5, 7 und 16 beider PDFs unter `scratch/lehrplan-ab-roadmap/k3_geometrie/bw/` gerendert und visuell geprüft: vollständige Aufträge, Grafiken, Antwort-/Zeichenräume und Kriterien ohne Überlauf. Unveränderte Seiten und frühere Belege übernommen. Kein breiter Mathelauf, kein physischer Ausdruck, keine Gesamtfreigabe. Tatsächliche Zeichengenauigkeit und Handlungen bleiben Unterrichtsbeobachtung.

Nächster Einstieg: M3/4 2.5/1 – Körper durch eigenes Bauen mit Einheitswürfeln vergleichen; Bestand zuerst gezielt prüfen. Weitere dokumentierte Restbefunde bleiben offen.

Was du manuell tun musst: für die Implementierung nichts. Im Unterricht unliniertes Zusatzpapier, Lineal, Geodreieck, Zirkel sowie Spiegel oder Pauspapier bereitstellen.
