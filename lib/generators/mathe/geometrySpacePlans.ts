import type { GeneratedTask } from '@/types/tools'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type {
  ArrowDirectionType,
  DirectionType,
  PlacedGridSymbol,
  RaumSymbolType,
} from './raumorientierungGenerator'

export const GEOMETRY_SPACE_PLAN_TYPES = [
  'raum_gitter_orientierung',
  'raum_pfeile_zaehlen',
  'raum_gitter_zeichnen',
] as const

export type GeometrySpacePlanType = (typeof GEOMETRY_SPACE_PLAN_TYPES)[number]

export function isGeometrySpacePlanType(type: string): type is GeometrySpacePlanType {
  return GEOMETRY_SPACE_PLAN_TYPES.some(candidate => candidate === type)
}

export interface SpaceOrientQuestion {
  symbol: RaumSymbolType
  label: string
  article: string
  answerDirection: DirectionType
}

export interface SpaceArrowTarget {
  direction: ArrowDirectionType
  label: string
  count: number
}

export interface SpaceDrawInstruction {
  symbol: RaumSymbolType
  label: string
  text: string
  row: number
  col: number
}

export interface GeometrySpacePlanItem {
  prefix: string
  level: MathTaskDemandLevel
  plannedDemandLevel: MathTaskDemandLevel
  geometrySpacePlan: true
  cardType: GeometrySpacePlanType
  variant:
    | 'gridLocate'
    | 'gridClaim'
    | 'ownGridLayout'
    | 'arrowCount'
    | 'arrowPath'
    | 'ownArrowPaths'
    | 'drawCardinal'
    | 'drawCorners'
    | 'ownDrawDictation'
  prompt: string
  solution: string
  space: number
  fullWidth?: boolean
  // 3×3 Gitter Orientierung & Zeichnen
  gridSymbols?: PlacedGridSymbol[]
  orientQuestions?: SpaceOrientQuestion[]
  claimSymbol?: RaumSymbolType
  claimSymbolLabel?: string
  claimedDirection?: DirectionType
  actualDirection?: DirectionType
  drawInstructions?: SpaceDrawInstruction[]
  exampleGridSymbols?: PlacedGridSymbol[]
  // Pfeile zählen & Wege
  arrows?: ArrowDirectionType[]
  arrowTargets?: SpaceArrowTarget[]
  pathStart?: number
  pathEnd?: number
  pathSteps?: ArrowDirectionType[]
  pathVisited?: number[]
  altPathSteps?: [ArrowDirectionType[], ArrowDirectionType[]]
  reversePathSteps?: ArrowDirectionType[]
}

const SYMBOLS: Array<{ symbol: RaumSymbolType; label: string; article: string; acc: string }> = [
  { symbol: 'heart', label: 'Herz', article: 'Das', acc: 'ein Herz' },
  { symbol: 'square', label: 'Quadrat', article: 'Das', acc: 'ein Quadrat' },
  { symbol: 'triangle', label: 'Dreieck', article: 'Das', acc: 'ein Dreieck' },
  { symbol: 'diamond', label: 'Raute', article: 'Die', acc: 'eine Raute' },
]

const CARDINAL_SLOTS: Array<{
  direction: DirectionType
  row: number
  col: number
  drawPhrase: string
}> = [
  { direction: 'oben', row: 0, col: 1, drawPhrase: 'über den Kreis (oben)' },
  { direction: 'unten', row: 2, col: 1, drawPhrase: 'unter den Kreis (unten)' },
  { direction: 'links', row: 1, col: 0, drawPhrase: 'links neben den Kreis' },
  { direction: 'rechts', row: 1, col: 2, drawPhrase: 'rechts neben den Kreis' },
]

const ARROW_LABELS: Record<ArrowDirectionType, string> = {
  left: 'nach links',
  right: 'nach rechts',
  up: 'nach oben',
  down: 'nach unten',
}

