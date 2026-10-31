# Klasse 3 – nicht würfelförmige Quadernetze

Stand 29.10.2026. Gezielte Ergänzung zu M3/4 2.2/3–4 im bestehenden optionalen Baustein `geometrie_entdecken_k3`; Standardauswahl unverändert. `geometry3Reasoning.ts`: `cuboidNetError` und `createCuboidNets`, Darstellung in `Geometry3ReasoningBlock.tsx`. Drei verschiedene Kantenlängen; sechs maßhaltig zueinander gezeichnete Rechtecke. Fehlernetz enthält einen um eine Kästchenseite zu großen Deckel. Zwei eigene passende Netze werden auf zusätzlichem kariertem Papier gezeichnet und gefaltet oder gedanklich geprüft. Flächenpaare/Kanten erklären, alternative richtige Darstellungen zulassen. Keine Zentimetermaßstabsbehauptung.

Die unveränderte Routine in `klasse3Generator.ts` heißt jetzt sachgerecht „Würfelnetze erkennen“; sie enthält weiterhin ausschließlich Würfelnetze. Quaderaufträge liegen ausdrücklich im Untersuchungsbaustein.

Prüfbelege: `math_geometry3_reasoning.test.cjs` 2.592 Aufgaben, neun Varianten, Flächenpaare, unabhängige Gesamtoberfläche, überschneidungsfreie Rechtecke, leere Schülerfelder und Darstellung geprüft. Typprüfung und gezieltes Lint bestanden. Normaler UI-Weg in vier Modi bestanden; fünf A4-Fälle mit allen vorhandenen Geometrietypen (1/6/12/18/24) bestanden. Neuer S/W-Lauf enthält 18 gemischte Aufgaben und beide Quadervarianten; vier betroffene PDF-Seiten visuell geprüft. Dabei Beschriftung schmaler Seitenflächen gedreht und frische PDFs erneut geprüft. Belege: `output/math/k3-geometrie/results.json`, `scratch/lehrplan-ab-roadmap/k3_geometrie/bw/review-manifest.json`. Frühere unveränderte Variantenbelege übernommen.

Grenzen: kein physischer Ausdruck/Faltversuch abgenommen. Eigenes Zeichnen benötigt zusätzliches kariertes Papier; alle Netzformen systematisch erstellen/ordnen und deckungsgleiche Netze vergleichen bleibt offen. Keine Gesamtfreigabe. Nächster Einstieg: Figurenvergrößerung/-verkleinerung M3/4 2.3/1; Quadernetz-Ordnung als Restbefund mitführen.

Was du manuell tun musst: für die Implementierung nichts; im Unterricht kariertes Papier, Lineal und optional Schere bereitstellen.
