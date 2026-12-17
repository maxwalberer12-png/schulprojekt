import type { GeneratedTask } from '@/types/tools'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'

export const K2_ARITHMETIC_PLAN_TYPES = [
  'halbschriftlich_addition_k2',
  'halbschriftlich_subtraktion_k2',
  'kopfrechnen_k2',
  'zahlenmauern',
  'einmaleins_punktefeld',
  'einmaleins',
  'einmaleins_kernaufgaben',
  'einmaleins_quadratzahlen',
  'einmaleins_tauschaufgaben',
  'division',
  'division_rest',
  'einmaleins_umkehr',
] as const

export type K2ArithmeticPlanType = (typeof K2_ARITHMETIC_PLAN_TYPES)[number]

export function isK2ArithmeticPlanType(type: string): type is K2ArithmeticPlanType {
  return K2_ARITHMETIC_PLAN_TYPES.some(candidate => candidate === type)
}

export interface K2ArithmeticPlanItem {
  prefix: string
  level: MathTaskDemandLevel
  plannedDemandLevel: MathTaskDemandLevel
  k2ArithmeticPlan: true
  cardType: K2ArithmeticPlanType
  variant:
    | 'semiAddStep'
    | 'semiAddSplit'
    | 'semiAddError'
    | 'semiSubStep'
    | 'semiSubCheck'
    | 'semiSubError'
    | 'mental100'
    | 'mental100Gap'
    | 'mental100Trick'
    | 'wall100Base'
    | 'wall100Mixed'
    | 'wall100Error'
    | 'dotArrayRead'
    | 'dotArrayBoth'
    | 'dotArraySplit'
    | 'multDirect'
    | 'multGap'
    | 'multSameProduct'
    | 'coreDerive'
    | 'coreTenMinus'
    | 'coreSplitExplain'
    | 'squareDirect'
    | 'squareNeighbor'
    | 'squareIntruder'
    | 'swapPair'
    | 'swapComplete'
    | 'swapExplain'
    | 'divDirect'
    | 'divGap'
    | 'divError'
    | 'divRestDirect'
    | 'divRestCheck'
    | 'divRestError'
    | 'familyComplete'
    | 'familyFromTriple'
    | 'familySquareWhy'
  prompt: string
  solution: string
  space: number
  a?: number
  b?: number
  c?: number
  op?: '+' | '−' | '·' | ':'
  step1A?: number
  step1B?: number
  step1Res?: number
  step2A?: number
  step2B?: number
  step2Res?: number
  wrongRes?: number
  wrongQuotient?: number
  wrongRemainder?: number
  quotient?: number
  remainder?: number
  // Zahlenmauer 3 Schichten (unten 3, mitte 2, oben 1)
  wallLayers?: number[][]
  wallMissing?: Array<{ row: number; col: number }>
  // Punktefeld / Zerlegung
  rows?: number
  cols?: number
  splitA?: number
  splitB?: number
  // Mehrfachlösungen / Ausreißer
  altA?: number
  altB?: number
  numberSet?: number[]
  intruder?: number
  trickText?: string
}

function randInt(maxExclusive: number): number {
  return Math.floor(Math.random() * maxExclusive)
}

function pick<T>(arr: readonly T[], index: number, seed: number): T {
  return arr[(index + seed) % arr.length]
}

// ── 1. Halbschriftliche Addition (ZR 100) ───────────────────────────────────
const SEMI_ADD_PAIRS: Array<[number, number]> = [
  [36, 27], [48, 35], [27, 46], [54, 28], [39, 44], [25, 38], [47, 26], [38, 45],
]

