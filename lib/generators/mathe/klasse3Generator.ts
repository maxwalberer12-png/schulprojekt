import { DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT } from '@/lib/mathTaskCountPolicy'
/**
 * lib/generators/mathe/klasse3Generator.ts
 *
 * 100 % deterministische Generatoren für alle LehrplanPLUS Bayern Themen der 3. Klasse:
 *
 * 1. Zahlenraum bis 1.000: Stellenwerte (H-Z-E) & Zahlenstrahl
 * 2. Zahlenraum bis 1.000: Halbschriftliches Rechnen & Kopfrechnen
 * 3. Schriftliche Addition & Subtraktion (im Karopapier-Kästchenraster mit Übertrag)
 * 4. Zehner-Einmaleins: Halbschriftliche Multiplikation & Division
 * 5. Geometrie: Körpernetze, Würfelgebäude & Symmetrie
 * 6. Größen: Längen (mm, cm, m, km & Komma)
 * 7. Größen: Gewichte (g, kg, t) & Hohlmaße (ml, l) mit Waagen- & Messbecher-SVGs
 * 8. Größen: Zeitspannen, Zeitpunkt & Geld (schriftlich mit Komma)
 * 9. Daten & Zufall: Diagramme, Wahrscheinlichkeit (Kugeln) & Baumdiagramm
 */

import { GeneratedTask } from '@/types/tools'
import type { DiagrammItemData } from './grade34Generator'
import { generateZahlenmauern } from './zahlenmauerGenerator'
import { generateRechendreiecke } from './rechendreieckGenerator'
import { generateRechengeschichtenTask } from './rechengeschichtenGenerator'

// ═════════════════════════════════════════════════════════════════
// 1. KERN-FEATURE: SCHRIFTLICHES RECHNEN IM KÄSTCHENRASTER
// ═════════════════════════════════════════════════════════════════

export interface EntbuendelnData {
  // Spalten-Indizes der in num1 durchgestrichenen Ziffern (z. B. 0 für H, 1 für Z, 2 für E)
  struckDigits: number[]
  // Ziffern/Werte für die obere Entbündelungszeile (Reihe über dem Minuenden)
  topRow: (string | null)[]
}

export interface WrittenCalcGridItemData {
  prefix: string
  operation: '+' | '-'
  isMoney?: boolean
  unit?: string
  num1: number
  num2: number
  result: number
  // Digits formatted for columns [H, Z, E] or [Z, E, ',', z, e]
  num1Str: string
  num2Str: string
  resultStr: string
  // Überträge für die Übertragszeile (nur bei Addition; bei Subtraktion nach LehrplanPLUS Bayern leer [])
  carries: number[]
  // Bayerisches Abziehverfahren mit Entbündeln (Durchstreichen oben & neue Zahl darüber)
  entbuendeln?: EntbuendelnData
  // Für Kleckse / Fehlende Ziffern
  missingMask?: {
    num1Hidden?: number[] // indices in string to hide
    num2Hidden?: number[]
    resultHidden?: number[]
  }
  // Für Überschlagsrechnung
  ueberschlag?: {
    approx1: number
    approx2: number
    approxResult: number
  }
}

/**
 * Berechnet das bayerische Abziehverfahren mit Entbündeln nach LehrplanPLUS Bayern.
 * Das Verfahren subtrahiert stellenwertgerecht von rechts nach links.
 * Bei Unterlauf wird von der nächsthöheren Stelle (Z/H) entbündelt:
 * - Die dortige Ziffer wird durchgestrichen und um 1 verringert darüber notiert.
 * - Die aktuelle Stelle erhält 10 dazu (z.B. 4 -> 14).
 * - Unten über dem Rechenstrich gibt es KEINE Übertrags-Eins!
 */
export function calculateEntbuendelnGeneral(
  digits1: number[],
  digits2: number[]
): EntbuendelnData {
  const len = Math.max(digits1.length, digits2.length)
  const d1 = [...digits1]
  const d2 = [...digits2]
  while (d1.length < len) d1.unshift(0)
  while (d2.length < len) d2.unshift(0)

  const struckDigits: number[] = []
  const topRow: (string | null)[] = new Array(len).fill(null)

  for (let i = len - 1; i >= 1; i--) {
    if (d1[i] < d2[i]) {
      // Suche die nächste links liegende Ziffer > 0
      let j = i - 1
      while (j >= 0 && d1[j] === 0) {
        j--
      }
      if (j >= 0) {
        // Entbündeln an Stelle j
        d1[j] -= 1
        if (!struckDigits.includes(j)) struckDigits.push(j)
        topRow[j] = String(d1[j])

        // Nullen dazwischen werden zu 9
        for (let k = j + 1; k < i; k++) {
          d1[k] = 9
          if (!struckDigits.includes(k)) struckDigits.push(k)
          topRow[k] = '9'
        }

        // Aktuelle Stelle um 10 erhöhen
        d1[i] += 10
        topRow[i] = String(d1[i])
      }
    }
  }

  struckDigits.sort((a, b) => a - b)
  return { struckDigits, topRow }
}

/**
 * Berechnet stellenwertgerechte Überträge für beliebige Stellenzahlen bei der schriftlichen Addition.
 */
export function calculateCarriesGeneral(n1: number, n2: number, maxLen: number): number[] {
  const s1 = String(n1).padStart(maxLen, '0')
  const s2 = String(n2).padStart(maxLen, '0')
  const carries: number[] = new Array(maxLen).fill(0)
  let c = 0
  for (let i = maxLen - 1; i >= 0; i--) {
    const sum = Number(s1[i]) + Number(s2[i]) + c
    c = sum >= 10 ? 1 : 0
    if (i > 0) {
      carries[i - 1] = c
    }
  }
  return carries
}

/**
 * Berechnet stellenwertgerechte Überträge für die schriftliche Addition.
 */
function calculateCarries(n1: number, n2: number, op: '+' | '-'): number[] {
  const e1 = n1 % 10
  const z1 = Math.floor((n1 % 100) / 10)
  const h1 = Math.floor(n1 / 100)

  const e2 = n2 % 10
  const z2 = Math.floor((n2 % 100) / 10)
  const h2 = Math.floor(n2 / 100)

  if (op === '+') {
    const carryEtoZ = e1 + e2 >= 10 ? 1 : 0
    const carryZtoH = z1 + z2 + carryEtoZ >= 10 ? 1 : 0
    return [carryZtoH, carryEtoZ]
  } else {
    // Beim bayerischen Abziehverfahren gibt es keine Überträge unten!
    return []
  }
}

function getRandomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min
}

function getRandomUniqueInts(
  count: number,
  min: number,
  max: number,
  filter?: (n: number) => boolean
): number[] {
  const chosen = new Set<number>()
  let attempts = 0
  while (chosen.size < count && attempts < 1000) {
    attempts++
    const val = getRandomInt(min, max)
    if (!filter || filter(val)) {
      chosen.add(val)
    }
  }
  return Array.from(chosen)
}

export function generateSchriftlicheAdditionTask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: WrittenCalcGridItemData[] = []
  const solutionItems: string[] = []

  for (let i = 0; i < count; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    let n1 = 300
    let n2 = 200

    let attempts = 0
    while (attempts < 200) {
      attempts++
      const h1 = getRandomInt(1, 4)
      const z1 = getRandomInt(1, 8)
      const e1 = getRandomInt(3, 9)
      const h2 = getRandomInt(1, 8 - h1)
      const z2 = getRandomInt(1, 8)
      const e2 = getRandomInt(11 - e1, 9) // Zehnerübertrag garantiert
      n1 = h1 * 100 + z1 * 10 + e1
      n2 = h2 * 100 + z2 * 10 + e2
      if (n1 + n2 < 1000) break
    }

    const sum = n1 + n2
    const carries = calculateCarries(n1, n2, '+')

    items.push({
      prefix,
      operation: '+',
      num1: n1,
      num2: n2,
      result: sum,
      num1Str: String(n1),
      num2Str: String(n2),
      resultStr: String(sum),
      carries,
    })

    solutionItems.push(`${prefix} ${n1} + ${n2} = ${sum} (Übertrag: ${carries.join(', ')})`)
  }

  return {
    id: 1,
    type: 'schriftlich_addition',
    title: 'Schriftliche Addition (im Kästchenraster)',
    instruction:
      'Rechne die schriftlichen Additionsaufgaben stellenwertgerecht von rechts nach links aus. Notiere die Überträge in der kleinen Übertragszeile.',
    items,
    solutionItems,
  }
}

