import { mathSeed, mathPick } from './mathSeed'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type { GeneratedTask } from '@/types/tools'

export type K4BatchAType =
  | 'stellenwert_million'
  | 'runden'
  | 'groesser_kleiner_gleich'
  | 'schriftlich_addition'
  | 'schriftlich_subtraktion'
  | 'ueberschlag_kontrolle'
  | 'schriftlich_multiplikation'
  | 'schriftlich_division'
  | 'kopfrechnen'
  | 'zahlenraetsel'

export const K4_BATCH_A_TYPES: readonly K4BatchAType[] = [
  'stellenwert_million',
  'runden',
  'groesser_kleiner_gleich',
  'schriftlich_addition',
  'schriftlich_subtraktion',
  'ueberschlag_kontrolle',
  'schriftlich_multiplikation',
  'schriftlich_division',
  'kopfrechnen',
  'zahlenraetsel',
] as const

export const K4_BATCH_A_DEDICATED_TYPES = [
  'stellenwert_million',
  'runden',
  'schriftlich_multiplikation',
  'schriftlich_division',
] as const

export function isK4BatchAType(type: string): type is K4BatchAType {
  return (K4_BATCH_A_TYPES as readonly string[]).includes(type)
}

export function isK4BatchADedicatedType(type: string): type is (typeof K4_BATCH_A_DEDICATED_TYPES)[number] {
  return (K4_BATCH_A_DEDICATED_TYPES as readonly string[]).includes(type)
}

export interface K4BatchAItem {
  k4BatchAPlan: true
  prefix: string
  plannedDemandLevel: MathTaskDemandLevel
  kind: K4BatchAType
  variant: string
  prompt: string
  /** 6-column place-value table HT..E */
  placeTable?: {
    digits: [number, number, number, number, number, number]
    number: number
    hideNumber?: boolean
    hideTable?: boolean
    unbundled?: string
  }
  /** Rounding */
  rounding?: { value: number; targetPlace: 1000 | 10000 | 100000; placeLabel: string; rounded: number }
  /** Comparison */
  compare?: { left: string; right: string; symbol: '<' | '>' | '=' }
  /** 5-digit written +/- grid ZT..E */
  writtenAddSub?: {
    op: '+' | '-'
    a: number
    b: number
    result: number
  }
  /** Estimate */
  estimate?: {
    a: number
    b: number
    op: '+' | '-'
    roundA: number
    roundB: number
    estimateVal: number
    exactVal: number
    claimed?: number
  }
  /** Written multiplication */
  writtenMult?: {
    a: number
    b: number
    result: number
    partials: number[]
  }
  /** Written division */
  writtenDiv?: {
    dividend: number
    divisor: number
    quotient: number
    remainder: number
  }
  /** Mental math drill */
  drill?: { expr: string; answer: string }
  statement?: string
  solution: string
}

export function fmtDE(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
}

function toDigits6(n: number): [number, number, number, number, number, number] {
  return [
    Math.floor(n / 100000) % 10,
    Math.floor(n / 10000) % 10,
    Math.floor(n / 1000) % 10,
    Math.floor(n / 100) % 10,
    Math.floor(n / 10) % 10,
    n % 10,
  ]
}

export function buildK4BatchAItem(
  type: K4BatchAType,
  level: MathTaskDemandLevel,
  index: number,
  seedOffset = 0
): K4BatchAItem {
  const core = buildK4BatchAItemCore(type, level, index, seedOffset)
  return { ...core, prefix: `${String.fromCharCode(97 + (index % 26))})` }
}

