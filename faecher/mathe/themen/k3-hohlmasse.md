# Klasse 3 – Hohlmaße

Stand 27.10.2026. Gezielter AB-I–III-Abgleich für `k3_groessen_hohlmasse`; keine Gesamtlehrplanabnahme.

## Befund und Ergänzung

`generateMessbecherAblesenTask` in `lib/generators/mathe/klasse3Generator.ts:1695` und `MessbecherAblesenCard` / `MeasuringCupSVG` in `components/mathe/items/Klasse34Items.tsx` gezielt geprüft: fünf beschriftete 200-ml-Schritte, Ablesen und Ergänzen bis 1 l sind schlüssig. Bestehende Routine unverändert übernommen. Übertragung von Litern in ml, Skalenbegründung, Fehlerprüfung und vollständige Suche fehlten.

Optionaler Chip `hohlmasse_entdecken_k3`, Generator `lib/generators/mathe/volume3Reasoning.ts`, vorhandener `MathReasoningBlock` mit Einzelvermessung. Standard bleibt ausschließlich `messbecher_ablesen`.

- AB I: gemischte l/ml-Angaben in ml übertragen; bis 1 l ergänzen, einschließlich 0/1.000 ml.
- AB II: Striche von Abständen unterscheiden, Schrittweite und zweiten Strich berechnen und Fehler erklären; gemischte Angaben nach Umrechnung begründet vergleichen.
- AB III: alle Kombinationen ganzer 100-/200-ml-Füllungen suchen, Nullanzahlen und Reihenfolge eindeutig geregelt, Vollständigkeit begründen; zwei eigene gleichmäßige Skalen entwerfen und ungeeignete 300-ml-Schrittweite widerlegen. Alternative richtige Skalen und Suchordnungen ausdrücklich zulässig.

## Prüfbelege

- `node tests/math_volume3_reasoning.test.cjs`: 2.592 Aufgaben (100 Seeds/vier Modi plus Minimal-/Maximalwerte), sechs Varianten, unabhängige vollständige Suche, Umrechnungen, leere Schülerfelder, Farb-/S/W-Render, Mengen und Klassenisolation bestanden.
- `npx tsc --noEmit`: bestanden, nach Abschluss des lokalen Serverstarts wiederholt (erster Versuch kollidierte mit neu erzeugten `.next/types`). Gezieltes ESLint ohne Befund.
- `node scripts/check_math_demand_flow.mjs --volume3`: alle vier Modi, eigener Chip, beide AB-II-Varianten, Ansichts-/Themenwechsel bestanden. Beleg `scratch/lehrplan-ab-roadmap/k3_hohlmasse/ui/result.json`.
- `$env:QA_REPORT_DIR='output/math/k3-hohlmasse'; node scripts/check_math_a4_catalog.mjs`: fünf Fälle 1/6/12/18/24 mit beiden Chips, tatsächliche DOM-Grenzen, Aufgabenerhalt und Vorschaugrößen bestanden. Beleg `output/math/k3-hohlmasse/results.json`.
- Alle 14 neuen Abschnitte der acht UI-PDFs vollständig gerendert und visuell geprüft: keine abgeschnittenen Inhalte, passende Antwort-/Begründungsräume, getrennte Lösungen. Sichtbeleg `scratch/lehrplan-ab-roadmap/k3_hohlmasse/ui/review-manifest.json`.
- `node scripts/check_math_volume3_bw.mjs`: sechs gemischte Aufgaben, beide Ansichten und tatsächliche A4-Grenzen bestanden; alle sechs Seiten zweier S/W-PDFs gerendert und visuell geprüft. Belege unter `scratch/lehrplan-ab-roadmap/k3_hohlmasse/bw/`.
- Mengenprüfung: 159 Thema-Typ-Paare, 6.660 Blätter/81.952 Einträge, 2.872 Paginationprüfungen bestanden. `math_demand_areas.test.cjs` ebenfalls bestanden. Ältere unveränderte Fachbelege übernommen, breiten Lauf nicht wiederholt.

Grenzen: Stichproben für den beschriebenen Umfang, kein physischer Papierausdruck und keine Gesamtfreigabe. Neue Skalenaufträge sind Text-/Zeichenaufgaben, keine neue Messbechergrafik. S/W-Audithelfer verwendet im Kopf den Themen-Schlüssel; der normale UI-Weg zeigt den lesbaren Thementitel.

## Nächster Einstieg

Klasse 3 Zeit und Geld: `k3_groessen_zeit` / `k3_groessen_geld`; Funktionen in `klasse3Generator.ts` per `rg -n` suchen. Umrechnungsfaktoren, Tageswechsel, Kommageld und AB I–III gezielt abgleichen. Danach Daten/Sachaufgaben, Klasse 4.

Was du manuell tun musst: nichts.