export function generateSchriftlicheSubtraktionTask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: WrittenCalcGridItemData[] = []
  const solutionItems: string[] = []

  for (let i = 0; i < count; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    let n1 = 700
    let n2 = 300

    let attempts = 0
    while (attempts < 200) {
      attempts++
      const h1 = getRandomInt(5, 9)
      const z1 = getRandomInt(1, 5)
      const e1 = getRandomInt(1, 5)
      const h2 = getRandomInt(1, h1 - 2)
      const z2 = getRandomInt(z1 + 1, 8) // Zehnerübertrag
      const e2 = getRandomInt(e1 + 2, 9) // Einerübertrag
      n1 = h1 * 100 + z1 * 10 + e1
      n2 = h2 * 100 + z2 * 10 + e2
      // Immer sicherstellen: n1 > n2 (obere Zahl größer als untere!)
      if (n1 > n2 && n1 - n2 >= 50 && (n1 % 10) < (n2 % 10)) break
    }

    const diff = n1 - n2
    const d1 = [Math.floor(n1 / 100), Math.floor((n1 % 100) / 10), n1 % 10]
    const d2 = [Math.floor(n2 / 100), Math.floor((n2 % 100) / 10), n2 % 10]
    const entbuendeln = calculateEntbuendelnGeneral(d1, d2)
    // Beim bayerischen Abziehverfahren mit Entbündeln gibt es KEINE Überträge unten!
    const carries: number[] = []

    items.push({
      prefix,
      operation: '-',
      num1: n1,
      num2: n2,
      result: diff,
      num1Str: String(n1),
      num2Str: String(n2),
      resultStr: String(diff),
      carries,
      entbuendeln,
    })

    const entbuendeltStellen = entbuendeln.struckDigits.map((idx) => ['H', 'Z', 'E'][idx]).join(', ')
    const entNote = entbuendeltStellen ? ` (Entbündelt an: ${entbuendeltStellen})` : ''
    solutionItems.push(`${prefix} ${n1} - ${n2} = ${diff}${entNote}`)
  }

  return {
    id: 1,
    type: 'schriftlich_subtraktion',
    title: 'Schriftliche Subtraktion (Abziehverfahren mit Entbündeln)',
    instruction:
      'Rechne die schriftlichen Subtraktionsaufgaben stellenwertgerecht von rechts nach links aus (bayerisches Abziehverfahren mit Entbündeln). Streiche entbündelte Ziffern durch und notiere die neue Zahl darüber.',
    items,
    solutionItems,
  }
}

export function generateSchriftlichFehlendeZiffernTask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: WrittenCalcGridItemData[] = []
  const solutionItems: string[] = []

  for (let i = 0; i < count; i++) {
    const isAdd = i % 2 === 0
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    const op = isAdd ? ('+' as const) : ('-' as const)

    let n1 = 400
    let n2 = 200

    if (isAdd) {
      n1 = getRandomInt(180, 500)
      n2 = getRandomInt(150, 450)
    } else {
      n1 = getRandomInt(550, 950)
      n2 = getRandomInt(120, n1 - 100)
    }

    const res = op === '+' ? n1 + n2 : n1 - n2
    const carries = calculateCarries(n1, n2, op)

    // One unknown per column: solving right to left determines every digit
    // uniquely, including the carry/borrow into the next column.
    const columns = [0, 1, 2]
    for (let j = columns.length - 1; j > 0; j--) {
      const k = getRandomInt(0, j)
      ;[columns[j], columns[k]] = [columns[k], columns[j]]
    }
    const hide1 = [columns[0]]
    const hide2 = [columns[1]]
    const hideRes = [columns[2]]

    items.push({
      prefix,
      operation: op,
      num1: n1,
      num2: n2,
      result: res,
      num1Str: String(n1),
      num2Str: String(n2),
      resultStr: String(res),
      carries,
      missingMask: {
        num1Hidden: hide1,
        num2Hidden: hide2,
        resultHidden: hideRes,
      },
    })

    solutionItems.push(
      `${prefix} Vollständige Rechnung: ${n1} ${op} ${n2} = ${res}`
    )
  }

  return {
    id: 1,
    type: 'schriftlich_fehlende_ziffern',
    title: 'Fehlende Ziffern in schriftlichen Aufgaben',
    instruction:
      'Finde die fehlenden Ziffern in den Kästchen heraus. Kombiniere von den Einern ausgehend stellenwertgerecht.',
    items,
    solutionItems,
  }
}

export function generateUeberschlagKontrolleTask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: WrittenCalcGridItemData[] = []
  const solutionItems: string[] = []

  for (let i = 0; i < count; i++) {
    const isAdd = i % 2 === 0
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    const op = isAdd ? ('+' as const) : ('-' as const)

    let n1 = 300
    let n2 = 200

    if (isAdd) {
      n1 = getRandomInt(180, 500)
      n2 = getRandomInt(150, 450)
    } else {
      n1 = getRandomInt(550, 950)
      n2 = getRandomInt(120, n1 - 100)
    }

    const a1 = Math.round(n1 / 100) * 100
    const a2 = Math.round(n2 / 100) * 100
    const res = op === '+' ? n1 + n2 : n1 - n2
    const approxRes = op === '+' ? a1 + a2 : a1 - a2
    const carries = calculateCarries(n1, n2, op)

    items.push({
      prefix,
      operation: op,
      num1: n1,
      num2: n2,
      result: res,
      num1Str: String(n1),
      num2Str: String(n2),
      resultStr: String(res),
      carries,
      ueberschlag: {
        approx1: a1,
        approx2: a2,
        approxResult: approxRes,
      },
    })

    solutionItems.push(
      `${prefix} Überschlag: ${a1} ${op} ${a2} = ${approxRes} | Genau: ${n1} ${op} ${n2} = ${res}`
    )
  }

  return {
    id: 1,
    type: 'ueberschlag_kontrolle',
    title: 'Überschlagsrechnung & Kontrolle',
    instruction:
      'Runde zuerst beide Zahlen auf Hunderter für den Überschlag (Ü). Berechne danach das genaue Ergebnis im Kästchenraster.',
    items,
    solutionItems,
  }
}

export function generateGeldSchriftlichTask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: WrittenCalcGridItemData[] = []
  const solutionItems: string[] = []

  for (let i = 0; i < count; i++) {
    const isAdd = i % 2 === 0
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    const op = isAdd ? ('+' as const) : ('-' as const)

    let n1Cent = 2000
    let n2Cent = 1500

    if (isAdd) {
      n1Cent = getRandomInt(1500, 4500)
      n2Cent = getRandomInt(1200, 4500)
    } else {
      n1Cent = getRandomInt(5000, 9500)
      n2Cent = getRandomInt(1200, n1Cent - 1000)
    }

    const resCent = op === '+' ? n1Cent + n2Cent : n1Cent - n2Cent
    const n1Euro = (n1Cent / 100).toFixed(2).replace('.', ',')
    const n2Euro = (n2Cent / 100).toFixed(2).replace('.', ',')
    const resEuro = (resCent / 100).toFixed(2).replace('.', ',')
    const carries = op === '+' ? calculateCarries(n1Cent, n2Cent, '+') : []

    let entbuendeln: EntbuendelnData | undefined = undefined
    if (op === '-') {
      const d1 = n1Euro.replace(',', '').split('').map(Number)
      const d2 = n2Euro.replace(',', '').split('').map(Number)
      entbuendeln = calculateEntbuendelnGeneral(d1, d2)
    }

    const item: WrittenCalcGridItemData = {
      prefix,
      operation: op,
      isMoney: true,
      unit: '€',
      num1: n1Cent,
      num2: n2Cent,
      result: resCent,
      num1Str: n1Euro,
      num2Str: n2Euro,
      resultStr: resEuro,
      carries,
    }
    if (entbuendeln) {
      item.entbuendeln = entbuendeln
    }
    items.push(item)

    solutionItems.push(
      `${prefix} ${n1Euro} € ${op} ${n2Euro} € = ${resEuro} €`
    )
  }

  return {
    id: 1,
    type: 'geld_schriftlich',
    title: 'Schriftliches Rechnen mit Geldbeträgen (€ mit Komma)',
    instruction:
      'Schreibe die Geldbeträge stellengerecht untereinander (Komma unter Komma). Rechne schriftlich aus.',
    items,
    solutionItems,
  }
}

// ═════════════════════════════════════════════════════════════════
// 2. THEMA 1: ZAHLENRAUM BIS 1.000: STELLENWERTE & ZAHLENSTRAHL
// ═════════════════════════════════════════════════════════════════

export interface StellenwertHZEItemData {
  prefix: string
  num: number
  h: number
  z: number
  e: number
  zerlegung: string
  zahlwort: string
}

const ZAHLWOERTER_EINER = ['', 'ein', 'zwei', 'drei', 'vier', 'fünf', 'sechs', 'sieben', 'acht', 'neun']
const ZAHLWOERTER_ZEHNER = ['', 'zehn', 'zwanzig', 'dreißig', 'vierzig', 'fünfzig', 'sechzig', 'siebzig', 'achtzig', 'neunzig']

function toZahlwort(n: number): string {
  const h = Math.floor(n / 100)
  const rem = n % 100
  const z = Math.floor(rem / 10)
  const e = rem % 10

  let hPart = h > 0 ? (h === 1 ? 'einhundert' : `${ZAHLWOERTER_EINER[h]}hundert`) : ''
  let remPart = ''

  if (rem === 0) {
    remPart = ''
  } else if (rem < 10) {
    remPart = rem === 1 ? 'eins' : ZAHLWOERTER_EINER[rem]
  } else if (rem === 11) {
    remPart = 'elf'
  } else if (rem === 12) {
    remPart = 'zwölf'
  } else if (rem === 16) {
    remPart = 'sechzehn'
  } else if (rem === 17) {
    remPart = 'siebzehn'
  } else if (rem < 20 && rem > 12) {
    remPart = `${ZAHLWOERTER_EINER[e]}zehn`
  } else if (e === 0) {
    remPart = ZAHLWOERTER_ZEHNER[z]
  } else {
    remPart = `${e === 1 ? 'ein' : ZAHLWOERTER_EINER[e]}und${ZAHLWOERTER_ZEHNER[z]}`
  }

  return `${hPart}${remPart}`
}

