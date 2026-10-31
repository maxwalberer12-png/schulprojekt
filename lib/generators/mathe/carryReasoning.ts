import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from './zerlegungAnforderungsbereiche'
import type { ReasoningItem, ReasoningSegment } from './doubleHalfReasoning'
export const CARRY_REASONING = 'zehneruebergang_entdecken'
export interface CarryFact { a: number; b: number; op: '+' | '-'; result: number; first: number; rest: number }
export interface CarryData { fact: CarryFact; examples?: CarryFact[]; useWhole?: boolean; wrong?: number; choices?: number[]; correct?: number }
export function carryFacts(op: '+' | '-'): CarryFact[] {
  const facts: CarryFact[] = []
  for (let a = op === '+' ? 1 : 11; a <= (op === '+' ? 9 : 18); a++) for (let b = 1; b <= 9; b++) {
    const result = op === '+' ? a + b : a - b, first = op === '+' ? 10 - a : a - 10, rest = b - first
    if (rest > 0 && (op === '+' ? result > 10 && result <= 20 : result >= 0 && result < 10)) facts.push({ a, b, op, result, first, rest })
  }
  return facts
}
const rand = (max: number) => Math.floor(Math.random() * (max + 1))
const blank = (n: number | string): ReasoningSegment => ({ answer: String(n) })
export function generateCarryReasoning(count: number, mode: MathDemandMode): GeneratedTask {
  const items: ReasoningItem<CarryData>[] = [], levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  for (let i = 0; i < Math.max(1, Math.min(24, Math.floor(count) || 1)); i++) {
    const level = mode === 'mixed' ? levels[i % 3] : mode, slot = counters[level]++
    const op = (level === 'AB_II' ? Math.floor(slot / 3) : slot) % 2 ? '-' : '+', pool = carryFacts(op), f = pool[rand(pool.length - 1)]
    const item: ReasoningItem<CarryData> = { prefix: `${String.fromCharCode(97 + i)})`, level, variant: 'routine', prompt: '', lines: [], solution: '', space: level === 'AB_I' ? 0 : 96, data: { fact: f } }
    if (level === 'AB_I') {
      item.prompt = 'Rechne zuerst bis zur 10 und dann mit dem Rest weiter. Ergänze die Zerlegung und die Rechnung.'
      item.lines = [[`${f.a} ${op} ${f.b} =`, blank(f.result)], [`${f.b} =`, blank(f.first), '+', blank(f.rest)], [`${f.a} ${op}`, blank(f.first), '= 10'], [`10 ${op}`, blank(f.rest), '=', blank(f.result)]]
      item.solution = `${f.b} wird in ${f.first} und ${f.rest} zerlegt. ${f.a} ${op} ${f.first} = 10; 10 ${op} ${f.rest} = ${f.result}.`
    } else if (level === 'AB_II' && slot % 3 === 0) {
      item.variant = 'compare'
      item.prompt = 'Vergleiche die zwei Wege. Warum führen sie zum selben Ergebnis? Welcher hilft dir mehr? Begründe oder zeichne.'
      item.lines = [[`Aufgabe: ${f.a} ${op} ${f.b}`], [`Weg 1: ${f.a} ${op} ${f.first} = 10; dann 10 ${op} ${f.rest} = ${f.result}.`], [op === '+' ? `Weg 2: 10 + ${f.b} = ${10 + f.b}; dann ${10 + f.b} − ${f.first} = ${f.result}.` : `Weg 2: Ergänzen: ${f.b} + ${f.result} = ${f.a}; also ${f.a} − ${f.b} = ${f.result}.`]]
      item.solution = op === '+' ? `Beide Wege ergeben ${f.result}. Weg 1 zerlegt den zweiten Summanden. Weg 2 rechnet zunächst mit ${f.first} zu viel und nimmt diese ${f.first} wieder weg. Eine begründete persönliche Wahl ist zulässig.` : `Beide Wege ergeben ${f.result}. Weg 1 zerlegt die wegzunehmende Zahl. Weg 2 bestimmt, wie viel von ${f.b} bis ${f.a} fehlt. Die persönliche Wahl und passende Material-/Zeichen-Erklärungen sind offen.`
    } else if (level === 'AB_II' && slot % 3 === 1) {
      const wrong = op === '+' ? 10 + f.b : 10 - f.b
      item.variant = 'error'; item.data.wrong = wrong
      item.prompt = 'In diesem Rechenweg steckt ein Fehler. Finde ihn, verbessere den zweiten Schritt und erkläre, was schon gerechnet wurde.'
      item.lines = [[`Fehlerhafter Weg: ${f.a} ${op} ${f.first} = 10; dann 10 ${op} ${f.b} = ${wrong}.`], [`Richtig weiter: 10 ${op}`, blank(f.rest), '=', blank(f.result)]]
      item.solution = `Im ersten Schritt wurden ${f.first} bereits ${op === '+' ? 'hinzugerechnet' : 'weggenommen'}. Von ${f.b} bleiben ${f.rest}. Nur mit diesem Rest wird weitergerechnet: 10 ${op} ${f.rest} = ${f.result}. Der gezeigte zweite Schritt verwendet einen Teil doppelt.`
    } else if (level === 'AB_II') {
      const choices = [f.first, 0, f.first + 1]
      for (let j = choices.length - 1; j > 0; j--) { const k = rand(j); [choices[j], choices[k]] = [choices[k], choices[j]] }
      const correct = choices.indexOf(f.first)
      item.variant = 'choose'; item.data.choices = choices; item.data.correct = correct
      item.prompt = `Welche Zerlegung hilft bei ${f.a} ${op} ${f.b}, im ersten Schritt genau zur 10 zu kommen? Wähle und begründe. Warum passen die anderen ersten Schritte nicht?`
      item.lines = [...choices.map((v, j) => [`${String.fromCharCode(65 + j)}: ${f.b} = ${v} + ${f.b - v}`]), ['Passende Zerlegung:', blank(String.fromCharCode(65 + correct))]]
      item.solution = `Zerlegung ${String.fromCharCode(65 + correct)}: ${f.b} = ${f.first} + ${f.rest}, denn ${f.a} ${op} ${f.first} = 10. Die anderen ersten Teile führen zu ${op === '+' ? f.a : f.a} und ${op === '+' ? 11 : 9}, nicht zur 10. Zeichnungen und mündliche Begründungen gelten ebenfalls.`
    } else {
      const first = pool.splice(rand(pool.length - 1), 1)[0], second = pool[rand(pool.length - 1)], useWhole = !!rand(1)
      item.variant = 'claim'; item.space = 128; item.data.examples = [first, second]; item.data.useWhole = useWhole
      item.prompt = `Behauptung: Wenn ich ${op === '+' ? 'bei Plus' : 'bei Minus'} zuerst bis zur 10 rechne, muss ich danach ${useWhole ? 'noch einmal mit der ganzen zweiten Zahl' : 'nur mit dem übrig gebliebenen Teil der zweiten Zahl'} weiterrechnen. Stimmt das immer? Wähle zwei eigene ${op === '+' ? 'Plusaufgaben mit einstelligen Zahlen und Ergebnis über 10' : 'Minusaufgaben: Startzahl 11–18, zweite Zahl einstellig und Ergebnis unter 10'}. Bleibe bis 20. Prüfe und begründe deine Regel.`
      item.lines = [first, second].flatMap((e, j) => [[`Beispiel ${j + 1}:`, blank(e.a), op, blank(e.b), '=', blank(e.result)], ['Bis zur 10 brauche ich:', blank(e.first), '; Rest:', blank(e.rest)]])
      item.solution = `Die Behauptung ist ${useWhole ? 'falsch' : 'richtig'}. Der erste Teil der zweiten Zahl wurde schon verwendet. Würde man die ganze zweite Zahl nochmals verwenden, würde dieser Teil doppelt gerechnet. Beispiele: ${[first, second].map(e => `${e.a} ${op} ${e.b} = ${e.result}; ${e.b} = ${e.first} + ${e.rest}`).join(' | ')}. Andere zulässige Beispiele und Zeichnungen/Materialhandlungen gelten. Zwei Beispiele allein ersetzen die Begründung nicht.`
    }
    items.push(item)
  }
  return { id: 1, type: CARRY_REASONING, title: `Zehnerübergang untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Nutze Rechenwege und begründe. Du darfst zeichnen, Material nutzen oder deine Erklärung erzählen.', items, solutionItems: items.map(x => x.solution) }
}
