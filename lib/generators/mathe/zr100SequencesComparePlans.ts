import type { GeneratedTask } from '@/types/tools'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'

export const ZR100_SEQ_COMPARE_PLAN_TYPES = [
  'zahlenfolgen',
  'groesser_kleiner_gleich',
] as const

export type Zr100SeqComparePlanType = (typeof ZR100_SEQ_COMPARE_PLAN_TYPES)[number]

export function isZr100SeqComparePlanType(type: string): type is Zr100SeqComparePlanType {
  return ZR100_SEQ_COMPARE_PLAN_TYPES.some(candidate => candidate === type)
}

export interface Zr100SeqComparePlanItem {
  prefix: string
  level: MathTaskDemandLevel
  plannedDemandLevel: MathTaskDemandLevel
  zr100SeqComparePlan: true
  cardType: Zr100SeqComparePlanType
  variant:
    | 'seqContinue'
    | 'seqMiddleRule'
    | 'seqError'
    | 'compareNums100'
    | 'compareExpr100'
    | 'orderNums100'
  prompt: string
  solution: string
  space: number
  // Zahlenfolgen
  sequence?: number[]
  hiddenIndices?: number[]
  step?: number
  ruleText?: string
  wrongIndex?: number
  wrongValue?: number
  correctValue?: number
  // Vergleiche & Ordnen
  leftText?: string
  rightText?: string
  leftValue?: number
  rightValue?: number
  sign?: '<' | '>' | '='
  unorderedNums?: number[]
  orderedNums?: number[]
}

function randInt(maxExclusive: number): number {
  return Math.floor(Math.random() * maxExclusive)
}

function pick<T>(arr: readonly T[], index: number, seed: number): T {
  return arr[(index + seed) % arr.length]
}

// ── 1. Zahlenfolgen im ZR 100 ───────────────────────────────────────────────
const SEQ_PRESETS: Array<{ start: number; step: number }> = [
  { start: 14, step: 5 },
  { start: 22, step: 10 },
  { start: 68, step: -5 },
  { start: 84, step: -10 },
  { start: 31, step: 2 },
  { start: 46, step: -2 },
  { start: 15, step: 10 },
  { start: 75, step: -5 },
  { start: 27, step: 5 },
  { start: 93, step: -10 },
  { start: 18, step: 4 },
  { start: 54, step: -3 },
]

function buildZahlenfolgenItem(
  prefix: string,
  level: MathTaskDemandLevel,
  index: number,
  seed: number
): Zr100SeqComparePlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    zr100SeqComparePlan: true as const,
    cardType: 'zahlenfolgen' as const,
  }
  const preset = pick(SEQ_PRESETS, index, seed)
  const sequence = Array.from({ length: 6 }, (_, i) => preset.start + i * preset.step)
  const ruleText = preset.step > 0 ? `+${preset.step}` : `−${Math.abs(preset.step)}`

  if (level === 'AB_I') {
    return {
      ...base,
      variant: 'seqContinue',
      prompt: '',
      sequence,
      hiddenIndices: [4, 5],
      step: preset.step,
      ruleText,
      space: 0,
      solution: `${sequence.join(', ')} (Regel: ${ruleText}).`,
    }
  }

  if (level === 'AB_II') {
    return {
      ...base,
      variant: 'seqMiddleRule',
      prompt: 'Ergänze die Lücken und schreibe die Regel auf.',
      sequence,
      hiddenIndices: [2, 4],
      step: preset.step,
      ruleText,
      space: 0,
      solution: `Lücken: ${sequence[2]} und ${sequence[4]} (Regel: ${ruleText}).`,
    }
  }

  // AB III: spot and correct 1 intruder in the sequence
  const wrongIndex = 3
  const correctValue = sequence[wrongIndex]
  const delta = preset.step > 0 ? 1 : -1
  const wrongValue = correctValue + delta
  const displayed = sequence.map((v, i) => (i === wrongIndex ? wrongValue : v))
  return {
    ...base,
    variant: 'seqError',
    prompt: 'Eine Zahl passt nicht zur Regel! Streiche sie durch und verbessere.',
    sequence: displayed,
    step: preset.step,
    ruleText,
    wrongIndex,
    wrongValue,
    correctValue,
    space: 0,
    solution: `Falsch: ${wrongValue} → richtig: ${correctValue} (Regel: ${ruleText}).`,
  }
}

