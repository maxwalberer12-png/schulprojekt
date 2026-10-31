# Klasse 3 – Parkettierungen und Bandornamente

Stand 29.10.2026. M3/4 2.4/1–2 ergänzt im vorhandenen optionalen Untersuchungsbaustein `geometrie_entdecken_k3`; Standard-Chips unverändert. `geometry3Reasoning.ts`: `createTilings` verlangt zwei verschiedene vollständige Rechteckparkettierungen in zwei Gittern mit Regelbeschreibung und Vergleich; `extendBand` verlangt Dreiecksband fortsetzen, Bausteinachsen markieren/erklären und eine eigene veränderte Regel zeichnen. Material in `Geometry3ReasoningBlock.tsx`; fertige Lösungselemente bleiben auf der Schülerseite verborgen.

Gezielt geprüft: `math_geometry3_reasoning.test.cjs` 2.592 Aufgaben, nun 13 Varianten. Gerenderte Lösungsrechtecke unabhängig in Einheitszellen zerlegt: keine Lücken, Überlappung oder Randüberschreitung. Gerenderte Dreieckspaare auf tatsächliche Spiegelung und Anzahl geprüft. Typprüfung und gezieltes Lint bestanden; vier normale UI-Modi und fünf A4-Fälle 1/6/12/18/24 mit allen Geometrietypen bestanden. S/W-Lauf mit 18 gemischten Aufgaben enthält beide neuen Varianten. Vier Bandseiten einschließlich der darin enthaltenen beiden Parkettierungsseiten visuell geprüft: klare Gitter, freie Felder, Schreibraum und Lösungen ohne Abschneiden. Neue UI-PDFs erzeugt. Belege: `output/math/k3-geometrie/results.json`, `scratch/lehrplan-ab-roadmap/k3_geometrie/bw/review-manifest.json` (Filter „Das Band“).

Grenzen: nur Zweier-Rechtecke und ein Dreiecksband mit eigener Veränderung; kein physischer Ausdruck abgenommen. Frühere andere Variantenbelege übernommen. Nächster Einstieg: M1/2-Zahlgrundlagen und erreichbare Einmaleinsableitung gemäß priorisierter Befundliste. Netzordnung bleibt offen.

Was du manuell tun musst: für die Implementierung nichts; im Unterricht Lineal bereitstellen.
