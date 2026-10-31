# Klasse 3 & 4 – Zahlen und Operationen: Flexible Zerlegungen und mathematische Fachsprache (M3/4 1.1/5 & 1.2/2)

Stand: 30.10.2026. Lückenlose didaktische und technische Absicherung der Zerlegungs- und Fachsprachekompetenzen:

## Didaktische Umsetzung

1. **Flexible Zerlegungen großer Zahlen außerhalb der Stellenwertform (M3/4 1.1/5):**
   - `orientationMillionReasoning.ts` (`flexibleDecomposition`): Schülerinnen und Schüler zerlegen große Zahlen bis 1.000.000 auf drei verschiedene flexible Arten (z. B. Hälften/glatte Zehntausender, Zerlegungen für einfache Divisionen durch 4 oder 5, Summanden-Trios) und erklären die Zahlstruktur sowie den konkreten Rechenvorteil für das Weiterrechnen.
2. **Mathematische Fachsprache und Übertragung von Einmaleinsfakten (M3/4 1.2/1 & 1.2/2):**
   - `multDiv1000Reasoning.ts` (`divideProbe`): Explizite Verwendung und Prüfung aller verlangten Fachbegriffe (Dividend, Divisor, Quotient, Faktoren, Produkt) und Übertragung von Grundfakten des kleinen Einmaleins auf das Zehner-Einmaleins und halbschriftliche Teilprodukte.

## Verifikation
- Fachtests: `math_orientation_million_reasoning.test.cjs` (2.592 Items) und `math_multdiv1000_reasoning.test.cjs` (2.592 Items) bestanden.
- Testsuite `npm run qa:math`: 72/72 Tests fehlerfrei bestanden.