function buildSemiAdd(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2ArithmeticPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2ArithmeticPlan: true as const, cardType: 'halbschriftlich_addition_k2' as const }
  const [a, b] = pick(SEMI_ADD_PAIRS, index, seed)
  const bTens = Math.floor(b / 10) * 10
  const bOnes = b % 10
  const mid = a + bTens
  const res = a + b

  if (level === 'AB_I') {
    return {
      ...base, variant: 'semiAddStep', prompt: '', a, b, c: res,
      step1A: a, step1B: bTens, step1Res: mid, step2A: mid, step2B: bOnes, step2Res: res, space: 0,
      solution: `${a} + ${bTens} = ${mid}, ${mid} + ${bOnes} = ${res}.`,
    }
  }
  if (level === 'AB_II') {
    const aTens = Math.floor(a / 10) * 10
    const aOnes = a % 10
    return {
      ...base, variant: 'semiAddSplit', prompt: 'Rechne Zehner + Zehner und Einer + Einer.',
      a, b, c: res, step1A: aTens, step1B: bTens, step1Res: aTens + bTens,
      step2A: aOnes, step2B: bOnes, step2Res: aOnes + bOnes, space: 0,
      solution: `${aTens} + ${bTens} = ${aTens + bTens}, ${aOnes} + ${bOnes} = ${aOnes + bOnes} → ${res}.`,
    }
  }
  const wrongRes = res - 10 // classic forgotten carry ten
  return {
    ...base, variant: 'semiAddError',
    prompt: `Behauptung: „${a} + ${b} = ${wrongRes}.“ Stimmt das? Prüfe und verbessere.`,
    a, b, c: res, wrongRes, space: 0,
    solution: `Falsch (Zehnerübergang vergessen): ${a} + ${bTens} = ${mid}, ${mid} + ${bOnes} = ${res}.`,
  }
}

// ── 2. Halbschriftliche Subtraktion (ZR 100) ────────────────────────────────
const SEMI_SUB_PAIRS: Array<[number, number]> = [
  [63, 27], [72, 35], [84, 28], [51, 24], [75, 38], [62, 29], [91, 46], [83, 37],
]

function buildSemiSub(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2ArithmeticPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2ArithmeticPlan: true as const, cardType: 'halbschriftlich_subtraktion_k2' as const }
  const [a, b] = pick(SEMI_SUB_PAIRS, index, seed)
  const bTens = Math.floor(b / 10) * 10
  const bOnes = b % 10
  const mid = a - bTens
  const res = a - b

  if (level === 'AB_I') {
    return {
      ...base, variant: 'semiSubStep', prompt: '', a, b, c: res,
      step1A: a, step1B: bTens, step1Res: mid, step2A: mid, step2B: bOnes, step2Res: res, space: 0,
      solution: `${a} − ${bTens} = ${mid}, ${mid} − ${bOnes} = ${res}.`,
    }
  }
  if (level === 'AB_II') {
    return {
      ...base, variant: 'semiSubCheck', prompt: 'Rechne aus und kontrolliere mit der Umkehraufgabe.',
      a, b, c: res, step1A: a, step1B: bTens, step1Res: mid, step2A: mid, step2B: bOnes, step2Res: res, space: 0,
      solution: `${a} − ${b} = ${res} (Probe: ${res} + ${b} = ${a}).`,
    }
  }
  // Classic error: subtracting smaller digit from larger digit regardless of order
  const wrongOnes = Math.abs((a % 10) - (b % 10))
  const wrongRes = (Math.floor(a / 10) - Math.floor(b / 10)) * 10 + wrongOnes
  return {
    ...base, variant: 'semiSubError',
    prompt: `Behauptung: „${a} − ${b} = ${wrongRes}.“ Stimmt das? Verbessere.`,
    a, b, c: res, wrongRes, space: 0,
    solution: `Falsch (Einer vertauscht): ${a} − ${bTens} = ${mid}, ${mid} − ${bOnes} = ${res}.`,
  }
}

// ── 3. Kopfrechnen ZR 100 ───────────────────────────────────────────────────
const MENTAL_100: Array<{ a: number; b: number; op: '+' | '−' }> = [
  { a: 45, b: 20, op: '+' }, { a: 68, b: 30, op: '−' }, { a: 37, b: 8, op: '+' },
  { a: 52, b: 6, op: '−' }, { a: 64, b: 9, op: '+' }, { a: 81, b: 7, op: '−' },
  { a: 28, b: 40, op: '+' }, { a: 93, b: 50, op: '−' }, { a: 46, b: 7, op: '+' },
  { a: 74, b: 9, op: '−' }, { a: 55, b: 30, op: '+' }, { a: 63, b: 8, op: '−' },
]

