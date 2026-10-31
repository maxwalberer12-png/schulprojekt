# Klasse 3 – Körperfachsprache und eigene Modelle

Stand 29.10.2026. Gezielte Fortsetzung M3/4 2.2/1–2 anhand des vorhandenen offiziellen Quellenextrakts `scratch/lehrplan-abgleich/m34-source.json`: rechte Winkel bei Flächen-/Körperformen beschreiben sowie Würfel und andere Quader einschließlich Kanten-/Flächenmodellen vergleichen. Bisherige Steckbriefe und Linienpaare erfüllten den praktischen Modellvergleich nicht.

Neue AB-II-Variante `compareBodyModels` im bestehenden optionalen Chip `geometrie_entdecken_k3`, Generator `geometry3Reasoning.ts`. Zu zweit denselben nicht würfelförmigen Quader als Kantenmodell (Trinkhalme/Knete) und geschlossenes Flächenmodell (Papier) planen, bauen und prüfen. Generierte Kantenlängen 3–4, 5–6 und 7–8 cm; Material, Zusatzpapier und Werkzeuge ausdrücklich genannt. Anschließend beide Modellarten eines Würfels bauen, Gemeinsamkeiten und Unterschiede erläutern und Würfel als besonderen Quader begründen. Ecke/Kante/Fläche zeigen, parallele Kanten und Flächen sowie rechte Winkel am Modell prüfen, Vorzüge und Grenzen beider Modellarten besprechen und Fehler verbessern. Freihandskizze eines Körpers ergänzend; kein pauschaler Nachweis des freien Zeichnens aller Strecken/Flächenformen M3/4 2.2/5.

Lösung nennt 8 Ecken, 12 Kanten, 6 Flächen, je vier Stücke pro Quaderkantenlänge und drei Paare passender Rechtecke; Würfel mit zwölf gleich langen Kanten und sechs deckungsgleichen Quadraten. Verbindungszugaben/Klebelaschen zusätzlich einplanen. Offene Flächen des Kantenmodells von geschlossenen Papierflächen unterscheiden. Schrägbild ist kein Beweis eines rechten Winkels. Renderer überspringt für den neuen Materialtyp die bisherige Standardgrafik und nutzt vorhandenen Antwort-/Zeichenraum.

Bestanden am endgültigen Stand:

- `node tests/math_geometry3_reasoning.test.cjs`: 2.592 Einträge, 14 Varianten, 100 Seeds/vier Modi und Randwerte. Ecken/Kanten unabhängig aus Quaderkoordinaten hergeleitet, vier Kanten je Länge geprüft, Würfelvergleich, Handlungsaufträge, Antwortzuordnung und Schüler-/Lösungstrennung geprüft. Bestehende Falt-/Dreh-/Spiegel-/Musterprüfungen übernommen und bestanden.
- `npx tsc --noEmit`, gezieltes ESLint für Generator und Renderer.
- `node scripts/check_math_demand_flow.mjs --geometry3`: vier AB-Modi, Chip-/Ansichts-/Themenwechsel bestanden. Prüfablauf wählt nun sechs Untersuchungsaufgaben über das reguläre Mengenfeld, damit die fünfte AB-II-Variante tatsächlich enthalten ist; neuer Variantennachweis im UI-Prüffall ergänzt.
- Fünf A4-Mengenfälle 1/6/12/18/24 mit Schüler-/Lösungsansicht bestanden (`output/math/k3-geometrie/results.json`).
- `node scripts/check_math_geometry3_bw.mjs`: 18 gemischte Aufgaben vollständig, Schüler/Lösung jeweils 14 A4-Seiten, DOM-Grenzen bestanden. Frische PDFs unter `scratch/lehrplan-ab-roadmap/k3_geometrie/bw/`; geänderte Seite 12 beider PDFs gerendert und visuell geprüft (`review_1.png`): vollständiger Auftrag und Lösung, lesbare Felder/Zeichenraum, kein Abschneiden oder Überlappen.

Grenzen: praktische Modellqualität, Gespräche und Handskizzen bleiben Unterrichtsbeobachtung. Keine anderen Körperfamilien, kein physischer Ausdruck, unveränderte PDF-Seiten nicht erneut visuell abgenommen, kein neuer breiter Mathelauf und keine Gesamtfreigabe.

Nächster Einstieg: verschiedene Würfel-/Quadernetze systematisch ordnen, einschließlich deckungsgleicher Netze (M3/4 2.2/3). Weitere Restbefunde unverändert offen.

Was du manuell tun musst: für die Implementierung nichts. Im Unterricht die im Auftrag genannten Baumaterialien bereitstellen.