export function generateStellenwertHZETask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: StellenwertHZEItemData[] = []
  const solutionItems: string[] = []

  const uniqueNums = getRandomUniqueInts(count, 101, 999)

  for (let i = 0; i < uniqueNums.length; i++) {
    const num = uniqueNums[i]
    const h = Math.floor(num / 100)
    const z = Math.floor((num % 100) / 10)
    const e = num % 10
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    const wort = toZahlwort(num)

    items.push({
      prefix,
      num,
      h,
      z,
      e,
      zerlegung: `${h * 100} + ${z * 10} + ${e} = ${num}`,
      zahlwort: wort,
    })

    solutionItems.push(
      `${prefix} ${num} = ${h}H ${z}Z ${e}E | ${h * 100} + ${z * 10} + ${e} = ${num} | Wort: ${wort}`
    )
  }

  return {
    id: 1,
    type: 'stellenwert_hze',
    title: 'Stellenwerttafel (H | Z | E) & Zahlwörter',
    instruction:
      'Trage die Hunderter, Zehner und Einer in die Stellenwerttafel ein, zerlege die Zahl und schreibe das Zahlwort auf.',
    items,
    solutionItems,
  }
}

export interface DienesTausenderItemData {
  prefix: string
  number: number
  platten: number // Hunderterplatten
  stangen: number // Zehnerstangen
  wuerfel: number // Einerwürfel
}

export function generateDienesTausenderTask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: DienesTausenderItemData[] = []
  const solutionItems: string[] = []

  const uniqueNums = getRandomUniqueInts(count, 101, 999)

  for (let i = 0; i < uniqueNums.length; i++) {
    const num = uniqueNums[i]
    const h = Math.floor(num / 100)
    const z = Math.floor((num % 100) / 10)
    const e = num % 10
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`

    items.push({
      prefix,
      number: num,
      platten: h,
      stangen: z,
      wuerfel: e,
    })

    solutionItems.push(
      `${prefix} ${h} Hunderterplatten + ${z} Zehnerstangen + ${e} Einerwürfel = ${num}`
    )
  }

  return {
    id: 1,
    type: 'dienes_tausender',
    title: 'Tausenderbuch & Hunderterplatten (Dienes)',
    instruction:
      'Zähle die Hunderterplatten (H), Zehnerstangen (Z) und Einerwürfel (E) ab und bilde die dreistellige Zahl.',
    items,
    solutionItems,
  }
}

export interface NachbarzahlenK3ItemData {
  prefix: string
  num: number
  nhLinks: number
  nzLinks: number
  vorgaenger: number
  nachfolger: number
  nzRechts: number
  nhRechts: number
}

export function generateNachbarzahlenKlasse3Task(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: NachbarzahlenK3ItemData[] = []
  const solutionItems: string[] = []

  const uniqueNums = getRandomUniqueInts(count, 105, 995, (n) => n % 10 !== 0)

  for (let i = 0; i < uniqueNums.length; i++) {
    const num = uniqueNums[i]
    const nhL = Math.floor(num / 100) * 100
    const nhR = nhL + 100
    const nzL = Math.floor(num / 10) * 10
    const nzR = nzL + 10
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`

    items.push({
      prefix,
      num,
      nhLinks: nhL,
      nzLinks: nzL,
      vorgaenger: num - 1,
      nachfolger: num + 1,
      nzRechts: nzR,
      nhRechts: nhR,
    })

    solutionItems.push(
      `${prefix} NH links: ${nhL} | NZ links: ${nzL} | Vorgänger: ${num - 1} | Zahl: ${num} | Nachfolger: ${num + 1} | NZ rechts: ${nzR} | NH rechts: ${nhR}`
    )
  }

  return {
    id: 1,
    type: 'nachbarzahlen_k3',
    title: 'Nachbarzahlen (Vorgänger, Nachbarzehner, Nachbarhunderter)',
    instruction:
      'Bestimme zu jeder Zahl die Vorgänger/Nachfolger, Nachbarzehner (NZ) und Nachbarhunderter (NH).',
    items,
    solutionItems,
  }
}

export interface ZahlenstrahlMarker {
  id: 'A' | 'B' | 'C' | 'D'
  value: number
}

export interface Zahlenstrahl1000ItemData {
  min: number
  max: number
  stepMajor: number
  stepMedium: number
  stepMinor: number
  markers: ZahlenstrahlMarker[]
}

export function generateZahlenstrahl1000Task(count = 4): GeneratedTask {
  const letters: Array<'A' | 'B' | 'C' | 'D'> = ['A', 'B', 'C', 'D']
  const v1 = getRandomInt(4, 20) * 10 // 40..200
  const v2 = getRandomInt(28, 46) * 10 // 280..460 (Mindestabstand 80)
  const v3 = getRandomInt(54, 72) * 10 // 540..720 (Mindestabstand 80)
  const v4 = getRandomInt(80, 96) * 10 // 800..960 (Mindestabstand 80)

  const vals = [v1, v2, v3, v4]
  const markers: ZahlenstrahlMarker[] = letters.map((id, i) => ({
    id,
    value: vals[i],
  }))

  const items: Zahlenstrahl1000ItemData[] = [
    {
      min: 0,
      max: 1000,
      stepMajor: 100,
      stepMedium: 50,
      stepMinor: 10,
      markers: markers.slice(0, count),
    },
  ]

  const solutionItems = markers
    .slice(0, count)
    .map((m) => `${m.id} = ${m.value}`)

  return {
    id: 1,
    type: 'zahlenstrahl_1000',
    title: 'Zahlenstrahl bis 1.000',
    instruction:
      'Lies die Werte an den beschrifteten Pfeilen auf dem Zahlenstrahl genau ab.',
    items,
    solutionItems,
  }
}

export function generateRundenKlasse3Task(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: string[] = []
  const solutionItems: string[] = []

  const uniqueNums = getRandomUniqueInts(count, 105, 995, (n) => n % 10 !== 0)

  for (let i = 0; i < uniqueNums.length; i++) {
    const num = uniqueNums[i]
    const zRound = Math.round(num / 10) * 10
    const hRound = Math.round(num / 100) * 100
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`

    items.push(
      `${prefix} ${num} ≈ [___] (auf Zehner)  |  ${num} ≈ [___] (auf Hunderter)`
    )
    solutionItems.push(
      `${prefix} ${num} ≈ ${zRound} (auf Zehner) | ${num} ≈ ${hRound} (auf Hunderter)`
    )
  }

  return {
    id: 1,
    type: 'runden_k3',
    title: 'Runden auf Zehner und Hunderter',
    instruction:
      'Runde die Zahlen auf den nächsten Nachbarzehner (Z) und Nachbarhunderter (H). Achte auf die Rundungsregeln (ab 5 aufrunden).',
    items,
    solutionItems,
  }
}

export function generateGroesserKleinerOrdnenK3Task(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: string[] = []
  const solutionItems: string[] = []

  for (let i = 0; i < count; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    if (i % 2 === 0) {
      // < > =
      const a = Math.floor(Math.random() * 700) + 200
      const diff = (Math.floor(Math.random() * 3) - 1) * (Math.floor(Math.random() * 20) + 1)
      const b = diff === 0 ? a : a + diff
      const op = a < b ? '<' : a > b ? '>' : '='
      items.push(`${prefix} ${a} [___] ${b}`)
      solutionItems.push(`${prefix} ${a} ${op} ${b}`)
    } else {
      // 5 Zahlen ordnen
      const nums = [
        Math.floor(Math.random() * 200) + 100,
        Math.floor(Math.random() * 200) + 300,
        Math.floor(Math.random() * 200) + 500,
        Math.floor(Math.random() * 200) + 700,
        Math.floor(Math.random() * 90) + 900,
      ].sort(() => Math.random() - 0.5)

      const sorted = [...nums].sort((x, y) => x - y)
      items.push(`${prefix} Ordne der Größe nach (<): ${nums.join(', ')}`)
      solutionItems.push(`${prefix} ${sorted.join(' < ')}`)
    }
  }

  return {
    id: 1,
    type: 'groesser_kleiner_ordnen_k3',
    title: 'Größer/Kleiner/Gleich & Zahlen ordnen',
    instruction:
      'Setze das richtige Zeichen (<, >, =) ein bzw. ordne die Zahlen der Größe nach mit dem Kleiner-Zeichen (<).',
    items,
    solutionItems,
  }
}

// ═════════════════════════════════════════════════════════════════
// 3. THEMA 2: HALBSCHRIFTLICHES RECHNEN & KOPFRECHNEN (ZR 1.000)
// ═════════════════════════════════════════════════════════════════

export interface HalbschriftlichK3ItemData {
  prefix: string
  op: '+' | '-'
  n1: number
  n2: number
  h2: number
  z2: number
  e2: number
  step1: { term: string; res: number }
  step2: { term: string; res: number }
  step3: { term: string; res: number }
  result: number
}

export function generateHalbschriftlichK3Task(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: HalbschriftlichK3ItemData[] = []
  const solutionItems: string[] = []

  for (let i = 0; i < count; i++) {
    const isAdd = i % 2 === 0
    const op = isAdd ? ('+' as const) : ('-' as const)
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`

    let n1 = 300
    let n2 = 200

    if (isAdd) {
      n1 = getRandomInt(180, 480)
      n2 = getRandomInt(150, 450)
    } else {
      n1 = getRandomInt(550, 950)
      n2 = getRandomInt(120, n1 - 100) // n1 > n2 immer garantiert!
    }

    const h2 = Math.floor(n2 / 100) * 100
    const z2 = Math.floor((n2 % 100) / 10) * 10
    const e2 = n2 % 10

    let r1: number, r2: number, r3: number
    if (op === '+') {
      r1 = n1 + h2
      r2 = r1 + z2
      r3 = r2 + e2
    } else {
      r1 = n1 - h2
      r2 = r1 - z2
      r3 = r2 - e2
    }

    items.push({
      prefix,
      op,
      n1,
      n2,
      h2,
      z2,
      e2,
      step1: { term: `${n1} ${op} ${h2}`, res: r1 },
      step2: { term: `${r1} ${op} ${z2}`, res: r2 },
      step3: { term: `${r2} ${op} ${e2}`, res: r3 },
      result: r3,
    })

    solutionItems.push(
      `${prefix} ${n1} ${op} ${n2} = ${r3} [Schritte: ${n1} ${op} ${h2} = ${r1} | ${r1} ${op} ${z2} = ${r2} | ${r2} ${op} ${e2} = ${r3}]`
    )
  }

  return {
    id: 1,
    type: 'halbschriftlich_k3',
    title: 'Halbschriftliche Addition & Subtraktion (ZR 1.000)',
    instruction:
      'Rechne in 3 Schritten unter dem Strich (erst Hunderter, dann Zehner, dann Einer).',
    items,
    solutionItems,
  }
}

