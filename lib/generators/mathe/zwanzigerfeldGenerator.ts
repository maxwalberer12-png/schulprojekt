import { DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT } from '@/lib/mathTaskCountPolicy'
/**
 * lib/generators/mathe/zwanzigerfeldGenerator.ts
 *
 * 100 % deterministischer Generator für Rechnen am Zehner-/Zwanzigerfeld (Punktefeld mit Wendeplättchen)
 * für die 1. Klasse (LehrplanPLUS Bayern).
 *
 * Features:
 * - Zahlenraum bis 10: Zehnerfeld (1 Zeile mit 10 Kreisen, 5er-Bündelung).
 * - Zahlenraum bis 20: Zwanzigerfeld (2 Zeilen à 10 Kreise, 5er-Trennlinie).
 * - Mit/Ohne Zehnerübergang im ZR 20.
 * - Spezialfall "Zahlzerlegung & Verliebte Zahlen": a + [ ___ ] = 10 (zeigt a rote Plättchen).
 * - Standardfall: [ a ] + [ b ] = [ a + b ] (zeigt a rote und b blaue Plättchen).
 */

import { GeneratedTask } from '@/types/tools'

export interface ZwanzigerfeldItemData {
  prefix: string // 'a)', 'b)', 'c)', 'd)', 'e)', 'f)'
  isTenFrame: boolean
  num1: number // rote Plättchen (a)
  num2: number // blaue Plättchen (b)
  result: number // a + b
  isVerliebteZahlen: boolean
}

export interface GenerateZwanzigerfeldOptions {
  thema?: string
  maxNumber?: number
  count?: number // 4 bis 6
  withoutTransition?: boolean
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

export function generateZwanzigerfeldTask(
  options: GenerateZwanzigerfeldOptions = {}
): GeneratedTask {
  const themaStr = (options.thema || '').toLowerCase()

  const isVerliebteZahlen =
    /verliebte\s*zahlen|partnerzahlen|zahlzerlegung|schüttelbox|zehnzerlegung/i.test(themaStr)

  const isZR10 =
    options.maxNumber === 10 ||
    /bis\s*10\b/i.test(themaStr) ||
    isVerliebteZahlen

  const maxNumber = isZR10 ? 10 : 20
  const isTenFrame = isZR10

  const isOhneUebergang =
    options.withoutTransition ||
    /ohne\s*(?:zehner)?übergang|ohne\s*(?:zehner)?überschreitung/i.test(themaStr)

  const isMitUebergang =
    /mit\s*(?:zehner)?übergang|über\s*die\s*10/i.test(themaStr) && maxNumber > 10

  const count = Math.max(1, Math.min(options.count ?? 4, DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT))
  const prefixes = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)', 'g)', 'h)', 'i)', 'j)']

  const items: ZwanzigerfeldItemData[] = []
  const solutionItems: string[] = []

  // Spezialfall: Zahlzerlegung & Verliebte Zahlen (Partnerzahlen zur 10)
  if (isVerliebteZahlen) {
    // Mögliche Zerlegungen der 10: 1+9, 2+8, 3+7, 4+6, 5+5, 6+4, 7+3, 8+2, 9+1
    const partnerNumbers = Array.from({ length: 9 }, (_, n) => n + 1)
    const shuffledPartners = shuffleArray(partnerNumbers)

    for (let i = 0; i < count; i++) {
      const a = shuffledPartners[i % shuffledPartners.length]
      const b = 10 - a
      const prefix = prefixes[i] || `${String.fromCharCode(97 + i)})`
      items.push({
        prefix,
        isTenFrame: true,
        num1: a,
        num2: b,
        result: 10,
        isVerliebteZahlen: true,
      })

      solutionItems.push(`${prefix} ${a} + ${b} = 10`)
    }

    return {
      id: 1,
      type: 'zwanzigerfeld',
      title: 'Rechnen am Zehnerfeld',
      instruction:
        'Schau dir die roten Plättchen an. Wie viele Plättchen fehlen bis zur 10? Trage die passende Zahl ein.',
      items,
      solutionItems,
    }
  }

  // Only sample valid interior occupancies. A finite pool also stays safe
  // after unique pairs are exhausted or the RNG repeatedly returns an edge.
  const candidates: Array<{ a: number; b: number }> = []
  for (let a = 2; a <= (isTenFrame ? 7 : 16); a++) {
    for (let b = 1; b <= 9; b++) {
      const result = a + b
      if (result >= maxNumber) continue
      if (isTenFrame) {
        candidates.push({ a, b })
      } else if (isMitUebergang) {
        if (a >= 4 && a <= 9 && result > 10) candidates.push({ a, b })
      } else if (isOhneUebergang) {
        if ((a >= 11 && a <= 16 && result < 20) || (a >= 3 && a <= 7 && result <= 10)) candidates.push({ a, b })
      } else if (a <= 12 && b <= 8) {
        candidates.push({ a, b })
      }
    }
  }
  let pool = shuffleArray(candidates)
  for (let i = 0; i < count; i++) {
    if (!pool.length) pool = shuffleArray(candidates)
    const { a, b } = pool.pop()!
    const result = a + b
    const prefix = prefixes[i] || `${String.fromCharCode(97 + i)})`

    items.push({
      prefix,
      isTenFrame,
      num1: a,
      num2: b,
      result,
      isVerliebteZahlen: false,
    })

    solutionItems.push(`${prefix} ${a} + ${b} = ${result}`)
  }

  const sectionTitle = isTenFrame
    ? 'Rechnen am Zehnerfeld'
    : 'Rechnen am Zwanzigerfeld'

  const instruction =
    'Schau dir die roten und blauen Plättchen an. Schreibe die passende Plusaufgabe auf und rechne aus.'

  return {
    id: 1,
    type: 'zwanzigerfeld',
    title: sectionTitle,
    instruction,
    items,
    solutionItems,
  }
}
