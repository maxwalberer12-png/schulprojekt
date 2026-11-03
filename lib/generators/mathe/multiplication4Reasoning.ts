import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const MULTIPLICATION_4_REASONING = 'multiplikation_entdecken_k4'
export interface Multiplication4Data { a: number; b: number; result: number; tens?: number; units?: number; sum?: number; factors?: number[] }
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
const fmt = (n: number) => n.toLocaleString('de-DE')
const blank = (answer: number) => ({ answer: String(answer), width: 100, height: 36 })

export function generateMultiplication4Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const items: ReasoningItem<Multiplication4Data>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const a = rand(1001, 9999), tens = rand(1, 8), units = rand(1, 9), b = 10 * tens + units
    const item: ReasoningItem<Multiplication4Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 160, data: { a, b, result: a * b, tens, units } }
    if (level === 'AB_I' && slot % 2 === 0) {
      const first = rand(1, 9) * 1000 + rand(0, 9) * 100 + rand(0, 9) * 10 + rand(6, 9), factor = rand(2, 9)
      const carry = Math.floor((first % 10) * factor / 10)
      item.variant = 'oneDigit'; item.data = { a: first, b: factor, result: first * factor }; item.space = 100
      item.prompt = `Rechne ${fmt(first)} · ${factor} schriftlich. Trage den Übertrag von den Einern zu den Zehnern und das Ergebnis ein. Nutze den freien Raum für deine schriftliche Rechnung.`
      item.lines = [['Übertrag zu Z:', blank(carry)], ['Ergebnis:', blank(first * factor)]]
      item.solution = `${first % 10} · ${factor} = ${(first % 10) * factor}: ${((first % 10) * factor) % 10} E und ${carry} Z Übertrag. ${fmt(first)} · ${factor} = ${fmt(first * factor)}.`
    } else if (level === 'AB_I') {
      const zero = slot % 4 === 3, factor = 10 * tens + (zero ? 0 : units)
      item.variant = 'partialProducts'; item.data = { a, b: factor, result: a * factor, tens, units: zero ? 0 : units }; item.space = 80
      item.prompt = `Berechne ${fmt(a)} · ${factor} über Teilprodukte. Ergänze zuerst das Produkt mit ${10 * tens}, dann das Produkt mit ${factor % 10} und die Summe. Erkläre kurz die Stelle der Null im Zehnerprodukt.`
      item.lines = [[`· ${10 * tens}:`, blank(a * 10 * tens)], [`· ${factor % 10}:`, blank(a * (factor % 10))], ['Summe:', blank(a * factor)]]
      item.solution = `${fmt(a)} · ${10 * tens} = ${fmt(a * 10 * tens)}; ${fmt(a)} · ${factor % 10} = ${fmt(a * (factor % 10))}. Summe: ${fmt(a * factor)}. Ein Zehner ist zehn Einer: Das Zehnerprodukt ist zehnmal so groß wie das Produkt mit ${tens} und hat deshalb 0 Einer. Auch bei Einerfaktor 0 wird kein zusätzliches Produkt addiert.`
    } else if (level === 'AB_II' && slot % 2 === 0) {
      item.variant = 'shiftError'
      item.prompt = `Bei ${fmt(a)} · ${b} rechnet ein Kind ${fmt(a)} · ${tens} und ${fmt(a)} · ${units}. Es addiert ${fmt(a * tens)} und ${fmt(a * units)} und erhält ${fmt(a * (tens + units))}. Erkläre den Stellenwertfehler. Verbessere beide Teilprodukte und das Ergebnis. Um wie viel ist das falsche Ergebnis zu klein?`
      item.lines = [['Zehnerprodukt:', blank(a * tens * 10)], ['Ergebnis:', blank(a * b)]]
      item.solution = `Die ${tens} steht für ${tens} Zehner, also ${tens * 10}. Richtig: ${fmt(a)} · ${tens * 10} = ${fmt(a * tens * 10)} und ${fmt(a)} · ${units} = ${fmt(a * units)}. Zusammen ${fmt(a * b)}. Das falsche Ergebnis ist um ${fmt(a * tens * 9)} zu klein: Dem Zehnerprodukt fehlen neun weitere Produkte mit ${tens}. Andere schlüssige Stellenwertbegründungen gelten.`
    } else if (level === 'AB_II') {
      const r1 = Math.round(a / 100) * 100, r2 = Math.round(b / 10) * 10
      item.variant = 'estimateLimit'
      item.prompt = `Für ${fmt(a)} · ${b} werden ${fmt(a * b)} und ${fmt(a * b + 1)} vorgeschlagen. Runde die erste Zahl auf Hunderter, die zweite auf Zehner und überschlage. Entscheidet der Überschlag sicher? Berechne genau über Teilprodukte und begründe deine Wahl.`
      item.lines = [['Überschlag:', blank(r1 * r2)], ['Genau:', blank(a * b)]]
      item.solution = `Überschlag: ${fmt(r1)} · ${r2} = ${fmt(r1 * r2)}. Er garantiert keine exakte Richtigkeit. Genau: ${fmt(a * tens * 10)} + ${fmt(a * units)} = ${fmt(a * b)}. Die Teilprodukte sind ${fmt(a)} · ${tens * 10} und ${fmt(a)} · ${units}. ${fmt(a * b + 1)} ist um 1 zu groß. Andere richtige genaue Prüfungen gelten.`
    } else {
      const sum = rand(2, 17), factors: number[] = []
      for (let t = 1; t <= 9; t++) if (sum - t >= 0 && sum - t <= 9) factors.push(t * 10 + sum - t)
      item.variant = 'allFactors'; item.space = 240; item.data = { a, b: factors[0], result: a * factors[0], sum, factors }
      item.prompt = `Finde alle zweistelligen Faktoren, deren Ziffernsumme ${sum} ist. Multipliziere jeden mit ${fmt(a)}. Ordne die Faktoren mit ihren Produkten aufsteigend. Begründe, dass du alle gefunden hast, und erkläre die Veränderung benachbarter Produkte. Eine Einerziffer 0 ist erlaubt.`
      item.solution = `${factors.map(f => `${fmt(a)} · ${f} = ${fmt(a * f)}`).join('; ')}. Für jede Zehnerziffer von 1 bis 9 wurde die Ergänzung zu ${sum} geprüft; nur Einerziffern von 0 bis 9 gelten. Damit ist die Liste vollständig. Benachbarte Faktoren unterscheiden sich um 9: ein Zehner mehr und ein Einer weniger. Die Produkte wachsen daher jeweils um ${fmt(a * 9)}. Andere vollständige Ordnungen mit schlüssiger Begründung gelten.`
    }
    items.push(item)
  }
  return { id: 1, type: MULTIPLICATION_4_REASONING, title: `Multiplikation in Klasse 4 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Rechne stellenwertgerecht. Notiere Teilprodukte und begründe deine Antworten.', items, solutionItems: items.map(item => item.solution) }
}
