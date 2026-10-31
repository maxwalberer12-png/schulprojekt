# Klasse 4 – Ansichten und Drehungen

Stand 28.10.2026. Gezielter AB-I–III-Abgleich. Bisheriger Körper-Chip verwendet Steckbriefe aus `generateGeometrieKoerperTask` (`klasse2Generator.ts`), dargestellt durch `KoerperCard` (`GeometrieItems.tsx`). Ansichten und Drehuntersuchungen fehlten. Standard-Chip unverändert.

Optional ergänzt: `raum_entdecken_k4`, Generator `space4Reasoning.ts`, Materialrenderer `Space4ReasoningBlock.tsx` auf Basis des vorhandenen `MathReasoningBlock`. Feste 2×2-Gitter mit eindeutiger Orientierung hinten/vorn/rechts beziehungsweise Drehzentrum M; Markierungen bleiben in S/W eindeutig.

- AB I: Vorderansicht und rechte Seitenansicht durch maximale Höhe je Blicklinie unterscheiden, besetzte Felder der Draufsicht zählen und Verdeckung erklären; Vierteldrehung im Uhrzeigersinn im Zielgitter eintragen.
- AB II: gleiche Vorderansicht verschiedener Gebäude begründet prüfen, fehlende Tiefeninformation erklären; behauptete 90°-Symmetrie widerlegen und passende Drehwinkel unter 360° bestimmen.
- AB III: alle 2×2-Baupläne mit Höhe 0/1 zu vorgegebener Vorderansicht suchen; alle Muster mit vorgegebener Zahl markierter Felder und 180°-Symmetrie suchen, einschließlich unmöglicher ungerader Anzahlen und leerem/vollständigem Muster. Vollständigkeitsbegründungen ausdrücklich verlangt.

Prüfbelege:

- `tests/math_space4_reasoning.test.cjs`: 2.592 Aufgaben, 100 Seeds/vier Modi plus Randwerte; sechs Varianten. Projektionen unabhängig berechnet, Drehung über Koordinaten geprüft, alle 16 Baupläne/Muster unabhängig durchsucht. Zielmarkierung erscheint nur auf Lösungsseite; Farbe/S/W, Mengen, Standard-Chip, Klassen-/Themenisolation bestanden.
- Typprüfung, gezieltes ESLint des Generators/Renderers bestanden.
- `scripts/check_math_demand_flow.mjs --space4`: vier UI-Modi, beide AB-II-Varianten, eigener Chip, Ansichts-/Themenwechsel bestanden. `scratch/lehrplan-ab-roadmap/k4_raum/ui/result.json`.
- A4-Katalog `QA_REPORT_DIR=output/math/k4-raum`: fünf Fälle 1/6/12/18/24, beide Chips, tatsächliche DOM-Grenzen und Aufgabenerhalt bestanden.
- Alle 22 neuen Abschnitte der acht UI-PDFs und zehn S/W-Seiten vollständig gerendert und visuell geprüft: eindeutige Blickrichtungen, fester Mittelpunkt, leeres Schülerzielgitter, Zeichen-/Begründungsraum und vollständige Lösungen ohne Abschneiden. Manifeste unter `scratch/lehrplan-ab-roadmap/k4_raum/ui/` und `bw/`; S/W-Helfer `scripts/check_math_space4_bw.mjs`.

Grenzen: Stichproben, kein physischer Ausdruck, keine Gesamtlehrplanabnahme. Ansichten als Höhen-/Belegungsangaben aus beschriftetem Bauplan; keine neue perspektivische Würfelgrafik und kein allgemeiner 3D-Renderer. Viertel-/Halbdrehungen am festen 2×2-Muster; andere Drehzentren nicht abgenommen. Frühere Belege übernommen.

Nächster Einstieg: Klasse 4 Größen, zuerst `k4_groessen_laengen` (Chips `laengen_komma_k4`, `laengen_umrechnen_k4`, `rechnen_laengen_k4`). Zuordnung in `universalMathGenerator.ts` gezielt verfolgen. Danach Gewichte/Bruchteile, Hohlmaße, Daten und Sachaufgaben.

Was du manuell tun musst: nichts.
