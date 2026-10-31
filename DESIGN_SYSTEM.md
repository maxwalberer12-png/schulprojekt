# Verbindliches Designsystem – Grundschul-Arbeitsblätter

## 1. Zwei klar getrennte Welten

**App-Shell:** ruhig, erwachsen, zweckorientiert wie Linear/Notion, nicht wie eine Kinder-Spiel-App. Flächen `stone-50` (#fafaf9) / `zinc-100` (#f4f4f5), weiße Karten, dezente neutrale Rahmen, dunkler lesbarer Text. Nur eine zurückhaltende Akzentfarbe für Auswahl/Fokus. Keine Farbverläufe, Deko-Sticker, übergroßen Hero-Bereiche oder Emoji-Navigation. Bestehende fachliche SVGs bleiben erhalten.

**Arbeitsblatt-Canvas:** weißes physisches DIN A4, 210 × 297 mm, Breite:Höhe etwa 1:1,414. Kein UI-Rahmen und keine App-Dekoration auf dem Ausdruck. Das vorhandene Bildschirmkoordinatensystem 794 × 1122 px nur maßhaltig skalieren; keine bloße Aspect-Ratio-Korrektur, die Messaufgaben verändert. PDF-MediaBox und echte Messstrecken prüfen.

## 2. Split-Screen und Bedienung

- Links ein schmales Konfigurationspanel (Desktop ca. 280–340 px), rechts größtmögliche A4-Echtzeitvorschau. Einstellungen scrollen unabhängig; die Seite darf beim normalen Bedienweg nicht aus dem Sichtbereich springen.
- Drei bis vier primäre Entscheidungen: Klasse, Thema/Zahlenraum, Aufgabenauswahl, Blattumfang. Sinnvolle Defaults. Erweiterte Differenzierung, Bilder und zusätzliche Optionen in zugängliche Accordions (`details/summary` oder gleichwertiges ARIA-Muster).
- Mengen bleiben direkt bei den aktiven Aufgabenarten, nicht als zweiter globaler Mengenregler. Bestehende Mengen- und Cache-Semantik nicht für ein Redesign ändern.
- Direkt sichtbarer Umschalter **Schülerblatt / Lösungsblatt**, aktiver Zustand per Text und Semantik statt Farbe allein. Seitenwechsel getrennt davon. Druckoptionen Schüler/Lösung/beide eindeutig.
- Breite unter 768 px: sinnvoll gestapelt, alle Aktionen erreichbar, kein horizontaler Dokument-Overflow. Vorschau skalieren, nicht Inhalt neu umbrechen.
- Leeres A4 beim Einstieg; keine stillschweigende Generierung kostenpflichtiger Inhalte. Nach Änderungen nur betroffene Aufgaben deterministisch aktualisieren. Laufende/fehlgeschlagene Generierung mit hilfreichem Status.

## 3. Sprache und Zugänglichkeit

- Deutsch und pädagogische Begriffe: **Zahlenraum**, **Zehnerübergang**, **Aufgabenart**, **Lineatur**, **Schülerblatt**, **Lösungsblatt**. Keine sichtbaren Begriffe Seed, Array, Grid, Payload, Token oder Compaction Stage.
- Kurze konkrete Arbeitsaufträge, aktive Verben und gleichbleibende Bezeichnungen. Technische Diagnose nur in Entwicklerprotokollen.
- App-Basis mindestens 16 px; Arbeitsblattschrift abhängig von Klasse und Tätigkeit nach Qualitätskatalog. Keine automatische Schrumpfung unter geprüfte Mindestgrößen.
- Tastaturbedienung, sichtbarer Fokus, Labels statt Platzhalter-only, Statusmeldungen via passenden Live-Regionen. Symbolbuttons brauchen zugängliche Namen; Interaktionsflächen in der Regel mindestens 40 × 40 CSS-Pixel.
- Keine externen Fonts, Font-CDNs oder nachgeladenen Designbibliotheken. Systemschrift oder vorhandene lokale Assets. Keine Netzwerkabhängigkeit für Rechenaufgaben oder Fachgrafiken.

## 4. Druck- und Schwarz-Weiß-Gesetze

- `@media print` blendet App-Shell, Einstellungen, Toolbar und Preview-Hilfen aus; weißer Hintergrund und schwarze Schrift. Keine Schatten, abgerundeten Papierkanten oder verbleibenden Vorschau-Transforms.
- `@page` A4 hochkant, konsistente Ränder; keine gegensätzlich addierten Seiten- und Innenränder. Pro logischer Seite exakt eine physische Seite, keine unabsichtlichen Leerseiten.
- Hoher S/W-Kopierer-Kontrast: Text schwarz, tragende Linien dunkel, Muster/Stricharten statt Farbe als einzige Information. SVG-Darstellung ebenfalls in beiden Modi testen.
- Aufgabenblöcke nicht zerreißen. Zu große Blöcke sichtbar melden; kein Abschneiden und kein stilles Entfernen ausgewählter Aufgaben. Mehrblatt-Alternative anbieten.
- Geometrie und Messaufgaben physisch maßhaltig; alle Schüler-/Lösungsseiten mit korrekter Nummerierung und Zuordnung. Vollständige Aufgaben und geprüfte Lösungen haben Vorrang vor Einseiten-Wünschen.

## 5. Lineatur und Fachlichkeit

- Grundschul-Lineaturen 1–4 explizit auswählbar und auf Klassenstufe/Schreibauftrag abgestimmt. `components/deutsch/GrundschulLineatur.tsx` wiederverwenden/prüfen statt eine zweite inkompatible Implementierung einzuführen.
- Hilfslinien, Ober-/Mittel-/Unterlängen, Zeilenabstände und ausreichend eigener Schreibraum; Abnahme mit gedruckten Texten, Umlauten und langen Wörtern. Eine Klassen-Zahl allein ist keine verlässliche Lineaturgeometrie.
- Mathe: deutsche Schreibweise `·`, `:`, Dezimalkomma, Einheiten und brauchbarer Platz für Rechenwege. Keine technischen Platzhalter auf dem Schülerblatt.
- Fachliche Antworten aus derselben strukturierten Aufgabe ableiten, jedoch unabhängig gegenrechnen/validieren. Offene Aufgaben: Kriterien und zulässige Varianten statt fingierter eindeutiger Lösung.

## 6. Abnahme

Tests müssen tatsächlichen Inhalt, Aufgabenanzahl, Schüler-/Lösungswechsel und bei Layoutänderungen DOM-/PDF-Geometrie prüfen. Reine Snapshots oder Quelltext-Regex allein belegen keine korrekte Druckausgabe. Für reine Shell-Tokenänderungen sind gezielte SSR-/CSS-Vertragstests als erste Stufe zulässig; die nachgelagerten Browser-/PDF-Aufgaben bleiben offen. Keine Behauptung einer vollständigen Fach-/Barrierefreiheitsfreigabe aus einer Stichprobe.
