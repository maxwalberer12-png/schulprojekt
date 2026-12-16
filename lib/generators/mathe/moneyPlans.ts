import type { GeneratedTask } from '@/types/tools'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import { decomposeGeldAmount } from './geldGenerator'

export const MONEY_PLAN_TYPES = [
  'geld_zaehlen',
  'geld_rechnen',
  'geld_vergleich',
] as const

export type MoneyPlanType = (typeof MONEY_PLAN_TYPES)[number]

export function isMoneyPlanType(type: string): type is MoneyPlanType {
  return MONEY_PLAN_TYPES.some(candidate => candidate === type)
}

export interface ShopItem {
  name: string
  price: number
}

export interface MoneyPlanItem {
  prefix: string
  level: MathTaskDemandLevel
  plannedDemandLevel: MathTaskDemandLevel
  moneyPlan: true
  cardType: MoneyPlanType
  variant:
    | 'countPieces'
    | 'payExact'
    | 'twoWays'
    | 'moneyCalc'
    | 'makeChange'
    | 'budgetShop'
    | 'compareAmounts'
    | 'whoHasMore'
    | 'orderPouches'
  unit: '€' | 'ct'
  prompt: string
  solution: string
  space: number
  fullWidth?: boolean
  // Zählen / Bezahlen / Legungen
  denominations?: number[]
  total?: number
  trayPieces?: number[]
  selectedIndices?: number[]
  targetAmount?: number
  exampleWay1?: number[]
  exampleWay2?: number[]
  // Rechnen / Rückgeld / Einkauf
  num1?: number
  op?: '+' | '−'
  num2?: number
  result?: number
  paidPieces?: number[]
  paidTotal?: number
  itemName?: string
  itemPrice?: number
  change?: number
  budget?: number
  shopItems?: ShopItem[]
  // Vergleichen / Wer hat mehr / Ordnen
  leftText?: string
  rightText?: string
  leftPieces?: number[]
  rightPieces?: number[]
  leftVal?: number
  rightVal?: number
  operator?: '<' | '>' | '='
  winner?: 'A' | 'B' | 'gleich'
  pouches?: Array<{ label: string; pieces: number[]; total: number }>
  orderedTotals?: number[]
}

const VALID_DENOMS = new Set([1, 2, 5, 10, 20])

function randInt(maxExclusive: number): number {
  return Math.floor(Math.random() * maxExclusive)
}

function sum(values: number[]): number {
  return values.reduce((acc, v) => acc + v, 0)
}

export function isValidMoneyDenomination(value: number): boolean {
  return VALID_DENOMS.has(value)
}

function alternativeDecomposition(target: number): [number[], number[]] {
  // Always produces two distinct valid decompositions in {1, 2, 5, 10, 20} summing to target.
  const way1 = decomposeGeldAmount(target, '€')
  const way2 = [...way1]
  const splitIdx = way2.findIndex(v => v >= 2)
  if (splitIdx >= 0) {
    const val = way2[splitIdx]
    const replacement = val === 20 ? [10, 10] : val === 10 ? [5, 5] : val === 5 ? [2, 2, 1] : [1, 1]
    way2.splice(splitIdx, 1, ...replacement)
  }
  way2.sort((a, b) => b - a)
  return [way1, way2]
}

const PAY_EXACT_CASES: Array<{
  item: string
  target: number
  tray: number[]
  selected: number[]
  unit: '€' | 'ct'
}> = [
  { item: 'Heft', target: 8, tray: [5, 2, 2, 1, 1], selected: [0, 1, 3], unit: '€' },
  { item: 'Radiergummi', target: 13, tray: [10, 5, 2, 1, 1], selected: [0, 2, 3], unit: 'ct' },
  { item: 'Buch', target: 12, tray: [10, 5, 2, 2, 1], selected: [0, 2], unit: '€' },
  { item: 'Aufkleber', target: 9, tray: [5, 2, 2, 2, 1], selected: [0, 1, 2], unit: 'ct' },
  { item: 'Ball', target: 16, tray: [10, 5, 2, 1, 1], selected: [0, 1, 3], unit: '€' },
  { item: 'Murmel', target: 15, tray: [10, 5, 5, 2, 1], selected: [0, 1], unit: 'ct' },
]

