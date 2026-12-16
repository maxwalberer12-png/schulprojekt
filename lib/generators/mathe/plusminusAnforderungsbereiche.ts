import type { GeneratedTask } from '@/types/tools'
import type { MathDemandMode } from './zerlegungAnforderungsbereiche'

export const PLUSMINUS_DEMAND_TASK_TYPE = 'plusminus_entdecken'
type Level = Exclude<MathDemandMode, 'mixed'>
export interface PlusMinusExample { a: number; b: number; result: number; changedA: number; changedB: number; changedResult: number }
export interface PlusMinusInvestigation {
  prefix?: string
  level: Level
  variant: 'routine' | 'inverse' | 'error' | 'compare' | 'claim' | 'neighbor'
  discoverRule?: boolean
  a: number
  b: number
  operation: '+' | '-'
  result: number
  missing: 'a' | 'b' | 'result'
  wrongResult?: number
  change?: number
  claimedChange?: number
  actualChange?: number
  examples?: PlusMinusExample[]
}

const randomInt = (max: number) => Math.floor(Math.random() * (max + 1))
const calculate = (a: number, b: number, operation: '+' | '-') => operation === '+' ? a + b : a - b

export function generatePlusMinusInvestigation(count: number, mode: MathDemandMode, plan?: Level[]): GeneratedTask {
  const items: PlusMinusInvestigation[] = [], solutionItems: string[] = []
  const used = new Set<string>()
  const counters: Record<Level, number> = { AB_I: 0, AB_II: 0, AB_III: 0 }
  const levels: Level[] = ['AB_I', 'AB_II', 'AB_III']
  const safeCount = Math.max(1, Math.min(24, Math.floor(count) || 1))
  for (let index = 0; index < safeCount; index++) {
    const level = plan?.[index] ?? (mode === 'mixed' ? levels[index % 3] : mode)
    const slot = counters[level]++
    let item!: PlusMinusInvestigation
    let key = ''
    for (let attempt = 0; attempt < 100; attempt++) {
      let a = 1 + randomInt(8), b = 1 + randomInt(9 - a)
      const operation: '+' | '-' = level === 'AB_II'
        ? slot % 3 === 1 && Math.floor(slot / 3) % 2 === 0 ? '-' : '+'
        : (plan && level === 'AB_III' ? Math.floor(slot / 2) % 2 === 0 : slot % 2 === 0 || (level === 'AB_I' && slot % 6 === 3)) ? '+' : '-'
      if (operation === '-') [a, b] = [a + b, a]
      item = { level, variant: 'routine', a, b, operation, result: calculate(a, b, operation), missing: 'result' }
      if (level === 'AB_I') {
        switch (slot % 6) {
          case 3: item.missing = 'a'; break
          case 4: item.missing = 'b'; break
          case 5: item.missing = Math.floor(slot / 6) % 2 === 0 ? 'b' : 'a'; break
        }
      } else if (level === 'AB_II') {
        if (slot % 3 === 0) {
          item = { ...item, operation: '+', result: a + b, variant: 'inverse' }
        } else if (slot % 3 === 1 && plan) {
          if (operation === '+' && a + b === 10) b--
          item = { ...item, b, result: calculate(a, b, operation), variant: 'neighbor', change: 1 }
        } else if (slot % 3 === 1) {
          const wrongResult = item.result === 10 ? 9 : item.result === 0 ? 1 : item.result + (randomInt(1) ? 1 : -1)
          item = { ...item, variant: 'error', wrongResult }
        } else {
          a = 3 + randomInt(5)
          b = 2 + randomInt(8 - a)
          item = { ...item, a, b, operation: '+', result: a + b, variant: 'compare' }
        }
      } else {
        const change = 1 + randomInt(1)
        const actualChange = operation === '+' ? change * 2 : 0
        const claimedChange = randomInt(1) ? actualChange : change
        const candidates: PlusMinusExample[] = []
        for (let x = 1; x <= 10 - change; x++) for (let y = 1; y <= 10 - change; y++) {
          const result = calculate(x, y, operation)
          const changedResult = calculate(x + change, y + change, operation)
          if (result > 0 && result <= 10 && changedResult > 0 && changedResult <= 10) {
            candidates.push({ a: x, b: y, result, changedA: x + change, changedB: y + change, changedResult })
          }
        }
        const first = candidates.splice(randomInt(candidates.length - 1), 1)[0]
        const second = candidates[randomInt(candidates.length - 1)]
        item = { ...item, variant: 'claim', change, actualChange, claimedChange, examples: [first, second],
          ...(plan && slot % 2 === 1 ? { discoverRule: true } : {}) }
      }
      key = JSON.stringify(item)
      if (!used.has(key)) break
    }
    used.add(key)
    items.push({ ...item, ...(plan ? { plannedDemandLevel: level } : {}), prefix: `${String.fromCharCode(97 + index)})` })
    if (item.variant === 'routine') {
      solutionItems.push(`${item.a} ${item.operation} ${item.b} = ${item.result}`)
    } else if (item.variant === 'inverse') {
      solutionItems.push(`${item.result} - ${item.a} = ${item.b}. Von der Gesamtmenge werden ${item.a} weggenommen. Übrig bleiben ${item.b}. Die Plusaufgabe wird rückgängig gemacht. Eine passende Zeichnung oder mündliche Erklärung gilt ebenfalls.`)
    } else if (item.variant === 'neighbor') {
      const minus = item.operation === '-'
      solutionItems.push(`${item.a} ${item.operation} ${item.b + 1} = ${item.result + (minus ? -1 : 1)}. ${minus ? 'Du nimmst eins mehr weg. Deshalb bleibt eins weniger übrig.' : 'Du legst eins mehr dazu. Deshalb ist die Summe um eins größer.'}`)
    } else if (item.variant === 'error') {
      solutionItems.push(`Richtig: ${item.a} ${item.operation} ${item.b} = ${item.result}. Die behauptete ${item.wrongResult} ist um 1 ${item.wrongResult! > item.result ? 'zu groß' : 'zu klein'}. Ein möglicher Zählfehler; seine Ursache ist aus dem Ergebnis allein nicht eindeutig. Eine passende Darstellung oder Probe zur Begründung genügt.`)
    } else if (item.variant === 'compare') {
      solutionItems.push(`Beide Wege ergeben ${item.result}. Weg 1 zerlegt ${item.b} in 1 und ${item.b - 1}: ${item.a} + 1 = ${item.a + 1}, danach ${item.a + 1} + ${item.b - 1} = ${item.result}. Weg 2 vertauscht die beiden Teilmengen: ${item.b} + ${item.a} = ${item.result}. Die Wahl ist offen. Erwartet wird eine nachvollziehbare Begründung, warum der gewählte Weg dem Kind hilft; Zeichnungen, Material und mündliche Erklärungen sind zulässig.`)
    } else {
      const examples = item.examples!.map(e => `${e.a} ${item.operation} ${e.b} = ${e.result}; danach ${e.changedA} ${item.operation} ${e.changedB} = ${e.changedResult}`).join(' | ')
      const reason = item.operation === '+'
        ? `Zu beiden Teilmengen kommen je ${item.change} dazu. Insgesamt sind es ${item.actualChange} mehr.`
        : `Zur Startmenge kommen ${item.change} dazu, aber es werden auch ${item.change} mehr weggenommen. Der Unterschied bleibt gleich.`
      solutionItems.push(`Die Behauptung ist ${item.claimedChange === item.actualChange ? 'richtig' : 'falsch'}. Mögliche Beispiele: ${examples}. ${reason} Für alle zulässigen Beispiele gilt diese Regel. Zwei Beispiele allein ersetzen die Begründung nicht. Andere richtige Beispiele, Zeichnungen, Materialhandlungen oder mündliche Begründungen gelten ebenfalls.`)
    }
  }
  return {
    id: 1, type: PLUSMINUS_DEMAND_TASK_TYPE,
    title: `Plus und Minus untersuchen · ${mode === 'mixed' ? 'AB I–III gemischt' : mode.replace('_', ' ')}`,
    instruction: 'Rechne und begründe. Du darfst zeichnen, Plättchen nutzen oder deine Erklärung erzählen.',
    items, solutionItems,
  }
}
