import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export type Measure4Kind = 'length' | 'weight' | 'volume'
export const MEASURE_4_TYPES = { length: 'laengen_entdecken_k4', weight: 'gewichte_entdecken_k4', volume: 'hohlmasse_entdecken_k4' } as const
const units = {
  length: [['km', 'm', 1000], ['m', 'cm', 100], ['m', 'dm', 10], ['cm', 'mm', 10]],
  weight: [['t', 'kg', 1000], ['kg', 'g', 1000]],
  volume: [['l', 'ml', 1000]],
} satisfies Record<Measure4Kind, Array<[string, string, number]>>
export interface Measure4Data { kind: Measure4Kind; big: string; small: string; factor: number; whole: number; part: number; value: number; numerator?: number; denominator?: number; second?: number; pairs?: number[][]; low?: number; high?: number }
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
const fmt = (n: number) => n.toLocaleString('de-DE', { maximumFractionDigits: 3 })
const blank = (answer: number | string) => ({ answer: typeof answer === 'number' ? fmt(answer) : answer, width: 110, height: 36 })

export function generateMeasure4Reasoning(kind: Measure4Kind, count: number, mode: MathDemandMode): GeneratedTask {
  const items: ReasoningItem<Measure4Data>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const pool = level === 'AB_II' && slot % 2 === 0 || level === 'AB_III' && slot % 2 === 0 ? units[kind].filter(u => u[2] >= 100) : units[kind]
    const [big, small, factor] = pool[rand(0, pool.length - 1)], whole = rand(1, 5), part = rand(1, 9), value = whole * factor + part
    const item: ReasoningItem<Measure4Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 160, data: { kind, big, small, factor, whole, part, value } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.variant = 'convert'; item.space = 64
      item.prompt = `Schreibe ${whole} ${big} ${part} ${small} in ${small} und in Kommaschreibweise in ${big}. Erkläre mit 1 ${big} = ${fmt(factor)} ${small}, an welcher Nachkommastelle die ${part} ${small} stehen.`
      item.lines = [[`${small}:`, blank(value)], [`${big}:`, blank(value / factor)]]
      item.solution = `${whole} ${big} ${part} ${small} = ${fmt(value)} ${small} = ${fmt(value / factor)} ${big}. 1 ${small} ist ein ${factor === 1000 ? 'Tausendstel' : factor === 100 ? 'Hundertstel' : 'Zehntel'} ${big}. Die nötigen Nullstellen vor der ${part} dürfen nicht fehlen.`
    } else if (level === 'AB_I') {
      const denominator = slot % 4 === 3 ? 2 : 4, numerator = denominator === 2 ? 1 : (rand(0, 1) ? 3 : 1), amount = factor % denominator === 0 ? whole : whole * denominator
      item.variant = 'fraction'; item.space = 100; item.data = { ...item.data, whole: amount, part: 0, value: amount * factor, numerator, denominator }
      item.prompt = `Berechne ${numerator}/${denominator} von ${amount} ${big} in ${small}. Zeige deinen Weg: erst in ${small} umrechnen, dann gleich große Teile bilden und die benötigten Teile nehmen.`
      item.lines = [[`Ganzes (${small}):`, blank(amount * factor)], [`Bruchteil (${small}):`, blank(amount * factor / denominator * numerator)]]
      item.solution = `${amount} ${big} = ${fmt(amount * factor)} ${small}. Ein Teil: ${fmt(amount * factor)} : ${denominator} = ${fmt(amount * factor / denominator)} ${small}. ${numerator} Teil(e): ${fmt(amount * factor / denominator)} · ${numerator} = ${fmt(amount * factor / denominator * numerator)} ${small}. Andere richtige Wege gelten.`
    } else if (level === 'AB_II' && slot % 2 === 0) {
      const wrong = `${whole},${part}`
      item.variant = 'decimalError'
      item.prompt = `Ein Kind schreibt ${whole} ${big} ${part} ${small} = ${wrong} ${big}. Prüfe durch Rückumrechnen. Verbessere die Kommazahl und erkläre, warum Nullstellen wichtig sind.`
      item.lines = [[`Richtig (${big}):`, blank(value / factor)]]
      item.solution = `${wrong} ${big} wären ${fmt(whole * factor + part * factor / 10)} ${small}, also ${whole} ${big} ${fmt(part * factor / 10)} ${small}. Richtig sind ${fmt(value)} ${small} = ${fmt(value / factor)} ${big}. 1 ${small} ist 1/${factor} ${big}; die ${part} gehört an die ${factor === 100 ? 'zweite' : 'dritte'} Nachkommastelle. Andere schlüssige Stellenwerterklärungen gelten.`
    } else if (level === 'AB_II') {
      const second = factor - part, sum = value + second
      item.variant = 'mixedSum'; item.data = { ...item.data, second }
      item.prompt = `Berechne ${fmt(value / factor)} ${big} + ${second} ${small}. Zeige zwei Wege: alles in ${small} rechnen oder zuerst zu einem ganzen ${big} ergänzen. Vergleiche beide Ergebnisse und begründe, warum beide Wege passen.`
      item.lines = [[`Ergebnis (${small}):`, blank(sum)], [`Ergebnis (${big}):`, blank(sum / factor)]]
      item.solution = `${fmt(value)} ${small} + ${second} ${small} = ${fmt(sum)} ${small} = ${fmt(sum / factor)} ${big}. Zweiter Weg: ${part} ${small} + ${second} ${small} = ${fmt(factor)} ${small} = 1 ${big}; zusammen mit ${whole} ${big} sind es ${whole + 1} ${big}. Beide Wege nutzen dieselbe Bündelung 1 ${big} = ${fmt(factor)} ${small}.`
    } else if (slot % 2 === 0) {
      const quarters = rand(0, 10), pairs: number[][] = []
      for (let y = 0; y <= Math.floor(quarters / 2); y++) pairs.push([quarters - 2 * y, y])
      const context = kind === 'length' ? 'Streckenstücke' : kind === 'weight' ? 'Gewichtsstücke' : 'volle Messgefäße'
      item.variant = 'allCombinations'; item.space = 240; item.data = { ...item.data, value: quarters * factor / 4, whole: 0, part: quarters, pairs }
      item.prompt = `Du kombinierst ${context} zu je 1/4 ${big} und 1/2 ${big}. Gesucht ist genau ${fmt(quarters * factor / 4)} ${small}. Finde alle möglichen Anzahlen (Viertelstücke; Halbstücke) und begründe die Vollständigkeit. Von jeder Sorte darfst du auch 0 nehmen; bei Gesamtmenge 0 nimmst du gar keines.`
      item.solution = `1/4 ${big} = ${factor / 4} ${small}, 1/2 ${big} = ${factor / 2} ${small}. Alle Paare: ${pairs.map(([x, y]) => `(${x}; ${y})`).join(', ')}. In Vierteln gerechnet gilt: Viertelanzahl + 2 · Halbanzahl = ${quarters}. Für jede Halbanzahl von 0 bis ${Math.floor(quarters / 2)} ist die Viertelanzahl eindeutig; größere Halbanzahlen überschreiten das Ziel. Deshalb ist die Suche vollständig. Andere vollständige Suchordnungen mit Begründung gelten.`
    } else {
      const target = rand(0, 10), low = Math.max(0, target * factor - factor / 2), high = Math.min(10 * factor, target * factor + factor / 2 - 1)
      item.variant = 'roundingRange'; item.space = 220; item.data = { ...item.data, whole: target, value: target * factor, low, high }
      item.prompt = `Eine Größe ist eine ganze Zahl von ${small} zwischen 0 und ${fmt(10 * factor)} ${small} einschließlich. Auf ganze ${big} gerundet ergibt sie ${target} ${big}. Finde den kleinsten und größten möglichen Wert in ${small}, bestimme die Anzahl und begründe beide Grenzen. Ab einer halben Einheit wird aufgerundet.`
      item.lines = [[`Kleinster Wert (${small}):`, blank(low)], [`Größter Wert (${small}):`, blank(high)], ['Anzahl:', blank(high - low + 1)]]
      item.solution = `Von ${fmt(low)} bis ${fmt(high)} ${small}, einschließlich beider Grenzen: ${high - low + 1} Werte. Die untere Rundungsgrenze ist ${fmt(target * factor - factor / 2)} ${small}, die obere liegt unmittelbar vor ${fmt(target * factor + factor / 2)} ${small}. Zusätzlich gilt der vorgegebene Bereich 0 bis ${fmt(10 * factor)} ${small}; am Rand wird abgeschnitten. Für die inklusive Anzahl: größter Wert − kleinster Wert + 1. Andere schlüssige Grenzbegründungen gelten.`
    }
    items.push(item)
  }
  const name = { length: 'Längen', weight: 'Gewichte', volume: 'Hohlmaße' }[kind]
  return { id: 1, type: MEASURE_4_TYPES[kind], title: `${name} in Klasse 4 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Achte auf Einheiten, Nullstellen und Bruchteile. Notiere deine Wege und begründe.', items, solutionItems: items.map(item => item.solution) }
}