const ARROW_WORD: Record<ArrowDirectionType, string> = {
  left: 'links',
  right: 'rechts',
  up: 'oben',
  down: 'unten',
}

const OPPOSITE_ARROW: Record<ArrowDirectionType, ArrowDirectionType> = {
  left: 'right',
  right: 'left',
  up: 'down',
  down: 'up',
}

const ALL_ARROWS: ArrowDirectionType[] = ['left', 'right', 'up', 'down']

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

export function stepNumberedGrid(cell: number, dir: ArrowDirectionType): number {
  const row = Math.floor((cell - 1) / 3)
  const col = (cell - 1) % 3
  const nextRow = dir === 'up' ? row - 1 : dir === 'down' ? row + 1 : row
  const nextCol = dir === 'left' ? col - 1 : dir === 'right' ? col + 1 : col
  if (nextRow < 0 || nextRow > 2 || nextCol < 0 || nextCol > 2) {
    throw new Error(`Step ${dir} from cell ${cell} leaves 3x3 grid`)
  }
  return nextRow * 3 + nextCol + 1
}

function buildOrientierungItem(
  prefix: string,
  level: MathTaskDemandLevel,
  itemIndex: number,
  seedOffset: number
): GeometrySpacePlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    geometrySpacePlan: true as const,
    cardType: 'raum_gitter_orientierung' as const,
  }

  const permSymbols = shuffle(SYMBOLS)
  const permSlots = shuffle(CARDINAL_SLOTS)

  if (level === 'AB_I') {
    const placed: PlacedGridSymbol[] = [
      { row: 1, col: 1, symbol: 'star', label: 'Stern' },
      ...permSlots.slice(0, 3).map((slot, idx) => ({
        row: slot.row,
        col: slot.col,
        symbol: permSymbols[idx].symbol,
        label: permSymbols[idx].label,
      })),
    ]
    const questions: SpaceOrientQuestion[] = permSlots.slice(0, 2).map((slot, idx) => ({
      symbol: permSymbols[idx].symbol,
      label: permSymbols[idx].label,
      article: permSymbols[idx].article,
      answerDirection: slot.direction,
    }))
    return {
      ...base,
      variant: 'gridLocate',
      prompt: 'Wo liegen die Formen vom Stern aus?',
      gridSymbols: placed,
      orientQuestions: questions,
      space: 0,
      solution: questions
        .map(q => `${q.article} ${q.label} liegt ${q.answerDirection} vom Stern`)
        .join('; ') + '.',
    }
  }

  if (level === 'AB_II') {
    const placed: PlacedGridSymbol[] = [
      { row: 1, col: 1, symbol: 'star', label: 'Stern' },
      ...CARDINAL_SLOTS.map((slot, idx) => ({
        row: slot.row,
        col: slot.col,
        symbol: permSymbols[idx].symbol,
        label: permSymbols[idx].label,
      })),
    ]
    const pickIdx = (itemIndex + seedOffset) % 4
    const targetSlot = CARDINAL_SLOTS[pickIdx]
    const targetSym = permSymbols[pickIdx]
    const wrongDirection = CARDINAL_SLOTS[(pickIdx + 1 + ((itemIndex + seedOffset) % 3)) % 4].direction
    return {
      ...base,
      variant: 'gridClaim',
      prompt: `Behauptung: „${targetSym.article} ${targetSym.label} liegt ${wrongDirection} vom Stern.“ Stimmt das? Verbessere.`,
      gridSymbols: placed,
      claimSymbol: targetSym.symbol,
      claimSymbolLabel: targetSym.label,
      claimedDirection: wrongDirection,
      actualDirection: targetSlot.direction,
      space: 0,
      solution: `Falsch. ${targetSym.article} ${targetSym.label} liegt ${targetSlot.direction} vom Stern, nicht ${wrongDirection}.`,
    }
  }

  // AB III
  const examplePlaced: PlacedGridSymbol[] = [
    { row: 1, col: 1, symbol: 'star', label: 'Stern' },
    { row: 0, col: 1, symbol: 'heart', label: 'Herz' },
    { row: 1, col: 0, symbol: 'triangle', label: 'Dreieck' },
    { row: 2, col: 1, symbol: 'square', label: 'Quadrat' },
  ]
  return {
    ...base,
    variant: 'ownGridLayout',
    prompt: 'Zeichne Herz, Dreieck und Quadrat in freie Felder um den Stern. Schreibe zwei Sätze mit oben, unten, links oder rechts.',
    gridSymbols: [{ row: 1, col: 1, symbol: 'star', label: 'Stern' }],
    exampleGridSymbols: examplePlaced,
    space: 64,
    solution: 'Beispiel: Das Herz liegt oben über dem Stern. Das Dreieck liegt links neben dem Stern. Andere richtige Zeichnungen und passende Sätze gelten.',
  }
}

