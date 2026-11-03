import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const DIVISION_4_REASONING = 'division_entdecken_k4'
export interface Division4Data { a: number; d: number; q: number; r: number; values?: number[] }
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
const fmt = (n: number) => n.toLocaleString('de-DE')
const blank = (answer: number) => ({ answer: String(answer), width: 100, height: 36 })

export function generateDivision4Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const items: ReasoningItem<Division4Data>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    let d = rand(2, 9), q = rand(1, 9) * 100 + rand(1, 9), r = 0, a = d * q
    const item: ReasoningItem<Division4Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 160, data: { a, d, q, r } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.variant = 'quotientZero'; item.space = 200
      item.prompt = `Rechne ${fmt(a)} : ${d} schriftlich im freien Raum. Ergänze Quotient und Rest. Prüfe durch Multiplikation. Beachte auch die Stellen, an denen der Teildividend kleiner als ${d} ist.`
      item.lines = [['Quotient:', blank(q), 'Rest:', blank(r)]]
      item.solution = `${fmt(a)} : ${d} = ${q}, Rest 0. Probe: ${q} · ${d} = ${fmt(a)}. Die Zehnerstelle im Quotienten ist 0: Nach Beginn der Ergebnisziffern wird auch für einen zu kleinen Teildividenden eine 0 notiert; erst dann wird die nächste Ziffer heruntergeholt.`
    } else if (level === 'AB_I') {
      d = slot % 4 === 3 ? 10 : rand(2, 9); q = rand(10001, 99999); r = rand(1, d - 1); a = d * q + r
      item.variant = 'withRemainder'; item.space = 240; item.data = { a, d, q, r }
      item.prompt = `Rechne ${fmt(a)} : ${d} schriftlich im freien Raum. Ergänze Quotient, Rest und die vollständige Probe. Prüfe, dass der Rest kleiner als ${d} ist.`
      item.lines = [['Quotient:', blank(q), 'Rest:', blank(r)], ['Produkt für die Probe:', blank(q * d)], ['Produkt + Rest:', blank(a)]]
      item.solution = `${fmt(a)} : ${d} = ${fmt(q)} Rest ${r}. Probe: ${fmt(q)} · ${d} = ${fmt(q * d)}; ${fmt(q * d)} + ${r} = ${fmt(a)}. Es gilt 0 ≤ ${r} < ${d}.`
    } else if (level === 'AB_II' && slot % 2 === 0) {
      const wrong = Math.floor(q / 100) * 10 + q % 10
      item.variant = 'zeroError'
      item.prompt = `Ein Kind schreibt ${fmt(a)} : ${d} = ${wrong} Rest 0. Es hat die 0 im Quotienten weggelassen. Widerlege das Ergebnis durch eine Probe, verbessere es und erkläre, warum die 0 benötigt wird.`
      item.lines = [['Richtiger Quotient:', blank(q)]]
      item.solution = `Die falsche Probe ergibt ${wrong} · ${d} = ${fmt(wrong * d)}, also nicht ${fmt(a)}. Richtig: ${fmt(a)} : ${d} = ${q}. Probe: ${q} · ${d} = ${fmt(a)}. Die 0 hält die Zehnerstelle frei; ohne sie würde die Hunderterziffer zur Zehnerziffer. Auch bei einem zu kleinen Teildividenden muss diese Ergebnisstelle besetzt bleiben.`
    } else if (level === 'AB_II') {
      q = rand(1001, 9999); r = rand(0, d - 1); a = d * q + r
      item.variant = 'remainderError'; item.data = { a, d, q, r }
      item.prompt = `Ein Kind schreibt ${fmt(a)} : ${d} = ${fmt(q - 1)} Rest ${d + r}. Seine Probe stimmt: ${fmt(q - 1)} · ${d} + ${d + r} = ${fmt(a)}. Ist die Division damit richtig gelöst? Begründe, verbessere Quotient und Rest und erkläre die Restbedingung.`
      item.lines = [['Quotient:', blank(q), 'Rest:', blank(r)]]
      item.solution = `Die Gleichheit allein genügt nicht: Der Rest ${d + r} ist mindestens ${d}. Eine weitere Gruppe passt hinein. Deshalb wird der Quotient um 1 größer und der Rest um ${d} kleiner. Richtig: ${fmt(a)} : ${d} = ${fmt(q)} Rest ${r}. Probe: ${fmt(q)} · ${d} + ${r} = ${fmt(a)}. Ein zulässiger Rest erfüllt 0 ≤ Rest < ${d}. Andere schlüssige Gruppierungsbegründungen gelten.`
    } else if (slot % 2 === 0) {
      d = rand(1, 10); q = rand(1001, 9999); a = d * q
      const values = Array.from({ length: d }, (_, j) => a + j)
      item.variant = 'allDividends'; item.space = 240; item.data = { a, d, q, r: 0, values }
      item.prompt = `Welche ganzen Ausgangszahlen ergeben beim Teilen durch ${d} den Quotienten ${fmt(q)}? Der Rest darf 0 sein. Finde alle Ausgangszahlen mit ihrem Rest, gib ihre Anzahl an und begründe die Vollständigkeit.`
      item.solution = `${values.map((v, j) => `${fmt(v)} (Rest ${j})`).join('; ')}. Es gibt ${d} Zahlen von ${fmt(a)} bis ${fmt(a + d - 1)} einschließlich. Jede ist ${fmt(q)} · ${d} + Rest mit 0 ≤ Rest < ${d}. Kleinere oder größere Zahlen ergeben einen anderen Quotienten. Damit ist die Suche vollständig.`
    } else {
      d = rand(5, 10); q = rand(101, 999); r = rand(1, 4); a = d * q + r
      const values: number[] = []
      for (let divisor = 2; divisor <= 10; divisor++) if (a % divisor === r && r < divisor) values.push(divisor)
      item.variant = 'allDivisors'; item.space = 240; item.data = { a, d, q, r, values }
      item.prompt = `Bei welchen Divisoren von 2 bis 10 bleibt beim Teilen von ${fmt(a)} genau Rest ${r}? Finde alle, notiere jeweils Quotient und Probe und begründe, dass kein Divisor fehlt. Beachte die Restbedingung.`
      item.solution = `${values.map(v => `${fmt(a)} : ${v} = ${fmt(Math.floor(a / v))} Rest ${r}; Probe: ${fmt(Math.floor(a / v))} · ${v} + ${r} = ${fmt(a)}`).join('. ')}. Prüfe alle Divisoren 2 bis 10: Nur Divisoren größer als ${r}, die ${fmt(a - r)} ohne Rest teilen, sind möglich. Die Liste enthält genau diese Divisoren. Andere vollständige Suchordnungen mit schlüssiger Begründung gelten.`
    }
    if (level === 'AB_I') {
      let remainder = 0, started = false
      const steps: string[] = []
      for (const digit of String(a)) {
        const partial = remainder * 10 + Number(digit)
        const quotientDigit = Math.floor(partial / d)
        remainder = partial - quotientDigit * d
        if (quotientDigit > 0 || started) {
          steps.push(`${partial} − ${quotientDigit} · ${d} = ${remainder}`)
          started = true
        }
      }
      item.solution += ` Rechenweg (jeweils nächste Ziffer herunterholen): ${steps.join('; ')}.`
    }
    items.push(item)
  }
  return { id: 1, type: DIVISION_4_REASONING, title: `Division in Klasse 4 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Rechne stellenwertgerecht. Prüfe mit Multiplikation und Restbedingung. Begründe deine Antworten.', items, solutionItems: items.map(item => item.solution) }
}
