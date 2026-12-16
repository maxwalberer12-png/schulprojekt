# Getrennte Mathe-Übungsformate

## Umfang

197 vorhandene Thema/Aufgabentyp-Kombinationen wurden aus dem tatsächlichen Katalog erzeugt und gesichtet. 15 Mischgruppen werden durch 31 einzeln auswählbare Karten ersetzt. Dies ist kein Anspruch auf vollständige Lehrplanabdeckung. Der einzelne Katalogeintrag ist in `mixed-task-audit.json` klassifiziert.

| Bisheriger Schlüssel | Jetzt einzeln wählbar |
|---|---|
| `flaeche_umfang` | Flächeninhalt berechnen (Rechteck und Quadrat); Umfang berechnen (Rechteck und Quadrat) |
| `geometrie_punktgitter` | Figuren am Punktgitter zeichnen; Spiegelbilder am Punktgitter zeichnen |
| `gewichte_umrechnen_k3` | Gewichte umrechnen (g, kg, t); Auf 1 kg ergänzen |
| `groesser_kleiner_ordnen_k3` | Zahlen vergleichen (<, >, =) bis 1.000; Zahlen ordnen bis 1.000 |
| `halbschriftlich` | Halbschriftliche Addition (ZR 100); Halbschriftliche Subtraktion (ZR 100) |
| `halbschriftlich_k3` | Halbschriftliche Addition (ZR 1.000); Halbschriftliche Subtraktion (ZR 1.000) |
| `hunderterfeld_punkte` | Punkte am Hunderterfeld zählen; Am Hunderterfeld auf 100 ergänzen |
| `hundertertafel` | Zahlenkreuze an der Hundertertafel; Zehner-Einer-Zahlenrätsel; Nachbarzehner bestimmen |
| `laengen_umrechnen_k3` | Längeneinheiten umrechnen (mm, cm, m, km); Auf 1 km ergänzen |
| `messbecher_ablesen` | Messbecher ablesen (ml); Auf 1 Liter ergänzen |
| `runden_k3` | Auf Zehner runden (bis 1.000); Auf Hunderter runden (bis 1.000) |
| `stellenwert_hze` | Stellenwerttafel (H | Z | E); Zahlwörter schreiben (bis 1.000) |
| `stellenwert_ze` | Zehner und Einer bestimmen; Auf 100 ergänzen |
| `verdoppeln_halbieren` | Verdoppeln; Halbieren |
| `waagen_ablesen` | Gewicht an der Waage bestimmen; Gewichtsangaben auf 1 kg ergänzen |

## Bewusst erhalten

- Tausch-/Umkehraufgaben, Aufgabenfamilien und die Plus-/Mal-Darstellung eines Punktefelds bleiben zusammen: Ihr Lernziel ist gerade der Zusammenhang.
- Allgemeines Kopfrechnen, Sachaufgaben und die ausdrücklich als „untersuchen“ bezeichneten AB-I–III-Karten behalten fachlich zusammenhängende Varianten. Es werden nicht sämtliche Rechenzeichen, Maßeinheiten, Körperformen oder Schwierigkeitsstufen zu neuen Karten vervielfacht.
- Rechte Winkel und parallele Linien bleiben eine Klassifikationsaufgabe über die Beziehung eines Linienpaars; Würfelgebäude/Baupläne bleiben zusammengehörige Darstellungen.
- Die bestehenden Multiplikations-/Divisionsthemen, Zehner-Einmaleins und halbschriftliche Division bleiben entsprechend der vorherigen Eingrenzung unangetastet. Die getrennten Grundübungen sind nicht identisch mit der Zehner-Einmaleins-Karte.

## Beschriftungen

Zusätzlich zu den bereits korrigierten Zahlenfolgen, Klasse-3-Zahlenmauern und Wochentagen sind zwölf irreführende Kartenbezeichnungen präzisiert:

