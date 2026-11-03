import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const SEQUENCE_REASONING = 'zahlenfolgen_entdecken_k2'
export interface SequenceData { start: number; step?: number; sequence?: number[]; wrong?: number[]; targets?: number[]; even?: number; odd?: number }
const blank = (answer: number) => ({ answer: String(answer), width: 48, height: 40 })

export function generateSequenceReasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<SequenceData>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const item: ReasoningItem<SequenceData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 128, data: { start: 0 } }
    if (level === 'AB_I') {
      if (slot % 4 === 3) {
        const step = [2, 5, 10][slot % 3], start = 40 + Math.floor(Math.random() * 51)
        const sequence = Array.from({ length: 5 }, (_, k) => start - k * step)
        item.variant = 'backwardSequence'; item.data = { start, step, sequence }
        item.prompt = `Zähle rückwärts in Schritten von − ${step}: ${sequence.slice(0, 3).join(', ')}. Ergänze die nächsten beiden Zahlen. Erkläre die Regel.`
        item.lines = [['Danach:', blank(sequence[3]), blank(sequence[4])]]
        item.solution = `${sequence.join(', ')}. Jeder Schritt ist − ${step}; beim Rückwärtszählen werden die Zahlen immer um ${step} kleiner. Eine Zeichnung oder Erklärung auf dem Zahlenstrahl gilt.`
      } else {
        const n = slot % 4 === 0 ? 1 : slot % 4 === 1 ? 99 : 1 + Math.floor(Math.random() * 99)
        item.variant = 'neighbours'; item.data.start = n
        item.prompt = `Welche Zahlen stehen direkt vor und nach ${n}? Ergänze Vorgänger und Nachfolger.`
        item.lines = [['Vorgänger:', blank(n - 1), 'Zahl:', String(n), 'Nachfolger:', blank(n + 1)]]
        item.solution = `Vorgänger: ${n - 1}; Nachfolger: ${n + 1}. Direkt benachbarte Zahlen unterscheiden sich um 1.`
      }
    } else if (level === 'AB_II') {
      const step = [2, 5, 10][Math.floor(slot / 3) % 3], start = Math.floor(Math.random() * (101 - 4 * step))
      const sequence = Array.from({ length: 5 }, (_, k) => start + k * step)
      item.data = { start, step, sequence }
      if (slot % 3 === 0) {
        item.variant = 'continue'
        item.prompt = `Die Folge wächst immer um dieselbe Zahl: ${sequence.slice(0, 3).join(', ')}. Ergänze die nächsten beiden Zahlen. Erkläre die Schrittweite.`
        item.lines = [['Danach:', blank(sequence[3]), blank(sequence[4])]]
        item.solution = `${sequence.join(', ')}. Jeder Schritt ist + ${step}; die Abstände auf dem Zahlenstrahl sind gleich groß. Eine passende Zeichnung oder mündliche Erklärung gilt.`
      } else if (slot % 3 === 1) {
        const wrong = sequence.map((n, k) => k === 2 ? n + 1 : n)
        item.variant = 'sequenceError'; item.data.wrong = wrong
        item.prompt = `Die Regel soll immer + ${step} sein. In dieser Folge ist eine Zahl falsch: ${wrong.join(', ')}. Verbessere die Zahl und erkläre, wie du den Fehler erkennst.`
        item.lines = [['Richtige Zahl an der dritten Stelle:', blank(sequence[2])]]
        item.solution = `An die dritte Stelle gehört ${sequence[2]} statt ${wrong[2]}. Richtig: ${sequence.join(', ')}. Vor und nach der dritten Stelle muss der Abstand jeweils ${step} sein. Andere nachvollziehbare Prüfwege gelten.`
      } else {
        const even = 2 + 2 * Math.floor(Math.random() * 35), odd = 1 + 2 * Math.floor(Math.random() * 10), sum = even + odd
        item.variant = 'parityRelation'; item.space = 144
        item.data = { start: even, even, odd, targets: [sum] }
        item.prompt = `Untersuche die Zahlen ${even} (gerade) und ${odd} (ungerade). Ist die Summe ${even} + ${odd} gerade oder ungerade? Bestimme das Ergebnis und begründe, ob gerade + ungerade immer ungerade ergibt.`
        item.lines = [['Summe:', blank(sum)]]
        item.solution = `${even} + ${odd} = ${sum}. Das Ergebnis ist ungerade. Begründung: Jede gerade Zahl lässt sich restlos in Zweierteams aufteilen. Eine ungerade Zahl hat genau ein einzelnes Plättchen ohne Partner übrig. Werden beide Mengen zusammengelegt, bleibt dieses Plättchen ohne Partner; die Summe ist daher immer ungerade. Andere schlüssige Erklärungen mit Material oder Skizze gelten.`
      }
    } else if (slot % 2 === 0) {
      const start = 1 + Math.floor(Math.random() * 3)
      item.variant = 'ownRules'; item.data.start = start; item.space = 208
      item.prompt = `Eine Folge beginnt mit ${start}, ${2 * start}. Finde zwei verschiedene Regeln, die zu diesem Anfang passen. Schreibe für jede Regel insgesamt sechs Zahlen auf. Bleibe zwischen 0 und 100. Erkläre, warum der Anfang allein die Fortsetzung noch nicht festlegt.`
      const additive = Array.from({ length: 6 }, (_, k) => start * (k + 1)), doubling = Array.from({ length: 6 }, (_, k) => start * 2 ** k)
      item.solution = `Mögliche Regeln: Immer + ${start}: ${additive.join(', ')}; oder immer verdoppeln: ${doubling.join(', ')}. Andere zwei verschiedene, korrekt angewandte Regeln mit diesem Anfang und sechs Zahlen im Zahlenraum gelten. Schon die dritte Zahl kann unterschiedlich sein, deshalb reichen zwei Startzahlen nicht für eine eindeutige Fortsetzung. Eine Zeichnung oder mündliche Begründung ist zulässig.`
    } else {
      const start = 10 + Math.floor(Math.random() * 41), targets = [3, 12, 21, 30].map(delta => start + delta)
      item.variant = 'allTargets'; item.data = { start, targets }; item.space = 208
      item.prompt = `Starte bei ${start}. Mache genau drei Sprünge nach rechts. Jeder Sprung ist entweder + 1 oder + 10. Welche Zielzahlen kannst du erreichen? Finde alle und ordne deine Versuche. Erkläre, warum keine Zielzahl fehlt.`
      item.solution = `Alle Zielzahlen: ${targets.join(', ')}. Geordnet nach Zehnersprüngen: kein Zehnersprung und drei Einersprünge; ein Zehnersprung und zwei Einersprünge; zwei Zehnersprünge und ein Einersprung; drei Zehnersprünge. Die Reihenfolge der Sprünge ändert die jeweilige Summe nicht. Damit sind alle Möglichkeiten für die Anzahl der Zehnersprünge (0, 1, 2, 3) berücksichtigt. Andere vollständige Ordnungen und verständliche Begründungen gelten.`
    }
    items.push(item)
  }
  return { id: 1, type: SEQUENCE_REASONING, title: `Zahlenfolgen bis 100 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Nutze bei Bedarf einen Zahlenstrahl oder eine Hundertertafel. Rechne, untersuche und begründe; du darfst deine Erklärung erzählen.', items, solutionItems: items.map(item => item.solution) }
}
