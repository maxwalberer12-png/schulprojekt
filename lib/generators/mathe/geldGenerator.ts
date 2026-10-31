import { DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT } from '@/lib/mathTaskCountPolicy'
/**
 * lib/generators/mathe/geldGenerator.ts
 *
 * Deterministischer Generator für Klasse 1: "Größen: Euro und Cent (bis 20 €)".
 * 100 % didaktisch konsistent nach LehrplanPLUS Bayern:
 * - Zahlenraum: Strikt 1 bis 20 (keine Zahlen > 20, keine negativen Zahlen)
 * - Strikte Einheiten-Trennung: Niemals Euro und Cent in derselben Aufgabe mischen
 * - Nur echte Münzen & Scheine:
 *     Euro: 1 €, 2 € (Münzen); 5 €, 10 €, 20 € (Scheine)
 *     Cent: 1 ct, 2 ct, 5 ct, 10 ct, 20 ct (Münzen)
 */

import { GeneratedTask, GeneratedWorksheet } from '@/types/tools'

export interface GeldZaehlenItemData {
  prefix: string
  unit: '€' | 'ct'
  total: number
  denominations: number[] // Absteigend sortiert, z. B. [10, 5, 2]
}

export interface GeldRechnenItemData {
  prefix: string
  num1: number
  op: '+' | '-'
  num2: number
  result: number
  unit: '€' | 'ct'
  display: string
}

export interface GeldVergleichItemData {
  prefix: string
  leftTerm: string
  leftVal: number
  operator: '<' | '>' | '='
  rightTerm: string
  rightVal: number
  unit: '€' | 'ct'
}

/**
 * Zerlegt einen ganzzahligen Betrag von 1 bis 20 in echte Münzen/Scheine.
 * Kleine Beträge können aus einem Stück bestehen.
 */
export function decomposeGeldAmount(target: number, unit: '€' | 'ct'): number[] {
  // Für Euro: 10, 5, 2, 1
  // Für Cent: 10, 5, 2, 1
  // Bei 10 und 5: didaktisch bündeln, damit mindestens 2 Münzen/Scheine vorhanden sind
  if (target === 10) {
    return [5, 5]
  }
  if (target === 5) {
    return [2, 2, 1]
  }
  if (target === 20) {
    return [10, 10]
  }

  const result: number[] = []
  let rem = target

  // Greedy mit [10, 5, 2, 1]
  while (rem >= 10) {
    result.push(10)
    rem -= 10
  }
  while (rem >= 5) {
    result.push(5)
    rem -= 5
  }
  while (rem >= 2) {
    result.push(2)
    rem -= 2
  }
  while (rem >= 1) {
    result.push(1)
    rem -= 1
  }

  return result
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

/**
 * Sektion 1: "1. Wie viel Geld ist es?" (Visuelles Münzen- & Scheine-Zählen)
 * 4 Teilaufgaben (a bis d), 2x mit €, 2x mit ct.
 * Zielbetrag 1 bis 20; auch einzelne Werte zum Erkennen/Benennen.
 */
export function generateGeldZaehlenTask(count = 4): GeneratedTask {
  const safeCount = Math.max(1, Math.min(count, DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT))
  const prefixes = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)', 'g)', 'h)', 'i)', 'j)']
  const euroCandidates = shuffleArray(Array.from({ length: 19 }, (_, i) => i + 1))
  const centCandidates = shuffleArray(Array.from({ length: 19 }, (_, i) => i + 1))
  euroCandidates.splice(5, 0, 20)
  centCandidates.splice(5, 0, 20)

  const items: GeldZaehlenItemData[] = []
  const solutionItems: string[] = []

  for (let i = 0; i < safeCount; i++) {
    const unit: '€' | 'ct' = i % 2 === 0 ? '€' : 'ct'
    const target = unit === '€'
      ? euroCandidates[Math.floor(i / 2) % euroCandidates.length]
      : centCandidates[Math.floor(i / 2) % centCandidates.length]
    const denominations = target === 20 ? [20] : decomposeGeldAmount(target, unit)
    const prefix = prefixes[i] || `${String.fromCharCode(97 + i)})`
    items.push({
      prefix,
      unit,
      total: target,
      denominations,
    })

    const equation = denominations.map((d) => `${d} ${unit}`).join(' + ')
    solutionItems.push(`${prefix} ${equation} = ${target} ${unit}`)
  }

  return {
    id: 1,
    type: 'geld_zaehlen',
    title: 'Wie viel Geld ist es?',
    instruction: 'Zähle die Münzen und Scheine zusammen und trage den Betrag ein.',
    items,
    solutionItems,
  }
}

