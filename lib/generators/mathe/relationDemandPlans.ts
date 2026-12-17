import type { GeneratedTask } from '@/types/tools'
import type { MathTaskDemandLevel, RelationDemandType } from '@/lib/mathTaskDemandPlan'

export type RelationPlanItem = { prefix: string; plannedDemandLevel: MathTaskDemandLevel } &
  ({ routineItem: unknown } | { prompt: string; lines: string[]; solvedLines: string[]; numberLine?: (number | null)[]; solvedNumberLine?: number[] })

function investigate(type: RelationDemandType, level: 'AB_II' | 'AB_III', n: number) {
  if (type === 'zahlenstrahl_20') {
    const start = 10 + n
    const ticks = Array.from({ length: 5 }, (_, i) => start + i)
    if (level === 'AB_II') return {
      prompt: 'Welche Zahl fehlt? Zeige die Schritte mit Pfeilen.',
      numberLine: [start, start + 1, null, start + 3, start + 4], solvedNumberLine: ticks,
      lines: [], solvedLines: [], reason: `Jeder Schritt zählt eins. In der Mitte steht ${start + 2}.`,
    }
    return {
      prompt: `Trage ${start} jedes Mal an einer anderen Stelle ein. Zähle in Einerschritten weiter und zurück. Kreise ${start} ein.`,
      numberLine: [null, null, null], lines: [], solvedLines: [-2, -1, 0].map(offset => `${start + offset} – ${start + offset + 1} – ${start + offset + 2}`),
      reason: `${start} kann auf dem ersten, zweiten oder dritten Strich stehen. Die übrigen Zahlen folgen daraus.`,
    }
  }
  if (type === 'groesser_kleiner_gleich') {
    if (level === 'AB_II') return {
      prompt: 'Beide Zahlen wachsen um 1. Setze <, > oder = ein. Was bleibt gleich?',
      lines: [`${n} < ${n + 2}`, `${n + 1} □ ${n + 3}`],
      solvedLines: [`${n} < ${n + 2}`, `${n + 1} < ${n + 3}`],
      reason: 'Beide Zahlen werden um eins größer. Die linke bleibt kleiner.',
    }
    return {
      prompt: `Finde alle Zahlen, die größer als ${n} und kleiner als ${n + 4} sind. Warum fehlt keine?`,
      lines: ['Zahlen: □ □ □'],
      solvedLines: [`${n + 1}, ${n + 2}, ${n + 3}`],
      reason: `Die Zahl muss zwischen ${n} und ${n + 4} liegen. Die beiden Grenzen zählen nicht mit.`,
    }
  }
  if (type === 'nachbarzahlen') {
    if (level === 'AB_II') return {
      prompt: 'Welche Zahl liegt genau zwischen diesen Nachbarn? Zeig, wie du es weißt.',
      lines: [`${n}  □  ${n + 2}`], solvedLines: [`${n}  ${n + 1}  ${n + 2}`],
      reason: 'Die gesuchte Zahl ist eins größer als ihr linker Nachbar und eins kleiner als ihr rechter.',
    }
    return {
      prompt: `Schreibe Zahlen wie 1, 2, 3. Die ${n + 2} soll in jeder Reihe an einer anderen Stelle stehen. Kreise sie ein.`,
      lines: Array(3).fill('□ □ □'),
      solvedLines: [n, n + 1, n + 2].map(start => `${start} · ${start + 1} · ${start + 2}`),
      reason: `Die ${n + 2} kann links, in der Mitte oder rechts stehen. Für jeden Platz gibt es genau eine Gruppe.`,
    }
  }
  const sum = n + 4
  if (level === 'AB_II') return {
    prompt: 'Nutze die Plusaufgabe für die beiden Minusaufgaben. Warum gehören sie zusammen?',
    lines: [`${n} + 4 = ${sum}`, `${sum} − 4 = □`, `${sum} − ${n} = □`],
    solvedLines: [`${n} + 4 = ${sum}`, `${sum} − 4 = ${n}`, `${sum} − ${n} = 4`],
    reason: 'Die Plusaufgabe setzt beide Teile zusammen. Die Minusaufgaben nehmen jeweils einen Teil weg.',
  }
  return {
    prompt: 'Wähle zwei verschiedene Zahlen von 1 bis 5. Bilde ihre Aufgabenfamilie. Wähle dann zwei gleiche Zahlen. Was ändert sich? Zeig es mit Aufgaben.',
    lines: ['□ + □ = □', '□ + □ = □', '□ − □ = □', '□ − □ = □', '□ + □ = □', '□ − □ = □'],
    solvedLines: [`${n} + 4 = ${sum}`, `4 + ${n} = ${sum}`, `${sum} − 4 = ${n}`, `${sum} − ${n} = 4`, `${n} + ${n} = ${n * 2}`, `${n * 2} − ${n} = ${n}`],
    reason: 'Bei gleichen Teilen sind die beiden Plusaufgaben gleich. Auch die beiden Minusaufgaben fallen zusammen.',
  }
}

export function planRelationTask(type: RelationDemandType, base: GeneratedTask, levels: MathTaskDemandLevel[], maxNumber = 10): GeneratedTask {
  const start = Math.floor(Math.random() * 3)
  const entries = levels.map((level, index) => {
    const prefix = `${String.fromCharCode(97 + index)})`
    if (level === 'AB_I') return {
      item: { prefix, plannedDemandLevel: level, routineItem: base.items[index] },
      solution: base.solutionItems?.[index],
    }
    const offset = maxNumber === 20 && type !== 'zahlenstrahl_20' ? 10 : 0
    const { reason, ...task } = investigate(type, level, offset + 1 + (start + index) % 3)
    return { item: { prefix, plannedDemandLevel: level, ...task }, solution: reason }
  })
  return { ...base, instruction: levels.includes('AB_I') ? base.instruction : '',
    items: entries.map(entry => entry.item), solutionItems: entries.map(entry => entry.solution) }
}