const ARROW_PATHS_AB2: Array<{
  start: number
  steps: [ArrowDirectionType, ArrowDirectionType]
}> = [
  { start: 5, steps: ['right', 'down'] },
  { start: 5, steps: ['left', 'up'] },
  { start: 1, steps: ['right', 'down'] },
  { start: 9, steps: ['up', 'left'] },
  { start: 3, steps: ['down', 'left'] },
  { start: 7, steps: ['up', 'right'] },
]

const ARROW_ROUTES_AB3: Array<{
  start: number
  end: number
  ways: [[ArrowDirectionType, ArrowDirectionType], [ArrowDirectionType, ArrowDirectionType]]
}> = [
  { start: 1, end: 5, ways: [['right', 'down'], ['down', 'right']] },
  { start: 3, end: 5, ways: [['left', 'down'], ['down', 'left']] },
  { start: 7, end: 5, ways: [['right', 'up'], ['up', 'right']] },
  { start: 9, end: 5, ways: [['left', 'up'], ['up', 'left']] },
]

function buildPfeileItem(
  prefix: string,
  level: MathTaskDemandLevel,
  itemIndex: number,
  seedOffset: number
): GeometrySpacePlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    geometrySpacePlan: true as const,
    cardType: 'raum_pfeile_zaehlen' as const,
  }

  if (level === 'AB_I') {
    const pairOrder: [ArrowDirectionType, ArrowDirectionType][] = [
      ['left', 'right'],
      ['up', 'down'],
      ['left', 'up'],
      ['right', 'down'],
    ]
    const [dirA, dirB] = pairOrder[(itemIndex + seedOffset) % pairOrder.length]
    const otherDirs = ALL_ARROWS.filter(d => d !== dirA && d !== dirB)
    const countA = 2 + ((itemIndex + seedOffset) % 3) // 2..4
    const countB = 1 + ((itemIndex + seedOffset + 1) % 3) // 1..3
    const countDist1 = 1 + ((itemIndex + seedOffset) % 2)
    const countDist2 = 1

    const arrows = shuffle<ArrowDirectionType>([
      ...Array(countA).fill(dirA),
      ...Array(countB).fill(dirB),
      ...Array(countDist1).fill(otherDirs[0]),
      ...Array(countDist2).fill(otherDirs[1]),
    ])
    const targets: SpaceArrowTarget[] = [dirA, dirB].map(direction => ({
      direction,
      label: ARROW_LABELS[direction],
      count: arrows.filter(a => a === direction).length,
    }))
    return {
      ...base,
      variant: 'arrowCount',
      prompt: `Zähle die Pfeile ${targets[0].label} und ${targets[1].label}.`,
      arrows,
      arrowTargets: targets,
      space: 0,
      solution: `${targets[0].label}: ${targets[0].count}, ${targets[1].label}: ${targets[1].count}.`,
    }
  }

  if (level === 'AB_II') {
    const spec = ARROW_PATHS_AB2[(itemIndex + seedOffset) % ARROW_PATHS_AB2.length]
    const mid = stepNumberedGrid(spec.start, spec.steps[0])
    const end = stepNumberedGrid(mid, spec.steps[1])
    return {
      ...base,
      variant: 'arrowPath',
      prompt: `Starte in Feld ${spec.start}. Folge den Pfeilen. Wo landest du?`,
      pathStart: spec.start,
      pathEnd: end,
      pathSteps: spec.steps,
      pathVisited: [spec.start, mid, end],
      space: 0,
      solution: `Feld ${end} (Weg: ${spec.start} → ${mid} → ${end}: erst nach ${ARROW_WORD[spec.steps[0]]}, dann nach ${ARROW_WORD[spec.steps[1]]}).`,
    }
  }

  // AB III
  const route = ARROW_ROUTES_AB3[(itemIndex + seedOffset) % ARROW_ROUTES_AB3.length]
  const rev: ArrowDirectionType[] = [
    OPPOSITE_ARROW[route.ways[0][1]],
    OPPOSITE_ARROW[route.ways[0][0]],
  ]
  return {
    ...base,
    variant: 'ownArrowPaths',
    prompt: `Finde 2 verschiedene Wege von Feld ${route.start} zu Feld ${route.end} (je 2 Pfeile). Zeichne auch einen Rückweg.`,
    pathStart: route.start,
    pathEnd: route.end,
    altPathSteps: route.ways,
    reversePathSteps: rev,
    space: 0,
    solution: `Weg 1: ${ARROW_WORD[route.ways[0][0]]}, dann ${ARROW_WORD[route.ways[0][1]]}. Weg 2: ${ARROW_WORD[route.ways[1][0]]}, dann ${ARROW_WORD[route.ways[1][1]]}. Rückweg (Beispiel): ${ARROW_WORD[rev[0]]}, dann ${ARROW_WORD[rev[1]]} (umgekehrte Richtung).`,
  }
}

