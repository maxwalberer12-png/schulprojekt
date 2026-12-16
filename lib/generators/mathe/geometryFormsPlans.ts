import type { GeneratedTask } from '@/types/tools'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type {
  EbeneFormType,
  GeometrieMusterItemData,
  PatternShapeType,
} from './geometrieGenerator'

export const GEOMETRY_FORMS_PLAN_TYPES = [
  'geometrie_formen_zaehlen',
  'geometrie_muster',
  'punktgitter_figuren',
  'punktgitter_spiegeln',
] as const

export type GeometryFormsPlanType = (typeof GEOMETRY_FORMS_PLAN_TYPES)[number]

export function isGeometryFormsPlanType(type: string): type is GeometryFormsPlanType {
  return GEOMETRY_FORMS_PLAN_TYPES.some(candidate => candidate === type)
}

export type GridPoint = { x: number; y: number }

export interface PlannedGeoMiniShape {
  shape: EbeneFormType
  rotation: number
}

export interface PlannedFormCountTarget {
  shape: EbeneFormType
  label: string
  count: number
}

export interface GeometryFormsPlanItem {
  prefix: string
  level: MathTaskDemandLevel
  plannedDemandLevel: MathTaskDemandLevel
  geometryFormsPlan: true
  cardType: GeometryFormsPlanType
  variant:
    | 'countBox'
    | 'oddShapeOut'
    | 'ownShapeRule'
    | 'patternContinue'
    | 'patternCore'
    | 'patternError'
    | 'ownPattern'
    | 'gridDraw'
    | 'gridComplete'
    | 'gridTwoFigures'
    | 'mirrorDraw'
    | 'mirrorCheck'
    | 'ownMirror'
  prompt: string
  solution: string
  space: number
  fullWidth?: boolean
  // Formen zählen / sortieren
  miniShapes?: PlannedGeoMiniShape[]
  targets?: PlannedFormCountTarget[]
  compareShapes?: EbeneFormType[]
  oddIndex?: number
  // Musterreihen
  patternData?: GeometrieMusterItemData
  patternCore?: PatternShapeType[]
  errorIndex?: number
  errorCorrectedShape?: PatternShapeType
  ownPatternStart?: [PatternShapeType, PatternShapeType]
  // Punktgitter & Spiegeln
  gridTarget?: 'Quadrat' | 'Rechteck' | 'Dreieck' | 'Spiegelbild'
  gridLabel?: string
  cols?: number
  rows?: number
  isSymmetry?: boolean
  givenGridPoints?: GridPoint[]
  proposedGridPoints?: GridPoint[]
  solutionGridPoints?: GridPoint[]
  secondSolutionGridPoints?: GridPoint[]
}

const FORM_LABELS: Record<EbeneFormType, string> = {
  circle: 'Kreis',
  triangle: 'Dreieck',
  square: 'Quadrat',
  rectangle: 'Rechteck',
}

const FORM_PLURALS: Record<EbeneFormType, string> = {
  circle: 'Kreise',
  triangle: 'Dreiecke',
  square: 'Quadrate',
  rectangle: 'Rechtecke',
}

const PATTERN_LABELS: Record<PatternShapeType, string> = {
  circle: 'Kreis',
  triangle: 'Dreieck',
  square: 'Quadrat',
  star: 'Stern',
  diamond: 'Raute',
}

const ALL_FORMS: EbeneFormType[] = ['circle', 'triangle', 'square', 'rectangle']
const ALL_PATTERN_SHAPES: PatternShapeType[] = ['circle', 'triangle', 'square', 'star', 'diamond']
const PATTERN_TYPES: Array<'ABAB' | 'AABB' | 'ABC' | 'ABB'> = ['ABAB', 'AABB', 'ABC', 'ABB']
const ROTATIONS = [-12, 0, 12]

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