function buildKopfrechnenK2(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2ArithmeticPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2ArithmeticPlan: true as const, cardType: 'kopfrechnen_k2' as const }
  const spec = pick(MENTAL_100, index, seed)
  const c = spec.op === '+' ? spec.a + spec.b : spec.a - spec.b

  if (level === 'AB_I') {
    return { ...base, variant: 'mental100', prompt: '', a: spec.a, b: spec.b, c, op: spec.op, space: 0, solution: `${spec.a} ${spec.op} ${spec.b} = ${c}` }
  }
  if (level === 'AB_II') {
    return { ...base, variant: 'mental100Gap', prompt: '', a: spec.a, b: spec.b, c, op: spec.op, space: 0, solution: `${spec.a} ${spec.op} ${spec.b} = ${c}` }
  }
  const tricks = [
    { a: 29, b: 35, c: 64, text: '30 + 35 − 1' },
    { a: 49, b: 26, c: 75, text: '50 + 26 − 1' },
    { a: 38, b: 25, c: 63, text: '40 + 25 − 2' },
    { a: 19, b: 47, c: 66, text: '20 + 47 − 1' },
  ] as const
  const t = pick(tricks, index, seed)
  return {
    ...base, variant: 'mental100Trick',
    prompt: `Rechne geschickt mit dem Nachbarzehner: ${t.a} + ${t.b}.`,
    a: t.a, b: t.b, c: t.c, op: '+', trickText: t.text, space: 0,
    solution: `${t.text} = ${t.c}.`,
  }
}

// ── 4. Zahlenmauern (ZR 100) ────────────────────────────────────────────────
const WALL_100_BASES: Array<[number, number, number]> = [
  [18, 14, 22], [24, 15, 19], [16, 23, 17], [28, 12, 25], [19, 21, 16], [15, 26, 18],
]

function buildWall100(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2ArithmeticPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2ArithmeticPlan: true as const, cardType: 'zahlenmauern' as const }
  const [x, y, z] = pick(WALL_100_BASES, index, seed)
  const m1 = x + y
  const m2 = y + z
  const top = m1 + m2
  const wallLayers = [[x, y, z], [m1, m2], [top]]

  if (level === 'AB_I') {
    return {
      ...base, variant: 'wall100Base', prompt: '', wallLayers,
      wallMissing: [{ row: 1, col: 0 }, { row: 1, col: 1 }, { row: 2, col: 0 }],
      space: 0, solution: `Mitte: ${m1}, ${m2}; Spitze: ${top}.`,
    }
  }
  if (level === 'AB_II') {
    return {
      ...base, variant: 'wall100Mixed', prompt: 'Finde die fehlenden Steine (auch durch Minusrechnen).', wallLayers,
      wallMissing: [{ row: 0, col: 1 }, { row: 0, col: 2 }, { row: 2, col: 0 }],
      space: 0, solution: `Unten: ${x}, ${y}, ${z}; Mitte: ${m1}, ${m2}; Spitze: ${top}.`,
    }
  }
  const wrongRes = top - 10
  return {
    ...base, variant: 'wall100Error',
    prompt: `In dieser Mauer stimmt der Spitzenstein (${wrongRes}) nicht. Berechne die richtige Spitze.`,
    wallLayers, wallMissing: [{ row: 2, col: 0 }], c: top, wrongRes, space: 0,
    solution: `${m1} + ${m2} = ${top} (nicht ${wrongRes}).`,
  }
}

// ── 5. Einmaleins am Punktefeld ─────────────────────────────────────────────
const DOT_ARRAYS: Array<[number, number]> = [
  [3, 4], [4, 5], [3, 6], [5, 4], [2, 7], [4, 6], [3, 5], [5, 6],
]