export function generateKopfrechnenK3Task(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: string[] = []
  const solutionItems: string[] = []

  for (let i = 0; i < count; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    if (i % 2 === 0) {
      // Hunderter / Zehner Addition
      const a = (Math.floor(Math.random() * 40) + 10) * 10 // 100..490
      const b = (Math.floor(Math.random() * 30) + 10) * 10
      items.push(`${prefix} ${a} + ${b} = ___`)
      solutionItems.push(`${prefix} ${a} + ${b} = ${a + b}`)
    } else {
      // Subtraktion
      const a = (Math.floor(Math.random() * 40) + 50) * 10 // 500..890
      const b = (Math.floor(Math.random() * 30) + 10) * 10
      items.push(`${prefix} ${a} - ${b} = ___`)
      solutionItems.push(`${prefix} ${a} - ${b} = ${a - b}`)
    }
  }

  return {
    id: 1,
    type: 'kopfrechnen_k3',
    title: 'Kopfrechnen mit Hundertern & Zehnern',
    instruction:
      'Rechne die Aufgaben zügig im Kopf aus und trage das Ergebnis ein.',
    items,
    solutionItems,
  }
}

export function generateZahlenmauernK3Task(count = 4, rows = 3): GeneratedTask {
  const gen = generateZahlenmauern(count, 1000, rows)
  return {
    id: 1,
    type: 'zahlenmauern_k3',
    title: 'Zahlenmauern (ZR 1.000)',
    instruction:
      'Rechne die Zahlenmauern von unten nach oben aus. Zwei nebeneinander liegende Steine ergeben zusammen den Stein darüber.',
    items: gen.items,
    solutionItems: gen.solutionItems,
  }
}

// ═════════════════════════════════════════════════════════════════
// 4. THEMA 4: ZEHNER-EINMALEINS & MULTIPLIKATION / DIVISION
// ═════════════════════════════════════════════════════════════════

export function generateZehnerEinmaleinsTask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: string[] = []
  const solutionItems: string[] = []
  const used = new Set<string>()

  for (let i = 0; i < count; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    const isMult = i % 2 === 0

    if (isMult) {
      let a = 4
      let bTen = 60
      let attempts = 0
      while (attempts < 100) {
        attempts++
        a = getRandomInt(2, 9)
        const b = getRandomInt(2, 9)
        bTen = b * 10
        const key = `m:${a}x${bTen}`
        if (!used.has(key)) {
          used.add(key)
          break
        }
      }
      const res = a * bTen
      items.push(`${prefix} ${a} · ${bTen} = ___`)
      solutionItems.push(`${prefix} ${a} · ${bTen} = ${res}`)
    } else {
      let b = 6
      let qTen = 40
      let attempts = 0
      while (attempts < 100) {
        attempts++
        b = getRandomInt(2, 9)
        const q = getRandomInt(2, 9)
        qTen = q * 10
        const key = `d:${b * qTen}:${b}`
        if (!used.has(key)) {
          used.add(key)
          break
        }
      }
      const dividend = b * qTen
      items.push(`${prefix} ${dividend} : ${b} = ___`)
      solutionItems.push(`${prefix} ${dividend} : ${b} = ${qTen}`)
    }
  }

  return {
    id: 1,
    type: 'zehner_einmaleins',
    title: 'Zehner-Einmaleins (z.B. 4 · 60, 240 : 6)',
    instruction:
      'Nutze deine Kenntnisse aus dem kleinen 1x1 für das Rechnen mit Zehnerzahlen.',
    items,
    solutionItems,
  }
}

export interface HalbschriftlichMultItemData {
  prefix: string
  factor1: number
  factor2: number
  z2: number
  e2: number
  step1: { term: string; res: number }
  step2: { term: string; res: number }
  result: number
}

export function generateHalbschriftlichMultiplikationTask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: HalbschriftlichMultItemData[] = []
  const solutionItems: string[] = []
  const used = new Set<string>()

  for (let i = 0; i < count; i++) {
    let f1 = 4
    let f2 = 36
    let attempts = 0
    while (attempts < 100) {
      attempts++
      f1 = getRandomInt(3, 8)
      f2 = getRandomInt(14, 69)
      const key = `${f1}x${f2}`
      if (!used.has(key)) {
        used.add(key)
        break
      }
    }

    const z = Math.floor(f2 / 10) * 10
    const e = f2 % 10
    const r1 = f1 * z
    const r2 = f1 * e
    const prod = r1 + r2
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`

    items.push({
      prefix,
      factor1: f1,
      factor2: f2,
      z2: z,
      e2: e,
      step1: { term: `${f1} · ${z}`, res: r1 },
      step2: { term: `${f1} · ${e}`, res: r2 },
      result: prod,
    })

    solutionItems.push(
      `${prefix} ${f1} · ${f2} = ${prod} (${f1} · ${z} = ${r1} | ${f1} · ${e} = ${r2} | ${r1} + ${r2} = ${prod})`
    )
  }

  return {
    id: 1,
    type: 'halbschriftlich_multiplikation',
    title: 'Halbschriftliche Multiplikation (in Schritten)',
    instruction:
      'Zerlege den zweistelligen Faktor in Zehner und Einer. Multipliziere einzeln und zähle die Teilergebnisse zusammen.',
    items,
    solutionItems,
  }
}

export function generateHalbschriftlichDivisionTask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: string[] = []
  const solutionItems: string[] = []
  const used = new Set<string>()

  for (let i = 0; i < count; i++) {
    const isRest = i >= 2
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`

    if (!isRest) {
      // Glatte Division mit Zerlegung: z.B. divisor = 3, 4, 5, 6
      let divisor = 4
      let zPart = 80
      let ePart = 16
      let attempts = 0
      while (attempts < 100) {
        attempts++
        divisor = getRandomInt(3, 7)
        const qZ = getRandomInt(1, 3) * 10
        const qE = getRandomInt(1, 9)
        zPart = qZ * divisor
        ePart = qE * divisor
        const dividend = zPart + ePart
        const key = `${dividend}:${divisor}`
        if (!used.has(key)) {
          used.add(key)
          break
        }
      }
      const dividend = zPart + ePart
      const res = (zPart + ePart) / divisor

      items.push(
        `${prefix} ${dividend} : ${divisor} = ___  (Zerlege: ${zPart} : ${divisor} = ___ und ${ePart} : ${divisor} = ___)`
      )
      solutionItems.push(
        `${prefix} ${dividend} : ${divisor} = ${res} (${zPart} : ${divisor} = ${zPart / divisor} und ${ePart} : ${divisor} = ${ePart / divisor})`
      )
    } else {
      // Division mit Rest
      let divisor = 5
      let q = 8
      let r = 3
      let attempts = 0
      while (attempts < 100) {
        attempts++
        divisor = getRandomInt(3, 9)
        q = getRandomInt(4, 9)
        r = getRandomInt(1, divisor - 1)
        const key = `rest:${divisor * q + r}:${divisor}`
        if (!used.has(key)) {
          used.add(key)
          break
        }
      }
      const dividend = divisor * q + r

      items.push(
        `${prefix} ${dividend} : ${divisor} = ___ Rest ___ (denn ___ · ${divisor} + ___ = ${dividend})`
      )
      solutionItems.push(
        `${prefix} ${dividend} : ${divisor} = ${q} Rest ${r} (denn ${q} · ${divisor} + ${r} = ${dividend})`
      )
    }
  }

  return {
    id: 1,
    type: 'halbschriftlich_division',
    title: 'Halbschriftliche Division (mit und ohne Rest)',
    instruction:
      'Zerlege den Dividenden in passende Vielfache oder bestimme das Ergebnis mit Rest.',
    items,
    solutionItems,
  }
}