/**
 * Sektion 2: "2. Rechnen mit Euro und Cent" (Grundrechenarten)
 * 2-spaltiges Grid mit 6 Teilaufgaben (a bis f).
 * Gemischt Addition (+) und Subtraktion (-) im Zahlenraum bis 20.
 * Strikt gleiche Einheit pro Aufgabe.
 */
export function generateGeldRechnenTask(count = 6): GeneratedTask {
  const safeCount = Math.max(1, Math.min(count, DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT))
  const prefixes = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)', 'g)', 'h)', 'i)', 'j)']
  const items: GeldRechnenItemData[] = []
  const solutionItems: string[] = []

  const patterns: Array<{ unit: '€' | 'ct'; op: '+' | '-' }> = [
    { unit: '€', op: '+' },
    { unit: 'ct', op: '-' },
    { unit: '€', op: '-' },
    { unit: 'ct', op: '+' },
    { unit: '€', op: '+' },
    { unit: 'ct', op: '-' },
  ]

  const usedSignatures = new Set<string>()

  for (let i = 0; i < safeCount; i++) {
    const { unit, op } = patterns[i % patterns.length]
    const prefix = prefixes[i] || `${String.fromCharCode(97 + i)})`
    let num1 = 0
    let num2 = 0
    let result = 0
    let attempts = 0

    while (attempts < 100) {
      attempts++
      if (op === '+') {
        num1 = Math.floor(Math.random() * 12) + 2 // 2 bis 13
        num2 = Math.floor(Math.random() * (20 - num1)) + 1 // num1 + num2 <= 20
        result = num1 + num2
      } else {
        num1 = Math.floor(Math.random() * 13) + 8 // 8 bis 20
        num2 = Math.floor(Math.random() * (num1 - 2)) + 1 // 1 bis num1 - 2
        result = num1 - num2
      }

      if (result >= 1 && result <= 20 && num1 >= 1 && num2 >= 1) {
        const sig = `${num1}${op}${num2}${unit}`
        if (!usedSignatures.has(sig)) {
          usedSignatures.add(sig)
          break
        }
      }
    }

    const display = `${num1} ${unit} ${op} ${num2} ${unit} = ____ ${unit}`
    items.push({
      prefix,
      num1,
      op,
      num2,
      result,
      unit,
      display,
    })

    solutionItems.push(`${prefix} ${num1} ${unit} ${op} ${num2} ${unit} = ${result} ${unit}`)
  }

  return {
    id: 2,
    type: 'geld_rechnen',
    title: 'Rechnen mit Euro und Cent',
    instruction: 'Rechne die Aufgaben aus. Achte auf € und ct.',
    items,
    solutionItems,
  }
}

/**
 * Sektion 3: Geldbeträge vergleichen (< > =)
 * Links: Rechnung oder Geldbetrag
 * Mitte: Vergleichskreis
 * Rechts: Geldbetrag oder Rechnung
 * Grade 1: Im Zahlenraum bis 20 €
 * Grade 2: Im Zahlenraum bis 100 € mit Kommaschreibweise, Euro & Cent
 * Mindestens ausgewogene Verteilung von '<', '>', '='.
 */