const CORNER_DRAW_CASES: Array<{
  firstText: string
  firstCell: { row: number; col: number }
  secondText: string
  secondCell: { row: number; col: number }
}> = [
  {
    firstText: 'oben links in die Ecke',
    firstCell: { row: 0, col: 0 },
    secondText: 'rechts daneben (oben Mitte)',
    secondCell: { row: 0, col: 1 },
  },
  {
    firstText: 'unten rechts in die Ecke',
    firstCell: { row: 2, col: 2 },
    secondText: 'darüber (Mitte rechts)',
    secondCell: { row: 1, col: 2 },
  },
  {
    firstText: 'oben rechts in die Ecke',
    firstCell: { row: 0, col: 2 },
    secondText: 'darunter (Mitte rechts)',
    secondCell: { row: 1, col: 2 },
  },
  {
    firstText: 'unten links in die Ecke',
    firstCell: { row: 2, col: 0 },
    secondText: 'rechts daneben (unten Mitte)',
    secondCell: { row: 2, col: 1 },
  },
]

function buildZeichnenItem(
  prefix: string,
  level: MathTaskDemandLevel,
  itemIndex: number,
  seedOffset: number
): GeometrySpacePlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    geometrySpacePlan: true as const,
    cardType: 'raum_gitter_zeichnen' as const,
  }

  const pickedSyms = shuffle(SYMBOLS)

  if (level === 'AB_I') {
    const slots = shuffle(CARDINAL_SLOTS).slice(0, 2)
    const instructions: SpaceDrawInstruction[] = slots.map((slot, idx) => ({
      symbol: pickedSyms[idx].symbol,
      label: pickedSyms[idx].label,
      text: `Zeichne ${pickedSyms[idx].acc} ${slot.drawPhrase}.`,
      row: slot.row,
      col: slot.col,
    }))
    return {
      ...base,
      variant: 'drawCardinal',
      prompt: 'Zeichne die beiden Formen ins Gitter.',
      drawInstructions: instructions,
      space: 0,
      solution: instructions.map(i => `${i.label} (${CARDINAL_SLOTS.find(s => s.row === i.row && s.col === i.col)?.direction})`).join(', ') + '.',
    }
  }

  if (level === 'AB_II') {
    const spec = CORNER_DRAW_CASES[(itemIndex + seedOffset) % CORNER_DRAW_CASES.length]
    const instructions: SpaceDrawInstruction[] = [
      {
        symbol: pickedSyms[0].symbol,
        label: pickedSyms[0].label,
        text: `1. Zeichne ${pickedSyms[0].acc} ${spec.firstText}.`,
        row: spec.firstCell.row,
        col: spec.firstCell.col,
      },
      {
        symbol: pickedSyms[1].symbol,
        label: pickedSyms[1].label,
        text: `2. Zeichne ${pickedSyms[1].acc} ${spec.secondText}.`,
        row: spec.secondCell.row,
        col: spec.secondCell.col,
      },
    ]
    return {
      ...base,
      variant: 'drawCorners',
      prompt: 'Folge beiden Schritten genau der Reihe nach.',
      drawInstructions: instructions,
      space: 0,
      solution: `${pickedSyms[0].label} ${spec.firstText}; ${pickedSyms[1].label} ${spec.secondText}.`,
    }
  }

  // AB III
  const exampleInstructions: SpaceDrawInstruction[] = [
    { symbol: 'triangle', label: 'Dreieck', text: 'Zeichne ein Dreieck über den Kreis.', row: 0, col: 1 },
    { symbol: 'heart', label: 'Herz', text: 'Zeichne ein Herz links neben den Kreis.', row: 1, col: 0 },
    { symbol: 'square', label: 'Quadrat', text: 'Zeichne ein Quadrat unten rechts in die Ecke.', row: 2, col: 2 },
  ]
  return {
    ...base,
    variant: 'ownDrawDictation',
    prompt: 'Zeichne 3 verschiedene Formen ins Gitter. Schreibe oder erzähle einem anderen Kind genau, wo jede Form liegt.',
    drawInstructions: exampleInstructions,
    space: 64,
    solution: 'Beispiel: Dreieck oben über dem Kreis, Herz links neben dem Kreis, Quadrat unten rechts. Ein Partnerkind muss danach dasselbe Bild zeichnen können.',
  }
}