// ═════════════════════════════════════════════════════════════════
// 5. THEMA 5: GEOMETRIE: KÖRPERNETZE, WÜRFELGEBÄUDE & SYMMETRIE
// ═════════════════════════════════════════════════════════════════

export interface WuerfelnetzItemData {
  prefix: string
  name: string
  // 6 Quadrate als (col, row) Koordinaten auf einem 5x4 Raster
  squares: Array<{ c: number; r: number }>
  isValid: boolean
}

export function generateWuerfelnetzeTask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)']
  // 2 echte Würfelnetze (T-Form, Kreuz), 2 falsche Netze (6 in einer Reihe oder 4er-Block)
  const netzTemplates = [
    {
      name: 'Netz 1 (Kreuz-Form)',
      isValid: true,
      squares: [
        { c: 2, r: 0 },
        { c: 0, r: 1 }, { c: 1, r: 1 }, { c: 2, r: 1 }, { c: 3, r: 1 },
        { c: 2, r: 2 },
      ],
    },
    {
      name: 'Netz 2 (Treppen-Form)',
      isValid: true,
      squares: [
        { c: 0, r: 0 }, { c: 1, r: 0 },
        { c: 1, r: 1 }, { c: 2, r: 1 },
        { c: 2, r: 2 }, { c: 3, r: 2 },
      ],
    },
    {
      name: 'Netz 3 (Block-Fehler)',
      isValid: false,
      squares: [
        { c: 0, r: 0 }, { c: 1, r: 0 },
        { c: 0, r: 1 }, { c: 1, r: 1 },
        { c: 2, r: 1 }, { c: 3, r: 1 },
      ],
    },
    {
      name: 'Netz 4 (Reihen-Fehler)',
      isValid: false,
      squares: [
        { c: 0, r: 0 }, { c: 1, r: 0 }, { c: 2, r: 0 }, { c: 3, r: 0 }, { c: 4, r: 0 },
        { c: 2, r: 1 },
      ],
    },
  ]

  const items: WuerfelnetzItemData[] = netzTemplates.slice(0, count).map((t, idx) => ({
    prefix: letters[idx],
    name: t.name,
    squares: t.squares,
    isValid: t.isValid,
  }))

  const solutionItems = items.map(
    (it) => `${it.prefix} ${it.name}: ${it.isValid ? 'JA (echtes Würfelnetz)' : 'NEIN (kein Würfelnetz)'}`
  )

  return {
    id: 1,
    type: 'wuerfelnetze',
    title: 'Würfelnetze erkennen',
    instruction:
      'Prüfe die abgebildeten Flächennetze aus 6 Quadraten. Entsteht beim Falten ein echter geschlossener Würfel? Kreuze an: [ Ja ] / [ Nein ].',
    items,
    solutionItems,
  }
}

export interface WuerfelgebaeudeItemData {
  prefix: string
  totalCubes: number
  // 3x3 Grundriss Matrix
  grid3x3: number[][]
}

export function generateWuerfelgebaeudeTask(count = 2): GeneratedTask {
  const letters = ['a)', 'b)']
  const items: WuerfelgebaeudeItemData[] = [
    {
      prefix: letters[0],
      totalCubes: 7,
      grid3x3: [
        [2, 1, 0],
        [1, 2, 0],
        [0, 1, 0],
      ],
    },
    {
      prefix: letters[1] || 'b)',
      totalCubes: 9,
      grid3x3: [
        [3, 1, 0],
        [2, 2, 0],
        [0, 1, 0],
      ],
    },
  ]

  const solutionItems = items.map(
    (it) => `${it.prefix} Gesamtanzahl: ${it.totalCubes} Würfel | Bauplan: ${it.grid3x3.map((r) => r.join('-')).join(' / ')}`
  )

  return {
    id: 1,
    type: 'wuerfelgebaeude_bauplan',
    title: 'Würfelgebäude & Baupläne (Wie viele Würfel?)',
    instruction:
      'Betrachte das 3D-Würfelgebäude. Zähle alle Würfel und trage im Bauplan (3x3 Raster) für jedes Feld die Stockwerkshöhe ein.',
    items: items.slice(0, count),
    solutionItems: solutionItems.slice(0, count),
  }
}

export function generateAchsensymmetrieK3Task(count = 2): GeneratedTask {
  // Verwendet die bestehende bewährte Achsensymmetrie-Komponente am 8x8 Gitternetz
  return {
    id: 1,
    type: 'achsensymmetrie',
    title: 'Achsensymmetrie (am Gitternetz)',
    instruction:
      'Spiegle die gezeichnete Figur an der roten Spiegelachse und vervollständige das symmetrische Bild.',
    items: [
      {
        prefix: 'a)',
        axisCol: 4,
        points: [
          { x: 1, y: 1 },
          { x: 3, y: 1 },
          { x: 3, y: 5 },
          { x: 1, y: 4 },
        ],
      },
      {
        prefix: 'b)',
        axisCol: 4,
        points: [
          { x: 2, y: 2 },
          { x: 3, y: 1 },
          { x: 3, y: 6 },
          { x: 1, y: 6 },
        ],
      },
    ].slice(0, count),
    solutionItems: ['a) Gespiegelt an Achse Spalte 4', 'b) Gespiegelt an Achse Spalte 4'].slice(0, count),
  }
}

export interface RechtWinkelItemData {
  prefix: string
  type: 'parallel' | 'senkrecht' | 'schief'
  label: string
}

export function generateRechteWinkelParallelenTask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)']
  const items: RechtWinkelItemData[] = [
    { prefix: letters[0], type: 'parallel' as const, label: 'Linienpaar 1' },
    { prefix: letters[1], type: 'senkrecht' as const, label: 'Linienpaar 2' },
    { prefix: letters[2], type: 'parallel' as const, label: 'Linienpaar 3' },
    { prefix: letters[3], type: 'senkrecht' as const, label: 'Linienpaar 4' },
  ].slice(0, count)

  const solutionItems = items.map((it) =>
    it.type === 'parallel'
      ? `${it.prefix} parallel (||)`
      : it.type === 'senkrecht'
      ? `${it.prefix} senkrecht aufeinander / rechter Winkel (⊥)`
      : `${it.prefix} weder noch`
  )

  return {
    id: 1,
    type: 'rechte_winkel_parallelen',
    title: 'Rechte Winkel & Parallele Linien',
    instruction:
      'Untersuche die Linienpaare mit dem Geodreieck. Sind sie parallel zueinander (||) oder stehen sie senkrecht aufeinander (⊥, rechter Winkel)?',
    items,
    solutionItems,
  }
}

// ═════════════════════════════════════════════════════════════════
// 6. THEMA 6: GRÖSSEN: LÄNGEN (MM, CM, M, KM)
// ═════════════════════════════════════════════════════════════════

export function generateLaengenUmrechnenK3Task(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: string[] = []
  const solutionItems: string[] = []
  const used = new Set<string>()

  for (let i = 0; i < count; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    const mode = i % 5

    let attempts = 0
    while (attempts < 100) {
      attempts++
      let item = ''
      let sol = ''
      let key = ''

      if (mode === 0) {
        // cm mm -> mm (z.B. 4 cm 7 mm = 47 mm)
        const cm = getRandomInt(2, 9)
        const mm = getRandomInt(1, 9)
        const totalMm = cm * 10 + mm
        key = `m0_${cm}_${mm}`
        item = `${prefix} ${cm} cm ${mm} mm = ___ mm`
        sol = `${prefix} ${cm} cm ${mm} mm = ${totalMm} mm`
      } else if (mode === 1) {
        // mm -> cm mm (z.B. 68 mm = 6 cm 8 mm)
        const cm = getRandomInt(2, 9)
        const mm = getRandomInt(1, 9)
        const totalMm = cm * 10 + mm
        key = `m1_${totalMm}`
        item = `${prefix} ${totalMm} mm = ___ cm ___ mm`
        sol = `${prefix} ${totalMm} mm = ${cm} cm ${mm} mm`
      } else if (mode === 2) {
        // m cm -> cm (z.B. 3 m 40 cm = 340 cm)
        const m = getRandomInt(1, 6)
        const cm = getRandomInt(2, 19) * 5
        const totalCm = m * 100 + cm
        key = `m2_${m}_${cm}`
        item = `${prefix} ${m} m ${cm} cm = ___ cm`
        sol = `${prefix} ${m} m ${cm} cm = ${totalCm} cm`
      } else if (mode === 3) {
        // Ergänzen bis 1 km (z.B. 750 m + [___] m = 1 km)
        const mVal = getRandomInt(15, 85) * 10
        const diff = 1000 - mVal
        key = `m3_${mVal}`
        item = `${prefix} ${mVal} m + [___] m = 1 km`
        sol = `${prefix} ${mVal} m + ${diff} m = 1 km`
      } else {
        // km m -> m (z.B. 1 km 450 m = 1.450 m)
        const km = 1
        const m = getRandomInt(15, 85) * 10
        const mPadded = m.toString().padStart(3, '0')
        key = `m4_${m}`
        item = `${prefix} ${km} km ${m} m = ___ m`
        sol = `${prefix} ${km} km ${m} m = ${km}.${mPadded} m`
      }

      if (!used.has(key) || attempts >= 90) {
        used.add(key)
        items.push(item)
        solutionItems.push(sol)
        break
      }
    }
  }

  return {
    id: 1,
    type: 'laengen_umrechnen_k3',
    title: 'Einheiten umrechnen (mm, cm, m, km)',
    instruction:
      'Wandle in die gesuchte Längeneinheit um bzw. ergänze bis zu einem vollen Kilometer (1 km = 1.000 m).',
    items,
    solutionItems,
  }
}

