import type { GeneratedTask } from '@/types/tools'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type { ShapeType } from './strichlistenGenerator'

export const TALLY_PLAN_TYPES = [
  'strichliste_ablesen',
  'strichliste_zeichnen',
  'strichliste_zaehlen',
] as const

export type TallyPlanType = (typeof TALLY_PLAN_TYPES)[number]

export function isTallyPlanType(type: string): type is TallyPlanType {
  return TALLY_PLAN_TYPES.some(candidate => candidate === type)
}

export interface TallyRow {
  label: string
  shape?: ShapeType
  count: number
}

export interface TallyPlanItem {
  prefix: string
  level: MathTaskDemandLevel
  plannedDemandLevel: MathTaskDemandLevel
  tallyPlan: true
  cardType: TallyPlanType
  variant:
    | 'readTally'
    | 'tallyCompare'
    | 'tallyClaim'
    | 'drawTally'
    | 'completeTally'
    | 'ownSurvey'
    | 'countShapesTally'
    | 'evaluateTable'
    | 'drawBoxFromTally'
  prompt: string
  solution: string
  space: number
  // Ablesen / Zeichnen / Ergänzen
  count?: number
  startCount?: number
  missingCount?: number
  claimedCount?: number
  // Vergleichen / Tabelle / Umfrage / Box
  rows?: TallyRow[]
  questionText?: string
  answerNumber?: number
  answerLabel?: string
  shapes?: ShapeType[]
  surveyTopic?: string
  surveyTotal?: number
  exampleCounts?: number[]
}

const SHAPE_LABELS: Record<ShapeType, string> = {
  star: 'Sterne',
  triangle: 'Dreiecke',
  circle: 'Kreise',
}

const SHAPE_SINGULAR: Record<ShapeType, string> = {
  star: 'Stern',
  triangle: 'Dreieck',
  circle: 'Kreis',
}

function randInt(maxExclusive: number): number {
  return Math.floor(Math.random() * maxExclusive)
}

function shuffle<T>(arr: readonly T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = randInt(i + 1)
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function formatTallyText(count: number): string {
  const bundles = Math.floor(count / 5)
  const rem = count % 5
  return [...Array(bundles).fill('||||/'), ...(rem > 0 ? ['|'.repeat(rem)] : [])].join(' ')
}

function buildAblesenItem(
  prefix: string,
  level: MathTaskDemandLevel,
  itemIndex: number,
  seedOffset: number
): TallyPlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    tallyPlan: true as const,
    cardType: 'strichliste_ablesen' as const,
  }

  if (level === 'AB_I') {
    const counts = [6, 9, 12, 14, 7, 11, 16, 8, 13, 15, 5, 17, 4, 18]
    const count = counts[(itemIndex + seedOffset) % counts.length]
    return {
      ...base,
      variant: 'readTally',
      prompt: '',
      count,
      space: 0,
      solution: `${count} (${Math.floor(count / 5)} Fünferbündel${count % 5 ? ` + ${count % 5}` : ''}).`,
    }
  }

  if (level === 'AB_II') {
    const pairs: Array<[string, string, number, number]> = [
      ['Äpfel', 'Birnen', 7, 4],
      ['Hunde', 'Katzen', 8, 5],
      ['Bälle', 'Seile', 9, 6],
      ['Sterne', 'Kreise', 11, 6],
      ['Bücher', 'Hefte', 10, 4],
    ]
    const [labelA, labelB, countA, countB] = pairs[(itemIndex + seedOffset) % pairs.length]
    const askSum = (itemIndex + seedOffset) % 2 === 0
    const answerNumber = askSum ? countA + countB : countA - countB
    const questionText = askSum
      ? 'Wie viele sind es zusammen?'
      : `Wie viele ${labelA} sind es mehr als ${labelB}?`
    return {
      ...base,
      variant: 'tallyCompare',
      prompt: questionText,
      rows: [
        { label: labelA, count: countA },
        { label: labelB, count: countB },
      ],
      questionText,
      answerNumber,
      space: 0,
      solution: askSum
        ? `${countA} + ${countB} = ${answerNumber}.`
        : `${countA} − ${countB} = ${answerNumber} mehr.`,
    }
  }

  // AB III: Check counting mistake (forgetting the 5th diagonal stroke!)
  const realCounts = [8, 12, 13, 7, 11, 14]
  const count = realCounts[(itemIndex + seedOffset) % realCounts.length]
  const bundles = Math.floor(count / 5)
  const claimedCount = count - bundles // classic mistake: counting 5er-bundle as 4!
  return {
    ...base,
    variant: 'tallyClaim',
    prompt: `Behauptung: „Das sind ${claimedCount} Striche.“ Stimmt das? Verbessere.`,
    count,
    claimedCount,
    answerNumber: count,
    space: 0,
    solution: `Falsch. Es sind ${count} Striche: Jedes durchgestrichene Bündel zählt 5 (${bundles} · 5${count % 5 ? ` + ${count % 5}` : ''} = ${count}).`,
  }
}