function buildZaehlenItem(
  prefix: string,
  level: MathTaskDemandLevel,
  itemIndex: number,
  seedOffset: number
): MoneyPlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    moneyPlan: true as const,
    cardType: 'geld_zaehlen' as const,
  }

  if (level === 'AB_I') {
    const unit: '€' | 'ct' = (itemIndex + seedOffset) % 2 === 0 ? '€' : 'ct'
    const targets = [4, 7, 9, 11, 13, 14, 16, 17, 18, 19]
    const total = targets[(itemIndex * 3 + seedOffset) % targets.length]
    const denominations = decomposeGeldAmount(total, unit)
    return {
      ...base,
      variant: 'countPieces',
      unit,
      prompt: 'Wie viel Geld ist es?',
      denominations,
      total,
      space: 0,
      solution: `${denominations.map(v => `${v} ${unit}`).join(' + ')} = ${total} ${unit}`,
    }
  }

  if (level === 'AB_II') {
    const spec = PAY_EXACT_CASES[(itemIndex + seedOffset) % PAY_EXACT_CASES.length]
    const chosen = spec.selected.map(i => spec.tray[i])
    return {
      ...base,
      variant: 'payExact',
      unit: spec.unit,
      prompt: `Ein ${spec.item} kostet ${spec.target} ${spec.unit}. Kreise passende ${spec.unit === '€' ? 'Münzen oder Scheine' : 'Münzen'} genau für ${spec.target} ${spec.unit} ein.`,
      itemName: spec.item,
      targetAmount: spec.target,
      trayPieces: spec.tray,
      selectedIndices: spec.selected,
      space: 0,
      solution: `Beispiel: ${chosen.map(v => `${v} ${spec.unit}`).join(' + ')} = ${spec.target} ${spec.unit}. Andere passende Kombinationen mit Summe ${spec.target} ${spec.unit} gelten.`,
    }
  }

  // AB III
  const unit: '€' | 'ct' = (itemIndex + seedOffset) % 2 === 0 ? '€' : 'ct'
  const amounts = [7, 8, 9, 10, 12, 14]
  const targetAmount = amounts[(itemIndex + seedOffset) % amounts.length]
  const [way1, way2] = alternativeDecomposition(targetAmount)
  return {
    ...base,
    variant: 'twoWays',
    unit,
    prompt: `Zeichne ${targetAmount} ${unit} auf zwei verschiedene Arten (mit 1, 2, 5 oder 10 ${unit}). Warum sind beide gleich viel wert?`,
    targetAmount,
    exampleWay1: way1,
    exampleWay2: way2,
    space: 40,
    solution: `Beispiele: ${way1.map(v => `${v} ${unit}`).join(' + ')} und ${way2.map(v => `${v} ${unit}`).join(' + ')}. Beide ergeben zusammen ${targetAmount} ${unit}. Andere gültige Legungen gelten.`,
  }
}

const CHANGE_CASES: Array<{
  item: string
  price: number
  paid: number[]
  unit: '€' | 'ct'
}> = [
  { item: 'Heft', price: 3, paid: [5], unit: '€' },
  { item: 'Brezel', price: 6, paid: [10], unit: '€' },
  { item: 'Radiergummi', price: 7, paid: [10], unit: 'ct' },
  { item: 'Stift', price: 4, paid: [5], unit: '€' },
  { item: 'Buch', price: 13, paid: [20], unit: '€' },
  { item: 'Murmel', price: 12, paid: [20], unit: 'ct' },
]

const SHOP_SETS: Array<{
  budget: number
  unit: '€' | 'ct'
  items: ShopItem[]
}> = [
  {
    budget: 10,
    unit: '€',
    items: [
      { name: 'Stift', price: 3 },
      { name: 'Heft', price: 4 },
      { name: 'Lineal', price: 5 },
      { name: 'Mäppchen', price: 8 },
    ],
  },
  {
    budget: 15,
    unit: '€',
    items: [
      { name: 'Block', price: 4 },
      { name: 'Spitzer', price: 5 },
      { name: 'Farbkasten', price: 9 },
      { name: 'Buch', price: 12 },
    ],
  },
  {
    budget: 20,
    unit: 'ct',
    items: [
      { name: 'Sticker', price: 5 },
      { name: 'Murmel', price: 7 },
      { name: 'Karte', price: 11 },
      { name: 'Kreide', price: 14 },
    ],
  },
]