export function generateLaengenKommaK3Task(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: string[] = []
  const solutionItems: string[] = []
  const used = new Set<string>()

  for (let i = 0; i < count; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    let attempts = 0
    while (attempts < 100) {
      attempts++
      const m = getRandomInt(1, 8)
      let cm = 0
      if (i % 3 === 2) {
        cm = getRandomInt(1, 9)
      } else if (i % 3 === 1) {
        cm = getRandomInt(1, 9) * 10
      } else {
        cm = getRandomInt(11, 99)
      }

      const key = `${m}_${cm}`
      if (!used.has(key) || attempts >= 90) {
        used.add(key)
        const cmStr = cm < 10 ? `0${cm}` : `${cm}`
        const kommaVal = `${m},${cmStr} m`
        const totalCmVal = `${m * 100 + cm} cm`
        const text = `${m} m ${cm} cm`
        items.push(`${prefix} ${text} = [___] m = [___] cm`)
        solutionItems.push(`${prefix} ${text} = ${kommaVal} = ${totalCmVal}`)
        break
      }
    }
  }

  return {
    id: 1,
    type: 'laengen_komma_k3',
    title: 'Kommaschreibweise bei Längen (z.B. 1,45 m)',
    instruction:
      'Schreibe die Längen in Kommaschreibweise mit Meter (m) und als reine Zentimeter (cm).',
    items,
    solutionItems,
  }
}

export function generateRechnenLaengenK3Task(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: string[] = []
  const solutionItems: string[] = []

  for (let i = 0; i < count; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    const mode = i % 5

    if (mode === 0) {
      // m + m im ZR bis 1.000 m
      const a = getRandomInt(20, 50) * 10
      const maxB = 1000 - a
      const b = getRandomInt(15, Math.floor(maxB / 10)) * 10
      const sum = a + b
      items.push(`${prefix} ${a} m + ${b} m = ___ m`)
      solutionItems.push(`${prefix} ${a} m + ${b} m = ${sum} m`)
    } else if (mode === 1) {
      // 1 km - x m (immer strikt positiv)
      const x = getRandomInt(15, 85) * 10
      const diff = 1000 - x
      items.push(`${prefix} 1 km - ${x} m = ___ m`)
      solutionItems.push(`${prefix} 1 km - ${x} m = ${diff} m`)
    } else if (mode === 2) {
      // m cm + m cm
      const m1 = getRandomInt(1, 4)
      const cm1 = getRandomInt(10, 60)
      const m2 = getRandomInt(1, 4)
      const cm2 = getRandomInt(15, 75)
      const totalCm = (m1 + m2) * 100 + cm1 + cm2
      const resM = Math.floor(totalCm / 100)
      const resCm = totalCm % 100
      items.push(`${prefix} ${m1} m ${cm1} cm + ${m2} m ${cm2} cm = ___ m ___ cm`)
      solutionItems.push(`${prefix} ${m1} m ${cm1} cm + ${m2} m ${cm2} cm = ${resM} m ${resCm} cm`)
    } else if (mode === 3) {
      // m - m cm (strikt a >= b)
      const m1 = getRandomInt(4, 8)
      const m2 = getRandomInt(1, m1 - 2)
      const cm2 = getRandomInt(10, 90)
      const totalCm1 = m1 * 100
      const totalCm2 = m2 * 100 + cm2
      const diffCm = totalCm1 - totalCm2
      const resM = Math.floor(diffCm / 100)
      const resCm = diffCm % 100
      items.push(`${prefix} ${m1} m - ${m2} m ${cm2} cm = ___ m ___ cm`)
      solutionItems.push(`${prefix} ${m1} m - ${m2} m ${cm2} cm = ${resM} m ${resCm} cm`)
    } else {
      // m - m im ZR 1.000 m (strikt a > b)
      const a = getRandomInt(50, 95) * 10
      const b = getRandomInt(15, Math.floor(a / 10) - 10) * 10
      const diff = a - b
      items.push(`${prefix} ${a} m - ${b} m = ___ m`)
      solutionItems.push(`${prefix} ${a} m - ${b} m = ${diff} m`)
    }
  }

  return {
    id: 1,
    type: 'rechnen_laengen',
    title: 'Rechnen mit Längen',
    instruction:
      'Rechne die Längenaufgaben aus. Achte auf gleiche Einheiten.',
    items,
    solutionItems,
  }
}

// ═════════════════════════════════════════════════════════════════
// 7. THEMA 7: GEWICHTE (G, KG, T) & HOHLMASSE (ML, L)
// ═════════════════════════════════════════════════════════════════

function generateRandomWeights(): number[] {
  // Wähle 2 bis 4 Gewichtsstücke aus dem üblichen 1-2-5-Gewichtssatz
  // (500g, 200g, 100g, 50g, 20g) mit Gesamtgewicht strikt unter 1.000 g
  const pieceCount = getRandomInt(2, 4)
  const weights: number[] = []

  // Häufig mit einem 500g-Stück als Basis (ca. 75% der Fälle)
  if (getRandomInt(1, 4) <= 3) {
    weights.push(500)
  }

  const pool = [200, 200, 100, 100, 50, 50, 20]
  while (weights.length < pieceCount) {
    const currentSum = weights.reduce((a, b) => a + b, 0)
    const valid = pool.filter((w) => currentSum + w < 1000)
    if (valid.length === 0) break
    const pick = valid[getRandomInt(0, valid.length - 1)]
    weights.push(pick)
  }

  // Falls ohne 500g und zu wenig Gesamtgewicht (< 300g), noch Stücke ergänzen
  while (weights.length < 2 || (weights.reduce((a, b) => a + b, 0) < 300 && weights.length < 4)) {
    const currentSum = weights.reduce((a, b) => a + b, 0)
    const valid = pool.filter((w) => currentSum + w < 1000)
    if (valid.length === 0) break
    weights.push(valid[getRandomInt(0, valid.length - 1)])
  }

  weights.sort((a, b) => b - a)
  return weights
}

export function generateGewichteUmrechnenK3Task(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: string[] = []
  const solutionItems: string[] = []
  const used = new Set<string>()

  for (let i = 0; i < count; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    const mode = i % 5

    let attempts = 0
    while (attempts < 100) {
      attempts++
      let item = ''
      let sol = ''
      let key = ''

      if (mode === 0) {
        // kg in g (z.B. 1 kg = 1.000 g, 2 kg = 2.000 g)
        const kg = getRandomInt(1, 6)
        key = `m0_${kg}`
        item = `${prefix} ${kg} kg = [___] g`
        sol = `${prefix} ${kg} kg = ${kg}.000 g`
      } else if (mode === 1) {
        // Bruchteile von 1 kg (1/2 kg = 500 g, 1/4 kg = 250 g, 3/4 kg = 750 g)
        const fractions = [
          { frac: '1/2', g: 500 },
          { frac: '1/4', g: 250 },
          { frac: '3/4', g: 750 },
        ]
        const pick = fractions[getRandomInt(0, fractions.length - 1)]
        key = `m1_${pick.frac}`
        item = `${prefix} ${pick.frac} kg = [___] g`
        sol = `${prefix} ${pick.frac} kg = ${pick.g} g`
      } else if (mode === 2) {
        // Ergänzen bis 1 kg (z.B. 750 g + [___] g = 1 kg)
        const gVal = getRandomInt(3, 17) * 50
        const diff = 1000 - gVal
        key = `m2_${gVal}`
        item = `${prefix} ${gVal} g + [___] g = 1 kg`
        sol = `${prefix} ${gVal} g + ${diff} g = 1 kg`
      } else if (mode === 3) {
        // t in kg (1 t = 1.000 kg, 3 t = 3.000 kg)
        const t = getRandomInt(1, 6)
        key = `m3_${t}`
        item = `${prefix} ${t} t = [___] kg`
        sol = `${prefix} ${t} t = ${t}.000 kg`
      } else {
        // Weiteres Ergänzen auf 1 kg
        const gVal = getRandomInt(4, 16) * 50
        const diff = 1000 - gVal
        key = `m4_${gVal}`
        item = `${prefix} ${gVal} g + [___] g = 1 kg`
        sol = `${prefix} ${gVal} g + ${diff} g = 1 kg`
      }

      if (!used.has(key) || attempts >= 90) {
        used.add(key)
        items.push(item)
        solutionItems.push(sol)
        break
      }
    }
  }

  return {
    id: 1,
    type: 'gewichte_umrechnen_k3',
    title: 'Gewichte umrechnen & bis 1 kg ergänzen (g, kg, t)',
    instruction:
      'Rechne mit den Einheiten Gramm (g), Kilogramm (kg) und Tonne (t). Ergänze auf 1 kg (1.000 g).',
    items,
    solutionItems,
  }
}