// ── 5×5 Punktgitter-Figuren (alle Koordinaten 0..4, mathematisch geprüft) ──
const GRID_FIGURES_AB1: Array<{
  target: 'Quadrat' | 'Rechteck' | 'Dreieck'
  label: string
  points: GridPoint[]
  solutionText: string
}> = [
  {
    target: 'Quadrat',
    label: 'Zeichne ein Quadrat (2 Kästchen lang).',
    points: [
      { x: 1, y: 1 },
      { x: 3, y: 1 },
      { x: 3, y: 3 },
      { x: 1, y: 3 },
    ],
    solutionText: 'Quadrat mit 4 gleich langen Seiten (je 2 Abstände) und 4 rechten Winkeln.',
  },
  {
    target: 'Rechteck',
    label: 'Zeichne ein liegendes Rechteck.',
    points: [
      { x: 0, y: 1 },
      { x: 4, y: 1 },
      { x: 4, y: 3 },
      { x: 0, y: 3 },
    ],
    solutionText: 'Liegendes Rechteck (4 breit, 2 hoch) mit 4 rechten Winkeln.',
  },
  {
    target: 'Dreieck',
    label: 'Zeichne ein Dreieck mit 3 Ecken.',
    points: [
      { x: 2, y: 0 },
      { x: 4, y: 4 },
      { x: 0, y: 4 },
    ],
    solutionText: 'Dreieck mit 3 geraden Seiten und 3 Ecken.',
  },
  {
    target: 'Quadrat',
    label: 'Zeichne ein großes Quadrat (3 Kästchen lang).',
    points: [
      { x: 1, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 3 },
      { x: 1, y: 3 },
    ],
    solutionText: 'Großes Quadrat mit 4 gleich langen Seiten (je 3 Abstände).',
  },
  {
    target: 'Rechteck',
    label: 'Zeichne ein stehendes Rechteck.',
    points: [
      { x: 1, y: 0 },
      { x: 3, y: 0 },
      { x: 3, y: 4 },
      { x: 1, y: 4 },
    ],
    solutionText: 'Stehendes Rechteck (2 breit, 4 hoch) mit 4 rechten Winkeln.',
  },
  {
    target: 'Dreieck',
    label: 'Zeichne ein Dreieck mit einer geraden Ecke.',
    points: [
      { x: 1, y: 1 },
      { x: 4, y: 4 },
      { x: 1, y: 4 },
    ],
    solutionText: 'Rechtwinkliges Dreieck mit 3 Ecken und 3 geraden Seiten.',
  },
]

const GRID_COMPLETE_AB2: Array<{
  target: 'Quadrat' | 'Rechteck' | 'Dreieck'
  prompt: string
  given: GridPoint[]
  solution: GridPoint[]
  solutionText: string
}> = [
  {
    target: 'Quadrat',
    prompt: 'Ergänze mit dem Lineal zum Quadrat.',
    given: [
      { x: 1, y: 3 },
      { x: 1, y: 1 },
      { x: 3, y: 1 },
    ],
    solution: [
      { x: 1, y: 1 },
      { x: 3, y: 1 },
      { x: 3, y: 3 },
      { x: 1, y: 3 },
    ],
    solutionText: 'Fehlender Eckpunkt (3|3). Alle 4 Seiten sind 2 Abstände lang.',
  },
  {
    target: 'Rechteck',
    prompt: 'Ergänze mit dem Lineal zum Rechteck.',
    given: [
      { x: 0, y: 3 },
      { x: 0, y: 1 },
      { x: 4, y: 1 },
    ],
    solution: [
      { x: 0, y: 1 },
      { x: 4, y: 1 },
      { x: 4, y: 3 },
      { x: 0, y: 3 },
    ],
    solutionText: 'Fehlender Eckpunkt (4|3). Gegenüberliegende Seiten sind gleich lang (4 und 2).',
  },
  {
    target: 'Dreieck',
    prompt: 'Schließe die Form mit einer Linie zum Dreieck.',
    given: [
      { x: 0, y: 4 },
      { x: 2, y: 0 },
      { x: 4, y: 4 },
    ],
    solution: [
      { x: 2, y: 0 },
      { x: 4, y: 4 },
      { x: 0, y: 4 },
    ],
    solutionText: 'Die untere Seite von links nach rechts schließt das Dreieck.',
  },
  {
    target: 'Quadrat',
    prompt: 'Ergänze die zwei fehlenden Seiten zum großen Quadrat.',
    given: [
      { x: 1, y: 0 },
      { x: 1, y: 3 },
      { x: 4, y: 3 },
    ],
    solution: [
      { x: 1, y: 0 },
      { x: 4, y: 0 },
      { x: 4, y: 3 },
      { x: 1, y: 3 },
    ],
    solutionText: 'Fehlender Eckpunkt oben rechts (4|0). Alle 4 Seiten haben Länge 3.',
  },
]

