import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import type { ReasoningItem } from './doubleHalfReasoning'

export const ARITHMETIC_100_REASONING = 'plusminus_entdecken_k2'
export interface Arithmetic100Data { a: number; b: number; result: number; operation: '+' | '−'; rounded?: number; wrong?: number; total?: number; change?: number }
const blank = (answer: number) => ({ answer: String(answer), width: 48, height: 40 })

export function generateArithmetic100Reasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const items: ReasoningItem<Arithmetic100Data>[] = []
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const a = 20 + Math.floor(Math.random() * 41), rawB = 11 + Math.floor(Math.random() * 18), b = rawB >= 20 ? rawB + 1 : rawB
    const item: ReasoningItem<Arithmetic100Data> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: '', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 144, data: { a, b, result: a + b, operation: '+' } }
    if (level === 'AB_I') {
      const subtract = slot % 2 === 1, first = subtract ? a + b : a, result = subtract ? a : a + b
      item.variant = subtract ? 'subtract' : 'add'; item.data = { a: first, b, result, operation: subtract ? '−' : '+' }
      item.prompt = `Rechne ${first} ${subtract ? '−' : '+'} ${b}.`
      item.lines = [['Ergebnis:', blank(result)]]
      item.solution = `${first} ${subtract ? '−' : '+'} ${b} = ${result}.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      const rounded = Math.ceil(b / 10) * 10, tens = Math.floor(b / 10) * 10, ones = b % 10
      item.variant = 'compareWays'; item.data.rounded = rounded
      item.prompt = `Zwei Wege für ${a} + ${b}: Weg 1: ${a} + ${tens} = ${a + tens}; dann + ${ones} = ${a + b}. Weg 2: ${a} + ${rounded} = ${a + rounded}; dann − ${rounded - b} = ${a + b}. Warum führen beide Wege zum selben Ergebnis? Welcher Weg hilft dir mehr? Begründe.`
      item.lines = []
      item.solution = `Weg 1 zerlegt ${b} in ${tens} + ${ones}. Weg 2 rechnet zuerst ${rounded - b} zu viel und nimmt genau diese Menge wieder weg. Deshalb rechnen beide insgesamt + ${b}. Die Wahl darf unterschiedlich sein, wenn sie nachvollziehbar begründet wird. Material, Zeichnung oder mündliche Erklärung gilt.`
    } else if (level === 'AB_II' && slot % 3 === 1) {
      const subA = a + b, subB = b, subRes = a, rounded = Math.ceil(b / 10) * 10, tens = Math.floor(b / 10) * 10, ones = b % 10, diff = rounded - b
      item.variant = 'compareSubtractionWays'; item.data = { a: subA, b: subB, result: subRes, operation: '−', rounded }
      item.prompt = `Zwei Wege für ${subA} − ${subB}: Weg 1: ${subA} − ${tens} = ${subA - tens}; dann − ${ones} = ${subRes}. Weg 2: ${subA} − ${rounded} = ${subA - rounded}; dann + ${diff} = ${subRes}. Warum führen beide Wege zum selben Ergebnis? Welcher Weg hilft dir mehr? Begründe.`
      item.lines = []
      item.solution = `Weg 1 zieht zuerst ${tens} und danach die restlichen ${ones} ab. Weg 2 zieht mit ${rounded} genau ${diff} zu viel ab und gibt diese ${diff} wieder dazu. Deshalb ziehen beide Wege insgesamt genau ${subB} ab. Die Wahl darf unterschiedlich sein, wenn sie nachvollziehbar begründet wird. Material, Zeichnung oder mündliche Erklärung gilt.`
    } else if (level === 'AB_II') {
      const wrong = a + b - 10
      item.variant = 'arithmeticError'; item.data.wrong = wrong
      item.prompt = `Behauptung: ${a} + ${b} = ${wrong}. Prüfe die Rechnung, verbessere sie und erkläre mit einem passenden Rechenweg, warum das Ergebnis nicht stimmt.`
      item.lines = [['Richtiges Ergebnis:', blank(a + b)]]
      item.solution = `${a} + ${b} = ${a + b}. Das behauptete Ergebnis ist um 10 zu klein. Möglicher Weg: ${a} + ${Math.floor(b / 10) * 10} = ${a + Math.floor(b / 10) * 10}; dann + ${b % 10} = ${a + b}. Ohne den fremden Rechenweg ist die genaue Fehlerursache nicht sicher; eine passende Diagnose mit Rechnung, Zeichnung oder Probe gilt.`
    } else if (slot % 2 === 0) {
      const total = (4 + Math.floor(Math.random() * 5)) * 10
      item.variant = 'allTensPairs'; item.data.total = total; item.space = 208
      item.prompt = `Finde alle Plusaufgaben mit Ergebnis ${total}, deren beide Zahlen volle Zehner sind. Beide Zahlen müssen größer als 0 sein. Vertauschte Zahlen zählen als verschiedene Aufgaben. Ordne deine Aufgaben und begründe, warum keine fehlt.`
      const pairs = Array.from({ length: total / 10 - 1 }, (_, k) => `${(k + 1) * 10} + ${total - (k + 1) * 10} = ${total}`)
      item.solution = `Alle Aufgaben: ${pairs.join('; ')}. Die erste Zahl nimmt alle vollen Zehner von 10 bis ${total - 10} an; die zweite ist jeweils die Ergänzung. Damit sind alle ${pairs.length} Aufgaben erfasst. Andere vollständige Reihenfolgen und passende Begründungen gelten.`
    } else {
      const change = 1 + Math.floor(Math.random() * 5)
      item.variant = 'compensateClaim'; item.data.change = change; item.space = 208
      item.prompt = `Behauptung: Wenn bei einer Plusaufgabe eine Zahl um ${change} größer und die andere um ${change} kleiner wird, bleibt das Ergebnis gleich. Prüfe mit zwei eigenen verschiedenen Beispielen. Alle Zahlen und Ergebnisse sollen zwischen 1 und 100 bleiben. Begründe, ob die Regel immer gilt, solange beide Zahlen größer als 0 bleiben.`
      item.lines = []
      item.solution = `Die Regel gilt, wenn keine negative Zahl entsteht. Beispiele: ${a} + ${b} = ${a + b} und ${a + change} + ${b - change} = ${a + b}; 30 + 20 = 50 und ${30 + change} + ${20 - change} = 50. Genau dieselbe Menge wird von einem Summanden zum anderen verschoben; die Gesamtmenge ändert sich nicht. Andere zwei verschiedene zulässige Beispiele gelten. Beispiele allein ersetzen die allgemeine Begründung nicht; Materialhandlung oder Zeichnung mit Erklärung ist zulässig.`
    }
    items.push(item)
  }
  return { id: 1, type: ARITHMETIC_100_REASONING, title: `Plus und Minus bis 100 untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Rechne, vergleiche und begründe. Nutze bei Bedarf Zehnerstangen, Einerwürfel oder eine Zeichnung. Du darfst deine Erklärung erzählen.', items, solutionItems: items.map(item => item.solution) }
}
