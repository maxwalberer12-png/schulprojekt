import type { DecompositionDemandType, MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type { GeneratedTask } from '@/types/tools'

export type DemandDiagram = (number | null)[]
export type DecompositionPlanItem = {
  prefix: string
  plannedDemandLevel: MathTaskDemandLevel
} & ({ routineItem: unknown } | { prompt: string; diagrams: DemandDiagram[]; answers: number[][]; examples?: number })

function investigate(type: DecompositionDemandType, level: 'AB_II' | 'AB_III', n: number) {
  if (type === 'rechenhaeuser') {
    const roof = 5 + n
    if (level === 'AB_II') return {
      prompt: 'Links kommt immer 1 dazu. Ergänze rechts. Zeige mit Pfeilen, was sich ändert.',
      diagrams: [[roof, 1, roof - 1, 2, null, 3, null]], answers: [[roof, 1, roof - 1, 2, roof - 2, 3, roof - 3]],
      reason: 'Links kommt jedes Mal eins dazu. Rechts muss eins weg, damit die Dachzahl gleich bleibt.',
    }
    const split = Math.ceil((roof + 1) / 2)
    const houseSizes = [split, roof + 1 - split]
    return {
      prompt: `Finde alle Zerlegungen der ${roof}. Nutze beide Häuser. Vertauschte Zahlen zählen extra. Auch 0 ist erlaubt. Zeig, warum keine Zerlegung fehlt.`,
      diagrams: houseSizes.map(floors => [roof, ...Array<null>(2 * floors).fill(null)]),
      answers: houseSizes.map((floors, i) => [
        roof, ...Array.from({ length: floors }, (_, row) => [i * split + row, roof - i * split - row]).flat(),
      ]),
      reason: `Links kommen alle Zahlen von 0 bis ${roof} vor. Zu jeder passt rechts genau eine Zahl.`,
    }
  }
  if (type === 'rechendreiecke') {
    // Ecken oben, links, rechts. Seitensummen links, unten, rechts.
    const top = 1 + n
    const first = [top, 2, 1, top + 2, 3, top + 1]
    if (level === 'AB_II') return {
      prompt: 'Oben kommt 1 dazu. Rechne. Kreise die Seite ein, die gleich bleibt.',
      diagrams: [first, [top + 1, 2, 1, null, null, null]],
      answers: [first, [top + 1, 2, 1, top + 3, 3, top + 2]],
      reason: 'Die untere Seite verbindet dieselben Eckzahlen. Die anderen Seiten werden um eins größer.',
    }
    return {
      prompt: 'Wähle drei Eckzahlen von 0 bis 3. Im zweiten Dreieck ist jede Eckzahl um eins größer. Was gilt dann für alle Seiten? Erkläre.',
      diagrams: [[null, null, null, null, null, null], [null, null, null, null, null, null]],
      answers: [first, [top + 1, 3, 2, top + 4, 5, top + 3]],
      reason: 'Jede Seite verbindet zwei Ecken. Von jeder Ecke kommt eins dazu, also wird jede Seitensumme um zwei größer.',
    }
  }
  if (type === 'zahlenmauern') {
    // Steine von unten nach oben.
    if (level === 'AB_II') {
      const start = [1, n, 2, 1 + n, n + 2, 3 + 2 * n]
      return {
        prompt: 'Unten in der Mitte kommt 1 dazu. Rechne. Markiere alle Steine, die größer werden. Was passiert oben?',
        diagrams: [start, [1, n + 1, 2, null, null, null]],
        answers: [start, [1, n + 1, 2, n + 2, n + 3, 5 + 2 * n]],
        reason: 'Der mittlere Grundstein steckt in beiden Steinen darüber. Beide wachsen um eins. Oben kommen deshalb zwei dazu.',
      }
    }
    const roof = 5 + n
    return {
      prompt: `Oben steht ${roof}, unten in der Mitte 1. Finde alle Mauern. Vertauschte Außensteine zählen extra. Auch 0 ist erlaubt. Zeig, warum keine fehlt.`,
      diagrams: [[null, 1, null, null, null, roof]], examples: roof - 1,
      answers: Array.from({ length: roof - 1 }, (_, left) => [left, 1, roof - 2 - left, left + 1, roof - 1 - left, roof]),
      reason: `Die beiden äußeren Grundsteine müssen zusammen ${roof - 2} ergeben, weil die mittlere 1 zweimal mitgezählt wird. Links sind alle Zahlen von 0 bis ${roof - 2} möglich.`,
    }
  }
  const red = 3 + n
  if (level === 'AB_II') return {
    prompt: 'Drehe im ersten Zehnerfeld ein helles Plättchen auf die dunkle Seite. Zeichne das Ergebnis ins zweite Feld. Was ändert sich bei beiden Farben?',
    diagrams: [[red, 10 - red], [null, null]], answers: [[red, 10 - red], [red + 1, 9 - red]],
    reason: 'Es gibt ein dunkles Plättchen mehr und ein helles weniger. Das Feld bleibt mit 10 Plättchen voll.',
  }
  return {
    prompt: 'Fülle Zehnerfelder mit dunklen und hellen Plättchen. Es sollen immer mehr dunkle sein. Finde alle Möglichkeiten und erkläre, warum keine fehlt. Eine Farbe darf fehlen.',
    diagrams: [[null, null]], examples: 6,
    answers: [6, 7, 8, 9, 10].map(count => [count, 10 - count]),
    reason: 'Bei fünf dunklen sind beide Anzahlen gleich. Mehr dunkle gibt es genau bei sechs bis zehn dunklen Plättchen.',
  }
}

// Exactly one summand carries the ten. In a wall the middle brick is counted twice.
function investigateWithoutCarry(type: DecompositionDemandType, level: 'AB_II' | 'AB_III', n: number) {
  const roof = 15 + n
  if (type === 'rechenhaeuser') {
    if (level === 'AB_II') return {
      prompt: 'Links kommt immer 1 dazu. Ergänze rechts. Warum wird die Zahl rechts kleiner?',
      diagrams: [[roof, 11, roof - 11, 12, null, 13, null]],
      answers: [[roof, 11, roof - 11, 12, roof - 12, 13, roof - 13]],
      reason: 'Die Dachzahl bleibt gleich. Was links dazukommt, muss rechts weg.',
    }
    const count = roof - 9
    const splits = Array.from({ length: count }, (_, i) => [10 + i, roof - 10 - i])
    const answers = [splits.slice(0, 4), splits.slice(4)].map(rows => [roof, ...rows.flat()])
    return {
      prompt: `Zerlege ${roof}. Links steht mindestens 10. Rechts darf auch 0 stehen. Finde alle Paare. Warum fehlt keines?`,
      diagrams: answers.map(row => row.map((v, i) => i ? null : v)), answers,
      reason: `Links stehen alle Zahlen von 10 bis ${roof}. Zu jeder passt rechts genau eine Zahl.`,
    }
  }
  if (type === 'rechendreiecke') {
    const top = 1 + n
    const triangle = (a: number) => [a, 2, 1, a + 2, 3, a + 1]
    const first = triangle(top), second = triangle(top + 10)
    if (level === 'AB_II') return {
      prompt: 'Oben kommen 10 dazu. Rechne. Kreise die Seite ein, die gleich bleibt.',
      diagrams: [first, [top + 10, 2, 1, null, null, null]], answers: [first, second],
      reason: 'Unten bleiben 2 und 1 gleich. Links und rechts kommt die obere Zahl vor. Beide Summen wachsen um 10.',
    }
    return {
      prompt: 'Wähle drei Eckzahlen von 1 bis 4. Erhöhe im zweiten Dreieck eine davon um 10. Was gilt immer für die drei Seiten? Begründe.',
      diagrams: [Array<null>(6).fill(null), Array<null>(6).fill(null)], answers: [first, second],
      reason: 'Jede Ecke gehört zu zwei Seiten. Genau diese Summen wachsen um 10. Die dritte bleibt gleich. Andere passende Dreiecke gelten auch.',
    }
  }
  if (type === 'zahlenmauern') {
    const wall = (a: number, b: number, c: number) => [a, b, c, a + b, b + c, a + 2 * b + c]
    if (level === 'AB_II') return {
      prompt: 'Unten links kommen 10 dazu. Ergänze die zweite Mauer. Was ändert sich oben? Warum?',
      diagrams: [wall(1, n, 2), [11, n, 2, null, null, null]],
      answers: [wall(1, n, 2), wall(11, n, 2)],
      reason: 'Nur der linke Stein in der zweiten Reihe wächst um 10. Darum wächst auch die Spitze um 10.',
    }
    const answers = Array.from({ length: roof - 11 }, (_, i) => wall(10 + i, 1, roof - 12 - i))
    return {
      prompt: `Oben steht ${roof}. Unten links steht mindestens 10, in der Mitte 1. Rechts ist auch 0 erlaubt. Finde alle Mauern. Warum fehlt keine?`,
      diagrams: [[null, 1, null, null, null, roof]], examples: answers.length, answers,
      reason: `Die 1 zählt zweimal. Außen bleiben zusammen ${roof - 2}. Links geht jede Zahl von 10 bis ${roof - 2}, rechts passt genau eine Zahl.`,
    }
  }
  throw new Error('Für diese Grafik fehlt eine AB-Variante ohne Zehnerübergang.')
}

export function planDecompositionTask(type: DecompositionDemandType, base: GeneratedTask, levels: MathTaskDemandLevel[], withoutCarry20 = false): GeneratedTask {
  const firstVariant = Math.floor(Math.random() * 3)
  const nextVariant = { AB_II: 0, AB_III: 0 }
  const entries = levels.map((level, index) => {
    const prefix = `${String.fromCharCode(97 + index)})`
    if (level === 'AB_I') return {
      item: { prefix, plannedDemandLevel: level, routineItem: base.items[index] },
      solution: base.solutionItems?.[index],
    }
    const make = withoutCarry20 ? investigateWithoutCarry : investigate
    const { reason, ...task } = make(type, level, (firstVariant + nextVariant[level]++) % 3)
    return { item: { prefix, plannedDemandLevel: level, ...task }, solution: reason }
  })
  return { ...base, instruction: levels.includes('AB_I') ? base.instruction : '',
    items: entries.map(entry => entry.item), solutionItems: entries.map(entry => entry.solution) }
}