function buildRechnenItem(
  prefix: string,
  level: MathTaskDemandLevel,
  itemIndex: number,
  seedOffset: number
): MoneyPlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    moneyPlan: true as const,
    cardType: 'geld_rechnen' as const,
  }

  if (level === 'AB_I') {
    const unit: '€' | 'ct' = (itemIndex + seedOffset) % 2 === 0 ? '€' : 'ct'
    const isSub = (itemIndex + seedOffset) % 2 === 1
    let num1: number
    let num2: number
    let result: number
    if (isSub) {
      num1 = 9 + ((itemIndex * 3 + seedOffset) % 11) // 9..19
      num2 = 2 + ((itemIndex * 2 + seedOffset) % (num1 - 3)) // >=2, result >=2
      result = num1 - num2
    } else {
      num1 = 3 + ((itemIndex * 3 + seedOffset) % 10) // 3..12
      num2 = 2 + ((itemIndex * 2 + seedOffset) % Math.max(2, 19 - num1))
      result = num1 + num2
    }
    const op: '+' | '−' = isSub ? '−' : '+'
    return {
      ...base,
      variant: 'moneyCalc',
      unit,
      prompt: '',
      num1,
      op,
      num2,
      result,
      space: 0,
      solution: `${num1} ${unit} ${op} ${num2} ${unit} = ${result} ${unit}`,
    }
  }

  if (level === 'AB_II') {
    const spec = CHANGE_CASES[(itemIndex + seedOffset) % CHANGE_CASES.length]
    const paidTotal = sum(spec.paid)
    const change = paidTotal - spec.price
    return {
      ...base,
      variant: 'makeChange',
      unit: spec.unit,
      prompt: `${spec.item} kostet ${spec.price} ${spec.unit}. Du zahlst damit:`,
      itemName: spec.item,
      itemPrice: spec.price,
      paidPieces: spec.paid,
      paidTotal,
      change,
      space: 0,
      solution: `${paidTotal} ${spec.unit} − ${spec.price} ${spec.unit} = ${change} ${spec.unit} Rückgeld.`,
    }
  }

  // AB III
  const shop = SHOP_SETS[(itemIndex + seedOffset) % SHOP_SETS.length]
  const ex1 = shop.items[0]
  const ex2 = shop.items[1]
  const exSum = ex1.price + ex2.price
  const exChange = shop.budget - exSum
  return {
    ...base,
    variant: 'budgetShop',
    unit: shop.unit,
    prompt: `Du hast ${shop.budget} ${shop.unit}. Wähle 2 verschiedene Dinge aus, die dein Geld bezahlt. Schreibe deine Rechnung und dein Rückgeld auf.`,
    budget: shop.budget,
    shopItems: shop.items,
    space: 56,
    solution: `Beispiel: ${ex1.name} (${ex1.price} ${shop.unit}) + ${ex2.name} (${ex2.price} ${shop.unit}) = ${exSum} ${shop.unit}; Rückgeld: ${shop.budget} ${shop.unit} − ${exSum} ${shop.unit} = ${exChange} ${shop.unit}. Alle Paare bis ${shop.budget} ${shop.unit} gelten.`,
  }
}

const WHO_HAS_MORE_CASES: Array<{
  unit: '€' | 'ct'
  left: number[]
  right: number[]
}> = [
  // Fewer pieces but MORE value (classic misconception!)
  { unit: '€', left: [5], right: [2, 1, 1] },
  { unit: '€', left: [2, 2, 1], right: [10] },
  { unit: 'ct', left: [10], right: [5, 2, 2] },
  // Equal value with different number of coins!
  { unit: '€', left: [5], right: [2, 2, 1] },
  { unit: 'ct', left: [5, 5], right: [10] },
  { unit: '€', left: [10, 2], right: [5, 5, 1] },
]