function buildPunktefeld(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2ArithmeticPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2ArithmeticPlan: true as const, cardType: 'einmaleins_punktefeld' as const }
  const [rows, cols] = pick(DOT_ARRAYS, index, seed)
  const prod = rows * cols

  if (level === 'AB_I') {
    return { ...base, variant: 'dotArrayRead', prompt: '', rows, cols, a: rows, b: cols, c: prod, space: 0, solution: `${rows} · ${cols} = ${prod}.` }
  }
  if (level === 'AB_II') {
    return {
      ...base, variant: 'dotArrayBoth', prompt: 'Schreibe Malaufgabe und Tauschaufgabe auf.',
      rows, cols, a: rows, b: cols, c: prod, space: 0,
      solution: `${rows} · ${cols} = ${prod} und ${cols} · ${rows} = ${prod}.`,
    }
  }
  const r = pick([6, 7, 8], index, seed)
  const col = pick([4, 5, 6], index, seed)
  const sA = 5
  const sB = r - 5
  return {
    ...base, variant: 'dotArraySplit',
    prompt: `Zerlege ${r} · ${col} in zwei leichtere Kernaufgaben (${sA} · ${col} + ${sB} · ${col}).`,
    rows: r, cols: col, a: r, b: col, c: r * col, splitA: sA, splitB: sB, space: 0,
    solution: `${sA} · ${col} + ${sB} · ${col} = ${sA * col} + ${sB * col} = ${r * col}.`,
  }
}

// ── 6. Kleines 1×1 ──────────────────────────────────────────────────────────
const MULT_PAIRS: Array<[number, number]> = [
  [3, 6], [4, 7], [6, 5], [8, 3], [7, 6], [9, 4], [5, 8], [6, 4], [7, 3], [8, 4], [9, 3], [6, 8],
]

function buildEinmaleins(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2ArithmeticPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2ArithmeticPlan: true as const, cardType: 'einmaleins' as const }
  const [a, b] = pick(MULT_PAIRS, index, seed)
  const c = a * b

  if (level === 'AB_I') {
    return { ...base, variant: 'multDirect', prompt: '', a, b, c, op: '·', space: 0, solution: `${a} · ${b} = ${c}` }
  }
  if (level === 'AB_II') {
    return { ...base, variant: 'multGap', prompt: '', a, b, c, op: '·', space: 0, solution: `${a} · ${b} = ${c}` }
  }
  const sameProds = [
    { c: 12, a: 3, b: 4, altA: 2, altB: 6 },
    { c: 24, a: 4, b: 6, altA: 3, altB: 8 },
    { c: 18, a: 3, b: 6, altA: 2, altB: 9 },
    { c: 16, a: 4, b: 4, altA: 2, altB: 8 },
  ] as const
  const sp = pick(sameProds, index, seed)
  return {
    ...base, variant: 'multSameProduct',
    prompt: `Finde zwei verschiedene Malaufgaben mit dem Ergebnis ${sp.c}.`,
    a: sp.a, b: sp.b, c: sp.c, altA: sp.altA, altB: sp.altB, space: 0,
    solution: `${sp.a} · ${sp.b} = ${sp.c} und ${sp.altA} · ${sp.altB} = ${sp.c}.`,
  }
}

// ── 7. Kernaufgaben (1×, 2×, 5×, 10×) ───────────────────────────────────────
function buildKernaufgaben(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2ArithmeticPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2ArithmeticPlan: true as const, cardType: 'einmaleins_kernaufgaben' as const }
  const factor = pick([3, 4, 6, 7, 8, 9], index, seed)

  if (level === 'AB_I') {
    return {
      ...base, variant: 'coreDerive', prompt: `Nutze die 5er-Kernaufgabe für 6 · ${factor}.`,
      a: 6, b: factor, c: 6 * factor, step1A: 5, step1B: factor, step1Res: 5 * factor, space: 0,
      solution: `5 · ${factor} = ${5 * factor} → 6 · ${factor} = ${5 * factor} + ${factor} = ${6 * factor}.`,
    }
  }
  if (level === 'AB_II') {
    return {
      ...base, variant: 'coreTenMinus', prompt: `Nutze die 10er-Kernaufgabe für 9 · ${factor}.`,
      a: 9, b: factor, c: 9 * factor, step1A: 10, step1B: factor, step1Res: 10 * factor, space: 0,
      solution: `10 · ${factor} = ${10 * factor} → 9 · ${factor} = ${10 * factor} − ${factor} = ${9 * factor}.`,
    }
  }
  return {
    ...base, variant: 'coreSplitExplain',
    prompt: `Zerlege 7 · ${factor} mit zwei Kernaufgaben (5 · ${factor} und 2 · ${factor}).`,
    a: 7, b: factor, c: 7 * factor, splitA: 5, splitB: 2, space: 0,
    solution: `5 · ${factor} = ${5 * factor}, 2 · ${factor} = ${2 * factor} → ${5 * factor} + ${2 * factor} = ${7 * factor}.`,
  }
}