- **Nachbarzahlen (Vorgänger und Nachfolger)** (`nachbarzahlen`)
- **Nachbarzahlen (Vorgänger, Nachfolger, Nachbarzehner)** (`nachbarzahlen_k2`)
- **Geldbeträge vergleichen (Euro oder Cent)** (`geld_vergleich`)
- **Dienes-Material ablesen (H, Z, E)** (`dienes_tausender`)
- **Würfelnetze erkennen** (`wuerfelnetze`)
- **Säulendiagramme auswerten (Klasse 3)** (`balkendiagramm_k3`)
- **Hohlmaße umrechnen (l, ml)** (`gewichte_hohlmasse`)
- **Säulendiagramme auswerten** (`tabellen`)
- **Säulendiagramme ablesen** (`diagramm_k2`)
- **Kombinationsmöglichkeiten finden** (`kombinatorik_k2`)
- **Körperwissen: Netze und Eigenschaften** (`koerpernetze`)
- **Tabellen auswerten** (`tabelle_k2`)

Diese Änderungen fügen keine zuvor nicht vorhandenen Diagrammarten oder Übungen hinzu. Alte Bezeichnungen bleiben als rückwärtskompatible Aliase lesbar. Die Beschriftungskorrekturen sind gegen vor der Änderung aufgezeichnete echte Aufgabendaten abgesichert.

## Technische Umsetzung

`lib/separatedMathTasks.ts` definiert eigenständige Identitäten, Beschriftungen, Arbeitsaufträge, Teilaufgabenfilter und die jeweiligen Antworten. Die regulären Themenrouten und beide Label-Richtungen verwenden dieselbe Definition. Historische Mischschlüssel können weiter gelesen und erzeugt werden, werden aber nicht zusätzlich als neue Mischkarte angeboten.

Teilaufgabenzahl, Cache und Anzeige werden pro neuer Identität geführt. Das Ändern einer Anzahl darf Geschwisterkarten nicht neu würfeln. Bestehende Diagramme und Rechenschritte werden wiederverwendet; bei gekoppelten Aufgaben zeigt das Schüler- und Lösungsblatt nur noch den gewählten Teil. Bei reinen Ergänzungsaufgaben sind die Ausgangswerte gegeben: Man muss nicht zusätzlich eine Waage oder einen Messbecher auslesen.

Feste Bestände bleiben ehrlich begrenzt: drei Punktgitter-Figuren, ein vorhandenes Punktgitter-Spiegelbild, fünf Messbecher-Füllstände und vier nichttriviale Liter-Ergänzungen. Die Ergänzung mit Ergebnis null wird nicht angeboten. Wiederholbare Formate unterstützen weiterhin 1–24 Aufgaben.

Die neuen Auto-Raster und die Seiteneinteilung verwenden dieselbe Spaltenzahl; bei einzeln vermessenen Übungen werden zeilenweise Maximalhöhen samt Abständen berücksichtigt. Das verhindert künstliche leere Fortsetzungsseiten durch Addition sämtlicher Zellenhöhen.

## Reproduzierbare Prüfungen

- `node tests/math_separated_tasks.test.cjs`: unabhängige Rechenprüfungen, echte Mengen, extreme Zufallswerte, reine Teilformate, Antworttrennung, Label-Routing, Arbeitsraster, Cache und unabhängige Geschwistermengen.
- `node tests/math_task_label_accuracy.test.cjs`: präzise Namen, Rückwärtsaliase und unveränderte Aufgaben-/Lösungsdaten.
- `node scripts/check_math.cjs`: vollständige Offline-Mathe-Suite samt TypeScript; kein Ersatz für Browser/Druck.
- `node tests/worksheet_separated_tasks.test.mjs`: reguläre Oberfläche, alle neuen Karten einzeln und als Gruppen, Mengenminimum/-maximum, Neu würfeln, beide Ansichten, mobile Breite sowie echte Druckdateien.
- `uv run --with pymupdf --with pillow python tests/separated_tasks_pdf.py`: unabhängige Prüfung der physischen PDFs, Seitenzahlen, vollständigen Aufgabennummern und A4-Grenzen; Raster-Kontaktbogen.

Für die Druckgeometrie setzt ausschließlich die lokale Browser-Testfixture den vorhandenen Export-Anzeigeschalter. Das verändert keine Authentifizierung und ist kein Test einer echten angemeldeten Supabase-Sitzung. Die Export-Zugangslogik wird nicht verändert.

Prüfergebnisse und echte PDFs liegen unter `output/math/separated-cards/`; die Offline-Gesamtsuite schreibt `output/math/checks.json`.
