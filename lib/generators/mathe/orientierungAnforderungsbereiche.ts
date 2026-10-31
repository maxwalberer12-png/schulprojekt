import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from './zerlegungAnforderungsbereiche'

export const ORIENTATION_DEMAND_TASK_TYPE = 'orientierung_entdecken'
export const NUMBER_LINE_20_TASK_TYPE = 'zahlenstrahl_20'
const randomInt = (max: number) => Math.floor(Math.random() * (max + 1))
const countLimit = (count: number) => Math.max(1, Math.min(24, Math.floor(count) || 1))
export interface NumberLine20Item { target: number; prefix?: string }
export interface OrientationInvestigation {
  prefix?: string
  level: Exclude<MathDemandMode, 'mixed'>
  variant: 'sequence' | 'order' | 'ordinal' | 'between' | 'parity' | 'claim' | 'meanings' | 'estimateQuantity'
  numbers: number[]
  step?: number
  total?: number
  position?: number
  lower?: number
  upper?: number
  startParity?: number
  claimedParity?: number
  examples?: number[][]
}

export function generateNumberLine20Task(count: number): GeneratedTask {
  let pool: number[] = []
  const items: NumberLine20Item[] = []
  for (let index = 0; index < countLimit(count); index++) {
    if (!pool.length) {
      pool = Array.from({ length: 21 }, (_, n) => n)
      for (let i = pool.length - 1; i > 0; i--) { const j = randomInt(i); [pool[i], pool[j]] = [pool[j], pool[i]] }
    }
    items.push({ target: pool.pop()!, prefix: `${String.fromCharCode(97 + index)})` })
  }
  return { id: 1, type: NUMBER_LINE_20_TASK_TYPE, title: 'Zahlenstrahl bis 20', instruction: 'Welche Zahl zeigt der Pfeil? Trage sie in das Kästchen ein.', items, solutionItems: items.map(item => String(item.target)) }
}