const META: Record<GeometrySpacePlanType, { title: string; instruction: string }> = {
  raum_gitter_orientierung: {
    title: '3x3-Gitter (links, rechts, oben, unten)',
    instruction: 'Schau dir das Gitter genau an. Nutze die Lagewörter: links, rechts, oben, unten.',
  },
  raum_pfeile_zaehlen: {
    title: 'Pfeile nach links, rechts, oben und unten',
    instruction: 'Erkenne die Pfeilrichtungen genau und folge den Pfeilen Schritt für Schritt.',
  },
  raum_gitter_zeichnen: {
    title: 'Formen nach Anweisung zeichnen',
    instruction: 'Lies die Anweisungen genau und zeichne jede Form ins richtige Feld um den Kreis.',
  },
}

export function generateGeometrySpacePlan(
  type: GeometrySpacePlanType,
  levels: MathTaskDemandLevel[]
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seedOffset = randInt(6)

  const items: GeometrySpacePlanItem[] = safeLevels.map((level, index) => {
    const prefix = `${String.fromCharCode(97 + index)})`
    if (type === 'raum_gitter_orientierung') {
      return buildOrientierungItem(prefix, level, index, seedOffset)
    }
    if (type === 'raum_pfeile_zaehlen') {
      return buildPfeileItem(prefix, level, index, seedOffset)
    }
    return buildZeichnenItem(prefix, level, index, seedOffset)
  })

  // Stretch any lone half-width card before a full-width card or end of list so rows always look balanced.
  const isHalfWidth = (item: GeometrySpacePlanItem) => {
    if (item.cardType === 'raum_gitter_orientierung') return item.level === 'AB_I'
    return item.level === 'AB_I' || item.level === 'AB_II'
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