export interface WaageItemData {
  prefix: string
  weights: number[] // z. B. [500, 200, 100]
  totalGrams: number
  ergaenzung1kg: number
}

export function generateWaagenAblesenTask(count = 2): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: WaageItemData[] = []
  const used = new Set<string>()

  for (let i = 0; i < count; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    let attempts = 0
    while (attempts < 100) {
      attempts++
      const weights = generateRandomWeights()
      const totalGrams = weights.reduce((a, b) => a + b, 0)
      const ergaenzung1kg = 1000 - totalGrams
      const key = weights.join('+')

      if (!used.has(key) || attempts >= 90) {
        used.add(key)
        items.push({
          prefix,
          weights,
          totalGrams,
          ergaenzung1kg,
        })
        break
      }
    }
  }

  const solutionItems = items.map(
    (it) => `${it.prefix} Waage zeigt: ${it.totalGrams} g | Es fehlen bis 1 kg: ${it.ergaenzung1kg} g`
  )

  return {
    id: 1,
    type: 'waagen_ablesen',
    title: 'Waagen ablesen & Gewichte vergleichen',
    instruction:
      'Lies die Gewichtsstücke auf der Waage ab. Berechne das Gesamtgewicht in Gramm und wie viel bis 1 kg (1.000 g) fehlt.',
    items,
    solutionItems,
  }
}

export interface MessbecherItemData {
  prefix: string
  fillMl: number // z. B. 600
  totalCapacityMl: number // 1000
  diffTo1Liter: number
}

export function generateMessbecherAblesenTask(count = 2): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const validMarks = [200, 400, 600, 800, 1000]

  // Variable Füllstände ohne Duplikate auf den 200-ml-Skalenstrichen (200 bis 1.000 ml)
  const pool = [...validMarks]
  for (let i = pool.length - 1; i > 0; i--) {
    const j = getRandomInt(0, i)
    const temp = pool[i]
    pool[i] = pool[j]
    pool[j] = temp
  }

  const taskCount = Math.min(Math.max(1, count), 5)
  const items: MessbecherItemData[] = []

  for (let i = 0; i < taskCount; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    const fillMl = pool[i]
    const totalCapacityMl = 1000
    const diffTo1Liter = 1000 - fillMl
    items.push({
      prefix,
      fillMl,
      totalCapacityMl,
      diffTo1Liter,
    })
  }

  const solutionItems = items.map(
    (it) => `${it.prefix} Füllstand: ${it.fillMl} ml | Es fehlen bis 1 Liter: ${it.diffTo1Liter} ml`
  )

  return {
    id: 1,
    type: 'messbecher_ablesen',
    title: 'Hohlmaße umrechnen & Messbecher ablesen (ml, l)',
    instruction:
      'Lies den Füllstand am Messbecher in Milliliter (ml) ab. Berechne, wie viel Flüssigkeit bis zu 1 Liter (1.000 ml) fehlt.',
    items,
    solutionItems,
  }
}

// ═════════════════════════════════════════════════════════════════
// 8. THEMA 8: ZEITSPANNEN & ZEITPUNKT
// ═════════════════════════════════════════════════════════════════

export interface FahrplanItemData {
  prefix: string
  abfahrt: string
  dauerMin: number
  ankunft: string
}

export function generateZeitpunktZeitdauerTask(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const taskCount = Math.min(DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT, Math.max(1, count))
  const items: FahrplanItemData[] = []
  const solutionItems: string[] = []
  const usedKeys = new Set<string>()

  for (let i = 0; i < taskCount; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    let hour = 12
    let min = 0
    let dauerMin = 30
    let key = ''

    let attempts = 0
    while (attempts < 500) {
      attempts++
      hour = getRandomInt(7, 17)
      min = getRandomInt(0, 11) * 5
      dauerMin = getRandomInt(3, 18) * 5 // 15..90 in 5er-Schritten
      key = `${hour}:${min}-${dauerMin}`
      if (!usedKeys.has(key)) {
        usedKeys.add(key)
        break
      }
    }

    const abfahrtMinTotal = hour * 60 + min
    const ankunftMinTotal = abfahrtMinTotal + dauerMin
    const ankunftHour = Math.floor(ankunftMinTotal / 60) % 24
    const ankunftMin = ankunftMinTotal % 60

    const abfahrtStr = `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')} Uhr`
    const ankunftStr = `${String(ankunftHour).padStart(2, '0')}:${String(ankunftMin).padStart(2, '0')} Uhr`

    const item: FahrplanItemData = {
      prefix,
      abfahrt: abfahrtStr,
      dauerMin,
      ankunft: ankunftStr,
    }
    items.push(item)
    solutionItems.push(
      `${prefix} Abfahrt: ${abfahrtStr} | Fahrtdauer: ${dauerMin} min -> Ankunft: ${ankunftStr}`
    )
  }

  return {
    id: 1,
    type: 'zeitpunkt_zeitdauer',
    title: 'Zeitpunkt & Zeitdauer berechnen',
    instruction:
      'Berechne die Ankunftszeit anhand der Abfahrtszeit und der Fahrtdauer in Minuten.',
    items,
    solutionItems,
  }
}

export function generateZeiteinheitenK3Task(count = 4): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const items: string[] = []
  const solutionItems: string[] = []

  for (let i = 0; i < count; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    const mode = i % 5

    if (mode === 0) {
      // min -> s
      const m = getRandomInt(2, 5)
      items.push(`${prefix} ${m} min = [___] s`)
      solutionItems.push(`${prefix} ${m} min = ${m * 60} s`)
    } else if (mode === 1) {
      // h -> min
      const h = getRandomInt(2, 4)
      items.push(`${prefix} ${h} h = [___] min`)
      solutionItems.push(`${prefix} ${h} h = ${h * 60} min`)
    } else if (mode === 2) {
      // h min -> min
      const h = getRandomInt(1, 2)
      const m = getRandomInt(2, 9) * 5 // 10, 15, ..., 45
      const totalMin = h * 60 + m
      items.push(`${prefix} ${h} h ${m} min = [___] min`)
      solutionItems.push(`${prefix} ${h} h ${m} min = ${totalMin} min`)
    } else if (mode === 3) {
      // Tage -> h
      const days = getRandomInt(2, 3)
      items.push(`${prefix} ${days} Tage = [___] h`)
      solutionItems.push(`${prefix} ${days} Tage = ${days * 24} h`)
    } else {
      // min s -> s
      const m = 1
      const s = getRandomInt(2, 9) * 5 // 10..45
      const totalS = m * 60 + s
      items.push(`${prefix} ${m} min ${s} s = [___] s`)
      solutionItems.push(`${prefix} ${m} min ${s} s = ${totalS} s`)
    }
  }

  return {
    id: 1,
    type: 'zeiteinheiten_k3',
    title: 'Zeiteinheiten umrechnen (s, min, h)',
    instruction:
      'Rechne die Zeiteinheiten um (Sekunde, Minute, Stunde, Tag).',
    items,
    solutionItems,
  }
}

// ═════════════════════════════════════════════════════════════════
// 9. THEMA 9: DATEN & ZUFALL
// ═════════════════════════════════════════════════════════════════

export function generateBalkendiagrammK3Task(): GeneratedTask {
  // Vier positive, unterschiedliche Vielfache von 10 lokal zufällig erzeugen, deren Summe höchstens 1.000 ist
  const labels = ['Bus', 'Fahrrad', 'Zu Fuß', 'Auto']
  let vals: number[] = []
  let sum = 0

  do {
    const set = new Set<number>()
    while (set.size < 4) {
      set.add(getRandomInt(5, 38) * 10)
    }
    vals = Array.from(set)
    sum = vals.reduce((a, b) => a + b, 0)
  } while (sum > 1000 || sum < 400)

  const categories = labels.map((label, idx) => ({
    label,
    value: vals[idx],
  }))

  const maxVal = Math.max(...categories.map((c) => c.value))
  const maxValue = Math.ceil((maxVal + 20) / 100) * 100

  const busVal = categories.find((c) => c.label === 'Bus')!.value
  const radVal = categories.find((c) => c.label === 'Fahrrad')!.value
  const fussVal = categories.find((c) => c.label === 'Zu Fuß')!.value

  const minCat = categories.reduce((min, c) => (c.value < min.value ? c : min), categories[0])
  const envSum = radVal + fussVal

  const questions = [
    {
      id: 'a)',
      question: 'Wie viele Kinder fahren mit dem Bus?',
      answer: `${busVal} Kinder`,
    },
    {
      id: 'b)',
      question: 'Welches Verkehrsmittel wird am seltensten genutzt?',
      answer: `${minCat.label} mit ${minCat.value} Kindern`,
    },
    {
      id: 'c)',
      question: 'Wie viele Kinder kommen umweltfreundlich zu Fuß oder mit dem Rad?',
      answer: `${fussVal} + ${radVal} = ${envSum} Kinder`,
    },
  ]

  const itemData: DiagrammItemData = {
    title: 'Schulweg der Schulkinder',
    categories,
    maxValue,
    stepY: 100,
    unit: 'Kinder',
    questions,
  }

  return {
    id: 1,
    type: 'balkendiagramm_k3',
    title: 'Balken- & Säulendiagramme auswerten',
    instruction: `Lies die Häufigkeiten am Säulendiagramm (Schulweg von ${sum} Kindern) ab und beantworte die Fragen.`,
    items: [itemData as unknown as string],
    solutionItems: [
      `a) Bus: ${busVal} Kinder`,
      `b) Seltenstes Verkehrsmittel: ${minCat.label} mit ${minCat.value} Kindern`,
      `c) Zu Fuß + Rad: ${fussVal} + ${radVal} = ${envSum} Kinder`,
    ],
  }
}

