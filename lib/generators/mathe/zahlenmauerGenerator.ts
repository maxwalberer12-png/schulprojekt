/**
 * lib/generators/mathe/zahlenmauerGenerator.ts
 *
 * Rein deterministische Zufalls-Generierungslogik für Zahlenmauern.
 * Mathematisch fehlerfrei, deterministisch berechnet, mit Zufallszahlen
 * und garantierter schrittweiser Lösbarkeit für Grundschüler.
 */

export interface ZahlenmauerItemData {
  rows: number;               // 3 (Standard) oder 4
  layers: number[][];         // layers[0] = Basis (3 Steine), layers[1] = Mitte (2), layers[2] = Spitze (1)
  missing: { row: number; col: number }[]; // Koordinaten der Lücken
  solutions: number[][];      // Vollständige Lösung aller Steine
  prefix?: string;            // z. B. "a)"
}

export interface GenerateZahlenmauernResult {
  items: ZahlenmauerItemData[];
  solutionItems: string[];
}

function hasAdditionCarry(a: number, b: number): boolean {
  if (a + b <= 10) {
    return false;
  }
  if (a < 10 && b < 10) {
    return true;
  }
  const onesA = a % 10;
  const onesB = b % 10;
  return (onesA + onesB) >= 10;
}

export function generateZahlenmauern(
  count: number = 4,
  maxZahlenraum: number = 20,
  rows: number = 3,
  allowCarry: boolean = true
): GenerateZahlenmauernResult {
  if (!Number.isInteger(rows) || rows < 3 || rows > 6 || (rows > 3 && maxZahlenraum < 2 ** (rows - 1))) throw new Error('Zahlenmauer passt nicht in den Zahlenraum')
  const letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j'];
  const items: ZahlenmauerItemData[] = [];
  const solutionItems: string[] = [];

  for (let i = 0; i < count; i++) {
    const prefix = `${letters[i] || i + 1})`;
    let layers: number[][] = [];
    let valid = false;
    let attempts = 0;

    while (!valid && attempts < 250) {
      attempts++;
      // 1. Basis-Steine (unterste Reihe) würfeln
      const baseLen = rows;
      const base: number[] = [];
      // Werte so dimensionieren, dass die Spitze nicht den Zahlenraum sprengt
      const maxBaseVal = Math.max(1, Math.floor(maxZahlenraum / (rows === 3 ? 3 : 2 ** (rows - 1))));

      for (let b = 0; b < baseLen; b++) {
        base.push(Math.floor(Math.random() * maxBaseVal) + 1);
      }

      // Alle Reihen von unten nach oben exakt aufsummieren
      const tempLayers: number[][] = [base];
      for (let r = 0; r < rows - 1; r++) {
        const currentLayer = tempLayers[r];
        const nextLayer: number[] = [];
        for (let c = 0; c < currentLayer.length - 1; c++) {
          nextLayer.push(currentLayer[c] + currentLayer[c + 1]);
        }
        tempLayers.push(nextLayer);
      }

      // Deckstein prüfen
      const topValue = tempLayers[rows - 1][0];
      const minTop = rows === 3 ? 4 : 8;
      if (topValue <= maxZahlenraum && topValue >= minTop) {
        if (!allowCarry) {
          let hasCarry = false;
          for (let r = 0; r < rows - 1; r++) {
            const currentLayer = tempLayers[r];
            for (let c = 0; c < currentLayer.length - 1; c++) {
              if (hasAdditionCarry(currentLayer[c], currentLayer[c + 1])) {
                hasCarry = true;
                break;
              }
            }
            if (hasCarry) break;
          }
          if (!hasCarry) {
            layers = tempLayers;
            valid = true;
          }
        } else {
          layers = tempLayers;
          valid = true;
        }
      }
    }

    // Didaktischer Fallback falls keine Kombination gefunden wurde
    if (!valid || layers.length === 0) {
      if (rows > 3) {
        const base = Array(rows).fill(maxZahlenraum >= 10 * 2 ** (rows - 1) && !allowCarry ? 10 : 1)
        layers = [base]
        while (layers[layers.length - 1].length > 1) {
          const previous = layers[layers.length - 1]
          layers.push(previous.slice(1).map((value, col) => previous[col] + value))
        }
        if (layers.some((layer, r) => r > 0 && layer.some((_, c) => hasAdditionCarry(layers[r - 1][c], layers[r - 1][c + 1]))) && !allowCarry) throw new Error('Keine passende Zahlenmauer ohne Zehnerübergang gefunden')
      } else if (!allowCarry) {
        // Didaktisch geprüfte Zahlenmauern ohne Zehnerübergang (ZR 20)
        const fbBases = [
          [1, 2, 3], // Mitte [3, 5], Spitze 8
          [5, 5, 1], // Mitte [10, 6], Spitze 16
          [2, 1, 3], // Mitte [3, 4], Spitze 7
          [1, 5, 5], // Mitte [6, 10], Spitze 16
          [3, 1, 2], // Mitte [4, 3], Spitze 7
          [2, 5, 5], // Mitte [7, 10], Spitze 17
          [1, 3, 2], // Mitte [4, 5], Spitze 9
          [5, 5, 2], // Mitte [10, 7], Spitze 17
        ];
        const fbBase = fbBases[i % fbBases.length];
        layers = [
          fbBase,
          [fbBase[0] + fbBase[1], fbBase[1] + fbBase[2]],
          [(fbBase[0] + fbBase[1]) + (fbBase[1] + fbBase[2])]
        ];
      } else if (maxZahlenraum <= 10) {
        const fbBase = [2, 1, 3];
        layers = [
          fbBase,
          [fbBase[0] + fbBase[1], fbBase[1] + fbBase[2]],
          [(fbBase[0] + fbBase[1]) + (fbBase[1] + fbBase[2])]
        ];
      } else {
        const fbBases = [[2, 3, 4], [3, 2, 5], [4, 1, 3], [3, 4, 2]];
        const fbBase = fbBases[i % fbBases.length];
        layers = [
          fbBase,
          [fbBase[0] + fbBase[1], fbBase[1] + fbBase[2]],
          [(fbBase[0] + fbBase[1]) + (fbBase[1] + fbBase[2])]
        ];
      }
    }

    // 2. Erlaubte, schrittweise lösbare Lückenmuster für 3-stufige Mauer
    // (layers[0] = 3 Steine unten, layers[1] = 2 Steine mitte, layers[2] = 1 Stein spitze)
    let missing: { row: number; col: number }[] = [];
    if (rows === 3) {
      const musterPool = [
        // Typ A (Leicht - Reine Addition): Ganze Basis bekannt, Mitte & Spitze fehlen
        [
          { row: 1, col: 0 }, { row: 1, col: 1 }, { row: 2, col: 0 }
        ],
        // Typ B (Mittel - Spitze & Mitte rechts bekannt, ein Basisstein gesucht)
        [
          { row: 0, col: 1 }, { row: 1, col: 0 }, { row: 2, col: 0 }
        ],
        // Typ C (Spitze und Basis außen bekannt)
        [
          { row: 0, col: 0 }, { row: 1, col: 1 }, { row: 2, col: 0 }
        ]
      ];

      // Erste Aufgabe vorzugsweise Typ A (reine Addition zum Reinkommen)
      if (i === 0 && count > 1) {
        missing = musterPool[0];
      } else {
        missing = musterPool[Math.floor(Math.random() * musterPool.length)];
      }
    } else {
      // Fallback für 4 Stufen: Obere Stufen als Lücken
      missing = layers.slice(1).flatMap((layer, row) => layer.map((_, col) => ({ row: row + 1, col })));
    }

    // Formulierung der didaktischen Lösung für die Lehreransicht
    // z. B. "a) Spitze = 12, Mitte = [5, 7]"
    const solParts: string[] = [];
    solParts.push(`Deckstein = ${layers[rows - 1][0]}`);
    if (rows === 3) {
      solParts.push(`Mitte = [${layers[1].join(', ')}]`);
      solParts.push(`Basis = [${layers[0].join(', ')}]`);
    }
    const solutionText = `${prefix} ${solParts.join(' | ')}`;

    items.push({
      rows,
      layers,
      missing,
      solutions: layers,
      prefix,
    });

    solutionItems.push(solutionText);
  }

  return { items, solutionItems };
}
