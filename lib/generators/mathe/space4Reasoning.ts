import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const SPACE_4_REASONING = 'raum_entdecken_k4'
export interface Space4Data { kind: 'views' | 'turn' | 'compare' | 'symmetry' | 'search'; heights?: number[]; second?: number[]; pattern?: number[]; front?: number[]; total?: number; plans?: number[][] }
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
const blank = (answer: number | string) => ({ answer: String(answer), width: 90, height: 36 })
const rotated = (cells: number[]) => [cells[2], cells[0], cells[3], cells[1]]
const asRows = (cells: number[]) => `${cells[0]},${cells[1]} / ${cells[2]},${cells[3]}`

export function generateSpace4Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const items: ReasoningItem<Space4Data>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const heights = [rand(0, 3), rand(1, 3), rand(1, 3), rand(0, 3)]
    const item: ReasoningItem<Space4Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 160, data: { kind: 'views', heights } }
    if (level === 'AB_I' && slot % 2 === 0) {
      const front = [Math.max(heights[0], heights[2]), Math.max(heights[1], heights[3])], right = [Math.max(heights[2], heights[3]), Math.max(heights[0], heights[1])]
      item.variant = 'views'; item.space = 80
      item.prompt = 'Der Bauplan zeigt die Turmhöhen. Jeder Turm steht ohne Lücken auf dem Boden. Bestimme die Höhen der Vorderansicht (links, rechts) und der rechten Seitenansicht (vorn, hinten). Wie viele besetzte Bodenfelder sieht man von oben? Erkläre, warum verdeckte Türme nicht addiert werden.'
      item.lines = [['Vorn (links/rechts):', blank(front.join('; '))], ['Rechts (vorn/hinten):', blank(right.join('; '))], ['Besetzte Felder oben:', blank(heights.filter(h => h > 0).length)]]
      item.solution = `Vorn: ${front.join('; ')}. Rechts, Reihenfolge vorn/hinten: ${right.join('; ')}. Oben sind ${heights.filter(h => h > 0).length} Felder besetzt. Bei einer Seitenansicht zählt je Blicklinie die größte Turmhöhe; hintereinander stehende Türme verdecken sich. Ihre Höhen werden nicht addiert.`
    } else if (level === 'AB_I') {
      const pattern = [0, 0, 0, 0]; pattern[rand(0, 3)] = 1
      item.variant = 'quarterTurn'; item.space = 80; item.data = { kind: 'turn', pattern }
      item.prompt = 'Drehe das linke Muster um eine Vierteldrehung (90°) im Uhrzeigersinn um M. Übertrage die Markierung in das rechte Gitter. Die Lage des Gitters bleibt fest.'
      item.solution = `Nach der Drehung, zeilenweise von oben links: ${asRows(rotated(pattern))}. Der Abstand zum Mittelpunkt bleibt gleich; oben links wird oben rechts, oben rechts wird unten rechts, unten rechts wird unten links und unten links wird oben links.`
    } else if (level === 'AB_II' && slot % 2 === 0) {
      const x = rand(1, 3), y = rand(1, 3)
      item.variant = 'sameFront'; item.data = { kind: 'compare', heights: [x, y, 0, 0], second: [0, 0, x, y] }
      item.prompt = 'Die Baupläne A und B zeigen verschiedene Würfelgebäude. Ein Kind sagt: „Gleiche Vorderansicht bedeutet gleiches Gebäude.“ Prüfe die Vorderansichten und die Draufsichten. Begründe, welche Information in der Vorderansicht verloren geht.'
      item.lines = [['Vorn A/B (links/rechts):', blank(`${x}; ${y}`)]]
      item.solution = `Beide Vorderansichten haben Höhen ${x}; ${y}. In A stehen die Türme hinten, in B vorn. Die Draufsichten zeigen deshalb andere besetzte Felder. Die Vorderansicht verrät die Tiefe beziehungsweise Lage der Türme vorn/hinten nicht. Gleiche Vorderansicht bestimmt das Gebäude nicht eindeutig.`
    } else if (level === 'AB_II') {
      const diagonal = rand(0, 1), pattern = diagonal ? [0, 1, 1, 0] : [1, 0, 0, 1]
      item.variant = 'symmetryError'; item.space = 120; item.data = { kind: 'symmetry', pattern }
      item.prompt = 'Ein Kind behauptet: „Dieses Muster passt schon nach einer Vierteldrehung (90°) um M auf sich selbst.“ Prüfe die Behauptung. Nenne alle passenden Drehungen kleiner als eine ganze Drehung, aber größer als 0°. Begründe mit der Lage der markierten Felder.'
      item.solution = 'Nur eine halbe Drehung (180°) passt. Bei 90° und 270° landen die markierten Felder auf der anderen Diagonale, also auf unmarkierten Feldern. Bei 180° tauschen die beiden markierten Felder die Plätze. 360° ist eine ganze Drehung und hier ausgeschlossen.'
    } else if (slot % 2 === 0) {
      const front = [1, rand(0, 1)], plans: number[][] = []
      for (let mask = 0; mask < 16; mask++) {
        const plan = Array.from({ length: 4 }, (_, j) => (mask >> j) & 1)
        if (Math.max(plan[0], plan[2]) === front[0] && Math.max(plan[1], plan[3]) === front[1]) plans.push(plan)
      }
      item.variant = 'allPlans'; item.space = 280; item.data = { kind: 'search', front, plans }
      item.prompt = `Auf den vier festen Bodenfeldern darf jeweils kein Würfel oder genau ein Würfel stehen. Finde alle Baupläne mit Vorderansicht links ${front[0]}, rechts ${front[1]}. Notiere jeden als zwei Zeilen mit 0/1. Vorn und hinten sind fest; Drehungen zählen getrennt. Gib die Anzahl an und begründe die Vollständigkeit.`
      item.solution = `${plans.map(asRows).join('; ')}. Insgesamt ${plans.length} Baupläne. Jede Spalte mit Vorderhöhe 1 hat genau drei Möglichkeiten für hinten/vorn: (1,0), (0,1), (1,1). Vorderhöhe 0 erlaubt nur (0,0). Alle Kombinationen der beiden Spalten wurden berücksichtigt. Andere vollständige Suchordnungen mit Begründung gelten.`
    } else {
      const total = rand(0, 4), plans: number[][] = []
      for (let mask = 0; mask < 16; mask++) {
        const pattern = Array.from({ length: 4 }, (_, j) => (mask >> j) & 1)
        if (pattern.reduce((s, x) => s + x, 0) === total && pattern[0] === pattern[3] && pattern[1] === pattern[2]) plans.push(pattern)
      }
      item.variant = 'allSymmetries'; item.space = 240; item.data = { kind: 'search', total, plans }
      item.prompt = `Markiere genau ${total} der vier Felder so, dass das Muster nach einer halben Drehung (180°) um M auf sich passt. Finde alle Muster. Die Lage des Gitters bleibt fest; gedrehte Muster zählen getrennt. Notiere die Muster als zwei Zeilen mit 0/1 und begründe die Vollständigkeit. Falls es keines gibt, begründe dies.`
      item.solution = plans.length ? `${plans.map(asRows).join('; ')}. Insgesamt ${plans.length} Muster. Gegenüberliegende Felder bilden Paare: oben links/unten rechts und oben rechts/unten links. Jedes Paar muss vollständig markiert oder vollständig leer sein. Alle Auswahlen mit genau ${total} Markierungen sind erfasst.` : `Kein Muster: Bei 180° müssen gegenüberliegende Felder gleich markiert sein. Markierungen treten in Zweierpaaren auf; die ungerade Anzahl ${total} ist daher unmöglich.`
    }
    items.push(item)
  }
  return { id: 1, type: SPACE_4_REASONING, title: `Ansichten und Drehungen untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Die Gitterlage bleibt fest. 0 bedeutet ein leeres Feld. Notiere deine Überlegungen und begründe.', items, solutionItems: items.map(item => item.solution) }
}