export interface WahrscheinlichkeitItemData {
  prefix: string
  redBalls: number
  blueBalls: number
  yellowBalls: number
  statements: Array<{ text: string; answer: 'sicher' | 'möglich' | 'unmöglich' }>
}

export function generateWahrscheinlichkeitK3Task(count = 2): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)']
  const taskCount = Math.min(Math.max(1, count), DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT)
  const items: WahrscheinlichkeitItemData[] = []

  for (let i = 0; i < taskCount; i++) {
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`
    let redBalls = 0
    let blueBalls = 0
    let yellowBalls = 0

    const variant = i % 3
    if (variant === 0) {
      redBalls = getRandomInt(3, 6)
      blueBalls = getRandomInt(2, 5)
      yellowBalls = 0
    } else if (variant === 1) {
      redBalls = getRandomInt(3, 5)
      blueBalls = getRandomInt(2, 4)
      yellowBalls = getRandomInt(1, 3)
    } else {
      redBalls = 0
      blueBalls = getRandomInt(3, 5)
      yellowBalls = getRandomInt(2, 5)
    }

    const total = redBalls + blueBalls + yellowBalls

    const colorCounts: Record<string, number> = {
      rot: redBalls,
      blau: blueBalls,
      gelb: yellowBalls,
      grün: 0,
    }

    const candidates: Array<{ text: string; answer: 'sicher' | 'möglich' | 'unmöglich' }> = []

    for (const [colorName, cCount] of Object.entries(colorCounts)) {
      let ans: 'sicher' | 'möglich' | 'unmöglich'
      if (cCount === 0) {
        ans = 'unmöglich'
      } else if (cCount === total) {
        ans = 'sicher'
      } else {
        ans = 'möglich'
      }
      candidates.push({
        text: `Eine ${colorName}e Kugel zu ziehen, ist...`,
        answer: ans,
      })
    }

    const redOrBlue = redBalls + blueBalls
    const rbAns: 'sicher' | 'möglich' | 'unmöglich' =
      redOrBlue === total ? 'sicher' : redOrBlue === 0 ? 'unmöglich' : 'möglich'
    candidates.push({
      text: 'Eine Kugel zu ziehen, die rot oder blau ist, ist...',
      answer: rbAns,
    })

    const blueOrYellow = blueBalls + yellowBalls
    const byAns: 'sicher' | 'möglich' | 'unmöglich' =
      blueOrYellow === total ? 'sicher' : blueOrYellow === 0 ? 'unmöglich' : 'möglich'
    candidates.push({
      text: 'Eine Kugel zu ziehen, die blau oder gelb ist, ist...',
      answer: byAns,
    })

    const statements: Array<{ text: string; answer: 'sicher' | 'möglich' | 'unmöglich' }> = []
    const seenTexts = new Set<string>()
    const targetCount = variant === 0 ? 3 : 2

    const sicherCand = candidates.find((c) => c.answer === 'sicher')
    if (sicherCand) {
      statements.push(sicherCand)
      seenTexts.add(sicherCand.text)
    }

    const unmoeglichCand = candidates.find((c) => c.answer === 'unmöglich' && !seenTexts.has(c.text))
    if (unmoeglichCand && statements.length < targetCount) {
      statements.push(unmoeglichCand)
      seenTexts.add(unmoeglichCand.text)
    }

    const moeglichCand = candidates.find((c) => c.answer === 'möglich' && !seenTexts.has(c.text))
    if (moeglichCand && statements.length < targetCount) {
      statements.push(moeglichCand)
      seenTexts.add(moeglichCand.text)
    }

    for (const c of candidates) {
      if (statements.length >= targetCount) break
      if (!seenTexts.has(c.text)) {
        statements.push(c)
        seenTexts.add(c.text)
      }
    }

    items.push({
      prefix,
      redBalls,
      blueBalls,
      yellowBalls,
      statements,
    })
  }

  const solutionItems = items.map(
    (it) => `${it.prefix} ${it.statements.map((s) => `${s.text} -> ${s.answer.toUpperCase()}`).join(' | ')}`
  )

  return {
    id: 1,
    type: 'wahrscheinlichkeit_k3',
    title: 'Wahrscheinlichkeit (sicher, möglich, unmöglich)',
    instruction:
      'In einer Urne liegen die abgebildeten Kugeln. Beurteile die Aussagen beim blinden Ziehen einer Kugel: Ist das Ereignis sicher, möglich oder unmöglich?',
    items,
    solutionItems,
  }
}

export function generateKombinatorikBaumdiagrammTask(count = 2): GeneratedTask {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)']
  const taskCount = Math.min(Math.max(1, count), DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT)

  const scenarios = [
    {
      name: 'Mia',
      c1: 'T-Shirts',
      items1: ['rot', 'blau', 'grün', 'gelb'],
      c2: 'Hosen',
      items2: ['kurz', 'lang', 'Sport'],
      unit: 'verschiedene Outfits',
    },
    {
      name: 'In der Eisdiele',
      c1: 'Eissorten',
      items1: ['Schoko', 'Vanille', 'Erdbeere', 'Zitrone'],
      c2: 'Behälter',
      items2: ['Waffel', 'Becher'],
      unit: 'verschiedene Kombinationen aus 1 Kugel Eis',
      isPlace: true,
    },
    {
      name: 'Lukas',
      c1: 'Fahrräder',
      items1: ['Mountainbike', 'Rennrad', 'Citybike'],
      c2: 'Helme',
      items2: ['blau', 'rot', 'schwarz'],
      unit: 'verschiedene Fahrrad-Kombinationen',
    },
    {
      name: 'Anna',
      c1: 'Geschenkpapiersorten',
      items1: ['gestreift', 'gepunktet', 'einfarbig'],
      c2: 'Schleifen',
      items2: ['rot', 'gold', 'silber', 'grün'],
      unit: 'verschiedene Geschenkverpackungen',
    },
    {
      name: 'Felix',
      c1: 'Müslisorten',
      items1: ['Schoko-Müsli', 'Früchte-Müsli', 'Knusper-Müsli'],
      c2: 'Milchsorten',
      items2: ['Vollmilch', 'Hafermilch'],
      unit: 'verschiedene Müsli-Frühstücke',
    },
    {
      name: 'Tim',
      c1: 'Brotsorten',
      items1: ['Vollkornbrot', 'Brötchen', 'Toast'],
      c2: 'Beläge',
      items2: ['Käse', 'Marmelade', 'Honig', 'Quark'],
      unit: 'verschiedene Pausenbrote',
    },
  ]

  const startIndex = Math.floor(Math.random() * scenarios.length)
  const items = []

  for (let i = 0; i < taskCount; i++) {
    const sc = scenarios[(startIndex + i) % scenarios.length]
    const prefix = letters[i] || `${String.fromCharCode(97 + i)})`

    const count1 = getRandomInt(2, Math.min(sc.items1.length, 4))
    const count2 = getRandomInt(2, Math.min(sc.items2.length, 3))
    const chosen1 = sc.items1.slice(0, count1)
    const chosen2 = sc.items2.slice(0, count2)

    const prod = count1 * count2
    let text = ''
    if (sc.isPlace) {
      text = `In der Eisdiele gibt es ${count1} Eissorten (${chosen1.join(', ')}) und ${count2} Behälter (${chosen2.join(' oder ')}). Wie viele Kombinationen aus 1 Kugel Eis gibt es?`
    } else {
      text = `${sc.name} hat ${count1} verschiedene ${sc.c1} (${chosen1.join(', ')}) und ${count2} verschiedene ${sc.c2} (${chosen2.join(', ')}). Wie viele ${sc.unit} kann ${sc.name === 'Mia' || sc.name === 'Anna' ? 'sie' : 'er'} kombinieren?`
    }
    const sol = `${count1} · ${count2} = ${prod} ${sc.unit}`

    items.push({
      prefix,
      text,
      sol,
    })
  }

  const solutionItems = items.map((it) => `${it.prefix} ${it.sol}`)

  return {
    id: 1,
    type: 'kombinatorik_baumdiagramm',
    title: 'Kombinatorik (Baumdiagramm / Möglichkeiten)',
    instruction:
      'Ermittle die Anzahl aller Kombinationsmöglichkeiten durch eine Multiplikationsaufgabe oder ein Baumdiagramm.',
    items,
    solutionItems,
  }
}

export function generateSachaufgabenK3Task(count = 2): GeneratedTask {
  return generateRechengeschichtenTask({
    count,
    maxNumber: 1000,
    thema: 'Zahlenraum bis 1.000',
  })
}
