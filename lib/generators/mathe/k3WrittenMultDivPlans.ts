import { mathSeed, mathPick } from './mathSeed'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type { GeneratedTask } from '@/types/tools'

export type K3BatchBType =
  | 'schriftlich_addition'
  | 'schriftlich_subtraktion'
  | 'schriftlich_fehlende_ziffern'
  | 'ueberschlag_kontrolle'
  | 'zehner_einmaleins'
  | 'halbschriftlich_multiplikation'
  | 'halbschriftlich_division'
  | 'kopfrechnen'
  | 'zahlenraetsel'

export const K3_BATCH_B_TYPES: readonly K3BatchBType[] = [
  'schriftlich_addition',
  'schriftlich_subtraktion',
  'schriftlich_fehlende_ziffern',
  'ueberschlag_kontrolle',
  'zehner_einmaleins',
  'halbschriftlich_multiplikation',
  'halbschriftlich_division',
  'kopfrechnen',
  'zahlenraetsel',
] as const

export const K3_BATCH_B_DEDICATED_TYPES = [
  'schriftlich_addition',
  'schriftlich_subtraktion',
  'schriftlich_fehlende_ziffern',
  'ueberschlag_kontrolle',
  'zehner_einmaleins',
  'halbschriftlich_multiplikation',
  'halbschriftlich_division',
] as const

export function isK3BatchBType(type: string): type is K3BatchBType {
  return (K3_BATCH_B_TYPES as readonly string[]).includes(type)
}

export function isK3BatchBDedicatedType(type: string): type is (typeof K3_BATCH_B_DEDICATED_TYPES)[number] {
  return (K3_BATCH_B_DEDICATED_TYPES as readonly string[]).includes(type)
}

export interface WrittenGridData {
  op: '+' | '-'
  /** Rows of 3 digits [H, Z, E]; null means blank/klecks for student */
  rows: (number | null)[][]
  /** Exact solution rows (same length as rows) */
  solutionRows: number[][]
  /** Carry / borrow row (length 3, e.g. [0, 1, 1] for carry into H/Z) */
  carryRow: (number | null)[]
  /** Result row [H, Z, E] (or 4 digits if >=1000, we keep <=999 in K3) */
  resultDigits: (number | null)[]
  solutionResult: number[]
  /** Optional wrong result shown for AB III error-finding */
  wrongResult?: number[]
}

export interface K3BatchBItem {
  k3BatchBPlan: true
  prefix: string
  plannedDemandLevel: MathTaskDemandLevel
  kind: K3BatchBType
  variant: string
  prompt: string
  writtenGrid?: WrittenGridData
  estimate?: {
    a: number
    b: number
    op: '+' | '-'
    roundA: number
    roundB: number
    estimateVal: number
    exactVal: number
    claimed?: number
    isPlausible?: boolean
  }
  drill?: {
    expr: string
    answer: string
    subLines?: { expr: string; answer: string }[]
  }
  stepCalc?: {
    expr: string
    steps: string[]
    result: string
    remainder?: number
  }
  statement?: string
  solution: string
}

function toDigits3(n: number): number[] {
  return [Math.floor(n / 100), Math.floor((n % 100) / 10), n % 10]
}

function addCarryRow(nums: number[]): (number | null)[] {
  const eSum = nums.reduce((s, n) => s + (n % 10), 0)
  const cZ = Math.floor(eSum / 10)
  const zSum = nums.reduce((s, n) => s + Math.floor((n % 100) / 10), 0) + cZ
  const cH = Math.floor(zSum / 10)
  return [cH > 0 ? cH : null, cZ > 0 ? cZ : null, null]
}

function subBorrowRow(a: number, b: number): (number | null)[] {
  const [ah, az, ae] = toDigits3(a)
  const [, bz, be] = toDigits3(b)
  const bZ = ae < be ? 1 : 0
  const bH = az < bz + bZ ? 1 : 0
  void ah
  return [bH > 0 ? 1 : null, bZ > 0 ? 1 : null, null]
}

export function buildK3BatchBItem(
  type: K3BatchBType,
  level: MathTaskDemandLevel,
  index: number,
  seedOffset = 0
): K3BatchBItem {
  const core = buildK3BatchBItemCore(type, level, index, seedOffset)
  return { ...core, prefix: `${String.fromCharCode(97 + (index % 26))})` }
}

