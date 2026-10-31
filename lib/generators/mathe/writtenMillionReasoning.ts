import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const WRITTEN_MILLION_REASONING = 'schriftlich_entdecken_k4'
export interface WrittenMillionData { a: number; b: number; result: number; digit?: number; pairs?: number[][]; operation?: '+' | '−'; easy?: boolean }
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))
const blank = (answer: number, width = 100) => ({ answer: String(answer), width, height: 36 })
const fmt = (n: number) => n.toLocaleString('de-DE')

export function generateWrittenMillionReasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const items: ReasoningItem<WrittenMillionData>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const h = rand(1, 8), e = rand(1, 9)
    const a = h * 100000 + 99999, b = (9 - h) * 100000 + 1, result = a + b
    const item: ReasoningItem<WrittenMillionData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 160, data: { a, b, result } }
    if (level === 'AB_I' && slot % 2 === 0) {
      item.variant = 'carryMillion'; item.space = 0
      item.prompt = `Berechne ${fmt(a)} + ${fmt(b)} von rechts nach links. Ergänze die Überträge zu Z, H, T, ZT, HT und M und das Ergebnis.`
      item.lines = [['Z:', blank(1, 36), 'H:', blank(1, 36), 'T:', blank(1, 36)], ['ZT:', blank(1, 36), 'HT:', blank(1, 36), 'M:', blank(1, 36)], ['Ergebnis:', blank(result)]]
      item.solution = `9 + 1 ergibt 10 Einer. In jeder folgenden Stelle ergeben 9 und der Übertrag wieder 10. Bei HT ergeben ${h} + ${9 - h} + 1 genau 10 HT, also 1 M. Alle sechs Überträge sind 1. ${fmt(a)} + ${fmt(b)} = ${fmt(result)}.`
    } else if (level === 'AB_I') {
      const first = (h + 1) * 100000
      item.variant = 'unbundleZeros'; item.space = 0; item.data = { a: first, b: e, result: first - e }
      item.prompt = `Berechne ${fmt(first)} − ${e}. Entbündle bis zu den Einern. Ergänze die Darstellung der oberen Zahl vor dem Abziehen und das Ergebnis.`
      item.lines = [['HT:', blank(h, 36), 'ZT:', blank(9, 36), 'T:', blank(9, 36)], ['H:', blank(9, 36), 'Z:', blank(9, 36), 'E:', blank(10, 36)], ['Ergebnis:', blank(first - e)]]
      item.solution = `Nach dem Entbündeln: ${h} HT, 9 ZT, 9 T, 9 H, 9 Z und 10 E. Jede abgegebene Einheit wird zu zehn Einheiten der nächsten kleineren Stelle. ${fmt(first)} − ${e} = ${fmt(first - e)}. Probe: ${fmt(first - e)} + ${e} = ${fmt(first)}.`
    } else if (level === 'AB_II' && slot % 3 === 2) {
      const easy = Math.floor(slot/3)%2===0, subtract = Math.random()<0.5
      const first = easy ? rand(2,7)*100000 : rand(subtract ? 400000 : 200000, subtract ? 799999 : 599999)
      const second = easy ? rand(1,9)*1000 : rand(10000,209999), answer = subtract ? first-second : first+second
      const operation = subtract ? '−' : '+'
      item.variant = 'chooseCalculation'; item.space=224; item.data={a:first,b:second,result:answer,operation,easy}
      item.prompt = `Löse ${fmt(first)} ${operation} ${fmt(second)}. Entscheide selbst: im Kopf, halbschriftlich oder schriftlich? Begründe deine Wahl mit den Zahlen dieser Aufgabe. Rechne auf deinem gewählten Weg. Notiere hilfreiche Zwischenergebnisse oder Teilrechnungen so, dass jemand deinen Weg nachvollziehen kann. Prüfe das Ergebnis auf einem anderen Weg oder mit einer Umkehraufgabe. Könnte ein anderer Weg ebenfalls sinnvoll sein? Begründe.`
      item.lines = [['Ergebnis:',blank(answer,130)]]
      item.solution = `${fmt(first)} ${operation} ${fmt(second)} = ${fmt(answer)}. ${easy ? 'Die glatten Zahlen ermöglichen einen kurzen Kopfrechen- oder Stellenwertweg.' : 'Halbschriftliches Zerlegen oder schriftliches Rechnen kann die vielen Stellen übersichtlich halten.'} Andere korrekt ausgeführte Berechnungsarten sind zulässig, wenn die Wahl konkret begründet wird. Erwartet: passender Stellenwert-/Zerlegungsweg oder schriftliche Rechnung, nachvollziehbare Notizen und unabhängige Kontrolle. Umkehrprobe: ${subtract ? fmt(answer)+' + '+fmt(second)+' = '+fmt(first) : fmt(answer)+' − '+fmt(second)+' = '+fmt(first)}. Nicht allein das Benennen einer Methode als Begründung werten; Vorteile und mögliche Fehlerquellen an dieser Aufgabe erklären.`
    } else if (level === 'AB_II' && slot % 2 === 0) {
      const first = h * 100000 + rand(1, 8) * 10000 + 9000 + e * 100, second = (10 - e) * 100, sum = first + second
      item.variant = 'carryError'; item.data = { a: first, b: second, result: sum }
      item.prompt = `Bei ${fmt(first)} + ${fmt(second)} erhält ein Kind ${fmt(sum - 1000)}. Es schreibt nach dem Addieren der Hunderter 0, vergisst aber den Übertrag zu den Tausendern. Erkläre den Fehler und seinen Wert. Verbessere das Ergebnis und prüfe mit einer Minusaufgabe.`
      item.lines = [['Richtiges Ergebnis:', blank(sum)]]
      item.solution = `10 Hunderter sind 1 Tausender. Der fehlende Übertrag macht das Ergebnis um 1.000 zu klein. Bei T muss mit dem Übertrag 9 + 1 = 10 gerechnet und 1 ZT übertragen werden. ${fmt(first)} + ${fmt(second)} = ${fmt(sum)}. Probe: ${fmt(sum)} − ${fmt(second)} = ${fmt(first)}.`
    } else if (level === 'AB_II') {
      const first = rand(100001, 499999), second = rand(100001, 499999), sum = first + second
      const r1 = Math.round(first / 1000) * 1000, r2 = Math.round(second / 1000) * 1000
      item.variant = 'estimateLimit'; item.data = { a: first, b: second, result: sum }
      item.prompt = `Zwei Ergebnisse für ${fmt(first)} + ${fmt(second)}: ${fmt(sum)} und ${fmt(sum + 1)}. Runde beide Ausgangszahlen auf Tausender und überschlage. Kann der Überschlag sicher entscheiden? Prüfe genau oder mit einer Umkehraufgabe und begründe.`
      item.lines = [['Überschlag:', blank(r1 + r2)], ['Genau:', blank(sum)]]
      item.solution = `Überschlag: ${fmt(r1)} + ${fmt(r2)} = ${fmt(r1 + r2)}. Er garantiert keine exakte Richtigkeit: Beide Vorschläge liegen nahe daran. Genau: ${fmt(first)} + ${fmt(second)} = ${fmt(sum)}. Probe: ${fmt(sum)} − ${fmt(second)} = ${fmt(first)}. ${fmt(sum + 1)} ist um 1 zu groß. Andere richtige genaue Prüfungen gelten.`
    } else {
      const first = rand(1, 3) * 100000 + rand(1, 3) * 10000, second = rand(1, 3) * 100000, digit = rand(0, 9)
      const target = first + second + digit * 1000, next = target + 10000
      const pairs = Array.from({ length: 10 }, (_, x) => [x, (digit - x + 10) % 10])
      const format = (list: number[][]) => list.length ? list.map(([x, y]) => `(${x}, ${y})`).join(', ') : 'keine Paare'
      item.variant = 'allDigitPairs'; item.space = 240; item.data = { a: first, b: second, result: target, digit, pairs }
      item.prompt = `Bei ${first / 10000}□000 + ${second / 10000}△000 = ${fmt(target)} stehen □ und △ für Tausenderziffern von 0 bis 9. Finde alle geordneten Ziffernpaare und begründe die Vollständigkeit. Welche Paare passen stattdessen zum Ergebnis ${fmt(next)}? Erkläre den Übertrag. Vertauschte Ziffern zählen getrennt.`
      item.solution = `Für ${fmt(target)}: ${format(pairs.filter(([x, y]) => x + y === digit))}. Für ${fmt(next)}: ${format(pairs.filter(([x, y]) => x + y === digit + 10))}. Die Tausenderziffern ergeben zusammen ${digit} beziehungsweise ${digit + 10}. Im zweiten Fall entstehen 1 ZT Übertrag und ${digit} T. Für jede erste Ziffer von 0 bis 9 wurde die einzige mögliche zweite Ziffer geprüft. Andere vollständige Ordnungen mit schlüssiger Begründung gelten; einzelne Beispiele reichen nicht.`
    }
    items.push(item)
  }
  return { id: 1, type: WRITTEN_MILLION_REASONING, title: `Schriftliches Rechnen bis 1.000.000 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Achte auf die Stellenwerte: M, HT, ZT, T, H, Z, E. Notiere Rechenwege und begründe deine Antworten.', items, solutionItems: items.map(item => item.solution) }
}