const GRID_TWO_AB3: Array<{
  target: 'Rechteck' | 'Dreieck'
  prompt: string
  first: GridPoint[]
  second: GridPoint[]
  solutionText: string
}> = [
  {
    target: 'Rechteck',
    prompt: 'Zeichne zwei verschiedene Rechtecke. Was ist bei beiden gleich?',
    first: [
      { x: 0, y: 1 },
      { x: 4, y: 1 },
      { x: 4, y: 3 },
      { x: 0, y: 3 },
    ],
    second: [
      { x: 1, y: 0 },
      { x: 3, y: 0 },
      { x: 3, y: 4 },
      { x: 1, y: 4 },
    ],
    solutionText: 'Beispiel: ein liegendes und ein stehendes Rechteck. Beide haben 4 gerade Seiten und 4 rechte Ecken. Andere richtige Rechtecke gelten.',
  },
  {
    target: 'Dreieck',
    prompt: 'Zeichne zwei verschiedene Dreiecke. Was ist bei beiden gleich?',
    first: [
      { x: 2, y: 0 },
      { x: 4, y: 4 },
      { x: 0, y: 4 },
    ],
    second: [
      { x: 0, y: 1 },
      { x: 3, y: 1 },
      { x: 0, y: 4 },
    ],
    solutionText: 'Beispiel: ein großes und ein rechtwinkliges Dreieck. Beide haben genau 3 Ecken und 3 gerade Seiten. Andere richtige Dreiecke gelten.',
  },
]

// ── 6×5 Spiegelfiguren (Achse zwischen x=2 und x=3 -> x' = 5 - x) ──
export function mirrorGridPoint(pt: GridPoint): GridPoint {
  return { x: 5 - pt.x, y: pt.y }
}

const MIRROR_SHAPES_LEFT: Array<{
  name: string
  left: GridPoint[]
  wrongShiftIndex: number
  wrongDelta: GridPoint
  errorHint: string
}> = [
  {
    name: 'Spitze',
    left: [
      { x: 2, y: 0 },
      { x: 0, y: 2 },
      { x: 2, y: 4 },
    ],
    wrongShiftIndex: 1,
    wrongDelta: { x: -1, y: 0 },
    errorHint: 'Die rechte Spitze muss 2 Kästchen von der Achse entfernt liegen (ganz außen), nicht nur 1.',
  },
  {
    name: 'Fahne',
    left: [
      { x: 2, y: 1 },
      { x: 0, y: 1 },
      { x: 0, y: 3 },
      { x: 2, y: 3 },
    ],
    wrongShiftIndex: 2,
    wrongDelta: { x: 0, y: 1 },
    errorHint: 'Die untere rechte Ecke liegt eine Reihe zu tief; sie muss auf gleicher Höhe wie links liegen.',
  },
  {
    name: 'Hausdach',
    left: [
      { x: 2, y: 0 },
      { x: 0, y: 2 },
      { x: 1, y: 2 },
      { x: 1, y: 4 },
      { x: 2, y: 4 },
    ],
    wrongShiftIndex: 1,
    wrongDelta: { x: 0, y: -1 },
    errorHint: 'Die Dachecke rechts liegt zu hoch; beide Seiten müssen symmetrisch zur Achse sein.',
  },
  {
    name: 'Stufe',
    left: [
      { x: 2, y: 0 },
      { x: 1, y: 0 },
      { x: 1, y: 2 },
      { x: 0, y: 2 },
      { x: 0, y: 4 },
      { x: 2, y: 4 },
    ],
    wrongShiftIndex: 3,
    wrongDelta: { x: -1, y: 0 },
    errorHint: 'Die untere Stufe rechts ist zu schmal; der Abstand zur Achse muss genauso groß sein wie links.',
  },
  {
    name: 'Zacke',
    left: [
      { x: 2, y: 0 },
      { x: 1, y: 2 },
      { x: 0, y: 1 },
      { x: 0, y: 4 },
      { x: 2, y: 4 },
    ],
    wrongShiftIndex: 2,
    wrongDelta: { x: 0, y: 1 },
    errorHint: 'Die äußere Zacke rechts liegt zu tief; sie muss genauso hoch sein wie links.',
  },
  {
    name: 'Boot',
    left: [
      { x: 2, y: 1 },
      { x: 0, y: 1 },
      { x: 1, y: 3 },
      { x: 2, y: 3 },
    ],
    wrongShiftIndex: 2,
    wrongDelta: { x: 1, y: 0 },
    errorHint: 'Die untere schräge Ecke rechts liegt zu weit außen; ihr Abstand zur Achse passt nicht zu links.',
  },
]