function buildVergleichItem(
  prefix: string,
  level: MathTaskDemandLevel,
  itemIndex: number,
  seedOffset: number
): MoneyPlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    moneyPlan: true as const,
    cardType: 'geld_vergleich' as const,
  }

  if (level === 'AB_I') {
    const unit: '€' | 'ct' = (itemIndex + seedOffset) % 2 === 0 ? '€' : 'ct'
    const opOrder: Array<'<' | '>' | '='> = ['<', '>', '=']
    const operator = opOrder[(itemIndex + seedOffset) % 3]
    const leftVal = 5 + ((itemIndex * 3 + seedOffset) % 11) // 5..15
    const rightVal =
      operator === '='
        ? leftVal
        : operator === '<'
          ? Math.min(20, leftVal + 2 + ((itemIndex + seedOffset) % 4))
          : Math.max(1, leftVal - 2 - ((itemIndex + seedOffset) % 3))
    const actualOp: '<' | '>' | '=' =
      leftVal < rightVal ? '<' : leftVal > rightVal ? '>' : '='
    const [leftPieces, rightPieces] =
      actualOp === '='
        ? alternativeDecomposition(leftVal)
        : [decomposeGeldAmount(leftVal, unit), decomposeGeldAmount(rightVal, unit)]
    const usePieces = (itemIndex + seedOffset) % 2 === 0
    return {
      ...base,
      variant: 'compareAmounts',
      unit,
      prompt: '',
      leftPieces: usePieces ? leftPieces : undefined,
      rightPieces: usePieces ? rightPieces : undefined,
      leftText: usePieces ? undefined : `${leftVal} ${unit}`,
      rightText: usePieces ? undefined : `${rightVal} ${unit}`,
      leftVal,
      rightVal,
      operator: actualOp,
      space: 0,
      solution: `${leftVal} ${unit} ${actualOp} ${rightVal} ${unit}`,
    }
  }

  if (level === 'AB_II') {
    const spec = WHO_HAS_MORE_CASES[(itemIndex + seedOffset) % WHO_HAS_MORE_CASES.length]
    const leftVal = sum(spec.left)
    const rightVal = sum(spec.right)
    const winner: 'A' | 'B' | 'gleich' =
      leftVal > rightVal ? 'A' : rightVal > leftVal ? 'B' : 'gleich'
    return {
      ...base,
      variant: 'whoHasMore',
      unit: spec.unit,
      prompt: 'Wer hat mehr Geld? Berechne beide Beträge und kreuze an.',
      leftPieces: spec.left,
      rightPieces: spec.right,
      leftVal,
      rightVal,
      winner,
      space: 0,
      solution:
        winner === 'gleich'
          ? `Beide haben gleich viel: ${leftVal} ${spec.unit} = ${rightVal} ${spec.unit}. Mehr Münzen bedeuten nicht automatisch mehr Geld.`
          : `Kind ${winner} hat mehr Geld (${leftVal} ${spec.unit} ${leftVal > rightVal ? '>' : '<'} ${rightVal} ${spec.unit}). Es zählt der Geldwert, nicht die Anzahl der Stücke.`,
    }
  }

  // AB III
  const unit: '€' | 'ct' = (itemIndex + seedOffset) % 2 === 0 ? '€' : 'ct'
  const triples: [number, number, number][] = [
    [13, 7, 16],
    [18, 9, 12],
    [14, 6, 11],
    [17, 8, 15],
  ]
  const chosen = triples[(itemIndex + seedOffset) % triples.length]
  const labels = ['Beutel A', 'Beutel B', 'Beutel C']
  const pouches = chosen.map((total, idx) => ({
    label: labels[idx],
    pieces: decomposeGeldAmount(total, unit),
    total,
  }))
  const orderedTotals = [...chosen].sort((a, b) => a - b)
  return {
    ...base,
    variant: 'orderPouches',
    unit,
    prompt: 'Bestimme jeden Betrag und ordne vom kleinsten zum größten Wert.',
    pouches,
    orderedTotals,
    space: 0,
    solution: `${pouches.map(p => `${p.label}: ${p.total} ${unit}`).join(', ')}. Geordnet: ${orderedTotals.map(t => `${t} ${unit}`).join(' < ')}.`,
  }
}

const META: Record<MoneyPlanType, { title: string; instruction: string }> = {
  geld_zaehlen: {
    title: 'Münzen & Scheine zählen',
    instruction: 'Zähle die Münzen und Scheine genau. Achte auf die Einheit (€ oder ct).',
  },
  geld_rechnen: {
    title: 'Rechnen mit Geld (€ & ct)',
    instruction: 'Rechne im Zahlenraum bis 20 und achte genau auf € und ct.',
  },
  geld_vergleich: {
    title: 'Geldbeträge vergleichen (Euro oder Cent)',
    instruction: 'Vergleiche die Geldwerte genau und setze <, > oder = ein.',
  },
}

export function generateMoneyPlan(
  type: MoneyPlanType,
  levels: MathTaskDemandLevel[]
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seedOffset = randInt(6)

  const items: MoneyPlanItem[] = safeLevels.map((level, index) => {
    const prefix = `${String.fromCharCode(97 + index)})`
    if (type === 'geld_zaehlen') return buildZaehlenItem(prefix, level, index, seedOffset)
    if (type === 'geld_rechnen') return buildRechnenItem(prefix, level, index, seedOffset)
    return buildVergleichItem(prefix, level, index, seedOffset)
  })

  const isHalfWidth = (item: MoneyPlanItem) => {
    if (item.cardType === 'geld_rechnen') return item.level === 'AB_I' || item.level === 'AB_II'
    return item.level === 'AB_I'
  }
  let runStart = 0
  while (runStart < items.length) {
    if (!isHalfWidth(items[runStart])) {
      runStart++
      continue
    }
    let runEnd = runStart
    while (runEnd < items.length && isHalfWidth(items[runEnd])) runEnd++
    if ((runEnd - runStart) % 2 === 1) {
      items[runEnd - 1].fullWidth = true
    }
    runStart = runEnd
  }

  return {
    id: 1,
    type,
    title: META[type].title,
    instruction: META[type].instruction,
    items,
    solutionItems: items.map(item => `${item.prefix} ${item.solution}`),
  }
}