// ── 8. Quadratzahlen ────────────────────────────────────────────────────────
function buildQuadratzahlen(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2ArithmeticPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2ArithmeticPlan: true as const, cardType: 'einmaleins_quadratzahlen' as const }
  const n = pick([2, 3, 4, 5, 6, 7, 8, 9, 10], index, seed)

  if (level === 'AB_I') {
    return { ...base, variant: 'squareDirect', prompt: '', a: n, b: n, c: n * n, space: 0, solution: `${n} · ${n} = ${n * n}` }
  }
  if (level === 'AB_II') {
    const k = pick([4, 5, 6, 7, 8], index, seed)
    return {
      ...base, variant: 'squareNeighbor', prompt: `Nutze die Quadratzahl ${k} · ${k}.`,
      a: k, b: k + 1, c: k * (k + 1), step1Res: k * k, space: 0,
      solution: `${k} · ${k} = ${k * k} → ${k + 1} · ${k} = ${k * k} + ${k} = ${k * (k + 1)}.`,
    }
  }
  const sets = [
    { nums: [16, 25, 32, 36], intruder: 32 },
    { nums: [9, 16, 20, 25], intruder: 20 },
    { nums: [36, 49, 54, 64], intruder: 54 },
    { nums: [4, 9, 15, 16], intruder: 15 },
  ] as const
  const s = pick(sets, index, seed)
  return {
    ...base, variant: 'squareIntruder',
    prompt: 'Welche Zahl ist KEINE Quadratzahl? Streiche sie durch.',
    numberSet: [...s.nums], intruder: s.intruder, space: 0,
    solution: `${s.intruder} ist keine Quadratzahl.`,
  }
}

// ── 9. Tauschaufgaben ───────────────────────────────────────────────────────
function buildTauschaufgaben(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2ArithmeticPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2ArithmeticPlan: true as const, cardType: 'einmaleins_tauschaufgaben' as const }
  const [a, b] = pick(MULT_PAIRS, index, seed)
  const c = a * b

  if (level === 'AB_I') {
    return { ...base, variant: 'swapPair', prompt: '', a, b, c, space: 0, solution: `${a} · ${b} = ${c}, ${b} · ${a} = ${c}` }
  }
  if (level === 'AB_II') {
    return { ...base, variant: 'swapComplete', prompt: 'Schreibe die leichtere Tauschaufgabe dazu und rechne aus.', a, b, c, space: 0, solution: `${b} · ${a} = ${c}` }
  }
  return {
    ...base, variant: 'swapExplain',
    prompt: `Warum haben ${a} · ${b} und ${b} · ${a} immer das gleiche Ergebnis?`,
    a, b, c, space: 0,
    solution: `Beide bilden dasselbe Punkte-Rechteck (nur gedreht): ${a} · ${b} = ${b} · ${a} = ${c}.`,
  }
}

// ── 10. Division (ohne Rest) ────────────────────────────────────────────────
const DIV_SPECS: Array<[number, number]> = [
  [3, 6], [4, 7], [5, 8], [6, 4], [7, 3], [8, 4], [9, 5], [6, 7], [4, 9], [8, 3], [5, 7], [6, 6],
]