function buildK4BatchAItemCore(
  type: K4BatchAType,
  level: MathTaskDemandLevel,
  index: number,
  seedOffset = 0
): Omit<K4BatchAItem, 'prefix'> {
  const rng = mathSeed(`k4a|${type}|${level}|${index}|${seedOffset}`)
  const int = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1))

  switch (type) {
    case 'stellenwert_million': {
      if (level === 'AB_I') {
        const num = int(1, 8) * 100000 + int(1, 9) * 10000 + int(1, 9) * 1000 + int(1, 9) * 100 + int(1, 9) * 10 + int(1, 9)
        const hideNumber = index % 2 === 0
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: hideNumber ? 'table_to_num' : 'num_to_table',
          prompt: hideNumber ? 'Lies die Zahl aus der Stellenwerttafel ab.' : 'Trage die Zahl in die Stellenwerttafel ein.',
          placeTable: { digits: toDigits6(num), number: num, hideNumber, hideTable: !hideNumber },
          solution: fmtDE(num),
        }
      }
      if (level === 'AB_II') {
        // Zero placeholders e.g. 405.070
        const ht = int(2, 8)
        const t = int(1, 9)
        const z = int(1, 9)
        const num = ht * 100000 + t * 1000 + z * 10
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'zero_placeholders_k4',
          prompt: 'Achtung Nullstellen! Lies ab und schreibe mit Tausenderpunkt.',
          placeTable: { digits: toDigits6(num), number: num, hideNumber: true },
          solution: `${fmtDE(num)} (${ht} HT, 0 ZT, ${t} T, 0 H, ${z} Z, 0 E)`,
        }
      }
      const d = [int(1, 2), int(3, 4), int(5, 6), int(7, 8), 9, 0]
      const largest = 900000 + d[3] * 10000 + d[2] * 1000 + d[1] * 100 + d[0] * 10 + 0
      const smallest = d[0] * 100000 + 0 * 10000 + d[1] * 1000 + d[2] * 100 + d[3] * 10 + 9
      return {
        k4BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'digit_cards_6',
        prompt: `Ziffernkarten [${d.join('] [')}]: Bilde die größte und die kleinste sechsstellige Zahl (ohne führende 0).`,
        statement: `Größte: ____________   ·   Kleinste: ____________`,
        solution: `Größte: ${fmtDE(largest)}, Kleinste: ${fmtDE(smallest)}`,
      }
    }

    case 'runden': {
      if (level === 'AB_I') {
        const place: 1000 | 10000 = index % 2 === 0 ? 1000 : 10000
        const value = int(12, 88) * 10000 + int(1, 9) * 1000 + int(1, 9) * 100 + int(1, 9) * 10
        const rounded = Math.round(value / place) * place
        const label = place === 1000 ? 'Tausender (T)' : 'Zehntausender (ZT)'
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'round_k4',
          prompt: `Runde auf ${label}.`,
          rounding: { value, targetPlace: place, placeLabel: label, rounded },
          solution: `${fmtDE(value)} ≈ ${fmtDE(rounded)}`,
        }
      }
      if (level === 'AB_II') {
        const place: 10000 | 100000 = index % 2 === 0 ? 10000 : 100000
        const value = place === 10000 ? int(1, 8) * 100000 + 95000 + int(1, 4) * 100 : int(2, 8) * 100000 + 50000
        const rounded = Math.round(value / place) * place
        const label = place === 10000 ? 'ZT' : 'HT'
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'round_k4_edge',
          prompt: `Grenzfall! Runde auf ${label}.`,
          rounding: { value, targetPlace: place, placeLabel: label, rounded },
          solution: `${fmtDE(value)} ≈ ${fmtDE(rounded)}`,
        }
      }
      const target = int(3, 8) * 100000
      return {
        k4BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'round_k4_reverse',
        prompt: `Welche kleinste und welche größte Zahl ergeben auf Hunderttausender (HT) gerundet ${fmtDE(target)}?`,
        statement: `Kleinste: ____________   ·   Größte: ____________`,
        solution: `Kleinste: ${fmtDE(target - 50000)}, Größte: ${fmtDE(target + 49999)}`,
      }
    }

    case 'groesser_kleiner_gleich': {
      if (level === 'AB_I') {
        const a = int(120, 890) * 1000 + int(10, 99) * 10
        const delta = index % 3 === 0 ? 0 : index % 2 === 0 ? 1000 : -1000
        const b = a + delta
        const symbol: '<' | '>' | '=' = a < b ? '<' : a > b ? '>' : '='
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'compare_1m',
          prompt: 'Setze <, > oder = ein.',
          compare: { left: fmtDE(a), right: fmtDE(b), symbol },
          solution: `${fmtDE(a)} ${symbol} ${fmtDE(b)}`,
        }
      }
      if (level === 'AB_II') {
        const ht = int(2, 7)
        const zt = int(1, 8)
        const h = int(1, 9)
        const lv = ht * 100000 + zt * 10000 + h * 100
        const rv = index % 2 === 0 ? lv : ht * 100000 + zt * 10000 + h * 10
        const symbol: '<' | '>' | '=' = lv < rv ? '<' : lv > rv ? '>' : '='
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'compare_expanded_1m',
          prompt: 'Erst zusammenfassen, dann vergleichen.',
          compare: { left: `${fmtDE(ht * 100000)} + ${fmtDE(zt * 10000)} + ${h * 100}`, right: fmtDE(rv), symbol },
          solution: `${fmtDE(lv)} ${symbol} ${fmtDE(rv)}`,
        }
      }
      const prefix = int(32, 75)
      const digit = int(4, 7)
      return {
        k4BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'compare_missing_digit_1m',
        prompt: `Welche Ziffern passen in das Kästchen? ${prefix}□.400 > ${prefix}${digit}.400`,
        statement: `Passende Ziffern: ___________________________`,
        solution: Array.from({ length: 9 - digit }, (_, k) => digit + 1 + k).join(', '),
      }
    }

    case 'schriftlich_addition': {
      const a = int(14, 48) * 1000 + int(125, 875)
      const b = int(12, 45) * 1000 + int(135, 865)
      const sum = a + b
      if (level === 'AB_I' || level === 'AB_II') {
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: level === 'AB_I' ? 'add_5d_basic' : 'add_5d_carry',
          prompt: level === 'AB_I' ? 'Addiere schriftlich.' : 'Addiere schriftlich (mehrfacher Übertrag).',
          writtenAddSub: { op: '+', a, b, result: sum },
          solution: `${fmtDE(a)} + ${fmtDE(b)} = ${fmtDE(sum)}`,
        }
      }
      const wrong = sum - 1000
      return {
        k4BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'add_5d_error',
        prompt: `Fehlersuche: Sara rechnet ${fmtDE(a)} + ${fmtDE(b)} = ${fmtDE(wrong)}. Finde den Fehler an der Tausenderstelle und rechne richtig.`,
        writtenAddSub: { op: '+', a, b, result: sum },
        statement: `Fehler: ______________________________________________________`,
        solution: `Richtig: ${fmtDE(sum)}. Sara hat den Übertrag 1 aus der Hunderterstelle in die Tausenderstelle vergessen.`,
      }
    }

    case 'schriftlich_subtraktion': {
      const a = level === 'AB_II' ? int(5, 8) * 10000 + int(1, 3) * 100 + int(2, 6) : int(52, 89) * 1000 + int(240, 890)
      const b = int(14, 38) * 1000 + int(455, 875)
      const diff = a - b
      if (level === 'AB_I' || level === 'AB_II') {
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: level === 'AB_I' ? 'sub_5d_basic' : 'sub_5d_zeros',
          prompt: level === 'AB_I' ? 'Subtrahiere schriftlich.' : 'Subtrahiere schriftlich über Nullstellen.',
          writtenAddSub: { op: '-', a, b, result: diff },
          solution: `${fmtDE(a)} − ${fmtDE(b)} = ${fmtDE(diff)}`,
        }
      }
      return {
        k4BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'sub_5d_probe',
        prompt: `Subtrahiere schriftlich und überprüfe dein Ergebnis mit der schriftlichen Umkehraufgabe (Probe).`,
        writtenAddSub: { op: '-', a, b, result: diff },
        statement: `Probe (Plus): ____________ + ____________ = ____________`,
        solution: `${fmtDE(a)} − ${fmtDE(b)} = ${fmtDE(diff)} (Probe: ${fmtDE(diff)} + ${fmtDE(b)} = ${fmtDE(a)})`,
      }
    }

    case 'ueberschlag_kontrolle': {
      const isAdd = index % 2 === 0
      const a = isAdd ? int(21, 55) * 1000 + int(120, 880) : int(58, 89) * 1000 + int(120, 880)
      const b = int(14, 35) * 1000 + int(120, 880)
      const roundA = Math.round(a / 1000) * 1000
      const roundB = Math.round(b / 1000) * 1000
      const est = isAdd ? roundA + roundB : roundA - roundB
      const exact = isAdd ? a + b : a - b
      const op: '+' | '-' = isAdd ? '+' : '-'
      const sym = isAdd ? '+' : '−'
      if (level === 'AB_I') {
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'est_1m',
          prompt: 'Runde auf Tausender und überschlage.',
          estimate: { a, b, op, roundA, roundB, estimateVal: est, exactVal: exact },
          solution: `Ü: ${fmtDE(roundA)} ${sym} ${fmtDE(roundB)} = ${fmtDE(est)}`,
        }
      }
      if (level === 'AB_II') {
        const claimed = index % 2 === 0 ? exact + 10000 : exact
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'est_check_1m',
          prompt: `Kann ${fmtDE(a)} ${sym} ${fmtDE(b)} = ${fmtDE(claimed)} stimmen? Prüfe mit Überschlag.`,
          estimate: { a, b, op, roundA, roundB, estimateVal: est, exactVal: exact, claimed },
          solution: `Ü: ${fmtDE(est)} → ${claimed === exact ? 'Ja, passt' : `Nein, weicht um ~10.000 ab (genau: ${fmtDE(exact)})`}.`,
        }
      }
      return {
        k4BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'est_choose_1m',
        prompt: `Welches Ergebnis passt zu ${fmtDE(a)} ${sym} ${fmtDE(b)}? Begründe per Überschlag:  ${fmtDE(exact - 10000)}  ·  ${fmtDE(exact)}  ·  ${fmtDE(exact + 10000)}`,
        estimate: { a, b, op, roundA, roundB, estimateVal: est, exactVal: exact },
        statement: `Überschlag: ________________________   ·   Richtig: ____________`,
        solution: `Ü: ${fmtDE(roundA)} ${sym} ${fmtDE(roundB)} = ${fmtDE(est)} → ${fmtDE(exact)}`,
      }
    }

    case 'schriftlich_multiplikation': {
      if (level === 'AB_I') {
        const a = int(124, 865)
        const b = int(3, 8)
        const res = a * b
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'mult_1digit',
          prompt: 'Multipliziere schriftlich.',
          writtenMult: { a, b, result: res, partials: [res] },
          solution: `${a} · ${b} = ${fmtDE(res)}`,
        }
      }
      if (level === 'AB_II') {
        const a = int(125, 485)
        const bZ = int(2, 6)
        const bE = int(2, 8)
        const b = bZ * 10 + bE
        const res = a * b
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'mult_2digit',
          prompt: 'Multipliziere schriftlich (zweistelliger Faktor).',
          writtenMult: { a, b, result: res, partials: [a * bZ * 10, a * bE] },
          solution: `${a} · ${b} = ${fmtDE(a * bZ * 10)} + ${fmtDE(a * bE)} = ${fmtDE(res)}`,
        }
      }
      const a = int(214, 345)
      const b = 23
      const res = a * b
      const wrong = a * 2 + a * 3
      return {
        k4BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'mult_error_shift',
        prompt: `Fehlersuche: Tom rechnet ${a} · ${b} und erhält ${fmtDE(wrong)}, weil er die zweite Zeile nicht eingerückt hat. Rechne richtig und erkläre.`,
        writtenMult: { a, b, result: res, partials: [a * 20, a * 3] },
        statement: `Erklärung: ______________________________________________________`,
        solution: `Richtig: ${fmtDE(res)} (${fmtDE(a * 20)} + ${fmtDE(a * 3)}). Die 2 steht für 20 (Zehner), deshalb muss eine 0 angehängt / eingerückt werden.`,
      }
    }

    case 'schriftlich_division': {
      if (level === 'AB_I') {
        const d = mathPick(rng, [3, 4, 5, 6, 7])
        const q = int(214, 845)
        const dividend = q * d
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'div_clean',
          prompt: 'Dividiere schriftlich.',
          writtenDiv: { dividend, divisor: d, quotient: q, remainder: 0 },
          solution: `${fmtDE(dividend)} : ${d} = ${q}`,
        }
      }
      if (level === 'AB_II') {
        const d = mathPick(rng, [4, 5, 6, 7, 8])
        const hasZero = index % 2 === 0
        const q = hasZero ? int(2, 8) * 100 + int(2, 9) : int(215, 745)
        const rem = hasZero ? 0 : int(1, d - 1)
        const dividend = q * d + rem
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: hasZero ? 'div_zero_in_quotient' : 'div_remainder',
          prompt: hasZero ? 'Achtung Null im Ergebnis! Dividiere schriftlich.' : 'Dividiere schriftlich (mit Rest).',
          writtenDiv: { dividend, divisor: d, quotient: q, remainder: rem },
          solution: rem > 0 ? `${fmtDE(dividend)} : ${d} = ${q} R ${rem}` : `${fmtDE(dividend)} : ${d} = ${q}`,
        }
      }
      const d = mathPick(rng, [4, 6, 7])
      const q = int(3, 8) * 100 + int(4, 9)
      const dividend = q * d
      const wrongQ = Number(String(q).replace('0', ''))
      return {
        k4BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'div_probe_error',
        prompt: `Fehlersuche: Hannah rechnet ${fmtDE(dividend)} : ${d} = ${wrongQ}. Überprüfe mit der Probe (Malaufgabe) und korrigiere.`,
        writtenDiv: { dividend, divisor: d, quotient: q, remainder: 0 },
        statement: `Probe: ______ · ${d} = ______   ·   Richtiges Ergebnis: ______`,
        solution: `Falsch (${wrongQ} · ${d} = ${wrongQ * d}). Richtig ist ${q} (Null an der Zehnerstelle nicht vergessen!).`,
      }
    }

    case 'kopfrechnen': {
      if (level === 'AB_I') {
        const mode = index % 4
        if (mode === 0) {
          const a = int(12, 48) * 1000
          const b = int(11, 35) * 1000
          return {
            k4BatchAPlan: true,
            plannedDemandLevel: level,
            kind: type,
            variant: 'k4_mental_add',
            prompt: 'Kopfrechnen mit Tausendern',
            drill: { expr: `${fmtDE(a)} + ${fmtDE(b)} = ____`, answer: fmtDE(a + b) },
            solution: fmtDE(a + b),
          }
        }
        if (mode === 1) {
          const a = int(45, 95) * 1000
          const b = int(12, 34) * 1000
          return {
            k4BatchAPlan: true,
            plannedDemandLevel: level,
            kind: type,
            variant: 'k4_mental_sub',
            prompt: 'Kopfrechnen mit Tausendern',
            drill: { expr: `${fmtDE(a)} − ${fmtDE(b)} = ____`, answer: fmtDE(a - b) },
            solution: fmtDE(a - b),
          }
        }
        if (mode === 2) {
          const a = int(12, 85)
          const f = mathPick(rng, [100, 1000])
          return {
            k4BatchAPlan: true,
            plannedDemandLevel: level,
            kind: type,
            variant: 'k4_mental_mult100',
            prompt: 'Mal 100 / Mal 1.000',
            drill: { expr: `${a} · ${fmtDE(f)} = ____`, answer: fmtDE(a * f) },
            solution: fmtDE(a * f),
          }
        }
        const a = int(12, 85)
        const f = mathPick(rng, [100, 1000])
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'k4_mental_div100',
          prompt: 'Geteilt durch 100 / 1.000',
          drill: { expr: `${fmtDE(a * f)} : ${fmtDE(f)} = ____`, answer: String(a) },
          solution: String(a),
        }
      }
      if (level === 'AB_II') {
        const target = 100000
        const given = int(25, 78) * 1000
        const miss = target - given
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'k4_mental_comp100k',
          prompt: 'Ergänze auf 100.000.',
          drill: { expr: `${fmtDE(given)} + ____ = 100.000`, answer: fmtDE(miss) },
          solution: fmtDE(miss),
        }
      }
      const start = int(15, 45) * 1000
      const res = (start + 25000) * 2
      return {
        k4BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'k4_mental_chain',
        prompt: `Rechenkette: Starte bei ${fmtDE(start)} → (+ 25.000) → (· 2) → (− 10.000). Wie lautet die Zielzahl?`,
        statement: `${fmtDE(start)} → __________ → __________ → Zielzahl: __________`,
        solution: `${fmtDE(start)} → ${fmtDE(start + 25000)} → ${fmtDE(res)} → ${fmtDE(res - 10000)}`,
      }
    }

    case 'zahlenraetsel': {
      if (level === 'AB_I') {
        const x = int(12, 45) * 1000
        const add = int(15, 35) * 1000
        const target = x + add
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'riddle_k4_1step',
          prompt: `Ich denke mir eine Zahl. Addiere ich ${fmtDE(add)}, erhalte ich ${fmtDE(target)}. Wie heißt meine Zahl?`,
          statement: `Rechnung: __________________________   ·   Zahl: __________`,
          solution: `${fmtDE(target)} − ${fmtDE(add)} = ${fmtDE(x)}`,
        }
      }
      if (level === 'AB_II') {
        const x = int(12, 40) * 1000
        const mult = mathPick(rng, [3, 4, 5])
        const sub = 15000
        const target = x * mult - sub
        return {
          k4BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'riddle_k4_2step',
          prompt: `Multipliziere ich meine Zahl mit ${mult} und ziehe dann ${fmtDE(sub)} ab, erhalte ich ${fmtDE(target)}. Wie heißt meine Zahl?`,
          statement: `Rückwärts rechnen: __________________________   ·   Zahl: __________`,
          solution: `(${fmtDE(target)} + ${fmtDE(sub)}) : ${mult} = ${fmtDE(x)}`,
        }
      }
      const x = int(20, 60) * 1000
      return {
        k4BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'riddle_k4_knobel',
        prompt: `Knobelrätsel: Die Hälfte meiner Zahl ist um ${fmtDE(x / 4)} größer als ein Viertel meiner Zahl. Wie heißt meine Zahl? Prüfe mit Rechnung.`,
        statement: `Zahl: __________   ·   Probe: ______________________________________`,
        solution: `Zahl: ${fmtDE(x)} (Hälfte ${fmtDE(x / 2)} − Viertel ${fmtDE(x / 4)} = ${fmtDE(x / 4)}).`,
      }
    }
  }
}

