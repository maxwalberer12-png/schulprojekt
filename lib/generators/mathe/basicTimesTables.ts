import type { GeneratedTask } from '@/types/tools'

export interface BasicTablesSettings {
  rows: number[]
  factorMax?: 9 | 10
  order?: 'ascending' | 'mixed'
  swap?: boolean
}

export const isBasicTablesTopic = (topic: string) => /^(k[234]_basic_multiply|k[234]_basic_divide|Einmaleins · Multiplikation|Teilen · Division)$/.test(topic)

function shuffle<T>(values: T[]): T[] {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.min(i, Math.max(0, Math.floor(Math.random() * (i + 1))))
    ;[values[i], values[j]] = [values[j], values[i]]
  }
  return values
}

/** Round-robin row pools: every prefix is balanced, every full pool is exhausted. */
export function generateBasicTablesTask(type: string, count: number, settings?: BasicTablesSettings): GeneratedTask {
  const rows = Array.from(new Set(settings?.rows || [])).filter(n => Number.isInteger(n) && n >= 1 && n <= 10).sort((a, b) => a - b)
  if (!rows.length) throw new Error('Bitte wähle mindestens eine Reihe aus.')
  const max = settings?.factorMax === 10 ? 10 : 9
  const mixed = settings?.order !== 'ascending'
  const division = type.startsWith('basic_divide')
  const missing = type.endsWith('_missing')
  const pairs: [number, number][] = []
  while (pairs.length < count) {
    const rowOrder = mixed ? shuffle([...rows]) : rows
    const pools = new Map(rows.map(row => [row, mixed ? shuffle(Array.from({ length: max }, (_, i) => i + 1)) : Array.from({ length: max }, (_, i) => i + 1)]))
    for (let slot = 0; slot < max && pairs.length < count; slot++) {
      for (const row of rowOrder) {
        if (pairs.length === count) break
        pairs.push([row, pools.get(row)![slot]])
      }
    }
  }
  const items: string[] = [], solutionItems: string[] = []
  pairs.forEach(([row, factor], i) => {
    const prefix = `${i + 1}) `
    const product = row * factor
    const swapped = !division && settings?.swap && i % 2 === 1
    const left = swapped ? factor : row, right = swapped ? row : factor
    const full = division ? `${product} : ${row} = ${factor}` : `${left} · ${right} = ${product}`
    const blank = division
      ? missing ? `___ : ${row} = ${factor}` : `${product} : ${row} = ___`
      : missing ? `${left} · ___ = ${product}` : `${left} · ${right} = ___`
    items.push(prefix + blank)
    solutionItems.push(prefix + full)
  })
  return { id: 1, type, title: division ? 'Teilen' : 'Malaufgaben', instruction: missing ? 'Trage die fehlende Zahl ein.' : 'Rechne aus.', items, solutionItems }
}
