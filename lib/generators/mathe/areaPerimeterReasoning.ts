import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const AREA_PERIMETER_REASONING = 'flaechen_rand_entdecken_k2'
export type TileCell = [number, number]
export interface TileFigure { label: string; cells: TileCell[] }
export interface TileData { figures: TileFigure[]; blankGrid?: boolean; tileCount?: number; pairs?: number[][] }
export const rectangleTiles = (width: number, height: number): TileCell[] => Array.from({ length: width * height }, (_, i) => [i % width, Math.floor(i / width)])
export function tileBoundary(cells: TileCell[]): number {
  const occupied = new Set(cells.map(([x, y]) => `${x},${y}`))
  return cells.reduce((sum, [x, y]) => sum + [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([dx, dy]) => !occupied.has(`${x + dx},${y + dy}`)).length, 0)
}
const field = (answer: number) => ({ answer: String(answer), width: 48, height: 40 })

/** Concrete area/boundary comparison, deliberately without cm² or formula drills. */
export function generateAreaPerimeterReasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<TileData>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const item: ReasoningItem<TileData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 0, data: { figures: [] } }
    if (level === 'AB_I') {
      const width = 2 + slot % 3, height = 1 + Math.floor(Math.random() * 3), cells = rectangleTiles(width, height)
      item.variant = 'countTiles'; item.data.figures = [{ label: 'Figur', cells }]
      item.prompt = 'Lege die Figur mit gleich großen quadratischen Plättchen nach oder zähle die eingezeichneten Plättchen. Wie viele Plättchenflächen bedecken die Figur ohne Lücken und ohne Überlappung?'
      item.lines = [['Flächeninhalt:', field(cells.length), 'Plättchenflächen']]
      item.solution = `${cells.length} Plättchenflächen. Jedes eingezeichnete Quadrat zählt genau einmal. Beim Nachlegen müssen die Plättchen gleich groß sein und die Figur ohne Lücken oder Überlappung bedecken. Andere passende Zählwege gelten.`
    } else if (level === 'AB_II' && slot % 2 === 0) {
      const width = 2 + Math.floor(slot / 2) % 3, a = rectangleTiles(width, 2), b = rectangleTiles(width * 2, 1)
      item.variant = 'sameArea'; item.space = 128; item.data.figures = [{ label: 'A', cells: a }, { label: 'B', cells: b }]
      item.prompt = 'Vergleiche beide Figuren. Zähle die Plättchenflächen. Lege den äußeren Rand mit gleich langen Stäben nach oder fahre ihn Kästchenseite für Kästchenseite nach. Eine Kästchenseite zählt als eine Stablänge. Was ist gleich, was verschieden? Begründe.'
      item.lines = [['Fläche A:', field(a.length), 'Fläche B:', field(b.length)], ['Rand A:', field(tileBoundary(a)), 'Stablängen; Rand B:', field(tileBoundary(b)), 'Stablängen']]
      item.solution = `Beide bedecken ${a.length} Plättchenflächen. Rand A: ${tileBoundary(a)}, Rand B: ${tileBoundary(b)} Stablängen. Gleich große Flächen können verschieden lange Ränder haben. Beim Umlegen ändern sich gemeinsame Innenkanten und der äußere Rand. Nachlegen, Nachfahren oder eine passende Erklärung gilt.`
    } else if (level === 'AB_II') {
      const cells = rectangleTiles(2 + Math.floor(slot / 2) % 3, 2)
      item.variant = 'borderError'; item.space = 144; item.data.figures = [{ label: 'Figur', cells }]
      item.prompt = `Behauptung: Für den äußeren Rand braucht man ${cells.length * 4} Stäbe, weil jedes der ${cells.length} Plättchen vier Seiten hat. Prüfe durch Nachfahren oder Nachlegen. Verbessere und erkläre, welche Seiten nicht zum äußeren Rand gehören.`
      item.lines = [['Äußerer Rand:', field(tileBoundary(cells)), 'Stablängen']]
      item.solution = `Der äußere Rand hat ${tileBoundary(cells)} Stablängen. Die gemeinsamen Seiten benachbarter Plättchen liegen im Inneren. Sie dürfen nicht zum äußeren Rand gezählt werden. Alle vier Seiten jedes Plättchens zu addieren zählt diese Innenkanten fälschlich mit. Passende Zeichnungen oder mündliche Erklärungen gelten.`
    } else if (slot % 2 === 0) {
      const tileCount = [4, 6, 8][Math.floor(slot / 2) % 3], pairs: number[][] = []
      for (let width = 1; width <= tileCount; width++) for (let height = width; height <= tileCount; height++) if (width * height === tileCount) pairs.push([width, height])
      item.variant = 'allRectangles'; item.space = 128; item.data = { figures: [], blankGrid: true, tileCount, pairs }
      item.prompt = `Lege oder zeichne alle Rechtecke aus genau ${tileCount} gleich großen quadratischen Plättchen. Keine Lücken und keine Überlappung. Ein gedrehtes Rechteck zählt als dieselbe Möglichkeit. Ordne deine Versuche und begründe, warum keines fehlt. Im Gitter darfst du mehrere Figuren mit Abstand zeichnen.`
      item.solution = `Alle Möglichkeiten (Spalten | Reihen): ${pairs.map(pair => pair.join(' | ')).join('; ')}. Prüfe die Anzahlen pro Reihe; nur vollständig gefüllte Rechtecke mit insgesamt ${tileCount} Plättchen gelten. Vertauschte Seiten sind nur Drehungen und zählen einmal. Andere vollständige Ordnungen und passende Begründungen gelten. Ein Quadrat ist ebenfalls ein Rechteck.`
    } else {
      const length = [5, 6, 7][Math.floor(slot / 2) % 3], cells = rectangleTiles(length, 1)
      item.variant = 'ownCounterexample'; item.space = 112; item.data = { figures: [{ label: 'Ausgangsfigur', cells }], blankGrid: true, tileCount: length }
      item.prompt = 'Behauptung: Eine größere Fläche hat immer einen längeren Rand. Widerlege die Behauptung: Lege oder zeichne eine zusammenhängende Figur ohne Löcher, die mehr Plättchenflächen als die Ausgangsfigur, aber einen kürzeren äußeren Rand hat. Zähle und begründe mit deinem Beispiel.'
      item.solution = `Die Ausgangsfigur hat ${length} Plättchenflächen und ${tileBoundary(cells)} Stablängen Rand. Möglich ist ${length === 5 ? 'ein Rechteck aus 2 mal 3 Plättchen: 6 Flächen, 10 Stablängen Rand' : length === 6 ? 'ein Rechteck aus 2 mal 4 Plättchen: 8 Flächen, 12 Stablängen Rand' : 'ein Quadrat aus 3 mal 3 Plättchen: 9 Flächen, 12 Stablängen Rand'}. Andere zusammenhängende Figuren ohne Löcher gelten, wenn die Fläche größer und der Rand kürzer als bei der Ausgangsfigur ist. Beide Zählwerte und die Schlussfolgerung nennen; nicht nur eine vorgegebene Figur akzeptieren.`
    }
    items.push(item)
  }
  return { id: 1, type: AREA_PERIMETER_REASONING, title: `Flächen und Randlängen untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Nutze gleich große quadratische Plättchen und gleich lange Stäbe oder zeichne im Gitter. Eine Kästchenseite ist eine Stablänge; die Zeichnung ist kein Zentimetermaßstab.', items, solutionItems: items.map(item => item.solution) }
}