const K4_BATCH_A_META: Record<K4BatchAType, { title: string; instruction: string }> = {
  stellenwert_million: { title: 'Stellenwerttafel (M bis E)', instruction: 'Lies große Zahlen aus der Stellenwerttafel ab oder trage sie ein.' },
  runden: { title: 'Zahlen runden bis 1.000.000', instruction: 'Runde die Zahlen sicher auf die angegebene Stelle (T, ZT oder HT).' },
  groesser_kleiner_gleich: { title: 'Zahlen vergleichen (<, >, =) bis 1.000.000', instruction: 'Vergleiche die großen Zahlen und setze <, > oder = ein.' },
  schriftlich_addition: { title: 'Schriftliche Addition bis 1.000.000', instruction: 'Addiere schriftlich im Stellenwertraster.' },
  schriftlich_subtraktion: { title: 'Schriftliche Subtraktion bis 1.000.000', instruction: 'Subtrahiere schriftlich im Stellenwertraster.' },
  ueberschlag_kontrolle: { title: 'Überschlagsrechnung & Kontrolle (ZR 1.000.000)', instruction: 'Runde auf Tausender, überschlage und kontrolliere Ergebnisse.' },
  schriftlich_multiplikation: { title: 'Schriftliche Multiplikation (im Raster)', instruction: 'Multipliziere schriftlich und achte auf das richtige Einrücken.' },
  schriftlich_division: { title: 'Schriftliche Division (im Raster)', instruction: 'Dividiere schriftlich Schritt für Schritt. Achte auf Nullen und Reste.' },
  kopfrechnen: { title: 'Kopfrechnen bis 1.000.000', instruction: 'Rechne im Kopf mit Tausendern, Zehntausendern sowie 100 und 1.000.' },
  zahlenraetsel: { title: 'Zahlenrätsel (bis 1.000.000)', instruction: 'Löse die Zahlenrätsel durch geschicktes Rückwärtsrechnen.' },
}

export function buildK4BatchAPlan(
  type: K4BatchAType,
  levels: MathTaskDemandLevel[],
  seedOffset = 0
): K4BatchAItem[] {
  return levels.map((level, index) => buildK4BatchAItem(type, level, index, seedOffset))
}

export function generateK4BatchAPlan(
  type: K4BatchAType,
  levels: MathTaskDemandLevel[],
  seedOffset?: number
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seed = seedOffset ?? Math.floor(Math.random() * 17)
  const items = buildK4BatchAPlan(type, safeLevels, seed)
  return {
    id: 1,
    type,
    title: K4_BATCH_A_META[type].title,
    instruction: K4_BATCH_A_META[type].instruction,
    items,
    solutionItems: items.map(item => `${item.prefix} ${item.solution}`),
  }
}
