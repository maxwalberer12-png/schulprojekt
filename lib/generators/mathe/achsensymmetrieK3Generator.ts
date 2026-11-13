import type { GeneratedTask } from '@/types/tools'
import { DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT } from '@/lib/mathTaskCountPolicy'

type Point = { x: number; y: number }
type AxisDirection = 'vertical' | 'horizontal'
interface ShapeTemplate { key: string; name: string; closed: boolean; vertices: [number, number][] }

// Local coordinates: distance from the axis and position along it. All vertices
// and their reflections lie on the 8×8 grid; no source figure crosses the axis.
const SHAPES: ShapeTemplate[] = [
  { key: 'dreieck', name: 'Dreieck', closed: true, vertices: [[0,0],[2,1],[0,3]] },
  { key: 'rechteck', name: 'Rechteck', closed: true, vertices: [[0,0],[2,0],[2,4],[0,4]] },
  { key: 'quadrat', name: 'Quadrat', closed: true, vertices: [[0,0],[2,0],[2,2],[0,2]] },
  { key: 'trapez', name: 'Trapez', closed: true, vertices: [[0,0],[2,1],[2,3],[0,4]] },
  { key: 'l_form', name: 'L-Form', closed: true, vertices: [[0,0],[1,0],[1,3],[2,3],[2,4],[0,4]] },
  { key: 'treppenform', name: 'Treppenform', closed: true, vertices: [[0,0],[1,0],[1,1],[2,1],[2,2],[3,2],[3,3],[0,3]] },
  { key: 'pfeil', name: 'Pfeilform', closed: true, vertices: [[0,1],[1,1],[1,0],[3,2],[1,4],[1,3],[0,3]] },
  { key: 'fuenfeck', name: 'Fünfeck (Hausform)', closed: true, vertices: [[0,1],[1,0],[2,1],[2,3],[0,3]] },
  { key: 'linienzug', name: 'Zickzacklinie', closed: false, vertices: [[0,0],[2,1],[0,3],[2,4]] },
]

function shuffle<T>(values: readonly T[]): T[] {
  const result = [...values]
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[result[i], result[j]] = [result[j], result[i]]
  }
  return result
}

function geometryKey(axis: AxisDirection, points: Point[], closed: boolean): string {
  return JSON.stringify([axis, closed, points.map(p => [p.x, p.y]).sort((a,b) => a[0]-b[0] || a[1]-b[1])])
}

function candidates(shape: ShapeTemplate, axis: AxisDirection, side: number): Point[][] {
  const across = Math.max(...shape.vertices.map(p => p[0]))
  const along = Math.max(...shape.vertices.map(p => p[1]))
  const result: Point[][] = []
  for (let gap = 1; gap <= 4 - across; gap++) {
    for (let offset = 1; offset <= 7 - along; offset++) {
      for (const reverse of [false, true]) {
        result.push(shape.vertices.map(([u,v]) => {
          const perpendicular = 4 + side * (u + gap)
          const parallel = reverse ? 8 - (v + offset) : v + offset
          return axis === 'vertical' ? { x: perpendicular, y: parallel } : { x: parallel, y: perpendicular }
        }))
      }
    }
  }
  return shuffle(result)
}

export function generateAchsensymmetrieK3Task(count = 4): GeneratedTask {
  const quantity = Number.isFinite(count) ? Math.max(1, Math.min(DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT, Math.trunc(count))) : 4
  const order = shuffle(SHAPES)
  const axisStart = Math.floor(Math.random() * 2), sideStart = Math.floor(Math.random() * 2)
  const pools = new Map<string, Point[][]>(), used = new Set<string>()
  const items = Array.from({ length: quantity }, (_, index) => {
    const shape = order[index % order.length]
    const axisDirection: AxisDirection = (index + axisStart) % 2 === 0 ? 'vertical' : 'horizontal'
    const side = (Math.floor(index / 2) + sideStart) % 2 === 0 ? -1 : 1
    const key = `${shape.key}:${axisDirection}:${side}`
    if (!pools.has(key)) pools.set(key, candidates(shape, axisDirection, side))
    const pool = pools.get(key)!
    const candidateIndex = pool.findIndex(points => !used.has(geometryKey(axisDirection, points, shape.closed)))
    if (candidateIndex < 0) throw new Error('Keine unbenutzte Klasse-3-Spiegelfigur verfügbar.')
    const points = pool.splice(candidateIndex, 1)[0]
    used.add(geometryKey(axisDirection, points, shape.closed))
    const reflectedPoints = points.map(p => axisDirection === 'horizontal' ? { x: p.x, y: 8 - p.y } : { x: 8 - p.x, y: p.y })
    return {
      prefix: `${String.fromCharCode(97 + index)})`, cols: 8, rows: 8,
      axisDirection, axisCol: 4, axisRow: 4, shapeKey: shape.key,
      figureName: shape.name, closed: shape.closed, points, reflectedPoints,
    }
  })
  return {
    id: 1, type: 'achsensymmetrie', title: 'Achsensymmetrie (am Gitternetz)',
    instruction: 'Spiegle jede Figur an der gestrichelten Spiegelachse. Zähle von jedem markierten Punkt die Kästchen senkrecht zur Achse und markiere den Spiegelpunkt im gleichen Abstand auf der anderen Seite. Verbinde die Spiegelpunkte in derselben Reihenfolge. Geschlossene Formen bleiben geschlossen.',
    items,
    solutionItems: items.map(item => `${item.prefix} ${item.figureName}, ${item.axisDirection === 'horizontal' ? 'waagerechte' : 'senkrechte'} Achse: Spiegelpunkte ${item.reflectedPoints.map(p => `(${p.x}|${p.y})`).join(', ')}${item.closed ? '; letzter Punkt wieder mit dem ersten verbunden.' : '; Linienzug offen lassen.'}`),
  }
}
