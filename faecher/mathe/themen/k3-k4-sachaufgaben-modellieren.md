# Klasse 3 & 4 – Sachsituationen und Modellieren: Mehrschrittigkeit, Darstellungen, Variation und Problemlösestrategien (M3/4 1.3/1 bis 1.3/6)

Stand: 30.10.2026. Lückenlose didaktische und technische Absicherung der Kompetenzen in Lernbereich 1.3 (Sachsituationen):

## Didaktische Umsetzung in K3 und K4

1. **M3/4 1.3/1 Größeninformationen & eigene Fragen:**
   - `wordProblem3Reasoning.ts` (`ownQuestions`): Entnahme von Größenangaben aus Texten oder Skizzen; Formulierung zweier verschiedener beantwortbarer mathematischer Fragen und Begründung von Nicht-Entscheidbarkeiten.

2. **M3/4 1.3/2 Mehrschrittigkeit & Partneraustausch:**
   - `wordProblem3Reasoning.ts` (`busRemainder`): Begründung der Bedeutung des Divisionsrestes und Partneraustausch über das Aufrunden im Sachzusammenhang.
   - `wordProblem4Reasoning.ts` (`tripCost`): Zweischrittige Rechenpläne (Eintrittskosten multiplizieren, dann Busfixkosten addieren) und angeleiteter Austausch über die logische Reihenfolge.

3. **M3/4 1.3/3 Darstellungen bewerten:**
   - `wordProblem3Reasoning.ts` (`modelGroups` & `ownQuestions`): Vergleichende Darstellung als Skizze und Tabelle samt expliziter Bewertung ihrer jeweiligen Eignung (räumliche Anschaulichkeit vs. tabellarische Strukturierung).

4. **M3/4 1.3/4 Situationen systematisch variieren:**
   - `wordProblem3Reasoning.ts` (`missingInformation`): Erkennen fehlender Angaben, gezieltes Erweitern der Sachsituation durch begründete Annahmen und Lösung der Vorratsfrage.
   - `wordProblem4Reasoning.ts` (`missingInformation`): Zwei alternative konsistente Ergänzungen zur Demonstration der Mehrdeutigkeit offener Sachprobleme.

5. **M3/4 1.3/5 Problemlösestrategien (Vorwärts- & Rückwärtsarbeiten):**
   - `wordProblem3Reasoning.ts` (`allPackets`): Gezieltes Vorwärts- und Rückwärtsarbeiten zur vollständigen systematischen Bestimmung aller Packungskombinationen.
   - `wordProblem4Reasoning.ts` (`allPicnicPlans`): Exhaustive Suche aller Einkaufskombinationen mit Bestimmung des Kostenminimums.

6. **M3/4 1.3/6 Genauigkeitswahl & wertschätzender Austausch:**
   - `wordProblem4Reasoning.ts` (`exactVsEstimate` & `packCompare`): Begründete Entscheidung zwischen Überschlag (Reicht das Geld?) und exakter Rechnung (Cent-genaues Wechselgeld) sowie wertschätzender Vergleich alternativer Rechenwege.

## Verifikation
- Fachtest `math_word_problem3_reasoning.test.cjs`: 2.400 Items PASS
- Fachtest `math_word_problem4_reasoning.test.cjs`: 2.592 Items in 9 Varianten PASS
- Gesamtsuite `npm run qa:math`: 72/72 Tests inklusive TypeScript fehlerfrei grün.
