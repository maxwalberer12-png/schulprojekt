import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from './zerlegungAnforderungsbereiche'
import type { ReasoningItem } from './doubleHalfReasoning'
export const MONEY_REASONING = 'geld_entdecken'
export interface MoneyData { unit: '€' | 'ct'; target: number; values?: number[]; paid?: number; prices?: number[]; ways?: number[][]; allWays?: number[][]; ordered?: number[] }
const rand = (max: number) => Math.floor(Math.random() * (max + 1))
const blank = (n: number | string) => ({ answer: String(n) })
export function moneyWays(target: number): number[][] {
  const ways: number[][] = []
  for (let five = 0; five * 5 <= target; five++) for (let two = 0; five * 5 + two * 2 <= target; two++) ways.push([target - five * 5 - two * 2, two, five])
  return ways
}
function greedy(target: number): number[] { const values: number[] = []; for (const value of [20, 10, 5, 2, 1]) while (target >= value) { values.push(value); target -= value } return values }
export function generateMoneyReasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const items: ReasoningItem<MoneyData>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++, unit = rand(1) ? '€' : 'ct', target = 5 + rand(15)
    const item: ReasoningItem<MoneyData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: 'total', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 96, data: { unit, target } }
    if (level === 'AB_I' && slot % 3 === 0) {
      const values = greedy(target); item.data.values = values
      item.prompt = `Zähle die angegebenen ${unit === 'ct' ? 'Münzwerte' : 'Münz- und Scheinwerte'} zusammen.`
      item.lines = [[values.map(v => `${v} ${unit}`).join(' + '), '=', blank(target), unit]]
      item.solution = `Zusammen sind es ${target} ${unit}.`
    } else if (level === 'AB_I' && slot % 3 === 1) {
      const paid = [5, 10, 20][rand(2)], price = 1 + rand(paid - 1)
      item.variant = 'change'; item.data = { unit, target: price, paid }
      item.prompt = `Ein Artikel kostet ${price} ${unit}. Du gibst ${paid} ${unit}. Wie viel Rückgeld bekommst du?`
      item.lines = [['Rückgeld:', blank(paid - price), unit]]
      item.solution = `${paid} ${unit} − ${price} ${unit} = ${paid - price} ${unit}. Bezahlt = Preis + Rückgeld; auch genaues Bezahlen mit 0 Rückgeld ist möglich.`
    } else if (level === 'AB_I') {
      const pieces = [1, 2, 5, 10, 20]
      const startIdx = rand(1)
      const chosen = pieces.slice(startIdx, startIdx + 4)
      const shuffled = [...chosen].sort(() => Math.random() - 0.5)
      item.variant = 'orderCoins'; item.data = { unit, target: chosen[3], values: shuffled, ordered: chosen }
      item.prompt = `Ordne die Geldwerte nach ihrer Größe vom kleinsten zum größten Wert: ${shuffled.map(v => `${v} ${unit}`).join(', ')}. Gib an, welche Werte Münzen und welche Scheine sind.`
      item.lines = [['Geordnet:', blank(chosen[0]), '<', blank(chosen[1]), '<', blank(chosen[2]), '<', blank(chosen[3]), unit]]
      item.solution = `Geordnet: ${chosen.map(v => `${v} ${unit}`).join(' < ')}. ${unit === '€' ? '1 € und 2 € sind Münzen; 5 €, 10 € und 20 € sind Scheine.' : 'Alle Cent-Werte (1, 2, 5, 10, 20 ct) sind Münzen; es gibt keine Cent-Scheine.'} Andere sprachliche Begründungen und das Legen mit Spielgeld gelten.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      const first = greedy(target), second = [...first], index = second.findIndex(v => v > 1), v = second[index]
      second.splice(index, 1, ...(v === 20 ? [10, 10] : v === 10 ? [5, 5] : v === 5 ? [2, 2, 1] : [1, 1]))
      item.variant = 'exchange'; item.data.ways = [first, second]
      item.prompt = `Lege oder zeichne ${target} ${unit} auf zwei verschiedene Arten. Nutze nur Werte 1, 2, 5, 10 oder 20 ${unit}. Erkläre, warum beide Legungen gleich viel wert sind.`
      item.solution = `Beispiele: ${first.map(v => `${v} ${unit}`).join(' + ')} = ${target} ${unit}; ${second.map(v => `${v} ${unit}`).join(' + ')} = ${target} ${unit}. Die Anzahl kann verschieden sein, der Gesamtwert bleibt gleich. Andere gültige Legungen sind zulässig. Bei Euro sind 5/10/20 Scheine, bei Cent sind alle verwendeten Werte Münzen.`
    } else if (level === 'AB_II' && slot % 3 === 1) {
      const a = 1 + rand(9), b = 1 + rand(19 - a), paid = rand(20), total = a + b
      item.variant = 'budget'; item.data = { unit, target: total, paid, prices: [a, b] }
      item.prompt = `Zwei Dinge kosten ${a} ${unit} und ${b} ${unit}. Du hast ${paid} ${unit}. Reicht dein Geld? Begründe und berechne, wie viel ${paid >= total ? 'übrig bleibt' : 'fehlt'}.`
      item.lines = [['Zusammen:', blank(total), unit], [paid >= total ? 'Übrig:' : 'Es fehlen:', blank(Math.abs(paid - total)), unit]]
      item.solution = `Zusammen ${total} ${unit}. ${paid >= total ? `Ja, es bleiben ${paid - total} ${unit} übrig.` : `Nein, es fehlen ${total - paid} ${unit}.`} Entscheidung durch Vergleich von vorhandenem Geld und Gesamtpreis begründen; eine passende Zeichnung gilt ebenfalls.`
    } else if (level === 'AB_II') {
      const value = [2, 5, 10][rand(2)]
      item.variant = 'error'; item.data.target = value
      item.prompt = `Behauptung: Ich tausche ${value} ${unit} gegen ${value} einzelne 1-${unit}-Münzen. Danach habe ich mehr Geld. Verbessere die Aussage und begründe.`
      item.solution = `Der Wert bleibt ${value} ${unit}: ${value} einzelne 1-${unit}-Münzen ergeben zusammen wieder ${value} ${unit}. Mehr Münzen bedeuten hier keinen höheren Geldwert. Material, Zeichnung oder mündliche Begründung gelten.`
    } else if (slot % 2 === 0) {
      const amount = 5 + rand(2), ways = moneyWays(amount)
      item.variant = 'allWays'; item.data = { unit: 'ct', target: amount, allWays: ways }; item.space = 128
      item.prompt = `Finde alle verschiedenen Legungen für ${amount} ct. Du darfst nur 1-, 2- und 5-ct-Münzen verwenden. Die Reihenfolge zählt nicht. Ordne deine Lösungen. Warum fehlt keine?`
      item.lines = [['Anzahl der 1-ct-, 2-ct-, 5-ct-Münzen:'], ...ways.map(w => [blank(w[0]), '|', blank(w[1]), '|', blank(w[2])])]
      item.solution = `Alle Legungen (Anzahl 1 ct | 2 ct | 5 ct): ${ways.map(w => w.join(' | ')).join('; ')}. Vollständigkeit z. B. durch Fälle ohne/mit einer 5-ct-Münze und jeweils alle möglichen Anzahlen von 2-ct-Münzen begründen. Andere Reihenfolgen und passende Material-/Zeichen- oder mündliche Begründungen gelten.`
    } else {
      const big = [5, 10, 20][rand(2)], smallCount = 2 + rand(Math.min(4, big - 3))
      item.variant = 'claim'; item.data = { unit: 'ct', target: big, values: Array(smallCount).fill(1) }; item.space = 128
      item.prompt = 'Behauptung: Wer mehr Münzen hat, hat immer mehr Geld. Stimmt das? Finde ein eigenes Gegenbeispiel bis 20 ct und erkläre, was beim Geldvergleich entscheidend ist.'
      item.solution = `Die Behauptung ist falsch. Beispiel: ${smallCount} Münzen zu je 1 ct ergeben ${smallCount} ct; eine Münze zu ${big} ct ist mehr wert. Die Werte müssen addiert werden; die Anzahl allein reicht nicht. Andere richtige Gegenbeispiele, Zeichnungen und mündliche Begründungen gelten.`
    }
    items.push(item)
  }
  return { id: 1, type: MONEY_REASONING, title: `Geld untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Achte auf die Einheit. Nutze Spielgeld oder zeichne und begründe. Euro und Cent werden hier getrennt gerechnet.', items, solutionItems: items.map(x => x.solution) }
}