function buildK3BatchBItemCore(
  type: K3BatchBType,
  level: MathTaskDemandLevel,
  index: number,
  seedOffset = 0
): Omit<K3BatchBItem, 'prefix'> {
  const rng = mathSeed(`k3b|${type}|${level}|${index}|${seedOffset}`)
  const int = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1))

  switch (type) {
    case 'schriftlich_addition': {
      if (level === 'AB_I') {
        const h1 = int(2, 5)
        const h2 = int(1, 8 - h1)
        const z1 = int(1, 5)
        const z2 = int(1, 4)
        const e1 = int(2, 6)
        const e2 = int(1, 9 - e1)
        const a = h1 * 100 + z1 * 10 + e1
        const b = h2 * 100 + z2 * 10 + e2
        const sum = a + b
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'add_grid_basic',
          prompt: 'Addiere schriftlich.',
          writtenGrid: {
            op: '+',
            rows: [toDigits3(a), toDigits3(b)],
            solutionRows: [toDigits3(a), toDigits3(b)],
            carryRow: addCarryRow([a, b]),
            resultDigits: [null, null, null],
            solutionResult: toDigits3(sum),
          },
          solution: `${a} + ${b} = ${sum}`,
        }
      }
      if (level === 'AB_II') {
        const h1 = int(2, 4)
        const h2 = int(2, 4)
        const z1 = int(5, 8)
        const z2 = int(5, 8)
        const e1 = int(6, 9)
        const e2 = int(5, 8)
        const a = h1 * 100 + z1 * 10 + e1
        const b = h2 * 100 + z2 * 10 + e2
        const sum = a + b
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'add_grid_carry',
          prompt: 'Addiere schriftlich mit Übertrag.',
          writtenGrid: {
            op: '+',
            rows: [toDigits3(a), toDigits3(b)],
            solutionRows: [toDigits3(a), toDigits3(b)],
            carryRow: addCarryRow([a, b]),
            resultDigits: [null, null, null],
            solutionResult: toDigits3(sum),
          },
          solution: `${a} + ${b} = ${sum}`,
        }
      }
      // AB III: Error-finding (forgotten carry)
      const h1 = int(2, 4)
      const h2 = int(2, 4)
      const z1 = int(4, 7)
      const z2 = int(2, 5)
      const e1 = int(6, 9)
      const e2 = int(5, 8)
      const a = h1 * 100 + z1 * 10 + e1
      const b = h2 * 100 + z2 * 10 + e2
      const sum = a + b
      const wrong = sum - 10
      return {
        k3BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'add_grid_error',
        prompt: `Fehlersuche: Tim rechnet ${a} + ${b} = ${wrong}. Finde den Übertragsfehler und rechne richtig.`,
        writtenGrid: {
          op: '+',
          rows: [toDigits3(a), toDigits3(b)],
          solutionRows: [toDigits3(a), toDigits3(b)],
          carryRow: addCarryRow([a, b]),
          resultDigits: [null, null, null],
          solutionResult: toDigits3(sum),
          wrongResult: toDigits3(wrong),
        },
        statement: `Fehler: ______________________________________________________`,
        solution: `Richtig: ${sum}. Tim hat den Übertrag 1 aus der Einerstelle (${e1} + ${e2} = ${e1 + e2}) vergessen.`,
      }
    }

    case 'schriftlich_subtraktion': {
      if (level === 'AB_I') {
        const h1 = int(5, 9)
        const h2 = int(1, h1 - 2)
        const z1 = int(5, 9)
        const z2 = int(1, z1 - 1)
        const e1 = int(5, 9)
        const e2 = int(1, e1 - 1)
        const a = h1 * 100 + z1 * 10 + e1
        const b = h2 * 100 + z2 * 10 + e2
        const diff = a - b
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'sub_grid_basic',
          prompt: 'Subtrahiere schriftlich.',
          writtenGrid: {
            op: '-',
            rows: [toDigits3(a), toDigits3(b)],
            solutionRows: [toDigits3(a), toDigits3(b)],
            carryRow: subBorrowRow(a, b),
            resultDigits: [null, null, null],
            solutionResult: toDigits3(diff),
          },
          solution: `${a} − ${b} = ${diff}`,
        }
      }
      if (level === 'AB_II') {
        // With borrow (including zero in tens every other item)
        const h1 = int(6, 9)
        const h2 = int(2, h1 - 2)
        const z1 = index % 2 === 0 ? 0 : int(1, 4)
        const z2 = int(5, 8)
        const e1 = int(1, 4)
        const e2 = int(6, 9)
        const a = h1 * 100 + z1 * 10 + e1
        const b = h2 * 100 + z2 * 10 + e2
        const diff = a - b
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'sub_grid_borrow',
          prompt: 'Subtrahiere schriftlich mit Übertrag.',
          writtenGrid: {
            op: '-',
            rows: [toDigits3(a), toDigits3(b)],
            solutionRows: [toDigits3(a), toDigits3(b)],
            carryRow: subBorrowRow(a, b),
            resultDigits: [null, null, null],
            solutionResult: toDigits3(diff),
          },
          solution: `${a} − ${b} = ${diff}`,
        }
      }
      // AB III: Smaller-from-larger misconception check
      const h1 = int(6, 9)
      const h2 = int(2, 4)
      const z1 = int(2, 4)
      const z2 = int(6, 8)
      const e1 = int(2, 4)
      const e2 = int(6, 8)
      const a = h1 * 100 + z1 * 10 + e1
      const b = h2 * 100 + z2 * 10 + e2
      const diff = a - b
      const wrong = (h1 - h2) * 100 + (z2 - z1) * 10 + (e2 - e1)
      return {
        k3BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'sub_grid_error',
        prompt: `Fehlersuche: Lea rechnet ${a} − ${b} = ${wrong}. Welchen typischen Fehler hat sie gemacht? Rechne richtig.`,
        writtenGrid: {
          op: '-',
          rows: [toDigits3(a), toDigits3(b)],
          solutionRows: [toDigits3(a), toDigits3(b)],
          carryRow: subBorrowRow(a, b),
          resultDigits: [null, null, null],
          solutionResult: toDigits3(diff),
          wrongResult: toDigits3(wrong),
        },
        statement: `Fehler: ______________________________________________________`,
        solution: `Richtig: ${diff}. Lea hat stellenweise einfach die kleinere von der größeren Ziffer abgezogen statt zu entbündeln.`,
      }
    }

    case 'schriftlich_fehlende_ziffern': {
      if (level === 'AB_I') {
        const h1 = int(2, 5)
        const h2 = int(1, 8 - h1)
        const z1 = int(2, 5)
        const z2 = int(1, 4)
        const e1 = int(2, 5)
        const e2 = int(1, 4)
        const a = h1 * 100 + z1 * 10 + e1
        const b = h2 * 100 + z2 * 10 + e2
        const sum = a + b
        const r1 = toDigits3(a)
        const r2 = toDigits3(b)
        const res = toDigits3(sum)
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'klecks_add_basic',
          prompt: 'Finde die fehlenden Ziffern.',
          writtenGrid: {
            op: '+',
            rows: [
              [r1[0], null, r1[2]],
              [r2[0], r2[1], null],
            ],
            solutionRows: [r1, r2],
            carryRow: addCarryRow([a, b]),
            resultDigits: [null, res[1], res[2]],
            solutionResult: res,
          },
          solution: `${a} + ${b} = ${sum}`,
        }
      }
      if (level === 'AB_II') {
        const h1 = int(2, 4)
        const h2 = int(2, 4)
        const z1 = int(5, 8)
        const z2 = int(5, 7)
        const e1 = int(6, 9)
        const e2 = int(5, 8)
        const a = h1 * 100 + z1 * 10 + e1
        const b = h2 * 100 + z2 * 10 + e2
        const sum = a + b
        const r1 = toDigits3(a)
        const r2 = toDigits3(b)
        const res = toDigits3(sum)
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'klecks_add_carry',
          prompt: 'Klecksaufgabe mit Übertrag!',
          writtenGrid: {
            op: '+',
            rows: [
              [r1[0], null, r1[2]],
              [null, r2[1], null],
            ],
            solutionRows: [r1, r2],
            carryRow: addCarryRow([a, b]),
            resultDigits: [res[0], res[1], res[2]],
            solutionResult: res,
          },
          solution: `${a} + ${b} = ${sum}`,
        }
      }
      // AB III: Subtraction klecks
      const h1 = int(6, 9)
      const h2 = int(2, 4)
      const z1 = int(2, 4)
      const z2 = int(5, 8)
      const e1 = int(3, 5)
      const e2 = int(6, 9)
      const a = h1 * 100 + z1 * 10 + e1
      const b = h2 * 100 + z2 * 10 + e2
      const diff = a - b
      const r1 = toDigits3(a)
      const r2 = toDigits3(b)
      const res = toDigits3(diff)
      return {
        k3BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'klecks_sub',
        prompt: 'Knobel-Klecksaufgabe (Minus): Finde alle fehlenden Ziffern und prüfe mit der Umkehraufgabe.',
        writtenGrid: {
          op: '-',
          rows: [
            [r1[0], null, r1[2]],
            [null, r2[1], null],
          ],
          solutionRows: [r1, r2],
          carryRow: subBorrowRow(a, b),
          resultDigits: [res[0], res[1], res[2]],
          solutionResult: res,
        },
        statement: `Probe (Plus): ________ + ________ = ________`,
        solution: `${a} − ${b} = ${diff} (Probe: ${diff} + ${b} = ${a})`,
      }
    }

    case 'ueberschlag_kontrolle': {
      const isAdd = index % 2 === 0
      const a = isAdd ? int(215, 585) : int(585, 895)
      const b = isAdd ? int(185, 395) : int(185, 395)
      const roundA = Math.round(a / 100) * 100
      const roundB = Math.round(b / 100) * 100
      const estimateVal = isAdd ? roundA + roundB : roundA - roundB
      const exactVal = isAdd ? a + b : a - b
      const op: '+' | '-' = isAdd ? '+' : '-'
      const opSym = isAdd ? '+' : '−'

      if (level === 'AB_I') {
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'estimate_round',
          prompt: 'Runde auf Hunderter und überschlage.',
          estimate: { a, b, op, roundA, roundB, estimateVal, exactVal },
          solution: `Ü: ${roundA} ${opSym} ${roundB} = ${estimateVal} (genau: ${exactVal})`,
        }
      }
      if (level === 'AB_II') {
        const wrong = index % 3 === 0 ? exactVal : exactVal + (isAdd ? 100 : -100)
        const plausible = Math.abs(wrong - estimateVal) <= 95
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'estimate_check',
          prompt: `Prüfe mit Überschlag: Kann ${a} ${opSym} ${b} = ${wrong} stimmen?`,
          estimate: { a, b, op, roundA, roundB, estimateVal, exactVal, claimed: wrong, isPlausible: plausible },
          solution: `Ü: ${roundA} ${opSym} ${roundB} = ${estimateVal}. Behauptung ${wrong}: ${wrong === exactVal ? 'stimmt' : `falsch (genau: ${exactVal})`}.`,
        }
      }
      const c1 = exactVal - 100
      const c2 = exactVal
      const c3 = exactVal + 110
      return {
        k3BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'estimate_choose',
        prompt: `Welches Ergebnis passt zu ${a} ${opSym} ${b}? Kreise ein und begründe mit dem Überschlag:  ${c1}   ·   ${c2}   ·   ${c3}`,
        estimate: { a, b, op, roundA, roundB, estimateVal, exactVal },
        statement: `Überschlag: _______ ${opSym} _______ = _______   ·   Richtig ist: _______`,
        solution: `Ü: ${roundA} ${opSym} ${roundB} = ${estimateVal} → nur ${c2} liegt nah am Überschlag.`,
      }
    }

    case 'zehner_einmaleins': {
      const f1 = int(2, 9)
      const f2 = int(2, 9)
      const tens = f2 * 10
      const prod = f1 * tens
      if (level === 'AB_I') {
        const isDiv = index % 2 === 1
        const expr = isDiv ? `${prod} : ${f1} = ____` : `${f1} · ${tens} = ____`
        const ans = isDiv ? String(tens) : String(prod)
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: isDiv ? 'tens_div' : 'tens_mult',
          prompt: isDiv ? 'Zehner-Teilen' : 'Zehner-Einmaleins',
          drill: { expr, answer: ans },
          solution: ans,
        }
      }
      if (level === 'AB_II') {
        const isDiv = index % 2 === 1
        const expr = isDiv ? `${prod} : ____ = ${tens}` : `____ · ${tens} = ${prod}`
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'tens_missing',
          prompt: 'Fehlende Zahl finden',
          drill: { expr, answer: String(f1) },
          solution: `${f1} (${f1} · ${tens} = ${prod})`,
        }
      }
      // AB III: Family of 4 + zero-rule reasoning
      const subLines = [
        { expr: `${f1} · ${f2} = ____`, answer: String(f1 * f2) },
        { expr: `${f1} · ${tens} = ____`, answer: String(prod) },
        { expr: `${prod} : ${f1} = ____`, answer: String(tens) },
        { expr: `${prod} : ${tens} = ____`, answer: String(f1) },
      ]
      return {
        k3BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'tens_family',
        prompt: `Rechne die verwandten Aufgaben. Warum hat 5 · 60 zwei Nullen, obwohl nur ein Faktor eine Null hat?`,
        drill: { expr: subLines[0].expr, answer: subLines[0].answer, subLines },
        statement: `Erklärung: ______________________________________________________`,
        solution: `${f1 * f2}, ${prod}, ${tens}, ${f1}. Bei 5 · 60 ergibt schon 5 · 6 = 30 eine Null, mit der Zehner-Null wird es 300.`,
      }
    }

    case 'halbschriftlich_multiplikation': {
      if (level === 'AB_I') {
        const f = int(2, 5)
        const z = int(1, 4) * 10
        const e = int(2, 8)
        const b = z + e
        const prod = f * b
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'semi_mult_2digit',
          prompt: 'Multipliziere halbschriftlich in Schritten.',
          stepCalc: {
            expr: `${f} · ${b}`,
            steps: [`${f} · ${z} = ${f * z}`, `${f} · ${e} = ${f * e}`, `${f * z} + ${f * e} = ${prod}`],
            result: String(prod),
          },
          solution: `${f} · ${b} = ${prod}`,
        }
      }
      if (level === 'AB_II') {
        const f = int(3, 7)
        const z = int(5, 9) * 10
        const e = int(4, 9)
        const b = z + e
        const prod = f * b
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'semi_mult_carry',
          prompt: 'Zerlege geschickt und multipliziere halbschriftlich.',
          stepCalc: {
            expr: `${f} · ${b}`,
            steps: [`${f} · ${z} = ${f * z}`, `${f} · ${e} = ${f * e}`, `${f * z} + ${f * e} = ${prod}`],
            result: String(prod),
          },
          solution: `${f} · ${b} = ${prod}`,
        }
      }
      const f = int(3, 6)
      const z = int(2, 5) * 10
      const e = int(4, 8)
      const b = z + e
      const prod = f * b
      const wrong = f * z + e
      return {
        k3BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'semi_mult_error',
        prompt: `Fehlersuche: Paul rechnet ${f} · ${b} = ${f * z} + ${e} = ${wrong}. Welchen Fehler hat er gemacht? Rechne richtig.`,
        stepCalc: {
          expr: `${f} · ${b}`,
          steps: [`${f} · ${z} = ${f * z}`, `${f} · ${e} = ${f * e}`, `${f * z} + ${f * e} = ${prod}`],
          result: String(prod),
        },
        statement: `Fehler: ______________________________________________________`,
        solution: `Richtig: ${prod}. Paul hat vergessen, auch die Einer (${e}) mit ${f} zu multiplizieren.`,
      }
    }

    case 'halbschriftlich_division': {
      if (level === 'AB_I') {
        const d = mathPick(rng, [2, 3, 4, 5])
        const qZ = int(1, 3) * 10
        const qE = int(1, 5)
        const p1 = d * qZ
        const p2 = d * qE
        const dividend = p1 + p2
        const q = qZ + qE
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'semi_div_clean',
          prompt: 'Dividiere halbschriftlich in Schritten.',
          stepCalc: {
            expr: `${dividend} : ${d}`,
            steps: [`${p1} : ${d} = ${qZ}`, `${p2} : ${d} = ${qE}`, `${qZ} + ${qE} = ${q}`],
            result: String(q),
          },
          solution: `${dividend} : ${d} = ${q}`,
        }
      }
      if (level === 'AB_II') {
        const d = mathPick(rng, [3, 4, 5, 6, 7])
        const qZ = int(1, 2) * 10
        const qE = int(2, 7)
        const rem = index % 2 === 1 ? int(1, d - 1) : 0
        const p1 = d * qZ
        const p2 = d * qE + rem
        const dividend = p1 + p2
        const q = qZ + qE
        const resStr = rem > 0 ? `${q} R ${rem}` : String(q)
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: rem > 0 ? 'semi_div_rem' : 'semi_div_split',
          prompt: rem > 0 ? 'Dividiere halbschriftlich (mit Rest).' : 'Dividiere halbschriftlich (geschickt zerlegen).',
          stepCalc: {
            expr: `${dividend} : ${d}`,
            steps: [
              `${p1} : ${d} = ${qZ}`,
              rem > 0 ? `${p2} : ${d} = ${qE} R ${rem}` : `${p2} : ${d} = ${qE}`,
              `Ergebnis: ${resStr}`,
            ],
            result: resStr,
            remainder: rem,
          },
          solution: `${dividend} : ${d} = ${resStr}`,
        }
      }
      // AB III: Division with remainder + Probe
      const d = mathPick(rng, [4, 5, 6, 7])
      const q = int(13, 24)
      const rem = int(1, d - 1)
      const dividend = q * d + rem
      return {
        k3BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'semi_div_probe',
        prompt: `Rechne ${dividend} : ${d} mit Rest und überprüfe dein Ergebnis mit der Umkehraufgabe (Probe).`,
        stepCalc: {
          expr: `${dividend} : ${d}`,
          steps: [`${dividend} : ${d} = ${q} R ${rem}`, `Probe: ${q} · ${d} + ${rem} = ${dividend}`],
          result: `${q} R ${rem}`,
          remainder: rem,
        },
        statement: `Probe: _______ · ${d} + _______ = ${dividend}`,
        solution: `${q} R ${rem} (Probe: ${q} · ${d} + ${rem} = ${q * d} + ${rem} = ${dividend})`,
      }
    }

    case 'kopfrechnen': {
      // Grade 3 mixed mental math up to 1.000
      if (level === 'AB_I') {
        const mode = index % 4
        if (mode === 0) {
          const a = int(21, 58) * 10
          const b = int(11, 35) * 10
          return {
            k3BatchBPlan: true,
            plannedDemandLevel: level,
            kind: type,
            variant: 'k3_mental_add',
            prompt: 'Kopfrechnen',
            drill: { expr: `${a} + ${b} = ____`, answer: String(a + b) },
            solution: String(a + b),
          }
        }
        if (mode === 1) {
          const a = int(45, 95) * 10
          const b = int(12, 34) * 10
          return {
            k3BatchBPlan: true,
            plannedDemandLevel: level,
            kind: type,
            variant: 'k3_mental_sub',
            prompt: 'Kopfrechnen',
            drill: { expr: `${a} − ${b} = ____`, answer: String(a - b) },
            solution: String(a - b),
          }
        }
        if (mode === 2) {
          const f1 = int(3, 9)
          const f2 = int(2, 9) * 10
          return {
            k3BatchBPlan: true,
            plannedDemandLevel: level,
            kind: type,
            variant: 'k3_mental_mult',
            prompt: 'Kopfrechnen',
            drill: { expr: `${f1} · ${f2} = ____`, answer: String(f1 * f2) },
            solution: String(f1 * f2),
          }
        }
        const d = int(3, 9)
        const q = int(2, 9) * 10
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'k3_mental_div',
          prompt: 'Kopfrechnen',
          drill: { expr: `${d * q} : ${d} = ____`, answer: String(q) },
          solution: String(q),
        }
      }
      if (level === 'AB_II') {
        const a = int(2, 6) * 100 + int(2, 8) * 10
        const b = int(1, 3) * 100 + int(1, 7) * 10
        const sum = a + b
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'k3_mental_gap',
          prompt: 'Finde die fehlende Zahl.',
          drill: { expr: `${a} + ____ = ${sum}`, answer: String(b) },
          solution: `${a} + ${b} = ${sum}`,
        }
      }
      const start = int(15, 35) * 10
      const add1 = 150
      const sub1 = 80
      const res = start + add1 - sub1
      return {
        k3BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'k3_mental_chain',
        prompt: `Rechenkette: Starte bei ${start} → (+ ${add1}) → (− ${sub1}) → (: 2). Welche Zielzahl erhältst du?`,
        statement: `${start} → ______ → ______ → Zielzahl: ______`,
        solution: `${start} → ${start + add1} → ${res} → ${res / 2}`,
      }
    }

    case 'zahlenraetsel': {
      if (level === 'AB_I') {
        const x = int(15, 45) * 10
        const delta = int(12, 30) * 10
        const target = x + delta
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'riddle_k3_basic',
          prompt: `Ich denke mir eine Zahl. Wenn ich ${delta} dazuzähle, erhalte ich ${target}. Wie heißt meine Zahl?`,
          statement: `Rechnung: _____________________   ·   Zahl: _______`,
          solution: `${target} − ${delta} = ${x}`,
        }
      }
      if (level === 'AB_II') {
        const x = int(12, 40) * 10
        const mult = mathPick(rng, [2, 3, 4])
        const add = int(4, 9) * 10
        const target = x * mult + add
        return {
          k3BatchBPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'riddle_k3_two_step',
          prompt: `Wenn ich meine Zahl mit ${mult} multipliziere und dann ${add} addiere, erhalte ich ${target}. Wie heißt meine Zahl?`,
          statement: `Rückwärts rechnen: __________________________   ·   Zahl: _______`,
          solution: `(${target} − ${add}) : ${mult} = ${x * mult} : ${mult} = ${x}`,
        }
      }
      const x = int(20, 45) * 10
      const doubleX = x * 2
      const halfX = x / 2
      const diff = doubleX - halfX
      return {
        k3BatchBPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'riddle_k3_knobel',
        prompt: `Knobelrätsel: Das Doppelte meiner Zahl ist um ${diff} größer als die Hälfte meiner Zahl. Wie heißt meine Zahl? Prüfe mit einer Rechnung!`,
        statement: `Gesuchte Zahl: _______   ·   Probe: ____________________________________`,
        solution: `Zahl: ${x} (Doppeltes: ${doubleX}, Hälfte: ${halfX}, Unterschied: ${doubleX} − ${halfX} = ${diff}).`,
      }
    }
  }
}

