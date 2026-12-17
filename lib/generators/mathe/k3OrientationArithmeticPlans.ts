import { mathSeed, mathPick } from './mathSeed'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type { GeneratedTask } from '@/types/tools'

export type K3BatchAType =
  | 'stellenwert_hze_einzeln'
  | 'zahlwoerter_k3'
  | 'dienes_tausender'
  | 'nachbarzahlen_k3'
  | 'zahlenstrahl_1000'
  | 'runden_zehner_k3'
  | 'runden_hunderter_k3'
  | 'zahlen_vergleichen_k3'
  | 'zahlen_ordnen_k3'
  | 'halbschriftlich_addition_k3'
  | 'halbschriftlich_subtraktion_k3'
  | 'kopfrechnen_k3'
  | 'zahlenmauern_k3'

export const K3_BATCH_A_TYPES: readonly K3BatchAType[] = [
  'stellenwert_hze_einzeln',
  'zahlwoerter_k3',
  'dienes_tausender',
  'nachbarzahlen_k3',
  'zahlenstrahl_1000',
  'runden_zehner_k3',
  'runden_hunderter_k3',
  'zahlen_vergleichen_k3',
  'zahlen_ordnen_k3',
  'halbschriftlich_addition_k3',
  'halbschriftlich_subtraktion_k3',
  'kopfrechnen_k3',
  'zahlenmauern_k3',
] as const

export interface K3BatchAItem {
  k3BatchAPlan: true
  prefix: string
  plannedDemandLevel: MathTaskDemandLevel
  kind: K3BatchAType
  variant: string
  prompt: string
  /** Optional HZE table data */
  hze?: { h: number; z: number; e: number; number: number; hideNumber?: boolean; hideHze?: boolean; unbundled?: string }
  /** Optional word <-> number */
  wordTask?: { direction: 'word_to_num' | 'num_to_word'; given: string; answer: string }
  /** Optional Dienes blocks */
  dienes?: { h: number; z: number; e: number; number: number; compareRight?: { h: number; z: number; e: number; number: number } }
  /** Optional neighbor numbers */
  neighbors?: {
    mode: 'vn' | 'nz' | 'nh'
    center: number
    left: number
    right: number
  }
  /** Optional number line 0..1000 */
  numberLine?: {
    min: number
    max: number
    step: number
    markers: { label: string; value: number }[]
  }
  /** Optional rounding */
  rounding?: { value: number; targetPlace: 10 | 100; rounded: number }
  /** Optional comparison */
  compare?: { left: string; right: string; symbol: '<' | '>' | '=' }
  /** Optional ordering */
  order?: { numbers: number[]; direction: 'asc' | 'desc'; sorted: number[] }
  /** Optional semi-written arithmetic */
  semiWritten?: {
    a: number
    b: number
    op: '+' | '-'
    result: number
    steps: string[]
    strategyLabel: string
  }
  /** Optional mental math drill */
  mental?: {
    expr: string
    answer: string
    lines?: { expr: string; answer: string }[]
  }
  /** Optional 3-row number wall (bottom 3 -> mid 2 -> top 1) */
  wall?: {
    rows: (number | null)[][]
    solutionRows: number[][]
  }
  /** Optional reasoning / error-finding / puzzle text */
  statement?: string
  answerLine?: string
  solution: string
}

export function isK3BatchAType(type: string): type is K3BatchAType {
  return (K3_BATCH_A_TYPES as readonly string[]).includes(type)
}

