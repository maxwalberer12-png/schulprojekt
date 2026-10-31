# Klasse 2 – Flächen und Randlängen

Stand 27.10.2026. [LehrplanPLUS Mathematik 1/2, Abschnitt 2.5](https://www.lehrplanplus.bayern.de/fachlehrplan/grundschule/1/mathematik) verlangt einen handelnden Vergleich. Die vorhandenen Klasse-2-Generatoren zu Körpern/Netzen/Spiegeln enthielten diesen Teilbereich nicht; sie bleiben unverändert.

Neu: eigener Themenpunkt `k2_flaechen_umfaenge`, Aufgabe `flaechen_rand_entdecken_k2`. Plättchenflächen zählen/legen, gleiche Fläche bei verschiedenem Rand vergleichen, Innenkanten von Außenrand unterscheiden, alle Rechtecke aus einer Plättchenmenge finden und eine Behauptung mit selbst gelegten Figuren widerlegen. Keine cm²-Formeln; Gitterseiten sind relative Stablängen, keine Zentimeterangaben.

Dateien: `areaPerimeterReasoning.ts`, `AreaPerimeterReasoningBlock.tsx`, `math_area_perimeter_reasoning.test.cjs`. Der neue Themenpunkt hat einen eigenen Standardtyp; Standardauswahl und Reihenfolge bestehender Themen bleiben erhalten. Auch die Lehrplanauflösung im API-Weg erkennt das neue Thema.

Prüfung: 2.400 neue Varianten, unabhängiges Nachrechnen von Flächen/Rändern, vollständige Rechtecklisten, Kriterien für alternative Gegenbeispiele, Schüler-/Lösungsdarstellung und Schwarz-Weiß bestanden. Typprüfung/Lint bestanden. Normaler UI-Weg in vier AB-Modi und fünf A4-Fälle (1,6,12,18,24), schmale Vorschau/Druck bestanden. Frische repräsentative Schüler-/Lösungsseiten der eigenen Figurenzeichnung visuell geprüft. Belege: `output/math/k2-flaechen/`.

Der Baustein verwendet dieselbe bereits ergänzte opt-in Einzelhöhenmessung wie die neuen Kalenderaufgaben. Unveränderte Renderer aktivieren sie nicht. Die sichtbaren Gitter lassen Platz für eigene Zeichnungen; Lehrkraftkriterien verlangen keine einzige Musterfigur.

Was du manuell tun musst: für die Implementierung nichts. Im Unterricht können quadratische Plättchen und gleich lange Stäbe verwendet werden; Zeichnen und Nachfahren sind als Alternative ausdrücklich erlaubt.

Weiter offen: Körper-/Symmetrie-Handlungen (unter anderem Benennen aller verlangten Körperformen, Sortieren/Modelle erzeugen und Falt-/Spiegelkontrolle), Daten und Sachaufgaben. Keine Gesamtfreigabe von Mathematik 1–4.