function buildFormenZaehlenItem(
  prefix: string,
  level: MathTaskDemandLevel,
  slot: number,
  seedOffset: number
): GeometryFormsPlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    geometryFormsPlan: true as const,
    cardType: 'geometrie_formen_zaehlen' as const,
  }

  if (level === 'AB_I') {
    const pickedTargets = shuffle(ALL_FORMS).slice(0, 2)
    const distractor = ALL_FORMS.find(s => !pickedTargets.includes(s)) || 'rectangle'
    const countA = 2 + ((slot + seedOffset) % 3) // 2..4
    const countB = 1 + ((slot + seedOffset + 1) % 3) // 1..3
    const countDist = 1 + ((slot + seedOffset) % 2) // 1..2

    const list: PlannedGeoMiniShape[] = [
      ...Array.from({ length: countA }, () => ({ shape: pickedTargets[0], rotation: ROTATIONS[randInt(ROTATIONS.length)] })),
      ...Array.from({ length: countB }, () => ({ shape: pickedTargets[1], rotation: ROTATIONS[randInt(ROTATIONS.length)] })),
      ...Array.from({ length: countDist }, () => ({ shape: distractor, rotation: ROTATIONS[randInt(ROTATIONS.length)] })),
    ]
    const miniShapes = shuffle(list)
    const targets: PlannedFormCountTarget[] = pickedTargets.map(shape => ({
      shape,
      label: FORM_PLURALS[shape],
      count: miniShapes.filter(entry => entry.shape === shape).length,
    }))
    return {
      ...base,
      variant: 'countBox',
      prompt: `Zähle ${targets[0].label} und ${targets[1].label}.`,
      miniShapes,
      targets,
      space: 0,
      solution: `${targets[0].label}: ${targets[0].count}, ${targets[1].label}: ${targets[1].count}.`,
    }
  }

  if (level === 'AB_II') {
    const mode = (slot + seedOffset) % 2
    if (mode === 0) {
      // 3 shapes with straight sides + 1 circle (round, 0 corners)
      const shapes = shuffle<EbeneFormType>(['triangle', 'square', 'rectangle', 'circle'])
      const oddIndex = shapes.indexOf('circle')
      return {
        ...base,
        variant: 'oddShapeOut',
        prompt: 'Eine Form passt nicht: Sie hat keine Ecken und keine geraden Seiten. Streiche sie durch und nenne sie.',
        compareShapes: shapes,
        oddIndex,
        space: 44,
        solution: 'Der Kreis passt nicht: Er ist rund und hat 0 Ecken (Dreieck, Quadrat und Rechteck haben gerade Seiten und Ecken).',
      }
    }
    // 2 four-corner shapes + 1 triangle + 1 circle -> circle all shapes with 4 corners
    const shapes = shuffle<EbeneFormType>(['square', 'rectangle', 'triangle', 'circle'])
    const oddIndex = shapes.indexOf('triangle')
    return {
      ...base,
      variant: 'oddShapeOut',
      prompt: 'Streiche die Form mit genau 3 Ecken durch. Wie viele Ecken haben Quadrat und Rechteck?',
      compareShapes: shapes,
      oddIndex,
      space: 44,
      solution: 'Das Dreieck hat genau 3 Ecken. Quadrat und Rechteck haben jeweils 4 Ecken und 4 gerade Seiten.',
    }
  }

  // AB III
  return {
    ...base,
    variant: 'ownShapeRule',
    prompt: 'Sortiere die 4 Formen nach deiner eigenen Regel in zwei Gruppen. Kreise Gruppe 1 ein und erkläre deine Regel.',
    compareShapes: ['circle', 'triangle', 'square', 'rectangle'],
    space: 72,
    solution: 'Mögliche Regeln: „hat 4 Ecken“ (Quadrat, Rechteck) / „nicht 4 Ecken“ (Kreis, Dreieck) oder „hat gerade Seiten“ / „rund“. Andere eindeutige Sortierregeln gelten.',
  }
}