export function generateGeldVergleichTask(count = 6, grade = 1): GeneratedTask {
  const safeCount = Math.max(1, Math.min(count, DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT))
  const prefixes = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)', 'g)', 'h)', 'i)', 'j)']
  const items: GeldVergleichItemData[] = []
  const solutionItems: string[] = []

  // Geplante Operatoren: ausgewogene Verteilung
  const targetOpsPool: Array<'<' | '>' | '='> = ['=', '<', '>', '=', '<', '>', '=', '<', '>', '=']
  const targetOps = shuffleArray(targetOpsPool)

  const usedKeys = new Set<string>()

  if (grade === 2) {
    for (let i = 0; i < safeCount; i++) {
      const prefix = prefixes[i] || `${String.fromCharCode(97 + i)})`
      const targetOp = targetOps[i % targetOps.length]

      let leftTerm = ''
      let rightTerm = ''
      let leftCents = 0
      let rightCents = 0
      let attempts = 0

      while (attempts < 200) {
        attempts++
        const mode = (i + attempts) % 3

        if (mode === 0) {
          // Kommaschreibweise vergleichen (z. B. 2,50 € vs 2,05 € oder 15,20 € vs 12,80 €)
          const euros = [2, 3, 4, 5, 6, 8, 9, 12, 15, 20, 25, 34, 45, 50]
          const euro1 = euros[Math.floor(Math.random() * euros.length)]
          const centSteps = [0, 5, 10, 20, 25, 30, 40, 50, 60, 75, 80, 90, 95]
          const cent1 = centSteps[Math.floor(Math.random() * centSteps.length)]
          leftCents = euro1 * 100 + cent1

          if (targetOp === '=') {
            rightCents = leftCents
          } else if (targetOp === '<') {
            const addDiff = Math.random() < 0.5 && cent1 < 80
              ? (Math.floor(Math.random() * 4) + 1) * 10
              : (Math.floor(Math.random() * 4) + 1) * 100
            rightCents = Math.min(9900, leftCents + addDiff)
            if (rightCents <= leftCents) rightCents = leftCents + 50
          } else {
            const subDiff = Math.random() < 0.5 && cent1 > 20
              ? (Math.floor(Math.random() * 4) + 1) * 10
              : (Math.floor(Math.random() * 4) + 1) * 100
            rightCents = Math.max(50, leftCents - subDiff)
            if (leftCents <= rightCents) leftCents = rightCents + 50
          }

          const lE = Math.floor(leftCents / 100)
          const lC = leftCents % 100
          const rE = Math.floor(rightCents / 100)
          const rC = rightCents % 100
          leftTerm = `${lE},${lC < 10 ? '0' + lC : lC} €`
          rightTerm = `${rE},${rC < 10 ? '0' + rC : rC} €`
        } else if (mode === 1) {
          // Gemischte Notation (Euro & Cent vs Komma oder Cent)
          const euros = [1, 2, 3, 4, 5, 8, 10]
          const euro1 = euros[Math.floor(Math.random() * euros.length)]
          const centSteps = [5, 10, 20, 30, 50, 75, 80]
          const cent1 = centSteps[Math.floor(Math.random() * centSteps.length)]
          leftCents = euro1 * 100 + cent1

          if (targetOp === '=') {
            rightCents = leftCents
            leftTerm = `${euro1} € ${cent1 < 10 ? '0' + cent1 : cent1} ct`
            rightTerm = `${euro1},${cent1 < 10 ? '0' + cent1 : cent1} €`
          } else if (targetOp === '<') {
            const rE = euro1 + 1
            rightCents = rE * 100
            leftTerm = `${euro1} € ${cent1 < 10 ? '0' + cent1 : cent1} ct`
            rightTerm = `${rE},00 €`
          } else {
            const rC = Math.max(5, Math.floor(cent1 / 10))
            rightCents = euro1 * 100 + rC
            leftTerm = `${euro1} € ${cent1 < 10 ? '0' + cent1 : cent1} ct`
            rightTerm = `${euro1},${rC < 10 ? '0' + rC : rC} €`
          }
        } else {
          // Geldbetrag mit Rechnung (z. B. 15 € + 20 € vs 35 € oder 50 € - 15 € vs 30 €)
          const isSub = Math.random() < 0.4
          if (isSub) {
            const a = (Math.floor(Math.random() * 7) + 3) * 10 // 30, 40, ... 90
            const b = (Math.floor(Math.random() * (a / 10 - 1)) + 1) * 10
            leftCents = (a - b) * 100
            leftTerm = `${a} € - ${b} €`
          } else {
            const a = (Math.floor(Math.random() * 5) + 1) * 10 // 10, 20, 30, 40, 50
            const b = (Math.floor(Math.random() * 4) + 1) * 10
            leftCents = (a + b) * 100
            leftTerm = `${a} € + ${b} €`
          }

          if (targetOp === '=') {
            rightCents = leftCents
            rightTerm = `${Math.floor(rightCents / 100)} €`
          } else if (targetOp === '<') {
            const diff = (Math.floor(Math.random() * 2) + 1) * 5
            rightCents = leftCents + diff * 100
            rightTerm = `${Math.floor(rightCents / 100)} €`
          } else {
            const diff = (Math.floor(Math.random() * 2) + 1) * 5
            rightCents = Math.max(100, leftCents - diff * 100)
            rightTerm = `${Math.floor(rightCents / 100)} €`
          }
        }

        const calculatedOp: '<' | '>' | '=' =
          leftCents < rightCents ? '<' : leftCents > rightCents ? '>' : '='

        if (calculatedOp === targetOp) {
          const key = `${leftTerm}_${rightTerm}`
          if (!usedKeys.has(key)) {
            usedKeys.add(key)
            break
          }
        }
      }

      const finalOp: '<' | '>' | '=' =
        leftCents < rightCents ? '<' : leftCents > rightCents ? '>' : '='

      items.push({
        prefix,
        leftTerm,
        leftVal: leftCents,
        operator: finalOp,
        rightTerm,
        rightVal: rightCents,
        unit: '€',
      })

      solutionItems.push(`${prefix} ${leftTerm} ${finalOp} ${rightTerm}`)
    }
  } else {
    for (let i = 0; i < safeCount; i++) {
      const prefix = prefixes[i] || `${String.fromCharCode(97 + i)})`
      const unit: '€' | 'ct' = i % 2 === 0 ? '€' : 'ct'
      const op = targetOps[i % targetOps.length]

      let leftTerm = ''
      let leftVal = 0
      let rightTerm = ''
      let rightVal = 0
      let attempts = 0

      while (attempts < 100) {
        attempts++
        const isSub = Math.random() < 0.35 // 35 % Subtraktion, 65 % Addition
        let a = 0
        let b = 0

        if (isSub) {
          a = Math.floor(Math.random() * 11) + 10 // 10 bis 20
          b = Math.floor(Math.random() * (a - 3)) + 1 // 1 bis a - 3
          leftVal = a - b
          leftTerm = `${a} ${unit} - ${b} ${unit}`
        } else {
          a = Math.floor(Math.random() * 10) + 3 // 3 bis 12
          b = Math.floor(Math.random() * (19 - a)) + 1 // a + b <= 20
          leftVal = a + b
          leftTerm = `${a} ${unit} + ${b} ${unit}`
        }

        if (op === '=') {
          rightVal = leftVal
        } else if (op === '<') {
          // leftVal < rightVal
          const diff = Math.floor(Math.random() * 4) + 1 // 1 bis 4
          rightVal = Math.min(20, leftVal + diff)
          if (rightVal <= leftVal) {
            leftVal = Math.max(1, rightVal - diff)
          }
        } else {
          // leftVal > rightVal
          const diff = Math.floor(Math.random() * 4) + 1 // 1 bis 4
          rightVal = Math.max(1, leftVal - diff)
          if (leftVal <= rightVal) {
            rightVal = Math.max(1, leftVal - 1)
          }
        }

        // Rechter Term: Bei Euro/Cent als kompakter Betrag z. B. "12 €"
        rightTerm = `${rightVal} ${unit}`

        // Verifiziere strikt ZR 1..20
        if (leftVal >= 1 && leftVal <= 20 && rightVal >= 1 && rightVal <= 20) {
          let validOp = false
          if (op === '=' && leftVal === rightVal) validOp = true
          if (op === '<' && leftVal < rightVal) validOp = true
          if (op === '>' && leftVal > rightVal) validOp = true

          if (validOp) {
            const key = `${leftTerm}_${rightTerm}`
            if (!usedKeys.has(key)) {
              usedKeys.add(key)
              break
            }
          }
        }
      }

      items.push({
        prefix,
        leftTerm,
        leftVal,
        operator: op,
        rightTerm,
        rightVal,
        unit,
      })

      solutionItems.push(`${prefix} ${leftTerm} ${op} ${rightTerm}`)
    }
  }

  return {
    id: 3,
    type: 'geld_vergleich',
    title: 'Geldbeträge vergleichen (< > =)',
    instruction: 'Vergleiche die Geldbeträge. Setze <, > oder = ein.',
    items,
    solutionItems,
  }
}

/**
 * Erzeugt das komplette, 100 % deterministische Arbeitsblatt für
 * Klasse 1: "Größen: Euro und Cent (bis 20 €)".
 */
export function generateGeldArbeitsblatt(): GeneratedWorksheet {
  return {
    titel: 'Größen: Euro und Cent (bis 20 €)',
    tasks: [
      generateGeldZaehlenTask(),
      generateGeldRechnenTask(),
      generateGeldVergleichTask(),
    ],
  }
}