const K3_BATCH_B_META: Record<K3BatchBType, { title: string; instruction: string }> = {
  schriftlich_addition: { title: 'Schriftliche Addition (im Kästchenraster)', instruction: 'Addiere schriftlich im Stellenwertraster. Achte auf den Übertrag!' },
  schriftlich_subtraktion: { title: 'Schriftliche Subtraktion (im Kästchenraster)', instruction: 'Subtrahiere schriftlich im Stellenwertraster. Achte auf das Entbündeln!' },
  schriftlich_fehlende_ziffern: { title: 'Fehlende Ziffern in schriftlichen Aufgaben', instruction: 'Finde die fehlenden Ziffern (Klecksaufgaben) im Stellenwertraster.' },
  ueberschlag_kontrolle: { title: 'Überschlagsrechnung & Kontrolle', instruction: 'Runde auf Hunderter, überschlage und prüfe die Ergebnisse.' },
  zehner_einmaleins: { title: 'Zehner-Einmaleins (z.B. 4 · 60, 240 : 6)', instruction: 'Nutze das kleine Einmaleins für die Aufgaben mit Zehnerzahlen.' },
  halbschriftlich_multiplikation: { title: 'Halbschriftliche Multiplikation (in Schritten)', instruction: 'Zerlege die große Zahl in Zehner und Einer und rechne schrittweise.' },
  halbschriftlich_division: { title: 'Halbschriftliche Division (mit und ohne Rest)', instruction: 'Zerlege geschickt in passende Teilaufgaben und dividiere schrittweise.' },
  kopfrechnen: { title: 'Kopfrechnen / Grundrechenarten (ZR 1.000)', instruction: 'Rechne im Kopf und ergänze die fehlenden Zahlen.' },
  zahlenraetsel: { title: 'Zahlenrätsel (bis 1.000)', instruction: 'Löse die Zahlenrätsel durch geschicktes Rückwärtsrechnen.' },
}

export function buildK3BatchBPlan(
  type: K3BatchBType,
  levels: MathTaskDemandLevel[],
  seedOffset = 0
): K3BatchBItem[] {
  return levels.map((level, index) => buildK3BatchBItem(type, level, index, seedOffset))
}

export function generateK3BatchBPlan(
  type: K3BatchBType,
  levels: MathTaskDemandLevel[],
  seedOffset?: number
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seed = seedOffset ?? Math.floor(Math.random() * 17)
  const items = buildK3BatchBPlan(type, safeLevels, seed)
  return {
    id: 1,
    type,
    title: K3_BATCH_B_META[type].title,
    instruction: K3_BATCH_B_META[type].instruction,
    items,
    solutionItems: items.map(item => `${item.prefix} ${item.solution}`),
  }
}
