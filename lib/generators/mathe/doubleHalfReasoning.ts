import type { GeneratedTask } from '@/types/tools'
import type { DoubleHalfCard } from '@/lib/curriculum/mathe/mathTaskRegistry'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type { MathDemandMode } from './zerlegungAnforderungsbereiche'
export const DOUBLE_HALF_REASONING = 'verdoppeln_entdecken'
export type ReasoningSegment = string | { answer: string; width?: number; height?: number }
export interface ReasoningItem<Data = { n: number; mode: 'double' | 'half'; delta?: number; claimed?: number; examples?: number[] }> {
  prefix: string; level: Exclude<MathDemandMode, 'mixed'>; variant: string
  prompt: string; lines: ReasoningSegment[][]; solution: string; space: number
  data: Data
}
const rand = (max: number) => Math.floor(Math.random() * (max + 1))
const blank = (n: number): ReasoningSegment => ({ answer: String(n) })
export function generateDoubleHalfReasoning(count: number, mode: MathDemandMode,
  plan?: { type: DoubleHalfCard; levels: MathTaskDemandLevel[] }): GeneratedTask {
  const items: ReasoningItem[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const start = plan ? rand(9) : 0
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = plan?.levels[i] ?? (mode === 'mixed' ? levels[i % 3] : mode), slot = counters[level]++
    // Alternate across the whole mixed card, even when each level occurs only once.
    const turn = plan?.type === 'kopfrechnen' ? i + start : slot
    const kind = plan?.type === 'verdoppeln_einzeln' ? 'double' : plan?.type === 'halbieren_einzeln' ? 'half' : turn % 2 ? 'half' : 'double'
    const position = plan?.type === 'kopfrechnen' ? Math.floor(slot / 2) : slot
    const n = plan ? 1 + (start + position * 3 + (kind === 'half' ? 4 : 0)) % 10 : 1 + rand(9)
    const strategy = !plan ? slot % 3 : kind === 'double' ? 1 : position % 2 ? 2 : 0
    const item: ReasoningItem = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: 'routine', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 96, data: { n, mode: kind } }
    if (level === 'AB_I') {
      item.prompt = kind === 'double' ? 'Verdopple. Ergänze die Aufgabe.' : 'Halbiere. Ergänze zwei gleich große Teile.'
      item.lines = kind === 'double' ? [[`${n} + ${n} =`, blank(n * 2)]] : [[`Die Hälfte von ${2 * n} ist`, blank(n)], [blank(n), '+', blank(n), '=', String(2 * n)]]
      item.solution = kind === 'double' ? `Das Doppelte von ${n} ist ${2 * n}.` : `Zwei gleich große Teile mit je ${n} ergeben ${2 * n}.`
    } else if (level === 'AB_II' && strategy === 0) {
      item.variant = 'inverse'; item.prompt = 'Nutze die Verdopplung zum Halbieren. Warum passen die Aufgaben zusammen? Erkläre oder zeichne.'
      item.lines = [[`${n} + ${n} = ${2 * n}`], [`Die Hälfte von ${2 * n} ist`, blank(n)]]
      item.solution = `Die Hälfte ist ${n}, weil ${2 * n} aus zwei gleich großen Teilen mit je ${n} besteht. Eine passende Zeichnung oder Materialhandlung gilt ebenfalls.`
    } else if (level === 'AB_II' && strategy === 1) {
      const a = 2 + rand(7), delta = rand(1) ? 1 : -1
      item.data = { n: a, mode: 'double', delta }; item.variant = 'near'
      item.prompt = 'Nutze die bekannte Verdopplung. Warum ändert sich das Ergebnis so? Erkläre oder zeichne.'
      item.lines = [[`${a} + ${a} = ${2 * a}`], [`${a} + ${a + delta} =`, blank(2 * a + delta)]]
      item.solution = `${a} + ${a + delta} = ${2 * a + delta}. Eine Teilmenge ist um 1 ${delta > 0 ? 'größer' : 'kleiner'}, deshalb ist das Ergebnis ebenfalls um 1 ${delta > 0 ? 'größer' : 'kleiner'}.`
    } else if (level === 'AB_II') {
      const wrong = n === 10 ? n - 1 : n + 1
      item.variant = 'error'; item.data.claimed = wrong
      item.prompt = `Diese Behauptung ist falsch: Die Hälfte von ${2 * n} ist ${wrong}. Verbessere sie und begründe mit zwei gleich großen Teilen.`
      item.lines = [[`Richtig: Die Hälfte von ${2 * n} ist`, blank(n)]]
      item.solution = `Richtig ist ${n}: ${n} + ${n} = ${2 * n}. Zwei Teile mit je ${wrong} ergeben ${2 * wrong} und nicht ${2 * n}. Andere passende Darstellungen und mündliche Begründungen sind zulässig.`
    } else {
      const bases = Array.from({ length: 9 }, (_, n) => n + 1), first = bases.splice(rand(8), 1)[0], second = bases[rand(7)]
      const actual = kind === 'double' ? 2 : 1, claimed = rand(1) ? actual : kind === 'double' ? 1 : 0
      item.variant = 'claim'; item.space = 128; item.data = { n, mode: kind, delta: actual, claimed, examples: [first, second] }
      item.prompt = kind === 'double'
        ? `Behauptung: Wenn eine Zahl um 1 größer wird, wird ihr Doppeltes um ${claimed} größer. Stimmt das immer? Wähle zwei verschiedene Startzahlen von 1 bis 9. Prüfe vorher und danach und begründe deine Regel.`
        : `Behauptung: Wenn eine gerade Zahl um 2 größer wird, ${claimed ? 'wird ihre Hälfte um 1 größer' : 'bleibt ihre Hälfte gleich'}. Stimmt das immer? Wähle zwei verschiedene gerade Startzahlen von 2 bis 18. Prüfe vorher und danach und begründe deine Regel.`
      item.lines = [first, second].flatMap((v, j) => [[`Beispiel ${j + 1}: Startzahl`, blank(kind === 'double' ? v : 2 * v), '→', blank(kind === 'double' ? v + 1 : 2 * v + 2)], [kind === 'double' ? 'Doppeltes vorher/nachher:' : 'Hälfte vorher/nachher:', blank(kind === 'double' ? 2 * v : v), '→', blank(kind === 'double' ? 2 * v + 2 : v + 1)]])
      const reason = kind === 'double' ? 'Zu jedem der zwei gleichen Teile kommt 1 dazu, insgesamt 2.' : 'Die zwei zusätzlichen Plättchen werden auf die zwei gleichen Teile verteilt. Jeder Teil erhält 1 dazu.'
      item.solution = `Die Behauptung ist ${claimed === actual ? 'richtig' : 'falsch'}. ${reason} Mögliche Beispiele: ${[first, second].map(v => kind === 'double' ? `${v}+${v}=${2 * v}; ${v + 1}+${v + 1}=${2 * v + 2}` : `Hälfte von ${2 * v} ist ${v} (${v}+${v}=${2 * v}); Hälfte von ${2 * v + 2} ist ${v + 1} (${v + 1}+${v + 1}=${2 * v + 2})`).join(' | ')}. Andere richtige Beispiele sind zulässig. Beispiele allein ersetzen die allgemeine Begründung nicht; Zeichnungen, Material und mündliche Erklärungen gelten ebenfalls.`
    }
    if (plan && level === 'AB_II') {
      if (item.variant === 'near') item.prompt = 'Nutze die erste Aufgabe. Markiere die Zahl, die sich ändert. Was passiert mit dem Ergebnis?'
      if (item.variant === 'inverse') item.prompt = 'Halbiere. Kreise in der Plusaufgabe die beiden gleichen Teile ein.'
      if (item.variant === 'error') item.prompt = `Die Hälfte von ${2*n} ist ${item.data.claimed}. Stimmt das? Zeichne zwei gleich große Gruppen.`
    }
    if (plan && level === 'AB_III') {
      const change = kind === 'double' ? `Das Doppelte wächst um ${item.data.claimed}.` :
        item.data.claimed ? 'Die Hälfte wächst um 1.' : 'Die Hälfte bleibt gleich.'
      item.prompt = kind === 'double'
        ? `Eine Zahl wächst um 1. ${change} Stimmt das immer? Prüfe zwei verschiedene Zahlen von 1 bis 9. Begründe.`
        : `Eine gerade Zahl wächst um 2. ${change} Stimmt das immer? Prüfe zwei verschiedene gerade Zahlen von 2 bis 18. Begründe.`
    }
    if (plan && level === 'AB_I') {
      item.lines = kind === 'double' ? [[`${n} + ${n} =`, blank(2*n)]] : [[`Hälfte von ${2*n}:`, blank(n)]]
    }
    items.push(item)
  }
  if (plan) return {
    id: 1, type: plan.type,
    title: plan.type === 'verdoppeln_einzeln' ? 'Verdoppeln' : plan.type === 'halbieren_einzeln' ? 'Halbieren' : 'Kopfrechnen: Verdoppeln und Halbieren',
    instruction: 'Ergänze die Zahlen. Du darfst deine Erklärung auch zeichnen.',
    items: items.map(item => ({ ...item, plannedDemandLevel: item.level, doubleHalfPlan: true })),
    solutionItems: items.map(item => item.solution),
  }
  return { id: 1, type: DOUBLE_HALF_REASONING, title: `Verdoppeln und Halbieren untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Rechne, entdecke und begründe. Du darfst zeichnen, Plättchen nutzen oder deine Erklärung erzählen.', items, solutionItems: items.map(x => x.solution) }
}
