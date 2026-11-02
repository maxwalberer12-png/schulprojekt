import type { GeneratedTask } from '@/types/tools'

import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
export { MATH_DEMAND_TASK_LABELS, MATH_DEMAND_OPTIONS, parseMathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
export type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
export const DEMAND_TASK_TYPE = 'zerlegung_entdecken'

export interface DecompositionInvestigation {
  prefix?: string
  level: Exclude<MathDemandMode, 'mixed'>
  total: number
  left: number
  right: number
  change?: number
}

/** AB describes the required thinking, independently of difficulty/support.
 * Mixed cycles I/II/III; at least three requested items cover all three.
 * Scope is deliberately limited to the first audited K1 topic.
 */
export function generateDecompositionInvestigation(count: number, mode: MathDemandMode): GeneratedTask {
  const items: DecompositionInvestigation[] = []
  const solutionItems: string[] = []
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const safeCount = Math.max(1, Math.min(24, Math.floor(count) || 1))
  for (let index = 0; index < safeCount; index++) {
    const level = mode === 'mixed' ? levels[index % 3] : mode
    const total = 3 + Math.floor(Math.random() * 5) // 3–7, within ZR10 with room to investigate
    const left = level === 'AB_II' ? Math.floor(Math.random() * total) : Math.floor(Math.random() * (total + 1))
    const right = total - left
    const change = level === 'AB_II' ? 1 + Math.floor(Math.random() * Math.min(2, right)) : undefined
    items.push({ level, total, left, right, change, prefix: `${String.fromCharCode(97 + index)})` })
    if (level === 'AB_I') {
      solutionItems.push(`${left} + ${right} = ${total}`)
    } else if (level === 'AB_II') {
      const movement = change === 1
        ? 'Links kommt 1 Plättchen dazu, rechts geht 1 Plättchen weg.'
        : `Links kommen ${change} Plättchen dazu, rechts gehen ${change} Plättchen weg.`
      solutionItems.push(`${left + change!} + ${right - change!} = ${total}. ${movement} Es werden nur Plättchen von rechts nach links verschoben, keine hinzugefügt oder weggenommen. Deshalb bleibt die Summe gleich. Auch eine passende Zeichnung oder mündliche Erklärung gilt.`)
    } else {
      const pairs = Array.from({ length: total + 1 }, (_, a) => `${a} + ${total - a} = ${total}`)
      solutionItems.push(`Eine mögliche Reihenfolge: ${pairs.join('; ')}. Vollständig sind ${total + 1} verschiedene Paare einschließlich der Null. Begründung: Links werden alle Zahlen von 0 bis ${total} einmal verwendet; rechts ist jeweils die Ergänzung. Andere Reihenfolgen, Zeichnungen und passende mündliche Begründungen gelten ebenfalls.`)
    }
  }
  return {
    id: 1,
    type: DEMAND_TASK_TYPE,
    title: `Zerlegungen untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`,
    instruction: 'Rechne, entdecke und erkläre. Du darfst Plättchen nutzen und deine Erklärung auch erzählen.',
    items,
    solutionItems,
  }
}
