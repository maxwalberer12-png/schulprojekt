import type { GeneratedTask } from '@/types/tools'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type { MathDemandMode } from './zerlegungAnforderungsbereiche'

export const NO_CARRY_DEMAND_TASK_TYPE = 'ohne_uebergang_entdecken'
type Operation = '+' | '-'
export interface NoCarryFact { a: number; b: number; operation: Operation; result: number }
export interface NoCarryInvestigation extends NoCarryFact {
  prefix?: string
  level: Exclude<MathDemandMode, 'mixed'>
  variant: 'routine' | 'pair' | 'analogy' | 'error' | 'ways' | 'claim' | 'allPairs'
  plannedDemandLevel?: MathTaskDemandLevel
  noCarryPlan?: boolean
  missing: 'a' | 'b' | 'result'
  smallA?: number
  smallResult?: number
  wrongResult?: number
  claimedDelta?: number
  examples?: NoCarryFact[]
}
const randomInt = (max: number) => Math.floor(Math.random() * (max + 1))
const calculate = (a: number, b: number, op: Operation) => op === '+' ? a + b : a - b
/** Same local convention as the existing house/wall guards: ZR10 facts are
 * prerequisites; above ten no ones carry/borrow. Whole tens remain allowed. */
export function isNoCarryFact(a: number, b: number, op: Operation): boolean {
  const result = calculate(a, b, op)
  if (![a, b, result].every(n => Number.isInteger(n) && n >= 0 && n <= 20)) return false
  if (op === '-') return a <= 10 || a % 10 >= b % 10
  return result <= 10 || ((a >= 10 || b >= 10) && a % 10 + b % 10 < 10)
}
const smallPool = (op: Operation) => {
  const pool: NoCarryFact[] = []
  for (let a = 1; a <= 9; a++) for (let b = 1; b <= 9; b++) {
    const result = calculate(a, b, op)
    if (result > 0 && result <= 9) pool.push({ a, b, operation: op, result })
  }
  return pool
}
type NoCarryPlan = { type: 'kopfrechnen' | 'analogieaufgaben'; levels: MathTaskDemandLevel[] }
export function generateNoCarryInvestigation(count: number, mode: MathDemandMode, plan?: NoCarryPlan): GeneratedTask {
  const items: NoCarryInvestigation[] = [], solutionItems: string[] = []
  const levels = ['AB_I', 'AB_II', 'AB_III'] as const, counters = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const used = new Set<string>()
  const firstTarget = plan?.type === 'kopfrechnen' ? randomInt(4) : 0
  for (let index = 0; index < Math.max(1, Math.min(24, Math.floor(count) || 1)); index++) {
    const level = plan?.levels[index] ?? (mode === 'mixed' ? levels[index % 3] : mode), slot = counters[level]++
    const op: Operation = (level === 'AB_II' && !plan ? Math.floor(slot / 3) : slot) % 2 ? '-' : '+'
    let item: NoCarryInvestigation
    let solution: string
    if (level === 'AB_I' && plan?.type === 'analogieaufgaben') {
      const pool = smallPool(op).filter(f => !used.has(`${f.a}${op}${f.b}`))
      const f = pool[randomInt(pool.length - 1)]
      used.add(`${f.a}${op}${f.b}`)
      item = { level, variant: 'pair', missing: 'result', operation: op, smallA: f.a, smallResult: f.result, a: f.a + 10, b: f.b, result: f.result + 10 }
      solution = `${f.a} ${op} ${f.b} = ${f.result}, ${item.a} ${op} ${f.b} = ${item.result}`
    } else if (level === 'AB_III' && plan?.type === 'kopfrechnen') {
      const target = 13 + ((firstTarget + slot) % 5)
      const examples = Array.from({ length: target - 9 }, (_, i) => ({ a: 10 + i, b: target - 10 - i, operation: '+' as const, result: target }))
      item = { ...examples[0], level, variant: 'allPairs', missing: 'a', examples }
      solution = examples.map(f => `${f.a} + ${f.b} = ${target}`).join(', ') +
        `. Die erste Zahl kann nur von 10 bis ${target} gehen. Zu jeder passt genau eine zweite Zahl.`
    } else if (level === 'AB_I') {
      const pool: NoCarryFact[] = []
      for (let a = 10; a <= 20; a++) for (let b = 1; b <= 20; b++) if (isNoCarryFact(a, b, op) && calculate(a, b, op) > 0) pool.push({ a, b, operation: op, result: calculate(a, b, op) })
      const candidates = pool.filter(f => !used.has(`${f.a}${op}${f.b}`)), available = candidates.length ? candidates : pool
      const boundary = slot % 6 === 0 ? available.filter(f => f.a % 10 === 0) : []
      const choose = boundary.length ? boundary : available, fact = choose[randomInt(choose.length - 1)]
      used.add(`${fact.a}${op}${fact.b}`)
      item = { ...fact, level, variant: 'routine', missing: (['result', 'a', 'b'] as const)[Math.floor(slot / 2) % 3] }
      solution = `${fact.a} ${op} ${fact.b} = ${fact.result}`
    } else {
      const pool = smallPool(op), small = pool[randomInt(pool.length - 1)]
      item = { a: small.a + 10, b: small.b, operation: op, result: small.result + 10, smallA: small.a, smallResult: small.result, level, variant: 'analogy', missing: 'result' }
      if (level === 'AB_III') {
        const first = pool.splice(randomInt(pool.length - 1), 1)[0], second = pool[randomInt(pool.length - 1)]
        const claimedDelta = randomInt(1) ? 10 : 0
        item = { ...item, variant: 'claim', claimedDelta, examples: [first, second] }
        solution = `Die Behauptung ist ${claimedDelta === 10 ? 'richtig' : 'falsch'}. Mögliche Beispiele: ${[first, second].map(f => `${f.a} ${op} ${f.b} = ${f.result}; ${f.a + 10} ${op} ${f.b} = ${f.result + 10}`).join(' | ')}. Die erste Zahl enthält einen Zehner mehr. ${op === '+' ? 'Die zweite Teilmenge bleibt gleich; insgesamt kommt ein Zehner hinzu.' : 'Es wird dieselbe Menge weggenommen; deshalb bleibt ein Zehner mehr übrig.'} Das Ergebnis wird immer um 10 größer. Andere passende Beispiele und Material-/Zeichen- oder mündliche Begründungen gelten. Beispiele allein ersetzen die Begründung nicht.`
      } else if (plan ? plan.type === 'kopfrechnen' && slot % 4 !== 2 : slot % 3 === 1) {
        item = { ...item, variant: 'error', wrongResult: small.result }
        solution = `Richtig: ${item.a} ${op} ${item.b} = ${item.result}. Das behauptete Ergebnis ${small.result} ist um 10 zu klein. Es entspricht der kleinen Aufgabe ${small.a} ${op} ${small.b} = ${small.result}. Möglicherweise wurde der Zehner vergessen; die genaue Fehlerursache ist nicht eindeutig. Eine passende Zeichnung oder Probe genügt als Begründung.`
      } else if (plan ? plan.type === 'kopfrechnen' : slot % 3 === 2) {
        const choices = smallPool('+').filter(f => f.b >= 2), f = choices[randomInt(choices.length - 1)]
        item = { ...item, a: f.a + 10, b: f.b, operation: '+', result: f.result + 10, smallA: f.a, smallResult: f.result, variant: 'ways' }
        solution = `Beide Wege ergeben ${item.result}. Die kleine Aufgabe ${f.a} + ${f.b} = ${f.result} hilft, weil der zusätzliche Zehner erhalten bleibt. Der andere Weg zerlegt ${f.b} in 1 und ${f.b - 1}: ${item.a} + 1 = ${item.a + 1}, dann ${item.a + 1} + ${f.b - 1} = ${item.result}. Die begründete Wahl ist offen; passende Darstellungen und mündliche Erklärungen sind zulässig.`
      } else {
        solution = `${small.a} ${op} ${small.b} = ${small.result}; ${item.a} ${op} ${item.b} = ${item.result}. Die erste Zahl ist um 10 größer, die zweite bleibt gleich. Deshalb ist auch das Ergebnis um 10 größer. Eine Erklärung mit Zehnerstange und Einern oder eine passende Zeichnung gilt ebenfalls.`
      }
    }
    if (plan) { item.plannedDemandLevel = level; item.noCarryPlan = true }
    item.prefix = `${String.fromCharCode(97 + index)})`
    items.push(item); solutionItems.push(solution)
  }
  if (plan) return { id: 1, type: plan.type, title: plan.type === 'kopfrechnen' ? 'Kopfrechnen bis 20' : 'Kleine und große Aufgaben bis 20',
    instruction: plan.type === 'kopfrechnen' ? 'Rechne ohne Zehnerübergang.' : 'Nutze die kleine Aufgabe für die große.', items, solutionItems }
  return { id: 1, type: NO_CARRY_DEMAND_TASK_TYPE, title: `Ohne Zehnerübergang untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`, instruction: 'Nutze bekannte Aufgaben und erkläre. Du darfst zeichnen, Material nutzen oder deine Erklärung erzählen.', items, solutionItems }
}