const ONES_WORDS = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun']
const TEENS_WORDS = ['zehn', 'elf', 'zwölf', 'dreizehn', 'vierzehn', 'fünfzehn', 'sechzehn', 'siebzehn', 'achtzehn', 'neunzehn']
const TENS_WORDS = ['', 'zehn', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig']

export function numberToGermanWord(n: number): string {
  if (n === 0) return 'null'
  if (n === 1000) return 'eintausend'
  const h = Math.floor(n / 100)
  const rest = n % 100
  const hPart = h > 0 ? `${ONES_WORDS[h]}hundert` : ''
  if (rest === 0) return hPart
  if (rest === 1) return `${hPart}eins`
  if (rest < 10) return `${hPart}${ONES_WORDS[rest]}`
  if (rest < 20) return `${hPart}${TEENS_WORDS[rest - 10]}`
  const z = Math.floor(rest / 10)
  const e = rest % 10
  if (e === 0) return `${hPart}${TENS_WORDS[z]}`
  return `${hPart}${ONES_WORDS[e]}und${TENS_WORDS[z]}`
}

function roundToPlace(n: number, place: 10 | 100): number {
  return Math.round(n / place) * place
}

export function buildK3BatchAItem(
  type: K3BatchAType,
  level: MathTaskDemandLevel,
  index: number,
  seedOffset = 0
): K3BatchAItem {
  const raw = buildK3BatchAItemCore(type, level, index, seedOffset)
  return { ...raw, prefix: `${String.fromCharCode(97 + (index % 26))})` }
}

function buildK3BatchAItemCore(
  type: K3BatchAType,
  level: MathTaskDemandLevel,
  index: number,
  seedOffset = 0
): Omit<K3BatchAItem, 'prefix'> {
  const rng = mathSeed(`k3a|${type}|${level}|${index}|${seedOffset}`)
  const int = (min: number, max: number) => min + Math.floor(rng() * (max - min + 1))

  switch (type) {
    case 'stellenwert_hze_einzeln': {
      if (level === 'AB_I') {
        const h = 1 + ((index + int(0, 7)) % 9)
        const z = int(1, 9)
        const e = int(1, 9)
        const num = h * 100 + z * 10 + e
        const hideNumber = index % 2 === 0
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: hideNumber ? 'table_to_num' : 'num_to_table',
          prompt: hideNumber ? 'Lies aus der Stellenwerttafel ab.' : 'Trage in die Stellenwerttafel ein.',
          hze: { h, z, e, number: num, hideNumber, hideHze: !hideNumber },
          solution: hideNumber ? `${num} (${h * 100} + ${z * 10} + ${e})` : `${h} H, ${z} Z, ${e} E`,
        }
      }
      if (level === 'AB_II') {
        const mode = index % 2
        if (mode === 0) {
          // Zero placeholder trap: e.g. 5 H, 0 Z, 7 E = 507
          const h = int(2, 9)
          const e = int(1, 9)
          const num = h * 100 + e
          return {
            k3BatchAPlan: true,
            plannedDemandLevel: level,
            kind: type,
            variant: 'zero_placeholder',
            prompt: 'Achtung Nullstelle! Schreibe die Zahl.',
            hze: { h, z: 0, e, number: num, hideNumber: true },
            solution: `${num} (${h} H, 0 Z, ${e} E)`,
          }
        }
        // Unbundled regrouping: e.g. 4 H + 13 Z + 5 E = 535
        const h = int(1, 7)
        const extraZ = int(11, 18)
        const e = int(1, 9)
        const num = h * 100 + extraZ * 10 + e
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'unbundled_hze',
          prompt: 'Bündle richtig und schreibe die Zahl.',
          hze: {
            h: Math.floor(num / 100),
            z: Math.floor((num % 100) / 10),
            e: num % 10,
            number: num,
            hideNumber: true,
            unbundled: `${h} H + ${extraZ} Z + ${e} E`,
          },
          solution: `${num} (${Math.floor(num / 100)} H, ${Math.floor((num % 100) / 10)} Z, ${num % 10} E)`,
        }
      }
      // AB III: Digit cards puzzle
      const d1 = int(1, 3)
      const d2 = d1 + int(2, 3)
      const d3 = Math.min(9, d2 + int(1, 3))
      const largest = d3 * 100 + d2 * 10 + d1
      const smallest = d1 * 100 + d2 * 10 + d3
      return {
        k3BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'digit_cards_puzzle',
        prompt: `Ziffernkarten [${d1}] [${d2}] [${d3}]: Bilde die größte und die kleinste dreistellige Zahl. Berechne den Unterschied.`,
        statement: `Größte Zahl: ______   ·   Kleinste Zahl: ______   ·   Unterschied: ______`,
        solution: `Größte: ${largest}, Kleinste: ${smallest}, Unterschied: ${largest - smallest}`,
      }
    }

    case 'zahlwoerter_k3': {
      if (level === 'AB_I') {
        const h = int(1, 9)
        const z = int(2, 9)
        const e = int(1, 9)
        const num = h * 100 + z * 10 + e
        const word = numberToGermanWord(num)
        const toNum = index % 2 === 0
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: toNum ? 'word_to_num' : 'num_to_word',
          prompt: toNum ? 'Schreibe als Zahl.' : 'Schreibe als Zahlwort.',
          wordTask: toNum
            ? { direction: 'word_to_num', given: word, answer: String(num) }
            : { direction: 'num_to_word', given: String(num), answer: word },
          solution: toNum ? String(num) : word,
        }
      }
      if (level === 'AB_II') {
        // Zahlendreher or zero tens
        const h = int(2, 9)
        const z = index % 2 === 0 ? 0 : int(2, 8)
        const e = z === 0 ? int(1, 9) : ((z + int(1, 5)) % 9) + 1
        const num = h * 100 + z * 10 + e
        const word = numberToGermanWord(num)
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'tricky_word',
          prompt: 'Genau lesen! Schreibe als Zahl und prüfe H, Z, E.',
          wordTask: { direction: 'word_to_num', given: word, answer: String(num) },
          solution: `${num} (${h} H, ${z} Z, ${e} E)`,
        }
      }
      // AB III: Error finding (Zahlendreher)
      const h = int(2, 8)
      const z = int(2, 7)
      const e = z + 2
      const correct = h * 100 + z * 10 + e
      const wrong = h * 100 + e * 10 + z
      const word = numberToGermanWord(correct)
      return {
        k3BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'word_error',
        prompt: `Fehlersuche: Ben schreibt für „${word}“ die Zahl ${wrong}. Erkläre seinen Fehler und korrigiere.`,
        statement: `Richtige Zahl: ______   ·   Fehler: ____________________________________`,
        solution: `Richtig ist ${correct}. Ben hat Zehner (${z}) und Einer (${e}) vertauscht.`,
      }
    }

    case 'dienes_tausender': {
      if (level === 'AB_I') {
        const h = int(1, 6)
        const z = int(1, 7)
        const e = int(1, 8)
        const num = h * 100 + z * 10 + e
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'read_dienes',
          prompt: 'Welche Zahl ist gelegt?',
          dienes: { h, z, e, number: num },
          solution: `${num} (${h} H, ${z} Z, ${e} E)`,
        }
      }
      if (level === 'AB_II') {
        const h = int(2, 7)
        const z = index % 2 === 0 ? 0 : int(2, 6)
        const e = index % 2 === 0 ? int(3, 9) : 0
        const num = h * 100 + z * 10 + e
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'dienes_zero_place',
          prompt: 'Welche Zahl zeigen die Würfel? Achte auf fehlende Stellen!',
          dienes: { h, z, e, number: num },
          solution: `${num} (${h} H, ${z} Z, ${e} E)`,
        }
      }
      const h1 = int(2, 5)
      const z1 = int(2, 6)
      const e1 = int(1, 8)
      const n1 = h1 * 100 + z1 * 10 + e1
      const target = (h1 + 1) * 100
      const diff = target - n1
      return {
        k3BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'dienes_complement',
        prompt: `Ergänze das gelegte Material bis zum nächsten Hunderter (${target}). Wie viele Zehner und Einer fehlen?`,
        dienes: { h: h1, z: z1, e: e1, number: n1 },
        statement: `Gelegte Zahl: ______   ·   Bis ${target} fehlen: ______ (${Math.floor(diff / 10)} Z, ${diff % 10} E)`,
        solution: `Gelegt: ${n1}. Es fehlen ${diff} (${Math.floor(diff / 10)} Z und ${diff % 10} E).`,
      }
    }

    case 'nachbarzahlen_k3': {
      if (level === 'AB_I') {
        const center = int(125, 885)
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'vn',
          prompt: 'Vorgänger und Nachfolger',
          neighbors: { mode: 'vn', center, left: center - 1, right: center + 1 },
          solution: `${center - 1} · ${center} · ${center + 1}`,
        }
      }
      if (level === 'AB_II') {
        const useNh = index % 2 === 1
        if (useNh) {
          const h = int(1, 8)
          const center = h * 100 + int(12, 88)
          return {
            k3BatchAPlan: true,
            plannedDemandLevel: level,
            kind: type,
            variant: 'nh',
            prompt: 'Nachbarhunderter bestimmen',
            neighbors: { mode: 'nh', center, left: h * 100, right: (h + 1) * 100 },
            solution: `${h * 100} < ${center} < ${(h + 1) * 100}`,
          }
        }
        const z = int(12, 88)
        const center = z * 10 + int(1, 9)
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'nz',
          prompt: 'Nachbarzehner bestimmen',
          neighbors: { mode: 'nz', center, left: z * 10, right: (z + 1) * 10 },
          solution: `${z * 10} < ${center} < ${(z + 1) * 10}`,
        }
      }
      // AB III: Century boundary & riddle
      const boundary = mathPick(rng, [200, 300, 400, 500, 600, 700, 800, 900])
      const e = int(3, 8)
      const nzLow = boundary - 10
      const target = nzLow + e
      return {
        k3BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'neighbor_riddle',
        prompt: `Zahlenrätsel: Meine Nachbarzehner sind ${nzLow} und ${boundary}. Meine Einerziffer ist ${e}. Wie heiße ich und welches sind meine Nachbarhunderter?`,
        statement: `Gesuchte Zahl: ______   ·   Nachbarhunderter: ______ und ______`,
        solution: `Zahl: ${target}, Nachbarhunderter: ${boundary - 100} und ${boundary}`,
      }
    }

    case 'zahlenstrahl_1000': {
      if (level === 'AB_I') {
        const min = 0
        const max = 1000
        const a = int(1, 2) * 100 + 50
        const b = int(4, 6) * 100
        const c = int(7, 9) * 100 + 50
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'full_1000',
          prompt: 'Lies die markierten Zahlen am Zahlenstrahl bis 1.000 ab.',
          numberLine: {
            min,
            max,
            step: 100,
            markers: [
              { label: 'A', value: a },
              { label: 'B', value: b },
              { label: 'C', value: c },
            ],
          },
          solution: `A = ${a}, B = ${b}, C = ${c}`,
        }
      }
      if (level === 'AB_II') {
        const startH = int(2, 7) * 100
        const min = startH
        const max = startH + 100
        const a = min + int(1, 2) * 10 + 5
        const b = min + int(4, 6) * 10
        const c = min + int(7, 9) * 10 + 5
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'zoom_100',
          prompt: `Ausschnitt von ${min} bis ${max}: Lies A, B und C genau ab.`,
          numberLine: {
            min,
            max,
            step: 10,
            markers: [
              { label: 'A', value: a },
              { label: 'B', value: b },
              { label: 'C', value: c },
            ],
          },
          solution: `A = ${a}, B = ${b}, C = ${c}`,
        }
      }
      const startH = int(1, 6) * 100
      const min = startH
      const max = startH + 200
      const mid = startH + 100
      const q1 = startH + 50
      const q3 = startH + 150
      return {
        k3BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'midpoint_reasoning',
        prompt: `Welche Zahl liegt genau in der Mitte zwischen ${min} und ${max}? Bestimme auch A und C.`,
        numberLine: {
          min,
          max,
          step: 50,
          markers: [
            { label: 'A', value: q1 },
            { label: 'Mitte', value: mid },
            { label: 'C', value: q3 },
          ],
        },
        solution: `A = ${q1}, Mitte = ${mid}, C = ${q3}`,
      }
    }

    case 'runden_zehner_k3': {
      if (level === 'AB_I') {
        const z = int(12, 88)
        const e = mathPick(rng, [1, 2, 3, 4, 6, 7, 8, 9])
        const value = z * 10 + e
        const rounded = roundToPlace(value, 10)
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'round_z',
          prompt: 'Runde auf volle Zehner.',
          rounding: { value, targetPlace: 10, rounded },
          solution: `${value} ≈ ${rounded}`,
        }
      }
      if (level === 'AB_II') {
        // Boundary 5 or century jump like 396 -> 400
        const value = index % 2 === 0 ? int(15, 88) * 10 + 5 : int(2, 8) * 100 + 90 + int(5, 9)
        const rounded = roundToPlace(value, 10)
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'round_z_edge',
          prompt: 'Achtung Grenzfall! Runde auf Zehner.',
          rounding: { value, targetPlace: 10, rounded },
          solution: `${value} ≈ ${rounded}`,
        }
      }
      const target = int(24, 78) * 10
      return {
        k3BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'round_z_reverse',
        prompt: `Welche kleinste und welche größte Zahl ergeben auf Zehner gerundet ${target}?`,
        statement: `Kleinste Zahl: ______   ·   Größte Zahl: ______`,
        solution: `Kleinste: ${target - 5}, Größte: ${target + 4}`,
      }
    }

    case 'runden_hunderter_k3': {
      if (level === 'AB_I') {
        const h = int(1, 8)
        const rest = mathPick(rng, [14, 23, 38, 42, 61, 74, 83, 91])
        const value = h * 100 + rest
        const rounded = roundToPlace(value, 100)
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'round_h',
          prompt: 'Runde auf volle Hunderter.',
          rounding: { value, targetPlace: 100, rounded },
          solution: `${value} ≈ ${rounded}`,
        }
      }
      if (level === 'AB_II') {
        const value = index % 2 === 0 ? int(1, 8) * 100 + 50 : 900 + int(52, 89)
        const rounded = roundToPlace(value, 100)
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'round_h_edge',
          prompt: 'Grenzfall! Runde auf Hunderter.',
          rounding: { value, targetPlace: 100, rounded },
          solution: `${value} ≈ ${rounded}`,
        }
      }
      const target = int(3, 8) * 100
      return {
        k3BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'round_h_reverse',
        prompt: `Welche kleinste und welche größte Zahl ergeben auf Hunderter gerundet ${target}?`,
        statement: `Kleinste Zahl: ______   ·   Größte Zahl: ______`,
        solution: `Kleinste: ${target - 50}, Größte: ${target + 49}`,
      }
    }

    case 'zahlen_vergleichen_k3': {
      if (level === 'AB_I') {
        const a = int(120, 960)
        const delta = index % 3 === 0 ? 0 : index % 2 === 0 ? int(5, 80) : -int(5, 80)
        const b = Math.max(100, Math.min(999, a + delta))
        const symbol: '<' | '>' | '=' = a < b ? '<' : a > b ? '>' : '='
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'direct_compare',
          prompt: 'Setze <, > oder = ein.',
          compare: { left: String(a), right: String(b), symbol },
          solution: `${a} ${symbol} ${b}`,
        }
      }
      if (level === 'AB_II') {
        const h = int(2, 8)
        const z = int(1, 8)
        const e = int(1, 9)
        const val = h * 100 + z * 10 + e
        const rhs = index % 3 === 0 ? val : h * 100 + e * 10 + z
        const symbol: '<' | '>' | '=' = val < rhs ? '<' : val > rhs ? '>' : '='
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'term_compare',
          prompt: 'Erst ausrechnen, dann vergleichen.',
          compare: { left: `${h * 100} + ${z * 10} + ${e}`, right: String(rhs), symbol },
          solution: `${val} ${symbol} ${rhs}`,
        }
      }
      const h = int(3, 8)
      const z = int(4, 7)
      const e = int(2, 8)
      return {
        k3BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'missing_digit_compare',
        prompt: `Welche Ziffern passen in die Lücke, damit die Aussage stimmt? ${h}□${e} > ${h}${z}${e}`,
        statement: `Passende Ziffern: ___________________________`,
        solution: Array.from({ length: 9 - z }, (_, k) => z + 1 + k).join(', '),
      }
    }

    case 'zahlen_ordnen_k3': {
      if (level === 'AB_I') {
        const nums = Array.from({ length: 4 }, (_, k) => int(120 + k * 210, 290 + k * 210))
        // deterministic shuffle
        const shuffled = [nums[2], nums[0], nums[3], nums[1]]
        const asc = index % 2 === 0
        const sorted = [...shuffled].sort((x, y) => (asc ? x - y : y - x))
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: asc ? 'order_asc' : 'order_desc',
          prompt: asc ? 'Ordne der Größe nach (kleinste zuerst).' : 'Ordne der Größe nach (größte zuerst).',
          order: { numbers: shuffled, direction: asc ? 'asc' : 'desc', sorted },
          solution: sorted.join(asc ? ' < ' : ' > '),
        }
      }
      if (level === 'AB_II') {
        // Similar digits trap
        const a = int(2, 5)
        const b = a + int(2, 4)
        const set = [a * 100 + b, a * 100 + b * 10, b * 100 + a, b * 100 + a * 10, a * 100 + b * 10 + a]
        const shuffled = [set[3], set[0], set[4], set[1], set[2]]
        const sorted = [...shuffled].sort((x, y) => x - y)
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'order_similar_digits',
          prompt: 'Genau auf die Stellen achten! Ordne von klein nach groß.',
          order: { numbers: shuffled, direction: 'asc', sorted },
          solution: sorted.join(' < '),
        }
      }
      const low = int(3, 6) * 100 + 40
      const high = low + 30
      const wrongList = [low - 20, high + 10, low + 15, high + 40]
      const fixed = [...wrongList].sort((x, y) => x - y)
      return {
        k3BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'order_error',
        prompt: `Fehlersuche: Mia ordnet ${wrongList.join(' < ')}. Welche Zahl steht falsch? Ordne richtig.`,
        statement: `Richtige Reihenfolge: ______ < ______ < ______ < ______`,
        solution: `${fixed.join(' < ')} (${high + 10} und ${low + 15} waren vertauscht)`,
      }
    }

    case 'halbschriftlich_addition_k3': {
      if (level === 'AB_I') {
        // Clean without double carry
        const h1 = int(2, 5)
        const h2 = int(1, 8 - h1)
        const z1 = int(1, 4)
        const z2 = int(1, 5)
        const e1 = int(1, 4)
        const e2 = int(1, 5)
        const a = h1 * 100 + z1 * 10 + e1
        const b = h2 * 100 + z2 * 10 + e2
        const res = a + b
        const s1 = a + h2 * 100
        const s2 = s1 + z2 * 10
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'step_add',
          prompt: 'Rechne halbschriftlich in Schritten.',
          semiWritten: {
            a,
            b,
            op: '+',
            result: res,
            strategyLabel: 'Schrittweise',
            steps: [`${a} + ${h2 * 100} = ${s1}`, `${s1} + ${z2 * 10} = ${s2}`, `${s2} + ${e2} = ${res}`],
          },
          solution: `${a} + ${b} = ${res}`,
        }
      }
      if (level === 'AB_II') {
        // With carry over tens & hundreds
        const h1 = int(2, 5)
        const h2 = int(1, 3)
        const z1 = int(5, 8)
        const z2 = int(5, 8)
        const e1 = int(6, 9)
        const e2 = int(5, 8)
        const a = h1 * 100 + z1 * 10 + e1
        const b = h2 * 100 + z2 * 10 + e2
        const res = a + b
        const s1 = a + h2 * 100
        const s2 = s1 + z2 * 10
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'step_add_carry',
          prompt: 'Rechne halbschriftlich mit Übergang.',
          semiWritten: {
            a,
            b,
            op: '+',
            result: res,
            strategyLabel: 'Mit Übergang',
            steps: [`${a} + ${h2 * 100} = ${s1}`, `${s1} + ${z2 * 10} = ${s2}`, `${s2} + ${e2} = ${res}`],
          },
          solution: `${a} + ${b} = ${res}`,
        }
      }
      // AB III: Smart helper strategy (+ 199 = + 200 - 1)
      const a = int(325, 645)
      const helperH = mathPick(rng, [200, 300])
      const delta = mathPick(rng, [1, 2])
      const b = helperH - delta
      const res = a + b
      return {
        k3BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'helper_add',
        prompt: `Rechentrick (Hilfsaufgabe): Rechne ${a} + ${b} geschickt über ${helperH} und erkläre deinen Weg.`,
        semiWritten: {
          a,
          b,
          op: '+',
          result: res,
          strategyLabel: 'Hilfsaufgabe',
          steps: [`${a} + ${helperH} = ${a + helperH}`, `${a + helperH} − ${delta} = ${res}`],
        },
        solution: `${a} + ${helperH} = ${a + helperH}, dann − ${delta} = ${res}`,
      }
    }

    case 'halbschriftlich_subtraktion_k3': {
      if (level === 'AB_I') {
        const h1 = int(5, 9)
        const h2 = int(1, 3)
        const z1 = int(5, 9)
        const z2 = int(1, 4)
        const e1 = int(5, 9)
        const e2 = int(1, 4)
        const a = h1 * 100 + z1 * 10 + e1
        const b = h2 * 100 + z2 * 10 + e2
        const res = a - b
        const s1 = a - h2 * 100
        const s2 = s1 - z2 * 10
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'step_sub',
          prompt: 'Rechne halbschriftlich in Schritten.',
          semiWritten: {
            a,
            b,
            op: '-',
            result: res,
            strategyLabel: 'Schrittweise',
            steps: [`${a} − ${h2 * 100} = ${s1}`, `${s1} − ${z2 * 10} = ${s2}`, `${s2} − ${e2} = ${res}`],
          },
          solution: `${a} − ${b} = ${res}`,
        }
      }
      if (level === 'AB_II') {
        const h1 = int(6, 9)
        const h2 = int(2, 4)
        const z1 = int(1, 4)
        const z2 = int(5, 8)
        const e1 = int(1, 4)
        const e2 = int(6, 9)
        const a = h1 * 100 + z1 * 10 + e1
        const b = h2 * 100 + z2 * 10 + e2
        const res = a - b
        const s1 = a - h2 * 100
        const s2 = s1 - z2 * 10
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'step_sub_borrow',
          prompt: 'Rechne halbschriftlich über den Hunderter.',
          semiWritten: {
            a,
            b,
            op: '-',
            result: res,
            strategyLabel: 'Mit Übergang',
            steps: [`${a} − ${h2 * 100} = ${s1}`, `${s1} − ${z2 * 10} = ${s2}`, `${s2} − ${e2} = ${res}`],
          },
          solution: `${a} − ${b} = ${res}`,
        }
      }
      const a = int(520, 860)
      const helperH = mathPick(rng, [200, 300])
      const delta = mathPick(rng, [1, 2])
      const b = helperH - delta
      const res = a - b
      return {
        k3BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'helper_sub',
        prompt: `Rechentrick (Hilfsaufgabe): Rechne ${a} − ${b} geschickt über ${helperH}. Achtung: Warum musst du am Ende + ${delta} rechnen?`,
        semiWritten: {
          a,
          b,
          op: '-',
          result: res,
          strategyLabel: 'Hilfsaufgabe',
          steps: [`${a} − ${helperH} = ${a - helperH}`, `${a - helperH} + ${delta} = ${res}`],
        },
        solution: `${a} − ${helperH} = ${a - helperH}, dann + ${delta} = ${res} (weil ${delta} zu viel abgezogen wurde).`,
      }
    }

    case 'kopfrechnen_k3': {
      if (level === 'AB_I') {
        const isAdd = index % 2 === 0
        const a = int(22, 68) * 10
        const b = mathPick(rng, [100, 200, 300, 40, 50, 60, 70])
        const expr = isAdd ? `${a} + ${b} = ____` : `${Math.max(a, b + 120)} − ${b} = ____`
        const ans = isAdd ? a + b : Math.max(a, b + 120) - b
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'mental_drill',
          prompt: 'Kopfrechnen',
          mental: { expr, answer: String(ans) },
          solution: String(ans),
        }
      }
      if (level === 'AB_II') {
        const target = int(5, 9) * 100
        const given = target - int(12, 38) * 10
        const missing = target - given
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'mental_missing',
          prompt: 'Ergänze zum Hunderter.',
          mental: { expr: `${given} + ____ = ${target}`, answer: String(missing) },
          solution: `${given} + ${missing} = ${target}`,
        }
      }
      // AB III: Entdeckerpäckchen
      const baseA = int(24, 48) * 10
      const baseB = int(12, 24) * 10
      const lines = [0, 1, 2, 3].map(k => ({
        expr: `${baseA + k * 20} + ${baseB - k * 20} = ____`,
        answer: String(baseA + baseB),
      }))
      return {
        k3BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'mental_pattern',
        prompt: 'Entdeckerpäckchen: Rechne aus und erkläre, was dir auffällt.',
        mental: { expr: lines[0].expr, answer: lines[0].answer, lines },
        statement: `Beobachtung: __________________________________________________`,
        solution: `Alle Ergebnisse sind ${baseA + baseB} (1. Zahl +20, 2. Zahl −20: gegensinniges Verändern).`,
      }
    }

    case 'zahlenmauern_k3': {
      const b0 = int(8, 26) * 10
      const b1 = int(9, 25) * 10
      const b2 = int(7, 24) * 10
      const m0 = b0 + b1
      const m1 = b1 + b2
      const top = m0 + m1
      const solutionRows = [[top], [m0, m1], [b0, b1, b2]]
      if (level === 'AB_I') {
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'wall_bottom_up',
          prompt: 'Rechne die Zahlenmauer nach oben.',
          wall: { rows: [[null], [null, null], [b0, b1, b2]], solutionRows },
          solution: `Mitte: ${m0}, ${m1} · Spitze: ${top}`,
        }
      }
      if (level === 'AB_II') {
        return {
          k3BatchAPlan: true,
          plannedDemandLevel: level,
          kind: type,
          variant: 'wall_gaps',
          prompt: 'Finde die fehlenden Steine.',
          wall: { rows: [[top], [null, m1], [b0, null, null]], solutionRows },
          solution: `Grundsteine: ${b0}, ${b1}, ${b2} · Mitte: ${m0}, ${m1} · Spitze: ${top}`,
        }
      }
      return {
        k3BatchAPlan: true,
        plannedDemandLevel: level,
        kind: type,
        variant: 'wall_reasoning',
        prompt: `Fülle die Mauer aus. Um wie viel wächst der Deckstein, wenn der mittlere Grundstein (${b1}) um +10 größer wird?`,
        wall: { rows: [[null], [m0, null], [null, b1, b2]], solutionRows },
        statement: `Veränderung am Deckstein: ______   ·   Warum? ____________________________________`,
        solution: `Grundsteine: ${b0}, ${b1}, ${b2}; Spitze: ${top}. Der Deckstein wächst um +20, weil der Mittelstein zweimal gezählt wird.`,
      }
    }
  }
}