function buildDivision(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2ArithmeticPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2ArithmeticPlan: true as const, cardType: 'division' as const }
  const [q, b] = pick(DIV_SPECS, index, seed)
  const c = q * b

  if (level === 'AB_I') {
    return { ...base, variant: 'divDirect', prompt: '', a: c, b, c: q, op: ':', space: 0, solution: `${c} : ${b} = ${q}` }
  }
  if (level === 'AB_II') {
    return { ...base, variant: 'divGap', prompt: '', a: c, b, c: q, op: ':', space: 0, solution: `${c} : ${b} = ${q} (denn ${q} · ${b} = ${c})` }
  }
  const wrongQ = q > 2 ? q - 1 : q + 1
  return {
    ...base, variant: 'divError',
    prompt: `Behauptung: „${c} : ${b} = ${wrongQ}.“ Prüfe mit der Malaufgabe und verbessere.`,
    a: c, b, c: q, wrongQuotient: wrongQ, space: 0,
    solution: `Falsch (${wrongQ} · ${b} = ${wrongQ * b} ≠ ${c}). Richtig: ${c} : ${b} = ${q}.`,
  }
}

// ── 11. Division mit Rest ───────────────────────────────────────────────────
const DIV_REST_SPECS: Array<{ c: number; b: number }> = [
  { c: 17, b: 5 }, { c: 23, b: 4 }, { c: 29, b: 6 }, { c: 19, b: 3 },
  { c: 34, b: 5 }, { c: 26, b: 4 }, { c: 31, b: 6 }, { c: 25, b: 3 },
]

function buildDivisionRest(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2ArithmeticPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2ArithmeticPlan: true as const, cardType: 'division_rest' as const }
  const spec = pick(DIV_REST_SPECS, index, seed)
  const quotient = Math.floor(spec.c / spec.b)
  const remainder = spec.c % spec.b

  if (level === 'AB_I') {
    return {
      ...base, variant: 'divRestDirect', prompt: '', a: spec.c, b: spec.b, quotient, remainder, space: 0,
      solution: `${spec.c} : ${spec.b} = ${quotient} R ${remainder}`,
    }
  }
  if (level === 'AB_II') {
    return {
      ...base, variant: 'divRestCheck', prompt: 'Rechne aus und mache die Probe.',
      a: spec.c, b: spec.b, quotient, remainder, space: 0,
      solution: `${spec.c} : ${spec.b} = ${quotient} R ${remainder} (Probe: ${quotient} · ${spec.b} + ${remainder} = ${spec.c}).`,
    }
  }
  // Classic mistake: remainder >= divisor!
  const wrongQ = quotient - 1
  const wrongR = remainder + spec.b
  return {
    ...base, variant: 'divRestError',
    prompt: `Behauptung: „${spec.c} : ${spec.b} = ${wrongQ} R ${wrongR}.“ Warum stimmt das nicht? Verbessere.`,
    a: spec.c, b: spec.b, quotient, remainder, wrongQuotient: wrongQ, wrongRemainder: wrongR, space: 0,
    solution: `Falsch: Der Rest (${wrongR}) muss kleiner als ${spec.b} sein! Richtig: ${quotient} R ${remainder}.`,
  }
}

// ── 12. Aufgabenfamilien (Mal & Geteilt) ────────────────────────────────────
function buildUmkehr(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2ArithmeticPlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2ArithmeticPlan: true as const, cardType: 'einmaleins_umkehr' as const }
  const [a, b] = pick(MULT_PAIRS, index, seed)
  const c = a * b

  if (level === 'AB_I') {
    return {
      ...base, variant: 'familyComplete', prompt: '', a, b, c, space: 0,
      solution: `${a} · ${b} = ${c}, ${b} · ${a} = ${c}, ${c} : ${a} = ${b}, ${c} : ${b} = ${a}.`,
    }
  }
  if (level === 'AB_II') {
    return {
      ...base, variant: 'familyFromTriple', prompt: `Bilde alle vier Aufgaben mit ${a}, ${b} und ${c}.`,
      a, b, c, space: 0,
      solution: `${a} · ${b} = ${c}, ${b} · ${a} = ${c}, ${c} : ${a} = ${b}, ${c} : ${b} = ${a}.`,
    }
  }
  const sq = pick([4, 5, 6, 7], index, seed)
  return {
    ...base, variant: 'familySquareWhy',
    prompt: `Bilde die Aufgabenfamilie zu ${sq}, ${sq} und ${sq * sq}. Warum sind es nur 2 Aufgaben?`,
    a: sq, b: sq, c: sq * sq, space: 0,
    solution: `${sq} · ${sq} = ${sq * sq} und ${sq * sq} : ${sq} = ${sq} (beide Faktoren sind gleich).`,
  }
}