function buildZeichnenItem(
  prefix: string,
  level: MathTaskDemandLevel,
  itemIndex: number,
  seedOffset: number
): TallyPlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    tallyPlan: true as const,
    cardType: 'strichliste_zeichnen' as const,
  }

  if (level === 'AB_I') {
    const counts = [7, 11, 6, 13, 9, 14, 8, 12, 16, 4, 15, 10]
    const count = counts[(itemIndex + seedOffset) % counts.length]
    return {
      ...base,
      variant: 'drawTally',
      prompt: '',
      count,
      space: 0,
      solution: `${count} = ${formatTallyText(count)}`,
    }
  }

  if (level === 'AB_II') {
    const cases: Array<[number, number]> = [
      [5, 11],
      [6, 12],
      [4, 9],
      [7, 13],
      [5, 14],
      [8, 15],
    ]
    const [startCount, targetCount] = cases[(itemIndex + seedOffset) % cases.length]
    const missingCount = targetCount - startCount
    return {
      ...base,
      variant: 'completeTally',
      prompt: `Ergänze die Strichliste auf ${targetCount}. Wie viele Striche fehlen?`,
      startCount,
      count: targetCount,
      missingCount,
      space: 0,
      solution: `Es fehlen ${missingCount} Striche (${startCount} + ${missingCount} = ${targetCount}: ${formatTallyText(targetCount)}).`,
    }
  }

  // AB III: mini survey table
  const surveys = [
    { topic: 'Lieblingsobst', labels: ['Apfel', 'Banane', 'Birne'], total: 10, example: [5, 3, 2] },
    { topic: 'Lieblingstier', labels: ['Hund', 'Katze', 'Pferd'], total: 10, example: [4, 4, 2] },
    { topic: 'Schulweg', labels: ['zu Fuß', 'Roller/Rad', 'Bus/Auto'], total: 10, example: [6, 2, 2] },
  ]
  const chosen = surveys[(itemIndex + seedOffset) % surveys.length]
  return {
    ...base,
    variant: 'ownSurvey',
    prompt: `Mini-Umfrage „${chosen.topic}“: Frage ${chosen.total} Kinder (oder würfle ${chosen.total}-mal). Zeichne Striche im 5er-Bündel und trage die Anzahlen ein.`,
    surveyTopic: chosen.topic,
    surveyTotal: chosen.total,
    rows: chosen.labels.map((label, idx) => ({ label, count: chosen.example[idx] })),
    exampleCounts: chosen.example,
    space: 0,
    solution: `Beispiel (${chosen.total} Stimmen): ${chosen.labels.map((l, i) => `${l} ${chosen.example[i]}`).join(', ')}. Jede Strichliste muss zu ihrer Zahl passen und zusammen ${chosen.total} ergeben.`,
  }
}