const K3_BATCH_A_META: Record<K3BatchAType, { title: string; instruction: string }> = {
  stellenwert_hze_einzeln: { title: 'Stellenwerttafel (H | Z | E)', instruction: 'Lies die Zahlen aus der Stellenwerttafel ab oder trage sie ein.' },
  zahlwoerter_k3: { title: 'Zahlwörter schreiben (bis 1.000)', instruction: 'Schreibe die Zahlwörter als Zahl oder die Zahlen als Wort.' },
  dienes_tausender: { title: 'Dienes-Material ablesen (H, Z, E)', instruction: 'Bestimme die gelegte Zahl aus Hundertern, Zehnern und Einern.' },
  nachbarzahlen_k3: { title: 'Nachbarzahlen (Vorgänger, Nachbarzehner, Nachbarhunderter)', instruction: 'Trage die passenden Nachbarzahlen ein.' },
  zahlenstrahl_1000: { title: 'Zahlenstrahl bis 1.000', instruction: 'Lies die markierten Zahlen am Zahlenstrahl genau ab.' },
  runden_zehner_k3: { title: 'Auf Zehner runden (bis 1.000)', instruction: 'Runde die Zahlen auf volle Zehner.' },
  runden_hunderter_k3: { title: 'Auf Hunderter runden (bis 1.000)', instruction: 'Runde die Zahlen auf volle Hunderter.' },
  zahlen_vergleichen_k3: { title: 'Zahlen vergleichen (<, >, =) bis 1.000', instruction: 'Vergleiche und setze das passende Zeichen <, > oder = ein.' },
  zahlen_ordnen_k3: { title: 'Zahlen ordnen bis 1.000', instruction: 'Ordne die Zahlen der Größe nach.' },
  halbschriftlich_addition_k3: { title: 'Halbschriftliche Addition (ZR 1.000)', instruction: 'Rechne halbschriftlich und notiere deine Rechenschritte.' },
  halbschriftlich_subtraktion_k3: { title: 'Halbschriftliche Subtraktion (ZR 1.000)', instruction: 'Rechne halbschriftlich und notiere deine Rechenschritte.' },
  kopfrechnen_k3: { title: 'Kopfrechnen mit Hundertern & Zehnern', instruction: 'Rechne im Kopf und ergänze die fehlenden Zahlen.' },
  zahlenmauern_k3: { title: 'Zahlenmauern (ZR 1.000)', instruction: 'Berechne die fehlenden Steine der Zahlenmauern.' },
}

export function buildK3BatchAPlan(
  type: K3BatchAType,
  levels: MathTaskDemandLevel[],
  seedOffset = 0
): K3BatchAItem[] {
  return levels.map((level, index) => buildK3BatchAItem(type, level, index, seedOffset))
}

export function generateK3BatchAPlan(
  type: K3BatchAType,
  levels: MathTaskDemandLevel[],
  seedOffset?: number
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seed = seedOffset ?? Math.floor(Math.random() * 17)
  const items = buildK3BatchAPlan(type, safeLevels, seed)
  return {
    id: 1,
    type,
    title: K3_BATCH_A_META[type].title,
    instruction: K3_BATCH_A_META[type].instruction,
    items,
    solutionItems: items.map(item => `${item.prefix} ${item.solution}`),
  }
}