function buildMusterItem(
  prefix: string,
  level: MathTaskDemandLevel,
  slot: number,
  seedOffset: number,
  itemIndex: number
): GeometryFormsPlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    geometryFormsPlan: true as const,
    cardType: 'geometrie_muster' as const,
  }

  const pType = PATTERN_TYPES[(itemIndex + seedOffset) % PATTERN_TYPES.length]
  const shapes = shuffle(ALL_PATTERN_SHAPES)
  const [A, B, C] = [shapes[0], shapes[1], shapes[2]]

  const full: PatternShapeType[] =
    pType === 'ABAB'
      ? [A, B, A, B, A, B, A, B]
      : pType === 'AABB'
        ? [A, A, B, B, A, A, B, B]
        : pType === 'ABC'
          ? [A, B, C, A, B, C, A, B]
          : [A, B, B, A, B, B, A, B]

  const core: PatternShapeType[] =
    pType === 'ABAB' ? [A, B] : pType === 'AABB' ? [A, A, B, B] : pType === 'ABC' ? [A, B, C] : [A, B, B]

  const patternData: GeometrieMusterItemData = {
    prefix,
    patternType: pType,
    sequence: full.slice(0, 6),
    solution: [full[6], full[7]],
  }

  if (level === 'AB_I') {
    return {
      ...base,
      variant: 'patternContinue',
      prompt: '',
      patternData,
      space: 0,
      solution: `${PATTERN_LABELS[full[6]]}, ${PATTERN_LABELS[full[7]]}`,
    }
  }

  if (level === 'AB_II') {
    if ((slot + seedOffset) % 2 === 0) {
      // Find the repeating error in position 4 or 5 (keep core intact in 0..3)
      const errorIndex = pType === 'AABB' ? 5 : 4
      const expectedShape = full[errorIndex]
      const wrongShape = shapes.find(s => s !== expectedShape) || B
      const brokenSequence = [...full.slice(0, 6)]
      brokenSequence[errorIndex] = wrongShape
      return {
        ...base,
        variant: 'patternError',
        prompt: 'Hier steckt 1 Fehler! Streiche die falsche Form durch und zeichne die richtige ins Kästchen.',
        patternData: { ...patternData, sequence: brokenSequence },
        patternCore: core,
        errorIndex,
        errorCorrectedShape: expectedShape,
        space: 0,
        solution: `An Stelle ${errorIndex + 1} muss ${PATTERN_LABELS[expectedShape]} statt ${PATTERN_LABELS[wrongShape]} stehen (Baustein: ${core.map(s => PATTERN_LABELS[s]).join(' – ')}).`,
      }
    }

    return {
      ...base,
      variant: 'patternCore',
      prompt: 'Kreise den Baustein ein, der sich wiederholt. Zeichne dann die nächsten 2 Formen.',
      patternData,
      patternCore: core,
      space: 0,
      solution: `Baustein: ${core.map(s => PATTERN_LABELS[s]).join(' – ')}. Weiter mit ${PATTERN_LABELS[full[6]]}, ${PATTERN_LABELS[full[7]]}.`,
    }
  }

  // AB III
  return {
    ...base,
    variant: 'ownPattern',
    prompt: 'Erfinde ein eigenes Muster mit diesem Anfang. Zeichne 6 Formen und kreise deinen Baustein ein.',
    ownPatternStart: [A, B],
    space: 0,
    solution: `Mögliche Muster: ${PATTERN_LABELS[A]}–${PATTERN_LABELS[B]}–${PATTERN_LABELS[A]}–${PATTERN_LABELS[B]}–${PATTERN_LABELS[A]}–${PATTERN_LABELS[B]} (Baustein ${PATTERN_LABELS[A]}–${PATTERN_LABELS[B]}) oder ${PATTERN_LABELS[A]}–${PATTERN_LABELS[B]}–${PATTERN_LABELS[B]}–${PATTERN_LABELS[A]}–${PATTERN_LABELS[B]}–${PATTERN_LABELS[B]}. Andere regelmäßige Muster gelten.`,
  }
}