// ── 2. Vergleiche (< > =) & Ordnen im ZR 100 ────────────────────────────────
const COMPARE_PAIRS_100: Array<[number, number]> = [
  [47, 74],
  [63, 36],
  [80, 89],
  [55, 55],
  [91, 19],
  [38, 42],
  [72, 27],
  [64, 64],
  [50, 49],
  [29, 31],
  [86, 68],
  [40, 44],
]

const COMPARE_EXPR_100: Array<{ leftText: string; leftVal: number; rightText: string; rightVal: number }> = [
  { leftText: '40 + 7', leftVal: 47, rightText: '50 − 2', rightVal: 48 },
  { leftText: '30 + 25', leftVal: 55, rightText: '55', rightVal: 55 },
  { leftText: '60 − 4', leftVal: 56, rightText: '54', rightVal: 54 },
  { leftText: '70 + 8', leftVal: 78, rightText: '80 − 2', rightVal: 78 },
  { leftText: '45 + 10', leftVal: 55, rightText: '60 − 3', rightVal: 57 },
  { leftText: '82 − 10', leftVal: 72, rightText: '68 + 2', rightVal: 70 },
  { leftText: '20 + 36', leftVal: 56, rightText: '60 − 4', rightVal: 56 },
  { leftText: '90 − 15', leftVal: 75, rightText: '70 + 8', rightVal: 78 },
]

const ORDER_SETS_100: number[][] = [
  [74, 38, 83, 47],
  [62, 26, 59, 65],
  [91, 19, 49, 90],
  [53, 35, 50, 39],
  [84, 48, 80, 44],
  [71, 17, 67, 76],
]

function compareSign(a: number, b: number): '<' | '>' | '=' {
  return a < b ? '<' : a > b ? '>' : '='
}

function buildCompare100Item(
  prefix: string,
  level: MathTaskDemandLevel,
  index: number,
  seed: number
): Zr100SeqComparePlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    zr100SeqComparePlan: true as const,
    cardType: 'groesser_kleiner_gleich' as const,
  }

  if (level === 'AB_I') {
    const [a, b] = pick(COMPARE_PAIRS_100, index, seed)
    const sign = compareSign(a, b)
    return {
      ...base,
      variant: 'compareNums100',
      prompt: '',
      leftText: String(a),
      rightText: String(b),
      leftValue: a,
      rightValue: b,
      sign,
      space: 0,
      solution: `${a} ${sign} ${b}`,
    }
  }

  if (level === 'AB_II') {
    const expr = pick(COMPARE_EXPR_100, index, seed)
    const sign = compareSign(expr.leftVal, expr.rightVal)
    return {
      ...base,
      variant: 'compareExpr100',
      prompt: 'Rechne erst aus und setze <, > oder = ein.',
      leftText: expr.leftText,
      rightText: expr.rightText,
      leftValue: expr.leftVal,
      rightValue: expr.rightVal,
      sign,
      space: 0,
      solution: `${expr.leftText} (${expr.leftVal}) ${sign} ${expr.rightText} (${expr.rightVal}).`,
    }
  }

  const unorderedNums = [...pick(ORDER_SETS_100, index, seed)]
  const orderedNums = [...unorderedNums].sort((a, b) => a - b)
  return {
    ...base,
    variant: 'orderNums100',
    prompt: 'Ordne die Zahlen der Größe nach. Beginne mit der kleinsten Zahl.',
    unorderedNums,
    orderedNums,
    space: 0,
    solution: orderedNums.join(' < '),
  }
}

const META: Record<Zr100SeqComparePlanType, { title: string; instruction: string }> = {
  zahlenfolgen: {
    title: 'Zahlenfolgen im ZR 100',
    instruction: 'Erkenne die Regel und setze jede Zahlenfolge sauber fort.',
  },
  groesser_kleiner_gleich: {
    title: 'Zahlen vergleichen (<, >, =) bis 100',
    instruction: 'Vergleiche genau (erst Zehner, dann Einer) und setze <, > oder = ein.',
  },
}

export function generateZr100SeqComparePlan(
  type: Zr100SeqComparePlanType,
  levels: MathTaskDemandLevel[]
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seed = randInt(11)

  const items: Zr100SeqComparePlanItem[] = safeLevels.map((level, index) => {
    const prefix = `${String.fromCharCode(97 + index)})`
    return type === 'zahlenfolgen'
      ? buildZahlenfolgenItem(prefix, level, index, seed)
      : buildCompare100Item(prefix, level, index, seed)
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
