import { DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT } from '@/lib/mathTaskCountPolicy'
import { carryFacts } from './carryReasoning'
/**
 * lib/generators/mathe/zehnerstoppGenerator.ts
 *
 * 100 % deterministischer Generator für Rechnen über den Zehner in 2 Schritten (Zehnerstopp)
 * (Klasse 1 / LehrplanPLUS Bayern: "Zahlenraum bis 20: Mit Zehnerübergang").
 */

import { GeneratedTask } from '@/types/tools'

export interface ZehnerstoppItemData {
  prefix: string
  op: '+' | '-'
  num1: number
  num2: number
  result: number
  step1Missing: number // bei +: 10 - num1; bei -: num1 - 10
  step2Missing: number // bei +: num2 - step1Missing; bei -: num2 - step1Missing
}

export interface GenerateZehnerstoppOptions {
  count?: number // standard 4
}

export function generateZehnerstoppTask(options: GenerateZehnerstoppOptions = {}): GeneratedTask {
  const count = Math.max(1, Math.min(options.count ?? 4, DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT))
  const decks = { '+': carryFacts('+'), '-': carryFacts('-') }
  const items: ZehnerstoppItemData[] = [], solutionItems: string[] = []
  for (let i = 0; i < count; i++) {
    const op = i % 2 === 0 ? '+' : '-'
    const pool = decks[op]
    if (!pool.length) pool.push(...carryFacts(op))
    const f = pool.splice(Math.floor(Math.random() * pool.length), 1)[0]
    const prefix = `${String.fromCharCode(97 + i)})`
    items.push({ prefix, op, num1: f.a, num2: f.b, result: f.result, step1Missing: f.first, step2Missing: f.rest })
    solutionItems.push(`${prefix} ${f.a} ${op} ${f.b} = ${f.result} (${f.a}${op}${f.first}=10, 10${op}${f.rest}=${f.result})`)
  }
  return { id: 1, type: 'zehnerstopp', title: 'Zehnerübergang in zwei Schritten (Stopp bei der 10)',
    instruction: 'Rechne zuerst bis zur 10 und dann den Rest. Trage die Zahlen in die Kästchen ein.', items, solutionItems }
}
