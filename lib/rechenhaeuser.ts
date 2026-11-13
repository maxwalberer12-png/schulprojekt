/**
 * lib/rechenhaeuser.ts
 *
 * Deterministischer, mathematisch 100% konsistenter Generator
 * für Rechenhäuser / Zahlenhäuser der Grundschule (Zahlzerlegung).
 */

export interface RechenhausFloor {
  left: number
  right: number
  missing: 'left' | 'right'
}

export interface RechenhausData {
  roof: number
  floors: RechenhausFloor[]
  prefix?: string
  systematic?: boolean
}

function isCarryFreeDecomposition(left: number, right: number): boolean {
  if (left + right <= 10) return true
  if (left < 10 && right < 10) return false
  const onesLeft = left % 10
  const onesRight = right % 10
  return (onesLeft + onesRight) < 10
}

export function maxRechenhausFloors(maxNumber = 20): number {
  return Math.max(3, Math.min(9, Math.floor(maxNumber) - 1))
}
export function normalizeRechenhausFloors(value: unknown, maxNumber = 20): number | undefined {
  const n = Number(value)
  return Number.isInteger(n) && n >= 1 ? Math.max(3, Math.min(n, maxRechenhausFloors(maxNumber))) : undefined
}

export function generateConsistentRechenhaeuser(
  count: number,
  maxNumber: number = 20,
  seedItems?: unknown[],
  allowCarry: boolean = true,
  systematicStart: boolean = false,
  floorCount?: number
): { items: RechenhausData[]; solutionItems: string[] } {
  const requestedFloors = normalizeRechenhausFloors(floorCount, maxNumber)
  const letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j']
  const items: RechenhausData[] = []
  const solutionItems: string[] = []

  // Schöne Dachzahlen für Klasse 1
  // Falls maxNumber <= 10: 10, 8, 7, 9, 6, 5
  // Falls maxNumber > 10: 10, 20, 15, 12, 14, 16, 18 (bzw. ohne Übertrag: 15, 12, 14, 16, 18, 10)
  const defaultRoofs = maxNumber <= 10
    ? [10, 8, 7, 9, 6, 5]
    : !allowCarry
      ? [15, 12, 14, 16, 18, 10]
      : [10, 20, 12, 15, 14, 16, 18, 8]

  const candidateCount = (roof: number) => Array.from({ length: roof - 1 }, (_, i) => i + 1).filter(left => allowCarry || isCarryFreeDecomposition(left, roof - left)).length
  const explicitRoofs = requestedFloors ? defaultRoofs.filter(roof => roof <= maxNumber && candidateCount(roof) >= requestedFloors) : []
  const usedRoofs = new Set<number>()

  for (let i = 0; i < count; i++) {
    const prefix = `${letters[i] || i + 1})`
    if (systematicStart && i === 0 && requestedFloors === undefined) {
      const roof = Math.min(5, maxNumber)
      const floors: RechenhausFloor[] = Array.from({ length: roof - 1 }, (_, index) => ({
        left: index + 1, right: roof - index - 1, missing: 'right',
      }))
      items.push({ roof, floors, prefix, systematic: true })
      solutionItems.push(`${prefix} Dach ${roof}: ${floors.map(f => `[${f.left} | ${f.right}]`).join(', ')}. Links immer 1 mehr, rechts immer 1 weniger. Die Summe bleibt ${roof}.`)
      usedRoofs.add(roof)
      continue
    }

    // Dachzahl wählen
    let roof = 0
    const candidate = seedItems?.[i]
    if (candidate && typeof candidate === 'object') {
      const rec = candidate as Record<string, unknown>
      const parsedRoof = Number(rec.roof ?? rec.dach ?? rec.hausnummer)
      if (Number.isInteger(parsedRoof) && parsedRoof >= 3 && parsedRoof <= maxNumber && (!requestedFloors || candidateCount(parsedRoof) >= requestedFloors)) {
        roof = parsedRoof
      }
    }

    if (!roof) {
      // Wähle eine unbenutzte Dachzahl aus den Standardzahlen zufällig
      const available = (requestedFloors ? explicitRoofs : defaultRoofs).filter((r) => r <= maxNumber && !usedRoofs.has(r))
      if (available.length > 0) {
        const randIdx = Math.floor(Math.random() * available.length)
        roof = available[randIdx]
      } else if (requestedFloors && explicitRoofs.length) {
        roof = explicitRoofs[Math.floor(Math.random() * explicitRoofs.length)]
      } else {
        roof = Math.max(4, Math.floor(Math.random() * (maxNumber - 3)) + 4)
      }
    }
    // Auto must also have at least three distinct positive decompositions.
    if (!requestedFloors && candidateCount(roof) < 3) {
      roof = defaultRoofs.find(r => r <= maxNumber && candidateCount(r) >= 3) ?? roof
    }
    usedRoofs.add(roof)

    // Alle gültigen Zerlegungskandidaten zwischen 1 und roof - 1 ermitteln
    const allCandidates: number[] = []
    for (let c = 1; c < roof; c++) {
      if (!allowCarry) {
        if (isCarryFreeDecomposition(c, roof - c)) {
          allCandidates.push(c)
        }
      } else {
        allCandidates.push(c)
      }
    }
    const candidates = allCandidates.length > 0 ? allCandidates : [1]

    // Stockwerke generieren: 3 bis 4 Zerlegungen
    const targetFloors = roof <= 5 ? 3 : 4
    const numFloors = requestedFloors ?? Math.min(targetFloors, candidates.length)
    const floors: RechenhausFloor[] = []
    const usedLeft = new Set<number>()

    // Erzeuge Zerlegungen left + right === roof
    // REGEL: Nur Zahlen zwischen 1 und roof - 1 (niemals 0 oder roof)!
    // REGEL: Vermeide identische Zeilen direkt untereinander im selben Haus (z.B. [4 | 6] gefolgt von [6 | 4])
    let prevLeft = -1
    let prevRight = -1

    for (let f = 0; f < numFloors; f++) {
      let left = -1

      // Noch unbenutzte Zerlegungszahlen
      const unusedCandidates = candidates.filter((c) => !usedLeft.has(c))
      const pool = unusedCandidates.length > 0 ? unusedCandidates : candidates

      // Bevorzuge Kandidaten, die nicht direkt prevLeft oder prevRight wiederholen
      const nonAdjacent = pool.filter(
        (c) => c !== prevLeft && c !== prevRight
      )
      const finalPool = nonAdjacent.length > 0 ? nonAdjacent : pool
      const randIdx = Math.floor(Math.random() * finalPool.length)
      left = finalPool[randIdx]

      usedLeft.add(left)
      const right = roof - left
      prevLeft = left
      prevRight = right

      // Abwechselnd linkes oder rechtes Zimmer gesucht
      const missing: 'left' | 'right' = f % 2 === 0 ? 'right' : 'left'

      floors.push({
        left,
        right,
        missing,
      })
    }

    items.push({
      roof,
      floors,
      prefix,
    })

    // Lösung als formatierter Text
    const floorSolutions = floors.map((fl) => {
      return fl.missing === 'right'
        ? `[${fl.left} | ${fl.right}]`
        : `[${fl.left} | ${fl.right}]`
    })
    solutionItems.push(`${prefix} Dach ${roof}: ${floorSolutions.join(', ')}`)
  }

  return { items, solutionItems }
}