function buildPunktgitterFigurenItem(
  prefix: string,
  level: MathTaskDemandLevel,
  slot: number,
  seedOffset: number
): GeometryFormsPlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    geometryFormsPlan: true as const,
    cardType: 'punktgitter_figuren' as const,
    cols: 5,
    rows: 5,
    isSymmetry: false,
  }

  if (level === 'AB_I') {
    const fig = GRID_FIGURES_AB1[(slot + seedOffset) % GRID_FIGURES_AB1.length]
    return {
      ...base,
      variant: 'gridDraw',
      prompt: fig.label,
      gridTarget: fig.target,
      gridLabel: fig.label,
      solutionGridPoints: fig.points,
      space: 0,
      solution: fig.solutionText,
    }
  }

  if (level === 'AB_II') {
    const task = GRID_COMPLETE_AB2[(slot + seedOffset) % GRID_COMPLETE_AB2.length]
    return {
      ...base,
      variant: 'gridComplete',
      prompt: task.prompt,
      gridTarget: task.target,
      gridLabel: task.prompt,
      givenGridPoints: task.given,
      solutionGridPoints: task.solution,
      space: 0,
      solution: task.solutionText,
    }
  }

  const pair = GRID_TWO_AB3[(slot + seedOffset) % GRID_TWO_AB3.length]
  return {
    ...base,
    variant: 'gridTwoFigures',
    prompt: pair.prompt,
    gridTarget: pair.target,
    solutionGridPoints: pair.first,
    secondSolutionGridPoints: pair.second,
    space: 36,
    solution: pair.solutionText,
  }
}

