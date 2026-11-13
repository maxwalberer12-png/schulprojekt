import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const ARITHMETIC_1000_REASONING = 'plusminus_entdecken_k3'
export interface Arithmetic1000Data { a: number; b: number; result: number; operation: '+' | '−'; rounded?: number; wrong?: number; total?: number; change?: number }
const blank = (answer: number) => ({ answer: String(answer), width: 64, height: 36 })
const rand = (min: number, max: number) => min + Math.floor(Math.random() * (max - min + 1))

export function generateArithmetic1000Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const items: ReasoningItem<Arithmetic1000Data>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const
  const counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const a = rand(210, 480), b = rand(120, 399)
    const item: ReasoningItem<Arithmetic1000Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: 160, data: { a, b, result: a + b, operation: '+' } }
    if (level === 'AB_I') {
      const subtract = slot % 2 === 1, first = subtract ? a + b : a, sign = subtract ? '−' : '+'
      const h = Math.floor(b / 100) * 100, z = Math.floor(b / 10) % 10 * 10, e = b % 10
      const step1 = subtract ? first - h : first + h, step2 = subtract ? step1 - z : step1 + z, result = subtract ? a : a + b
      item.variant = subtract ? 'subtract' : 'add'; item.data = { a: first, b, result, operation: sign }; item.space = 0
      item.prompt = `Rechne ${first} ${sign} ${b} in Schritten. Zerlege die zweite Zahl in Hunderter, Zehner und Einer.`
      item.lines = [[`${first} ${sign} ${h} =`, blank(step1)], [`Dann ${sign} ${z} =`, blank(step2)], [`Dann ${sign} ${e} =`, blank(result)]]
      item.solution = `${first} ${sign} ${h} = ${step1}; ${step1} ${sign} ${z} = ${step2}; ${step2} ${sign} ${e} = ${result}. Also ${first} ${sign} ${b} = ${result}.`
    } else if (level === 'AB_II' && slot % 3 !== 2) {
      const subtract = slot % 3 === 1, rounded = rand(2, 4) * 100, near = rounded - rand(1, 3), first = subtract ? a + near : a
      const result = subtract ? a : a + near, correction = rounded - near, sign = subtract ? '−' : '+'
      const h = Math.floor(near / 100) * 100, z = Math.floor(near / 10) % 10 * 10, e = near % 10
      item.variant = subtract ? 'compareSubtraction' : 'compareAddition'; item.data = { a: first, b: near, result, operation: sign, rounded }
      item.prompt = `Für ${first} ${sign} ${near}: Weg 1 rechnet nacheinander ${sign} ${h}, ${sign} ${z}, ${sign} ${e}. Weg 2 rechnet zuerst ${sign} ${rounded}. Ergänze das Ergebnis und erkläre, wie Weg 2 korrigiert werden muss. Vergleiche beide Wege und begründe deine Wahl.`
      item.lines = [['Ergebnis:', blank(result)]]
      item.solution = `Weg 1 zerlegt ${near} = ${h} + ${z} + ${e}. Weg 2: ${first} ${sign} ${rounded} = ${subtract ? first - rounded : first + rounded}; dann ${subtract ? '+' : '−'} ${correction} = ${result}. ${subtract ? 'Es wurde zu viel weggenommen, deshalb muss die Korrektur dazugegeben werden.' : 'Es wurde zu viel dazugegeben, deshalb muss die Korrektur weggenommen werden.'} Beide Wege rechnen insgesamt ${sign} ${near}. Jede nachvollziehbar begründete Wahl gilt.`
    } else if (level === 'AB_II') {
      const first = a + b, wrong = a + 100
      item.variant = 'subtractionError'; item.data = { a: first, b, result: a, wrong, operation: '−' }
      item.prompt = `Behauptung: ${first} − ${b} = ${wrong}. Prüfe mit einer Addition, verbessere und beschreibe, um wie viel das behauptete Ergebnis abweicht. Kannst du die genaue Fehlerursache ohne den Rechenweg sicher kennen? Begründe.`
      item.lines = [['Richtiges Ergebnis:', blank(a)], ['Probe: Ergebnis +', `${b} =`, blank(first)]]
      item.solution = `${first} − ${b} = ${a}. Probe: ${a} + ${b} = ${first}. Die Behauptung ist um 100 zu groß; ${wrong} + ${b} = ${first + 100} passt nicht zur Ausgangszahl. Die genaue Fehlerursache ist ohne den Rechenweg nicht sicher bestimmbar; ein vergessener Hunderter ist eine mögliche Vermutung. Andere schlüssige Prüfungen und Begründungen gelten.`
    } else if (slot % 2 === 0) {
      const total = rand(6, 10) * 100
      item.variant = 'allHundredPairs'; item.space = 224; item.data.total = total
      item.prompt = `Finde alle Plusaufgaben mit Ergebnis ${total}, deren beide Zahlen volle Hunderter sind. Beide Zahlen müssen größer als 0 sein. Vertauschte Zahlen zählen als verschiedene Aufgaben. Ordne deine Aufgaben und begründe, warum keine fehlt.`
      const pairs = Array.from({ length: total / 100 - 1 }, (_, k) => `${(k + 1) * 100} + ${total - (k + 1) * 100} = ${total}`)
      item.solution = `Alle Aufgaben: ${pairs.join('; ')}. Die erste Zahl nimmt alle vollen Hunderter von 100 bis ${total - 100} an; die zweite ist jeweils die Ergänzung. Damit sind alle ${pairs.length} Aufgaben erfasst. Andere vollständige Ordnungen mit nachvollziehbarer Begründung gelten.`
    } else {
      const change = rand(1, 9) * 10
      item.variant = 'differenceClaim'; item.space = 224; item.data = { a: a + b, b, result: a, operation: '−', change }
      item.prompt = `Behauptung: Wenn bei einer Minusaufgabe beide Zahlen um ${change} größer werden, bleibt das Ergebnis gleich. Prüfe mit zwei eigenen verschiedenen Beispielen. Alle Zahlen und Ergebnisse sollen zwischen 1 und 1.000 bleiben. Begründe die Regel allgemein. Was geschieht, wenn nur die erste Zahl um ${change} größer wird?`
      item.solution = `Die Behauptung gilt: ${a + b} − ${b} = ${a} und ${a + b + change} − ${b + change} = ${a}; 700 − 100 = 600 und ${700 + change} − ${100 + change} = 600. Beide Zahlen verschieben sich gleich weit; ihr Abstand bleibt gleich. Wird nur die erste Zahl erhöht, wächst das Ergebnis um ${change}: ${a + b + change} − ${b} = ${a + change}. Andere zwei verschiedene zulässige Beispiele gelten. Beispiele allein ersetzen die allgemeine Begründung nicht; eine passende Zeichnung mit Erklärung gilt.`
    }
    items.push(item)
  }
  return { id: 1, type: ARITHMETIC_1000_REASONING, title: `Plus und Minus bis 1.000 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Notiere Rechenwege und begründe deine Entdeckungen. Nutze bei Bedarf Bündelmaterial oder eine Zeichnung.', items, solutionItems: items.map(item => item.solution) }
}
