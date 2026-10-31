import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const WRITTEN_1000_REASONING = 'schriftlich_entdecken_k3'
export interface Written1000Data { a: number; b: number; result: number; digit?: number; pairs?: number[][] }
const blank = (answer: number) => ({ answer: String(answer), width: 64, height: 36 })
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))

export function generateWritten1000Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const items: ReasoningItem<Written1000Data>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const h = rand(2, 5), e = rand(1, 9), a = h * 100 + 90 + e, b = 110 + (10 - e), result = a + b
    const item: ReasoningItem<Written1000Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 160, data: { a, b, result } }
    if (level === 'AB_I') {
      item.space = 0
      const subtract = slot % 2 === 1
      item.variant = subtract ? 'unbundle' : 'carry'
      item.data = subtract ? { a: 100 * (h + 1), b: e, result: 100 * (h + 1) - e } : { a, b, result }
      if (subtract) {
        const first = item.data.a
        item.prompt = `Berechne ${first} − ${e}. Entbündle zuerst einen Hunderter in Zehner und dann einen Zehner in Einer. Ergänze die neue Darstellung und das Ergebnis.`
        item.lines = [['H:', blank(h), 'Z:', blank(9), 'E:', blank(10)], ['Ergebnis:', blank(first - e)]]
        item.solution = `${first} sind nach dem Entbündeln ${h} Hunderter, 9 Zehner und 10 Einer. ${first} − ${e} = ${first - e}.`
      } else {
        item.prompt = `Berechne ${a} + ${b} von den Einern aus. Trage die Überträge in die Zehner- und Hunderterstelle sowie das Ergebnis ein.`
        item.lines = [['Übertrag zu Z:', blank(1), 'zu H:', blank(1)], ['Ergebnis:', blank(result)]]
        item.solution = `${e} + ${10 - e} = 10: 0 Einer, 1 Zehner Übertrag. 9 + 1 = 10; dazu 1 ergibt 11: 1 Zehner, 1 Hunderter Übertrag. ${a} + ${b} = ${result}.`
      }
    } else if (level === 'AB_II' && slot % 2 === 0) {
      item.variant = 'carryError'
      item.prompt = `Bei ${a} + ${b} schreibt ein Kind 0 in die Einerstelle. Danach rechnet es bei den Zehnern 9 + 1 = 10, schreibt 0 und überträgt 1 zu den Hundertern. Erkläre den Fehler, verbessere das Ergebnis und prüfe mit einer Minusaufgabe. Was bedeutet der vergessene Übertrag?`
      item.lines = [['Richtiges Ergebnis:', blank(result)]]
      item.solution = `Der Übertrag von den Einern fehlt: 10 Einer werden zu 1 Zehner. Bei den Zehnern gilt: 9 + 1 = 10; mit dem Übertrag ergibt das 11. ${a} + ${b} = ${result}. Probe: ${result} − ${b} = ${a}. Das fehlerhafte Ergebnis ${result - 10} ist um 10 zu klein.`
    } else if (level === 'AB_II') {
      item.variant = 'estimateLimit'
      const wrong = result + 1, approx = Math.round(a / 100) * 100 + Math.round(b / 100) * 100
      item.prompt = `Zwei Ergebnisse für ${a} + ${b}: ${result} und ${wrong}. Runde beide Ausgangszahlen auf Hunderter und berechne den Überschlag. Kann der Überschlag sicher entscheiden, welches Ergebnis stimmt? Entscheide durch genaues Rechnen oder eine Probe und begründe.`
      item.lines = [['Überschlag:', blank(approx)], ['Genau:', blank(result)]]
      item.solution = `Überschlag: ${Math.round(a / 100) * 100} + ${Math.round(b / 100) * 100} = ${approx}. Beide Vorschläge liegen nahe daran; der Überschlag garantiert keine exakte Richtigkeit. ${a} + ${b} = ${result}. Probe: ${result} − ${b} = ${a}. ${wrong} ist um 1 zu groß. Andere richtige genaue Prüfungen gelten.`
    } else {
      const digit = rand(0, 9), pairs = Array.from({ length: 10 }, (_, x) => [x, (digit - x + 10) % 10])
      item.variant = 'allDigitPairs'; item.space = 240; item.data = { a: 200, b: 300 + digit, result: 500 + digit, digit, pairs }
      item.prompt = `In 20□ + 30△ = 50${digit} stehen □ und △ jeweils für eine Einerziffer von 0 bis 9. Finde alle geordneten Ziffernpaare und begründe die Vollständigkeit. Untersuche danach 20□ + 30△ = 51${digit}: Welche Paare passen jetzt? Erkläre den Zusammenhang mit dem Übertrag. Vertauschte Ziffern zählen getrennt.`
      const without = pairs.filter(([x,y]) => x+y === digit), withCarry = pairs.filter(([x,y]) => x+y === digit+10)
      const format = (list: number[][]) => list.length ? list.map(([x,y]) => `(${x}, ${y})`).join(', ') : 'keine Paare'
      item.solution = `Für 50${digit}: ${format(without)}. Für 51${digit}: ${format(withCarry)}. Die Einer müssen zusammen ${digit} beziehungsweise ${digit + 10} ergeben. Im zweiten Fall entstehen 1 Zehner Übertrag und ${digit} Einer. Für jede erste Ziffer von 0 bis 9 ist höchstens eine zweite Ziffer möglich; alle wurden geprüft. Andere vollständige Ordnungen mit schlüssiger Begründung gelten; einzelne Beispiele reichen nicht.`
    }
    items.push(item)
  }
  return { id: 1, type: WRITTEN_1000_REASONING, title: `Schriftliches Rechnen untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Achte auf die Stellenwerte. Notiere deine Überlegungen und begründe deine Antworten.', items, solutionItems: items.map(item => item.solution) }
}