function buildPunktgitterSpiegelnItem(
  prefix: string,
  level: MathTaskDemandLevel,
  _slot: number,
  seedOffset: number,
  itemIndex: number
): GeometryFormsPlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    geometryFormsPlan: true as const,
    cardType: 'punktgitter_spiegeln' as const,
    cols: 6,
    rows: 5,
    isSymmetry: true,
    gridTarget: 'Spiegelbild' as const,
  }

  const shape = MIRROR_SHAPES_LEFT[(itemIndex + seedOffset) % MIRROR_SHAPES_LEFT.length]
  const rightExact = shape.left.map(mirrorGridPoint)

  if (level === 'AB_I') {
    return {
      ...base,
      variant: 'mirrorDraw',
      prompt: `Spiegle die Figur (${shape.name}) an der Achse.`,
      givenGridPoints: shape.left,
      solutionGridPoints: rightExact,
      space: 0,
      solution: `Alle Punkte der Figur „${shape.name}“ haben rechts denselben Abstand zur Achse wie links.`,
    }
  }

  if (level === 'AB_II') {
    const wrongRight = rightExact.map((pt, idx) =>
      idx === shape.wrongShiftIndex
        ? {
            x: Math.max(3, Math.min(5, pt.x + shape.wrongDelta.x)),
            y: Math.max(0, Math.min(4, pt.y + shape.wrongDelta.y)),
          }
        : pt
    )
    return {
      ...base,
      variant: 'mirrorCheck',
      prompt: 'Prüfe das Spiegelbild. Stimmt es? Kreise den Fehler ein und zeichne richtig.',
      givenGridPoints: shape.left,
      proposedGridPoints: wrongRight,
      solutionGridPoints: rightExact,
      space: 0,
      solution: `Falsch. ${shape.errorHint}`,
    }
  }

  return {
    ...base,
    variant: 'ownMirror',
    prompt: 'Zeichne links eine eigene Figur bis an die Achse. Spiegle sie dann genau nach rechts.',
    givenGridPoints: [],
    solutionGridPoints: rightExact,
    secondSolutionGridPoints: shape.left,
    space: 0,
    solution: `Beispiel („${shape.name}“): Links eine Figur bis an die Achse zeichnen und jeden Eckpunkt mit gleichem Abstand nach rechts spiegeln. Andere symmetrische Figuren gelten.`,
  }
}

const META: Record<GeometryFormsPlanType, { title: string; instruction: string }> = {
  geometrie_formen_zaehlen: {
    title: 'Grundformen erkennen & zählen',
    instruction: 'Schau genau hin: Zähle, vergleiche und ordne Kreis, Dreieck, Quadrat und Rechteck.',
  },
  geometrie_muster: {
    title: 'Geometrische Musterreihen fortsetzen',
    instruction: 'Entdecke den Baustein in jeder Reihe und zeichne die fehlenden Formen in die Kästchen.',
  },
  punktgitter_figuren: {
    title: 'Figuren am Punktgitter zeichnen',
    instruction: 'Verbinde die Gitterpunkte sauber mit dem Lineal.',
  },
  punktgitter_spiegeln: {
    title: 'Spiegelbilder am Punktgitter zeichnen',
    instruction: 'Spiegle die Figur sauber mit dem Lineal an der gestrichelten Spiegelachse.',
  },
}

export function generateGeometryFormsPlan(
  type: GeometryFormsPlanType,
  levels: MathTaskDemandLevel[]
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seedOffset = randInt(6)
  const counters: Record<MathTaskDemandLevel, number> = { AB_I: 0, AB_II: 0, AB_III: 0 }

  const items: GeometryFormsPlanItem[] = safeLevels.map((level, index) => {
    const slot = counters[level]++
    const prefix = `${String.fromCharCode(97 + index)})`
    if (type === 'geometrie_formen_zaehlen') {
      return buildFormenZaehlenItem(prefix, level, slot, seedOffset)
    }
    if (type === 'geometrie_muster') {
      return buildMusterItem(prefix, level, slot, seedOffset, index)
    }
    if (type === 'punktgitter_figuren') {
      return buildPunktgitterFigurenItem(prefix, level, slot, seedOffset)
    }
    return buildPunktgitterSpiegelnItem(prefix, level, slot, seedOffset, index)
  })

  // Stretch a lone AB-I counting box to full width so no awkward empty half-row appears next to full-width AB II/III cards.
  if (type === 'geometrie_formen_zaehlen') {
    let runStart = 0
    while (runStart < items.length) {
      if (items[runStart].variant !== 'countBox') {
        runStart++
        continue
      }
      let runEnd = runStart
      while (runEnd < items.length && items[runEnd].variant === 'countBox') runEnd++
      if ((runEnd - runStart) % 2 === 1) {
        items[runEnd - 1].fullWidth = true
      }
      runStart = runEnd
    }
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