function buildZaehlenItem(
  prefix: string,
  level: MathTaskDemandLevel,
  itemIndex: number,
  seedOffset: number
): TallyPlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    tallyPlan: true as const,
    cardType: 'strichliste_zaehlen' as const,
  }

  if (level === 'AB_I') {
    const allShapes: ShapeType[] = ['star', 'triangle', 'circle']
    const picked = shuffle(allShapes).slice(0, 2)
    const distractor = allShapes.find(s => !picked.includes(s)) || 'circle'
    const countA = 3 + ((itemIndex + seedOffset) % 4) // 3..6
    const countB = 2 + ((itemIndex + seedOffset + 1) % 4) // 2..5
    const countDist = 1 + ((itemIndex + seedOffset) % 2)
    const shapes = shuffle<ShapeType>([
      ...Array(countA).fill(picked[0]),
      ...Array(countB).fill(picked[1]),
      ...Array(countDist).fill(distractor),
    ])
    const rows: TallyRow[] = picked.map(shape => ({
      shape,
      label: SHAPE_LABELS[shape],
      count: shapes.filter(s => s === shape).length,
    }))
    return {
      ...base,
      variant: 'countShapesTally',
      prompt: 'Zähle die Formen. Zeichne Striche und schreibe die Zahl.',
      shapes,
      rows,
      space: 0,
      solution: rows.map(r => `${r.label}: ${r.count} (${formatTallyText(r.count)})`).join('; ') + '.',
    }
  }

  if (level === 'AB_II') {
    const sets: Array<[number, number, number]> = [
      [7, 4, 5],
      [3, 8, 5],
      [4, 6, 9],
      [8, 5, 3],
    ]
    const [cStar, cTri, cCirc] = sets[(itemIndex + seedOffset) % sets.length]
    const rows: TallyRow[] = [
      { shape: 'star', label: 'Sterne', count: cStar },
      { shape: 'triangle', label: 'Dreiecke', count: cTri },
      { shape: 'circle', label: 'Kreise', count: cCirc },
    ]
    const maxRow = rows.reduce((best, cur) => (cur.count > best.count ? cur : best), rows[0])
    const total = cStar + cTri + cCirc
    return {
      ...base,
      variant: 'evaluateTable',
      prompt: 'Werte die Strichliste aus.',
      rows,
      answerLabel: maxRow.label,
      answerNumber: total,
      space: 0,
      solution: `Am meisten: ${maxRow.label} (${maxRow.count}). Insgesamt: ${cStar} + ${cTri} + ${cCirc} = ${total}.`,
    }
  }

  // AB III: reverse direction — draw shapes matching given tally list
  const sets: Array<[number, number, number]> = [
    [4, 3, 2],
    [5, 2, 3],
    [3, 4, 2],
    [2, 5, 3],
  ]
  const [cStar, cTri, cCirc] = sets[(itemIndex + seedOffset) % sets.length]
  const rows: TallyRow[] = [
    { shape: 'star', label: SHAPE_SINGULAR.star, count: cStar },
    { shape: 'triangle', label: SHAPE_SINGULAR.triangle, count: cTri },
    { shape: 'circle', label: SHAPE_SINGULAR.circle, count: cCirc },
  ]
  const total = cStar + cTri + cCirc
  const exampleShapes: ShapeType[] = [
    ...Array(cStar).fill('star'),
    ...Array(cTri).fill('triangle'),
    ...Array(cCirc).fill('circle'),
  ]
  return {
    ...base,
    variant: 'drawBoxFromTally',
    prompt: 'Zeichne genau so viele Formen in den Kasten, wie die Strichliste zeigt. Wie viele Formen sind es insgesamt?',
    rows,
    shapes: exampleShapes,
    answerNumber: total,
    space: 0,
    solution: `${cStar} Sterne, ${cTri} Dreiecke, ${cCirc} Kreise → insgesamt ${total} Formen (Anordnung im Kasten ist frei).`,
  }
}

const META: Record<TallyPlanType, { title: string; instruction: string }> = {
  strichliste_ablesen: {
    title: 'Strichlisten ablesen (5er-Bündel)',
    instruction: 'Nutze die 5er-Bündel zum schnellen Zählen und trage die richtige Zahl ein.',
  },
  strichliste_zeichnen: {
    title: 'Strichlisten selbst zeichnen',
    instruction: 'Zeichne saubere Strichlisten mit 5er-Bündeln (4 Striche + 1 Querstrich).',
  },
  strichliste_zaehlen: {
    title: 'Objekte zählen & Häufigkeitstabelle',
    instruction: 'Zähle die Formen genau, trage Strichlisten ein und werte die Tabelle aus.',
  },
}

export function generateTallyPlan(
  type: TallyPlanType,
  levels: MathTaskDemandLevel[]
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seedOffset = randInt(6)

  const items: TallyPlanItem[] = safeLevels.map((level, index) => {
    const prefix = `${String.fromCharCode(97 + index)})`
    if (type === 'strichliste_ablesen') return buildAblesenItem(prefix, level, index, seedOffset)
    if (type === 'strichliste_zeichnen') return buildZeichnenItem(prefix, level, index, seedOffset)
    return buildZaehlenItem(prefix, level, index, seedOffset)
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