export function generateOrientationInvestigation(count: number, mode: MathDemandMode): GeneratedTask {
  const items: OrientationInvestigation[] = [], solutionItems: string[] = []
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const sequenceOffset = randomInt(3)
  for (let index = 0; index < countLimit(count); index++) {
    const level = mode === 'mixed' ? levels[index % 3] : mode
    const slot = counters[level]++
    let item: OrientationInvestigation
    let solution: string
    if (level === 'AB_I' && slot % 3 === 0) {
      const step = [1, -1, 2, -2][(sequenceOffset + Math.floor(slot / 3)) % 4]
      const start = step > 0 ? randomInt(20 - 4 * step) : 4 * -step + randomInt(20 + 4 * step)
      const numbers = Array.from({ length: 5 }, (_, n) => start + n * step)
      item = { level, variant: 'sequence', step, numbers }
      solution = numbers.join(', ')
    } else if (level === 'AB_I' && slot % 3 === 1) {
      const pool = Array.from({ length: 21 }, (_, n) => n)
      const numbers = Array.from({ length: 4 }, () => pool.splice(randomInt(pool.length - 1), 1)[0])
      item = { level, variant: 'order', numbers }
      solution = [...numbers].sort((a, b) => a - b).join(' < ')
    } else if (level === 'AB_I') {
      const total = 8 + randomInt(12), position = 1 + randomInt(total - 1)
      item = { level, variant: 'ordinal', total, position, numbers: [] }
      solution = `Von links ist es das ${position}. Zeichen. Die Zählrichtung ist vorgegeben; Ordnungszahlen werden mit Punkt geschrieben.`
    } else if (level === 'AB_II' && slot % 4 === 3) {
      const total = 6 + randomInt(14)
      item = { level, variant: 'estimateQuantity', total, numbers: [] }
      solution = `In beiden Darstellungen sind ${total} Punkte. Links zuerst eigene Schätzung notieren, ohne einzeln abzuzählen; die Schätzung darf abweichen. Rechts sind ${Math.floor(total/5)} vollständige Fünfergruppen und ${total%5} weitere Punkte zu erkennen. ${Math.floor(total/10)} volle Zehner und ${total%10} weitere Punkte ergeben ebenfalls ${total}. Prüfen, dass jeder Punkt genau einmal erfasst ist. Die Anordnung ändert die Anzahl nicht. Die rechte 5er-/10er-Struktur erleichtert das schnelle Erfassen. Eigene nachvollziehbare Erklärungen und mündliche Antworten gelten.`
    } else if (level === 'AB_II' && slot % 4 === 2) {
      const total = 3 + randomInt(17)
      item = { level, variant: 'meanings', total, numbers: [] }
      solution = `${total} Äpfel: Anzahl einer Menge. Beim Zählen ist ${total} ein Zahlwort in der Zählfolge. Platz ${total}: Position in einer geordneten Reihe, hier als ${total}. Platz geschrieben. ${total} cm: Länge mit Maßzahl und Einheit. Buslinie ${total}: Kennzeichnung einer Linie; die Nummer sagt nicht, wie viele Busse fahren oder wie lang die Strecke ist. Andere passende eigene Alltagsbeispiele und mündliche Erklärungen gelten. Dieselbe Zahl kann je nach Zusammenhang etwas anderes bedeuten.`
    } else if (level === 'AB_II' && slot % 2 === 0) {
      const lower = randomInt(15), upper = lower + 3 + randomInt(Math.min(5, 20 - lower) - 3)
      const numbers = Array.from({ length: upper - lower - 1 }, (_, n) => lower + n + 1)
      item = { level, variant: 'between', lower, upper, numbers }
      solution = `${numbers.join(', ')}. Alle sind größer als ${lower} und kleiner als ${upper}. In Einerschritten fehlt dazwischen keine Zahl. Die Randzahlen gehören nicht dazu. Eine entsprechende Zeichnung oder mündliche Erklärung gilt ebenfalls.`
    } else if (level === 'AB_II') {
      const total = randomInt(20)
      item = { level, variant: 'parity', total, numbers: [] }
      solution = `${total} ist ${total % 2 ? 'ungerade' : 'gerade'}: ${Math.floor(total / 2)} Zweiergruppen, ${total % 2 ? 'ein Plättchen bleibt übrig' : 'kein Plättchen bleibt übrig'}. Auch 0 ist gerade: Es bleibt keines übrig. Eine passende Zeichnung oder Materialhandlung gilt ebenfalls.`
    } else {
      const startParity = slot % 2, claimedParity = randomInt(1)
      const starts = Array.from({ length: startParity ? 8 : 9 }, (_, n) => startParity + n * 2)
      const first = starts.splice(randomInt(starts.length - 1), 1)[0], second = starts[randomInt(starts.length - 1)]
      const examples = [first, second].map(start => [start, start + 2, start + 4])
      item = { level, variant: 'claim', startParity, claimedParity, numbers: [], examples }
      solution = `Die Behauptung ist ${startParity === claimedParity ? 'richtig' : 'falsch'}. Mögliche eigene Beispiele: ${examples.map(e => e.join(', ')).join(' | ')}. Beim Weiterzählen um 2 kommt immer ein vollständiges Zweierpaar dazu. Deshalb bleiben gerade Zahlen gerade und ungerade Zahlen ungerade. Andere passende Startzahlen und Folgen sind richtig. Zwei Beispiele allein ersetzen die Begründung nicht; Zeichnung, Plättchen oder mündliche Begründung sind zulässig.`
    }
    items.push({ ...item, prefix: `${String.fromCharCode(97 + index)})` }); solutionItems.push(solution)
  }
  return { id: 1, type: ORIENTATION_DEMAND_TASK_TYPE, title: `Zahlen bis 20 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Zähle, ordne und begründe. Du darfst zeichnen, Plättchen nutzen oder deine Erklärung erzählen.', items, solutionItems }
}