const META: Record<K2ArithmeticPlanType, { title: string; instruction: string }> = {
  halbschriftlich_addition_k2: { title: 'Halbschriftliche Addition bis 100', instruction: 'Rechne schrittweise (erst die Zehner, dann die Einer).' },
  halbschriftlich_subtraktion_k2: { title: 'Halbschriftliche Subtraktion bis 100', instruction: 'Rechne schrittweise (erst die Zehner abziehen, dann die Einer).' },
  kopfrechnen_k2: { title: 'Kopfrechnen im ZR 100', instruction: 'Rechne sauber im Kopf und trage das Ergebnis ein.' },
  zahlenmauern: { title: 'Zahlenmauern bis 100', instruction: 'Zwei benachbarte Steine ergeben zusammen den Stein darüber.' },
  einmaleins_punktefeld: { title: 'Einmaleins am Punktefeld', instruction: 'Lies die Reihen und Spalten am Punktefeld als Malaufgabe ab.' },
  einmaleins: { title: 'Kleines Einmaleins', instruction: 'Löse die Malaufgaben sicher im Kopf.' },
  einmaleins_kernaufgaben: { title: 'Kernaufgaben (1×, 2×, 5×, 10×)', instruction: 'Leite schwierige Malaufgaben geschickt von den Kernaufgaben ab.' },
  einmaleins_quadratzahlen: { title: 'Quadratzahlen im 1×1', instruction: 'Berechne die Quadratzahlen und nutze sie für Nachbaraufgaben.' },
  einmaleins_tauschaufgaben: { title: 'Tauschaufgaben beim Malrechnen', instruction: 'Nutze die Tauschaufgabe zum leichteren Rechnen.' },
  division: { title: 'Division (Geteiltaufgaben)', instruction: 'Teile gerecht auf. Die Umkehraufgabe hilft dir zur Kontrolle.' },
  division_rest: { title: 'Division mit Rest', instruction: 'Rechne mit Rest. Achte darauf: Der Rest ist immer kleiner als der Teiler.' },
  einmaleins_umkehr: { title: 'Aufgabenfamilien (Mal & Geteilt)', instruction: 'Schreibe zu jedem Zahlendreieck die passende Aufgabenfamilie auf.' },
}

export function generateK2ArithmeticPlan(
  type: K2ArithmeticPlanType,
  levels: MathTaskDemandLevel[]
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seed = randInt(11)

  const items: K2ArithmeticPlanItem[] = safeLevels.map((level, index) => {
    const prefix = `${String.fromCharCode(97 + index)})`
    switch (type) {
      case 'halbschriftlich_addition_k2': return buildSemiAdd(prefix, level, index, seed)
      case 'halbschriftlich_subtraktion_k2': return buildSemiSub(prefix, level, index, seed)
      case 'kopfrechnen_k2': return buildKopfrechnenK2(prefix, level, index, seed)
      case 'zahlenmauern': return buildWall100(prefix, level, index, seed)
      case 'einmaleins_punktefeld': return buildPunktefeld(prefix, level, index, seed)
      case 'einmaleins': return buildEinmaleins(prefix, level, index, seed)
      case 'einmaleins_kernaufgaben': return buildKernaufgaben(prefix, level, index, seed)
      case 'einmaleins_quadratzahlen': return buildQuadratzahlen(prefix, level, index, seed)
      case 'einmaleins_tauschaufgaben': return buildTauschaufgaben(prefix, level, index, seed)
      case 'division': return buildDivision(prefix, level, index, seed)
      case 'division_rest': return buildDivisionRest(prefix, level, index, seed)
      case 'einmaleins_umkehr': return buildUmkehr(prefix, level, index, seed)
    }
  })

  return {
    id: 1,
    type,
    title: META[type].title,
    instruction: META[type].instruction,
    items,
    solutionItems: items.map(item => `${item.prefix} ${item.solution}`),
  }
}
