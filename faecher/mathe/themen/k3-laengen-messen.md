# Klasse 3 – eigene Längenmessungen und Bezugsgrößenschätzung

Stand 29.10.2026. Teilnachweise M3/4 3.1/1–2 und 3.2/1 gezielt ergänzt im bestehenden optionalen `laengen_entdecken_k3`. `measureMillimetres`: echten Gegenstand mit selbst gewählter Einheit und anschließend in mm messen; Maßzahl/Einheit/Rest, cm/mm und cm mit Komma notieren; Verfahren hinsichtlich Genauigkeit/Vergleichbarkeit bewerten. `estimateRealLength`: reale 1-m-Bezugsstrecke herstellen, längere Strecke erst begründet schätzen, dann mit geeignetem Gerät messen, m/cm und m mit Komma dokumentieren und unabhängig kontrollieren.

Generator `length3Reasoning.ts`, vorhandener `MathReasoningBlock` mit Einzelhöhenmessung; keine neue Messgrafik oder Layoutlogik. Individuelle Werte/Kriterien statt zufällig erfundener Gegenstandsmaße. Alte Umrechnungs-/Rechenaufgaben bleiben erhalten.

Nachweise: `math_length3_reasoning.test.cjs` 2.592 Aufgaben/acht Varianten, individuelle Felder und Messkriterien einschließlich Restgrenzen, Bezugsgröße vor Messung und unabhängiger Prüfung. Typprüfung und gezieltes Lint bestanden. Vier normale UI-Modi und fünf A4-Fälle mit allen Längen-Chips bestanden. `check_math_length3_measure_bw.mjs`: zwölf gemischte Aufgaben mit beiden Handlungsaufträgen, Schüler/Lösung, S/W, Aufgabenerhalt und A4-Grenzen bestanden. Je zwei betroffene PDF-Seiten der beiden Aufträge visuell geprüft: Text, Einheitenfelder, Schreibraum und Lösungskriterien vollständig. Belege: `output/math/k3-laengen/results.json`, `scratch/lehrplan-ab-roadmap/k3_laengen_messen/bw/`.

Grenzen: eigenes Messen/Schätzen kann technisch nicht beobachtet werden, kein physischer Ausdruck. km-Messung sowie Masse, Hohlmaß und Zeit bleiben als andere Teilbereiche offen. Keine vollständige Freigabe der Messkompetenz.

Was du manuell tun musst: für die Implementierung nichts; im Unterricht Lineal mit Millimetereinteilung, Metermaß/Maßband und Papierstreifen bereitstellen. Nächster Einstieg: entsprechende reale Masse-/Hohlmaßaufträge.
