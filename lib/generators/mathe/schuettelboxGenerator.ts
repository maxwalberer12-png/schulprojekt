import { DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT } from '@/lib/mathTaskCountPolicy'
/**
 * lib/generators/mathe/schuettelboxGenerator.ts
 *
 * 100 % deterministischer Generator für Schüttelbox-Aufgaben
 * (Zahlzerlegung & Verliebte Zahlen, Klasse 1 / LehrplanPLUS Bayern).
 */

import { GeneratedTask } from '@/types/tools'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import { generateDecompositionInvestigation, type DecompositionInvestigation } from './zerlegungAnforderungsbereiche'

export interface SchuettelboxItemData {
  prefix: string
  total: number // 5 bis 10
  leftCount: number // 1 bis total - 1
  rightCount: number // total - leftCount
}

export interface GenerateSchuettelboxOptions {
  thema?: string
  maxNumber?: number
  count?: number // 4 bis 6
}

export function generateSchuettelboxDemandTask(options: GenerateSchuettelboxOptions, levels: MathTaskDemandLevel[]): GeneratedTask {
  const task = generateSchuettelboxTask({ ...options, count: levels.length })
  const routine = task.items as SchuettelboxItemData[]
  const items = routine.map((item, index) => {
    const plannedDemandLevel = levels[index]
    if (plannedDemandLevel === 'AB_I') return { ...item, plannedDemandLevel }
    const investigation = generateDecompositionInvestigation(1, plannedDemandLevel)
    const data = (investigation.items as DecompositionInvestigation[])[0]
    if (plannedDemandLevel === 'AB_III') {
      const start = levels.slice(0, index).filter(level => level === 'AB_III').length % 2 ? Math.floor(data.total / 2) + 1 : 0
      const pairs = Array.from({ length: data.total - start + 1 }, (_, i) => `${start + i} + ${data.total - start - i} = ${data.total}`)
      task.solutionItems![index] = `${pairs.join('; ')}. Links stehen alle Zahlen von ${start} bis ${data.total} genau einmal. Rechts steht jeweils die fehlende Menge. Andere vollständige Reihenfolgen mit einer passenden Zeichnung oder Erklärung gelten auch.`
      return { ...data, prefix: item.prefix, plannedDemandLevel, leftMustBeLarger: start > 0 }
    } else {
      task.solutionItems![index] = investigation.solutionItems![0]
    }
    return { ...data, prefix: item.prefix, plannedDemandLevel }
  })
  const instruction = levels.includes('AB_I')
    ? 'Wie viele Kugeln sind in der verdeckten Kammer? Trage die fehlende Zahl ein. Bei den Denkaufgaben darfst du Plättchen verwenden.'
    : 'Bei den Denkaufgaben darfst du Plättchen verwenden.'
  return { ...task, instruction, items }
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function generateSchuettelboxTask(
  options: GenerateSchuettelboxOptions = {}
): GeneratedTask {
  const themaStr = (options.thema || '').toLowerCase()
  const isVerliebteZahlen =
    /verliebte\s*zahlen|partnerzahlen|zehnzerlegung/i.test(themaStr)

  const count = Math.max(1, Math.min(options.count ?? 4, DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT))
  const prefixes = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)', 'g)', 'h)', 'i)', 'j)']

  const items: SchuettelboxItemData[] = []
  const solutionItems: string[] = []

  if (isVerliebteZahlen) {
    // Feste Summe 10
    const numbers = Array.from({ length: 9 }, (_, n) => n + 1)
    const shuffled = shuffleArray(numbers)

    for (let i = 0; i < count; i++) {
      const prefix = prefixes[i] || `${String.fromCharCode(97 + i)})`
      const leftCount = shuffled[i % shuffled.length]
      const rightCount = 10 - leftCount

      items.push({
        prefix,
        total: 10,
        leftCount,
        rightCount,
      })

      solutionItems.push(`${prefix} ${leftCount} + ${rightCount} = 10`)
    }
  } else {
    // Zahlzerlegungen im Bereich 5 bis 10
    const possibleTotals = [6, 7, 8, 9, 10]
    const usedCombinations = new Set<string>()

    for (let i = 0; i < count; i++) {
      const prefix = prefixes[i] || `${String.fromCharCode(97 + i)})`
      let total = possibleTotals[i % possibleTotals.length]
      let leftCount = 2
      let rightCount = total - leftCount

      let attempts = 0
      while (attempts < 100) {
        attempts++
        total = possibleTotals[Math.floor(Math.random() * possibleTotals.length)]
        leftCount = Math.floor(Math.random() * (total - 2)) + 1 // 1 .. total-2
        rightCount = total - leftCount
        const key = `${total}:${leftCount}`
        if (!usedCombinations.has(key)) {
          usedCombinations.add(key)
          break
        }
      }

      items.push({
        prefix,
        total,
        leftCount,
        rightCount,
      })

      solutionItems.push(`${prefix} ${leftCount} + ${rightCount} = ${total}`)
    }
  }

  return {
    id: 1,
    type: 'schuettelboxen',
    title: 'Schüttelboxen: Zahlen zerlegen',
    instruction:
      'Wie viele Kugeln sind in der verdeckten Kammer? Trage die fehlende Zahl in das Kästchen ein.',
    items,
    solutionItems,
  }
}
