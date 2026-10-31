# Klasse 2 – Orientierung und Arithmetik (Rückwärtszählen, Parität und Subtraktionsstrategien)

Stand 30.10.2026. M1/2 1.1/2 und 1.2/5 gezielt fortgesetzt. Bestehende Nachbarzahlen, Folgen- und Additionsstrategien übernommen.

Drei neue AB-Varianten implementiert:
1. **`backwardSequence` in `numberSequenceReasoning.ts` (M1/2 1.1/2):** Zählt von Startzahlen bis 100 in Schritten von −2, −5 oder −10 rückwärts, ergänzt Lücken und begründet die Abnahmeregel auf dem Zahlenstrahl.
2. **`parityRelation` in `numberSequenceReasoning.ts` (M1/2 1.1/2):** Untersucht die Summe einer geraden und ungeraden Zahl bis 100 und begründet anhand von Zweierteams/Plättchenpaaren, warum gerade + ungerade stets ungerade ergibt.
3. **`compareSubtractionWays` in `arithmetic100Reasoning.ts` (M1/2 1.2/5):** Stellt für zweistellige Subtraktionen schrittweises Abziehen (Zehner zuerst, dann Einer) und die Hilfsaufgabe (Nachbarzehner abziehen und Differenz ausgleichen) vergleichend gegenüber und verlangt begründete Methodenwahl.

Fachtests `math_sequence_reasoning.test.cjs` (2.400 Items, 7 Varianten) und `math_arithmetic100_reasoning.test.cjs` (2.400 Items, 7 Varianten) fehlerfrei bestanden. `npm run qa:math` 72/72 Checks einschließlich TypeScript grün.
