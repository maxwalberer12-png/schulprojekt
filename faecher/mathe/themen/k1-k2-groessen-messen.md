# Klasse 1 & 2 – Größen und Messen: Standardmessung, Notation, Beurteilung, Austausch und Plausibilität (M1/2 3.1/2, 3.1/4, 3.1/5, 3.3/1, 3.3/3)

Stand: 30.10.2026. Lückenlose didaktische und technische Abdeckung der verbleibenden Teilforderungen in Lernbereich 3 (Größen und Messen):

## Umgesetzte Maßnahmen

1. **M1/2 3.1/2 Standardmessung (Längen und Zeiten):**
   - `lengthReasoning.ts` (`measureObject`): Eigene Messung mit Lineal (Bleistift, Matheheft) und selbstständiger Notation der Längen in cm sowie Längendifferenz.
   - `timeReasoning.ts` (`estimateDuration`): Eigene Zeitmessungen und Schätzungen über die gesamte Einheitenbreite (Sekunden, Minuten, Stunden, Tage, Wochen, Monate, Jahr) mit Stoppuhr oder Zeigeruhr.

2. **M1/2 3.1/4 Einheiten selbstständig notieren:**
   - `lengthReasoning.ts` (`measureObject` & `mixedNotation`): Selbstständige Zuweisung und Notation der Maßeinheiten cm und m.
   - `timeReasoning.ts` (`estimateDuration` & `timeDifference`): Selbstständiges Notieren der Zeiteinheiten s, min und h sowohl einzeln als auch in gemischter Schreibweise (z. B. 1 h 30 min) und Umwandlung in reine Minuten.

3. **M1/2 3.1/5 Einheiten beurteilen (Körpermaße vs. standardisierte Einheiten):**
   - `lengthReasoning.ts` (`compareUnits`): Systematische Gegenüberstellung von Körpermaßen (Handspannen/Schritte – jederzeit verfügbar, aber individuell abweichend) und standardisierten Einheiten (cm/m – genormt, weltweit vergleichbar, benötigt Messgerät) samt Einigung auf Maßband/Lineal.

4. **M1/2 3.3/1 Größeninformationen im Partneraustausch:**
   - `timeReasoning.ts` (`schedulePlan`): Entnahme von Größenangaben aus Zeitplan und Ablauf; Partneraustausch über feste Wege-/Hausaufgabenzeiten und verfügbare Spielzeit.

5. **M1/2 3.3/3 Sachliche Plausibilität & Realitätscheck:**
   - `lengthReasoning.ts` (`planMeasurement`): Konfrontation mit unplausiblen Maßen (Klassenzimmer 8 cm, Radiergummi 5 m); Erkennen von Maßstabsfehlern und Begründung passender Geräte und Einheiten.
   - `timeReasoning.ts` (`schedulePlan`): Prüfung unplausibler Zeitspannen (5 Stunden Heimweg, 10 Sekunden Hausaufgaben) auf ihre reale Machbarkeit im Alltag.

## Verifikation
- Fachtest `math_length_reasoning.test.cjs`: PASS
- Fachtest `math_time_reasoning.test.cjs`: PASS
- Gesamtsuite `npm run qa:math`: 72/72 Tests inklusive TypeScript fehlerfrei grün.
