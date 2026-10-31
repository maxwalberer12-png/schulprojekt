import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const MULT_DIV_1000_REASONING = 'mult_div_entdecken_k3'
export interface MultDiv1000Data { factor: number; other: number; product: number; divisor: number; quotient: number; remainder: number; dividend: number }
const blank = (answer: number) => ({ answer: String(answer), width: 64, height: 36 })
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))

export function generateMultDiv1000Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const items: ReasoningItem<MultDiv1000Data>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const factor = rand(2, 9), other = rand(2, 9) * 10 + rand(0, 9), product = factor * other
    const divisor = rand(2, 9), quotient = rand(2, 9) * 10 + rand(0, 9), remainder = rand(0, divisor - 1), dividend = divisor * quotient + remainder
    const item: ReasoningItem<MultDiv1000Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 176, data: { factor, other, product, divisor, quotient, remainder, dividend } }
    if (level === 'AB_I' && slot % 2 === 0) {
      const z = Math.floor(other / 10) * 10, e = other % 10
      item.variant = 'multiplyParts'
      item.prompt = `Rechne ${factor} · ${other}. Zerlege ${other} in Zehner und Einer und addiere die Teilprodukte.`
      item.lines = [[`${factor} · ${z} =`, blank(factor * z)], [`${factor} · ${e} =`, blank(factor * e)], ['Ergebnis:', blank(product)]]
      item.solution = `${factor} · ${z} = ${factor * z}; ${factor} · ${e} = ${factor * e}; ${factor * z} + ${factor * e} = ${product}. Also ${factor} · ${other} = ${product}.`
    } else if (level === 'AB_I') {
      item.variant = 'divideProbe'
      item.prompt = `Rechne ${dividend} : ${divisor} mit Rest (auch Rest 0 ist möglich). Prüfe: Ergebnis mal Teiler plus Rest muss die Ausgangszahl ergeben.`
      item.lines = [['Ergebnis:', blank(quotient), 'Rest:', blank(remainder)], [`${divisor} ·`, blank(quotient), '+', blank(remainder), '=', blank(dividend)]]
      item.solution = `${dividend} : ${divisor} = ${quotient} Rest ${remainder}. Probe: ${divisor} · ${quotient} = ${divisor * quotient}; ${divisor * quotient} + ${remainder} = ${dividend}. Es gilt 0 ≤ ${remainder} < ${divisor}.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      const near = rand(3, 9) * 10 - 1, z = near - 9, p = factor * near
      item.data = { ...item.data, other: near, product: p }; item.variant = 'compareProducts'
      item.prompt = `Für ${factor} · ${near} zerlegt Weg 1 die zweite Zahl in ${z} und 9. Weg 2 rechnet zuerst ${factor} · ${near + 1}. Führe beide Wege zu Ende. Erkläre die Korrektur bei Weg 2 und begründe, welchen Weg du wählst.`
      item.lines = [['Ergebnis:', blank(p)]]
      item.solution = `Weg 1: ${factor} · ${z} = ${factor * z}; ${factor} · 9 = ${factor * 9}; ${factor * z} + ${factor * 9} = ${p}. Weg 2: ${factor} · ${near + 1} = ${factor * (near + 1)}; ${factor * (near + 1)} − ${factor} = ${p}. Eine Gruppe mit ${factor} wurde zu viel gerechnet. Jede schlüssig begründete Wahl gilt.`
    } else if (level === 'AB_II' && slot % 3 === 1) {
      const qz = Math.floor(quotient / 10) * 10, qe = quotient % 10, exact = divisor * quotient
      item.data = { ...item.data, dividend: exact, remainder: 0 }; item.variant = 'compareDivisions'
      item.prompt = `Rechne ${exact} : ${divisor} auf zwei Wegen: Zerlege ${exact} einmal in ${divisor * qz} + ${divisor * qe} und einmal in ${divisor * (qz - 10)} + ${divisor * (qe + 10)}. Zeige die Teilrechnungen. Erkläre, warum beide Zerlegungen passen, und begründe deine Wahl.`
      item.lines = [['Ergebnis:', blank(quotient)]]
      item.solution = `Weg 1: ${divisor * qz} : ${divisor} = ${qz}; ${divisor * qe} : ${divisor} = ${qe}; ${qz} + ${qe} = ${quotient}. Weg 2: ${divisor * (qz - 10)} : ${divisor} = ${qz - 10}; ${divisor * (qe + 10)} : ${divisor} = ${qe + 10}; ${qz - 10} + ${qe + 10} = ${quotient}. Beide Zerlegungen ergeben ${exact}; jeder Teil wird durch denselben Teiler ${divisor} geteilt. Jede nachvollziehbar begründete Wahl gilt.`
    } else if (level === 'AB_II') {
      item.variant = 'remainderError'
      item.prompt = `Ein Kind behauptet: ${dividend} : ${divisor} = ${quotient - 1} Rest ${remainder + divisor}. Die Probe stimmt. Ist die Division mit Rest schon richtig abgeschlossen? Erkläre, verbessere und prüfe beide Bedingungen für den Rest.`
      item.lines = [['Ergebnis:', blank(quotient), 'Rest:', blank(remainder)]]
      item.solution = `Die Probe allein reicht nicht: Der vorgeschlagene Rest ${remainder + divisor} ist mindestens so groß wie der Teiler ${divisor}. Es passt noch eine ganze Gruppe hinein. Richtig: ${dividend} : ${divisor} = ${quotient} Rest ${remainder}. Probe: ${divisor} · ${quotient} = ${divisor * quotient}; ${divisor * quotient} + ${remainder} = ${dividend}. Der Rest ist nicht negativ und kleiner als ${divisor}: 0 ≤ ${remainder} < ${divisor}.`
    } else if (slot % 2 === 0) {
      item.variant = 'allDividends'; item.space = 224
      item.prompt = `Finde alle ganzen Ausgangszahlen zwischen 0 und 1.000, die beim Teilen durch ${divisor} das Ergebnis ${quotient} haben. Die Reste dürfen verschieden sein, auch 0 ist erlaubt. Wende systematisches Arbeiten an und beschreibe das Gesetz dieser Zahlenfolge. Ordne deine Divisionen und begründe, warum keine fehlt.`
      const base = divisor * quotient
      item.solution = `Alle Ausgangszahlen: ${Array.from({ length: divisor }, (_, r) => `${base + r} (Rest ${r})`).join(', ')}. Die Zahlenfolge wächst jeweils um 1: Bildungsgesetz ist ${base} + r mit 0 ≤ r < ${divisor}. Jede Zahl besteht aus ${quotient} Gruppen mit je ${divisor} und einem Rest. Die möglichen Reste sind genau 0 bis ${divisor - 1}; ab ${divisor} Rest entsteht eine weitere ganze Gruppe. Damit sind alle ${divisor} Möglichkeiten erfasst. Andere vollständige Ordnungen mit schlüssiger Begründung gelten.`
    } else {
      item.variant = 'productRule'; item.space = 224
      const even = rand(1, 4) * 2, second = rand(2, 9) * 10, p = even * second
      item.data = { ...item.data, factor: even, other: second, product: p }
      item.prompt = `Untersuche und entwickle arithmetische Muster: Behauptung: Wenn bei einer Malaufgabe ein Faktor verdoppelt und der andere halbiert wird, bleibt das Produkt gleich. Prüfe mit zwei eigenen verschiedenen Aufgaben. Setze das Muster fort, indem du beide Faktoren nochmals entsprechend veränderst (vierstufige Aufgabenfamilie). Alle Faktoren sollen ganze Zahlen und alle Produkte höchstens 1.000 sein. Begründe die Regel allgemein mit Gruppen oder einer Zeichnung. Was passiert, wenn nur ein Faktor verdoppelt wird?`
      const secondExample = even === 2 && second === 60 ? '4 · 40 = 160 und 8 · 20 = 160' : '2 · 60 = 120 und 4 · 30 = 120'
      item.solution = `Beispiele: ${even} · ${second} = ${p} und ${even * 2} · ${second / 2} = ${p}; ${secondExample}. Fortsetzung der Aufgabenfamilie: z. B. ${even / 2 >= 1 ? `${even / 2} · ${second * 2} = ${p}` : `${even * 4} · ${second / 4} = ${p}`}. Doppelt so viele Gruppen mit halb so viel Inhalt enthalten insgesamt gleich viel. Wird nur ein Faktor verdoppelt, verdoppelt sich das Produkt. Andere zwei verschiedene zulässige Beispiele, Fortsetzungen und schlüssige allgemeine Erklärungen gelten. Beispiele allein reichen als allgemeine Begründung nicht.`
    }
    items.push(item)
  }
  return { id: 1, type: MULT_DIV_1000_REASONING, title: `Mal und Geteilt bis 1.000 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Notiere Rechenwege, prüfe Ergebnisse und begründe deine Entdeckungen.', items, solutionItems: items.map(item => item.solution) }
}
