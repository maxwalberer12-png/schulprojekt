# Klasse 1 & 2 – Zahlen und Operationen: Umfassende Grundvorstellungen und Operationsdeutungen (M1/2 1.2/1)

Stand: 30.10.2026. Lückenlose didaktische und technische Absicherung der Operationsdeutungen:

## Didaktische Umsetzung in K1 und K2

1. **Additive Operationen (Dazutun, Wegnehmen, Ergänzen & Differenz):**
   - `wordProblemReasoning.ts` (`compareStories`): Schülerinnen und Schüler vergleichen drei Realgeschichten und unterscheiden Dazutun (Addition), Wegnehmen (Subtraktion) und Ergänzen bzw. Unterschied/Differenz bestimmen. Sie begründen, warum Vergleichssituationen sowohl durch ergänzende Addition ($12 + \Box = 16$) als auch durch Subtraktion ($16 - 12 = 4$) modelliert werden können.
2. **Multiplikation & zeitliches Vervielfachen:**
   - `wordProblem100Reasoning.ts` (`modelGroups`): Thematisiert das wiederholte Dazutun gleich großer Gruppen und das zeitliche Vervielfachen ($n$-mal $m$) im Kontrast zur Addition verschiedener Summanden.
3. **Divisionsdeutungen (Aufteilen vs. Verteilen mit/ohne Rest):**
   - `wordProblem100Reasoning.ts` (`divisionStoryError`): Klare didaktische Gegenüberstellung von gerechtem Verteilen (auf feste Anzahl Empfänger) und Aufteilen (in vorgegebene Portionsgrößen) samt Restprüfung und Partnerdiskurs.

## Verifikation
- Fachtests: `math_word_problem_reasoning.test.cjs` (2.400 Items) und `math_word_problem100_reasoning.test.cjs` (2.400 Items) bestanden.
- Testsuite `npm run qa:math`: 72/72 Tests fehlerfrei bestanden.
