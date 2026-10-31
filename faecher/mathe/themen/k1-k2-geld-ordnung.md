# Klasse 1 & 2 – Geldwerte, Stückelung und Betragsordnung (M1/2 3.1/3, 3.2/2 und 3.2/3)

Stand 30.10.2026. M1/2 3.1/3 (Münzen und Scheine benennen/unterscheiden), M1/2 3.2/2 (Geldbeträge ordnen und begründen) und M1/2 3.2/3 (Münzen und Scheine nach Wert ordnen) gezielt umgesetzt.

Zwei neue AB-Varianten implementiert:
1. **`orderCoins` in `moneyReasoning.ts` (M1/2 3.1/3 & 3.2/3):** Präsentiert ungeordnete Euro- oder Cent-Werte (1, 2, 5, 10, 20), verlangt das Ordnen nach Wert vom kleinsten zum größten mit `<` und fordert die explizite Benennung und Unterscheidung, welche Stücke Münzen und welche Scheine sind (1/2 € Münzen, 5/10/20 € Scheine; alle Cent-Werte sind Münzen).
2. **`orderAmounts` in `money100Reasoning.ts` (M1/2 3.2/2):** Präsentiert drei ungeordnete Geldbeträge in Kommaschreibweise bis 100 €, verlangt das Ordnen mit `<` und fordert eine begründete Erklärung anhand der Stellenwertlogik (zuerst volle Euro vergleichen, bei Gleichheit entscheiden die Centstellen).

Fachtests `math_money_reasoning.test.cjs` (4.600 Items, 8 Varianten) und `math_money100_reasoning.test.cjs` (2.400 Items, 7 Varianten) fehlerfrei bestanden. Gesamtsuite `npm run qa:math` 72/72 Checks grün.
