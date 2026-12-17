import type { GeneratedTask } from '@/types/tools'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'

export const K2_MEASURE_PLAN_TYPES = [
  'geld_komma',
  'geld_rueckgeld',
  'geld_vergleich_k2',
  'laengen_messen',
  'laengen_umrechnen',
  'laengen_vergleich',
  'uhrzeit_ablesen_k2',
  'uhrzeit_zeichnen_k2',
  'zeitspannen_k2',
  'kalender_datum',
] as const

export type K2MeasurePlanType = (typeof K2_MEASURE_PLAN_TYPES)[number]

export function isK2MeasurePlanType(type: string): type is K2MeasurePlanType {
  return K2_MEASURE_PLAN_TYPES.some(candidate => candidate === type)
}

export interface K2MeasurePlanItem {
  prefix: string
  level: MathTaskDemandLevel
  plannedDemandLevel: MathTaskDemandLevel
  k2MeasurePlan: true
  cardType: K2MeasurePlanType
  variant:
    | 'moneyCommaConvert'
    | 'moneyCommaAdd'
    | 'moneyCommaError'
    | 'moneyChangeSingle'
    | 'moneyChangeTwo'
    | 'moneyEnough'
    | 'moneyCompareK2'
    | 'moneyCompareSumK2'
    | 'moneyOrderK2'
    | 'lengthMeasureBar'
    | 'lengthCompareBars'
    | 'lengthRulerError'
    | 'lengthConvert'
    | 'lengthToMeter'
    | 'lengthConvertError'
    | 'lengthCompare'
    | 'lengthUnitChoice'
    | 'lengthOrder'
    | 'clockReadK2'
    | 'clockDayNightK2'
    | 'clockHalfErrorK2'
    | 'clockDrawK2'
    | 'clockDrawShiftK2'
    | 'clockMatchK2'
    | 'durationReadK2'
    | 'durationEndK2'
    | 'durationCompareK2'
    | 'calendarFact'
    | 'calendarJump'
    | 'calendarYearRule'
  prompt: string
  solution: string
  space: number
  // Generic display fields
  leftText?: string
  rightText?: string
  answerText?: string
  answerText2?: string
  sign?: '<' | '>' | '='
  centsA?: number
  centsB?: number
  centsResult?: number
  paidCents?: number
  cmA?: number
  cmB?: number
  cmResult?: number
  hour?: number
  minute?: number
  endHour?: number
  endMinute?: number
  durationMin?: number
  unorderedTexts?: string[]
  orderedTexts?: string[]
  unitOptions?: [string, string]
}

function randInt(maxExclusive: number): number {
  return Math.floor(Math.random() * maxExclusive)
}

function pick<T>(arr: readonly T[], index: number, seed: number): T {
  return arr[(index + seed) % arr.length]
}

export function formatEuroCents(cents: number): string {
  const eur = Math.floor(cents / 100)
  const ct = cents % 100
  return `${eur},${String(ct).padStart(2, '0')} €`
}

function formatTime(h: number, m: number): string {
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`
}

// ── 1. Geld mit Komma ───────────────────────────────────────────────────────
function buildGeldKomma(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2MeasurePlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2MeasurePlan: true as const, cardType: 'geld_komma' as const }
  if (level === 'AB_I') {
    const vals = [250, 145, 380, 405, 520, 190, 615, 305]
    const c = pick(vals, index, seed)
    const eur = Math.floor(c / 100)
    const ct = c % 100
    return {
      ...base, variant: 'moneyCommaConvert', prompt: '',
      leftText: `${eur} € ${ct} ct`, answerText: formatEuroCents(c), centsResult: c, space: 0,
      solution: `${eur} € ${ct} ct = ${formatEuroCents(c)}`,
    }
  }
  if (level === 'AB_II') {
    const pairs: Array<[number, number]> = [[230, 150], [340, 220], [180, 250], [410, 190], [260, 140], [325, 175]]
    const [a, b] = pick(pairs, index, seed)
    return {
      ...base, variant: 'moneyCommaAdd', prompt: 'Rechne die Beträge zusammen.',
      leftText: `${formatEuroCents(a)} + ${formatEuroCents(b)}`, answerText: formatEuroCents(a + b),
      centsA: a, centsB: b, centsResult: a + b, space: 0,
      solution: `${formatEuroCents(a)} + ${formatEuroCents(b)} = ${formatEuroCents(a + b)}`,
    }
  }
  const errs = [
    { eur: 1, ct: 5, wrong: '1,50 €' },
    { eur: 2, ct: 5, wrong: '2,50 €' },
    { eur: 3, ct: 8, wrong: '3,80 €' },
    { eur: 4, ct: 2, wrong: '4,20 €' },
  ] as const
  const e = pick(errs, index, seed)
  const exact = e.eur * 100 + e.ct
  return {
    ...base, variant: 'moneyCommaError',
    prompt: `Behauptung: „${e.eur} € ${e.ct} ct sind ${e.wrong}.“ Stimmt das? Verbessere.`,
    answerText: formatEuroCents(exact), centsResult: exact, space: 0,
    solution: `Falsch! ${e.eur} € ${e.ct} ct = ${formatEuroCents(exact)} (die Null vor den einzelnen Cent nicht vergessen).`,
  }
}

// ── 2. Rückgeld ─────────────────────────────────────────────────────────────
function buildGeldRueckgeld(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2MeasurePlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2MeasurePlan: true as const, cardType: 'geld_rueckgeld' as const }
  if (level === 'AB_I') {
    const specs = [
      { item: 'Heft', price: 150, paid: 200 },
      { item: 'Stift', price: 240, paid: 500 },
      { item: 'Buch', price: 650, paid: 1000 },
      { item: 'Ball', price: 380, paid: 500 },
      { item: 'Block', price: 120, paid: 200 },
      { item: 'Spiel', price: 1450, paid: 2000 },
    ] as const
    const s = pick(specs, index, seed)
    const change = s.paid - s.price
    return {
      ...base, variant: 'moneyChangeSingle',
      prompt: `${s.item}: ${formatEuroCents(s.price)} · Bezahlt: ${formatEuroCents(s.paid)}`,
      centsA: s.price, paidCents: s.paid, centsResult: change, answerText: formatEuroCents(change), space: 0,
      solution: `${formatEuroCents(s.paid)} − ${formatEuroCents(s.price)} = ${formatEuroCents(change)} Rückgeld.`,
    }
  }
  if (level === 'AB_II') {
    const specs = [
      { a: 250, b: 180, paid: 500 },
      { a: 320, b: 430, paid: 1000 },
      { a: 450, b: 290, paid: 1000 },
      { a: 160, b: 240, paid: 500 },
    ] as const
    const s = pick(specs, index, seed)
    const sum = s.a + s.b
    const change = s.paid - sum
    return {
      ...base, variant: 'moneyChangeTwo',
      prompt: `Du kaufst für ${formatEuroCents(s.a)} und ${formatEuroCents(s.b)} ein und zahlst mit ${formatEuroCents(s.paid)}.`,
      centsA: sum, paidCents: s.paid, centsResult: change,
      answerText: formatEuroCents(sum), answerText2: formatEuroCents(change), space: 0,
      solution: `Gesamt: ${formatEuroCents(sum)}, Rückgeld: ${formatEuroCents(change)}.`,
    }
  }
  const specs = [
    { a: 350, b: 420, c: 280, budget: 1000 }, // 10,50 -> Nein, 0,50 fehlen
    { a: 290, b: 340, c: 250, budget: 1000 }, // 8,80 -> Ja, 1,20 übrig
    { a: 460, b: 310, c: 290, budget: 1000 }, // 10,60 -> Nein, 0,60 fehlen
  ] as const
  const s = pick(specs, index, seed)
  const total = s.a + s.b + s.c
  const enough = total <= s.budget
  const diff = Math.abs(s.budget - total)
  return {
    ...base, variant: 'moneyEnough',
    prompt: `Reichen ${formatEuroCents(s.budget)} für ${formatEuroCents(s.a)}, ${formatEuroCents(s.b)} und ${formatEuroCents(s.c)}?`,
    centsA: total, paidCents: s.budget, centsResult: diff,
    answerText: enough ? 'Ja' : 'Nein', answerText2: formatEuroCents(diff), space: 0,
    solution: `${enough ? 'Ja' : 'Nein'}: Gesamt ${formatEuroCents(total)} (${formatEuroCents(diff)} ${enough ? 'übrig' : 'fehlen'}).`,
  }
}

// ── 3. Geld vergleichen K2 ──────────────────────────────────────────────────
function buildGeldVergleichK2(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2MeasurePlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2MeasurePlan: true as const, cardType: 'geld_vergleich_k2' as const }
  if (level === 'AB_I') {
    const pairs: Array<{ l: string; lv: number; r: string; rv: number }> = [
      { l: '1,50 €', lv: 150, r: '150 ct', rv: 150 },
      { l: '2,05 €', lv: 205, r: '2,50 €', rv: 250 },
      { l: '3,40 €', lv: 340, r: '304 ct', rv: 304 },
      { l: '0,95 €', lv: 95, r: '1,00 €', rv: 100 },
      { l: '4,20 €', lv: 420, r: '420 ct', rv: 420 },
      { l: '5,10 €', lv: 510, r: '5,01 €', rv: 501 },
    ]
    const p = pick(pairs, index, seed)
    const sign: '<' | '>' | '=' = p.lv < p.rv ? '<' : p.lv > p.rv ? '>' : '='
    return { ...base, variant: 'moneyCompareK2', prompt: '', leftText: p.l, rightText: p.r, centsA: p.lv, centsB: p.rv, sign, space: 0, solution: `${p.l} ${sign} ${p.r}` }
  }
  if (level === 'AB_II') {
    const pairs = [
      { l: '2,50 € + 1,50 €', lv: 400, r: '4,00 €', rv: 400 },
      { l: '3,20 € + 0,90 €', lv: 410, r: '4,00 €', rv: 400 },
      { l: '5,00 € − 1,40 €', lv: 360, r: '3,80 €', rv: 380 },
      { l: '1,80 € + 2,20 €', lv: 400, r: '400 ct', rv: 400 },
    ] as const
    const p = pick(pairs, index, seed)
    const sign: '<' | '>' | '=' = p.lv < p.rv ? '<' : p.lv > p.rv ? '>' : '='
    return { ...base, variant: 'moneyCompareSumK2', prompt: 'Rechne aus und vergleiche.', leftText: p.l, rightText: p.r, centsA: p.lv, centsB: p.rv, sign, space: 0, solution: `${p.l} ${sign} ${p.r}` }
  }
  const sets = [
    [250, 205, 195, 255],
    [140, 104, 410, 145],
    [320, 302, 290, 325],
  ]
  const raw = [...pick(sets, index, seed)]
  const sorted = [...raw].sort((a, b) => a - b)
  return {
    ...base, variant: 'moneyOrderK2', prompt: 'Ordne die Geldbeträge vom kleinsten zum größten Betrag.',
    unorderedTexts: raw.map(formatEuroCents), orderedTexts: sorted.map(formatEuroCents), space: 0,
    solution: sorted.map(formatEuroCents).join(' < '),
  }
}

// ── 4. Längen messen (m & cm) ───────────────────────────────────────────────
function buildLaengenMessen(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2MeasurePlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2MeasurePlan: true as const, cardType: 'laengen_messen' as const }
  const cms = [4, 6, 3, 7, 5, 8]
  const cmA = pick(cms, index, seed)
  if (level === 'AB_I') {
    return { ...base, variant: 'lengthMeasureBar', prompt: 'Miss die Strecke genau mit deinem Lineal.', cmA, cmResult: cmA, answerText: `${cmA} cm`, space: 0, solution: `${cmA} cm` }
  }
  if (level === 'AB_II') {
    const cmB = cmA >= 6 ? cmA - 2 : cmA + 2
    const diff = Math.abs(cmA - cmB)
    return {
      ...base, variant: 'lengthCompareBars', prompt: 'Miss beide Strecken. Wie viele cm ist die längere Strecke länger?',
      cmA, cmB, cmResult: diff, answerText: `${diff} cm`, space: 0,
      solution: `Strecke 1: ${cmA} cm, Strecke 2: ${cmB} cm → Unterschied: ${diff} cm.`,
    }
  }
  const actual = pick([5, 6, 4, 7], index, seed)
  return {
    ...base, variant: 'lengthRulerError',
    prompt: `Leo legt das Lineal bei 1 cm an und liest am Ende ${actual + 1} cm ab. Wie lang ist der Stift wirklich?`,
    cmA: actual, cmResult: actual, answerText: `${actual} cm`, space: 0,
    solution: `${actual} cm (${actual + 1} cm − 1 cm = ${actual} cm; immer bei 0 anlegen!).`,
  }
}

// ── 5. Längen umrechnen (m ↔ cm) ────────────────────────────────────────────
function buildLaengenUmrechnen(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2MeasurePlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2MeasurePlan: true as const, cardType: 'laengen_umrechnen' as const }
  if (level === 'AB_I') {
    const vals = [125, 240, 108, 350, 175, 205, 410, 160]
    const cm = pick(vals, index, seed)
    const m = Math.floor(cm / 100)
    const rest = cm % 100
    return { ...base, variant: 'lengthConvert', prompt: '', leftText: `${m} m ${rest} cm`, answerText: `${cm} cm`, cmResult: cm, space: 0, solution: `${m} m ${rest} cm = ${cm} cm` }
  }
  if (level === 'AB_II') {
    const vals = [65, 38, 72, 45, 84, 27]
    const cm = pick(vals, index, seed)
    const miss = 100 - cm
    return { ...base, variant: 'lengthToMeter', prompt: 'Ergänze bis zu 1 m (100 cm).', cmA: cm, cmResult: miss, answerText: `${miss} cm`, space: 0, solution: `${cm} cm + ${miss} cm = 100 cm = 1 m.` }
  }
  const errs = [
    { m: 1, cm: 5, wrong: '150 cm' },
    { m: 2, cm: 8, wrong: '280 cm' },
    { m: 1, cm: 4, wrong: '140 cm' },
  ] as const
  const e = pick(errs, index, seed)
  const exact = e.m * 100 + e.cm
  return {
    ...base, variant: 'lengthConvertError',
    prompt: `Behauptung: „${e.m} m ${e.cm} cm sind ${e.wrong}.“ Stimmt das? Verbessere.`,
    cmResult: exact, answerText: `${exact} cm`, space: 0,
    solution: `Falsch! ${e.m} m ${e.cm} cm = ${exact} cm (1 m = 100 cm).`,
  }
}

// ── 6. Längen vergleichen ───────────────────────────────────────────────────
function buildLaengenVergleich(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2MeasurePlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2MeasurePlan: true as const, cardType: 'laengen_vergleich' as const }
  if (level === 'AB_I') {
    const pairs = [
      { l: '1 m 30 cm', lv: 130, r: '130 cm', rv: 130 },
      { l: '2 m', lv: 200, r: '195 cm', rv: 195 },
      { l: '1 m 5 cm', lv: 105, r: '150 cm', rv: 150 },
      { l: '85 cm', lv: 85, r: '1 m', rv: 100 },
      { l: '2 m 40 cm', lv: 240, r: '240 cm', rv: 240 },
      { l: '3 m 10 cm', lv: 310, r: '301 cm', rv: 301 },
    ] as const
    const p = pick(pairs, index, seed)
    const sign: '<' | '>' | '=' = p.lv < p.rv ? '<' : p.lv > p.rv ? '>' : '='
    return { ...base, variant: 'lengthCompare', prompt: '', leftText: p.l, rightText: p.r, cmA: p.lv, cmB: p.rv, sign, space: 0, solution: `${p.l} ${sign} ${p.r}` }
  }
  if (level === 'AB_II') {
    const items: Array<{ obj: string; num: number; ok: string; bad: string }> = [
      { obj: 'Ein neuer Bleistift ist etwa', num: 17, ok: 'cm', bad: 'm' },
      { obj: 'Eine Klassenzimmertür ist etwa', num: 2, ok: 'm', bad: 'cm' },
      { obj: 'Ein Mathebuch ist etwa', num: 30, ok: 'cm', bad: 'm' },
      { obj: 'Ein kleines Auto ist etwa', num: 4, ok: 'm', bad: 'cm' },
    ]
    const it = pick(items, index, seed)
    return {
      ...base, variant: 'lengthUnitChoice', prompt: `${it.obj} ${it.num} ___ lang/hoch. Welche Einheit passt?`,
      unitOptions: ['cm', 'm'], answerText: it.ok, space: 0,
      solution: `${it.num} ${it.ok}.`,
    }
  }
  const raw = pick([
    [{ t: '1 m 20 cm', v: 120 }, { t: '95 cm', v: 95 }, { t: '2 m', v: 200 }, { t: '105 cm', v: 105 }],
    [{ t: '1 m 50 cm', v: 150 }, { t: '1 m 5 cm', v: 105 }, { t: '90 cm', v: 90 }, { t: '160 cm', v: 160 }],
  ], index, seed)
  const sorted = [...raw].sort((a, b) => a.v - b.v)
  return {
    ...base, variant: 'lengthOrder', prompt: 'Ordne die Längen von kurz nach lang.',
    unorderedTexts: raw.map(x => x.t), orderedTexts: sorted.map(x => x.t), space: 0,
    solution: sorted.map(x => x.t).join(' < '),
  }
}

// ── 7 & 8. Uhrzeit ablesen & einzeichnen (Klasse 2: :00, :15, :30, :45) ────
const K2_TIMES: Array<{ h: number; m: number }> = [
  { h: 3, m: 30 }, { h: 8, m: 15 }, { h: 10, m: 45 }, { h: 6, m: 30 },
  { h: 4, m: 15 }, { h: 9, m: 45 }, { h: 2, m: 30 }, { h: 7, m: 15 },
]

function buildUhrAblesenK2(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2MeasurePlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2MeasurePlan: true as const, cardType: 'uhrzeit_ablesen_k2' as const }
  const t = pick(K2_TIMES, index, seed)
  if (level === 'AB_I') {
    return { ...base, variant: 'clockReadK2', prompt: '', hour: t.h, minute: t.m, answerText: formatTime(t.h, t.m), space: 0, solution: `${formatTime(t.h, t.m)} Uhr` }
  }
  if (level === 'AB_II') {
    const pmH = t.h + 12
    return {
      ...base, variant: 'clockDayNightK2', prompt: 'Schreibe beide Uhrzeiten auf (Vormittag und Nachmittag).',
      hour: t.h, minute: t.m, answerText: formatTime(t.h, t.m), answerText2: formatTime(pmH, t.m), space: 0,
      solution: `${formatTime(t.h, t.m)} Uhr und ${formatTime(pmH, t.m)} Uhr.`,
    }
  }
  const h = pick([3, 5, 7, 8], index, seed)
  return {
    ...base, variant: 'clockHalfErrorK2',
    prompt: `Behauptung: „Es ist halb ${h + 1}, also ${formatTime(h + 1, 30)} Uhr.“ Stimmt das? Verbessere.`,
    hour: h, minute: 30, answerText: formatTime(h, 30), space: 0,
    solution: `Falsch! Halb ${h + 1} bedeutet ${formatTime(h, 30)} Uhr (die Hälfte zur ${h + 1} ist geschafft).`,
  }
}

function buildUhrZeichnenK2(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2MeasurePlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2MeasurePlan: true as const, cardType: 'uhrzeit_zeichnen_k2' as const }
  const t = pick(K2_TIMES, index, seed)
  if (level === 'AB_I') {
    return { ...base, variant: 'clockDrawK2', prompt: `${formatTime(t.h, t.m)} Uhr`, hour: t.h, minute: t.m, answerText: formatTime(t.h, t.m), space: 0, solution: `Zeiger auf ${formatTime(t.h, t.m)} Uhr.` }
  }
  if (level === 'AB_II') {
    const addMin = 30
    const total = t.h * 60 + t.m + addMin
    const endH = Math.floor(total / 60)
    const endM = total % 60
    return {
      ...base, variant: 'clockDrawShiftK2',
      prompt: `Start: ${formatTime(t.h, t.m)} Uhr. Zeichne die Uhrzeit 30 Minuten später ein.`,
      hour: endH, minute: endM, answerText: formatTime(endH, endM), space: 0,
      solution: `${formatTime(t.h, t.m)} + 30 min = ${formatTime(endH, endM)} Uhr.`,
    }
  }
  const h = pick([2, 4, 6, 9], index, seed)
  return {
    ...base, variant: 'clockMatchK2',
    prompt: `Wie heißt „Viertel vor ${h + 1}“ als digitale Uhrzeit? Zeichne beide Zeiger ein.`,
    hour: h, minute: 45, answerText: formatTime(h, 45), space: 0,
    solution: `Viertel vor ${h + 1} = ${formatTime(h, 45)} Uhr.`,
  }
}

// ── 9. Zeitspannen K2 ───────────────────────────────────────────────────────
function buildZeitspannenK2(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2MeasurePlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2MeasurePlan: true as const, cardType: 'zeitspannen_k2' as const }
  const specs = [
    { sh: 8, sm: 0, dur: 45, eh: 8, em: 45 },
    { sh: 9, sm: 15, dur: 30, eh: 9, em: 45 },
    { sh: 10, sm: 30, dur: 60, eh: 11, em: 30 },
    { sh: 14, sm: 0, dur: 90, eh: 15, em: 30 },
    { sh: 15, sm: 30, dur: 45, eh: 16, em: 15 },
    { sh: 11, sm: 15, dur: 45, eh: 12, em: 0 },
  ] as const
  const s = pick(specs, index, seed)
  if (level === 'AB_I') {
    return {
      ...base, variant: 'durationReadK2',
      prompt: `Von ${formatTime(s.sh, s.sm)} Uhr bis ${formatTime(s.eh, s.em)} Uhr`,
      hour: s.sh, minute: s.sm, endHour: s.eh, endMinute: s.em, durationMin: s.dur,
      answerText: `${s.dur} min`, space: 0,
      solution: `${s.dur} Minuten.`,
    }
  }
  if (level === 'AB_II') {
    return {
      ...base, variant: 'durationEndK2',
      prompt: `Das Training beginnt um ${formatTime(s.sh, s.sm)} Uhr und dauert ${s.dur} Minuten. Wann endet es?`,
      hour: s.sh, minute: s.sm, endHour: s.eh, endMinute: s.em, durationMin: s.dur,
      answerText: `${formatTime(s.eh, s.em)} Uhr`, space: 0,
      solution: `Ende: ${formatTime(s.eh, s.em)} Uhr.`,
    }
  }
  return {
    ...base, variant: 'durationCompareK2',
    prompt: `Mia liest von 15:15 bis 16:00 Uhr. Tom liest 50 Minuten. Wer liest länger und um wie viele Minuten?`,
    durationMin: 45, answerText: 'Tom', answerText2: '5 min', space: 0,
    solution: `Mia liest 45 min, Tom 50 min → Tom liest 5 Minuten länger.`,
  }
}

// ── 10. Kalender & Datum ────────────────────────────────────────────────────
function buildKalenderK2(prefix: string, level: MathTaskDemandLevel, index: number, seed: number): K2MeasurePlanItem {
  const base = { prefix, level, plannedDemandLevel: level, k2MeasurePlan: true as const, cardType: 'kalender_datum' as const }
  if (level === 'AB_I') {
    const facts = [
      { q: 'Welcher Monat kommt direkt nach dem März?', a: 'April' },
      { q: 'Welcher Monat kommt direkt vor dem Oktober?', a: 'September' },
      { q: 'Wie viele Monate hat ein ganzes Jahr?', a: '12' },
      { q: 'Wie viele Tage hat eine Woche?', a: '7' },
      { q: 'Wie heißt der 12. Monat im Jahr?', a: 'Dezember' },
      { q: 'Wie heißt der 1. Monat im Jahr?', a: 'Januar' },
    ] as const
    const f = pick(facts, index, seed)
    return { ...base, variant: 'calendarFact', prompt: f.q, answerText: f.a, space: 0, solution: f.a }
  }
  if (level === 'AB_II') {
    const jumps = [
      { q: 'Heute ist der 10. Mai. Welches Datum ist genau in 1 Woche?', a: '17. Mai' },
      { q: 'Heute ist der 14. Juni. Welches Datum war vor 1 Woche?', a: '7. Juni' },
      { q: 'Heute ist der 5. April. Welches Datum ist in 2 Wochen?', a: '19. April' },
      { q: 'Heute ist der 20. Oktober. Welches Datum ist in 1 Woche?', a: '27. Oktober' },
    ] as const
    const j = pick(jumps, index, seed)
    return { ...base, variant: 'calendarJump', prompt: j.q, answerText: j.a, space: 0, solution: j.a }
  }
  const rules = [
    { q: 'Der April hat 30 Tage. Heute ist der 28. April. Welches Datum ist in 4 Tagen?', a: '2. Mai' },
    { q: 'Der Juni hat 30 Tage. Heute ist der 29. Juni. Welches Datum ist in 3 Tagen?', a: '2. Juli' },
    { q: 'Der März hat 31 Tage. Heute ist der 30. März. Welches Datum ist in 3 Tagen?', a: '2. April' },
  ] as const
  const r = pick(rules, index, seed)
  return { ...base, variant: 'calendarYearRule', prompt: r.q, answerText: r.a, space: 0, solution: r.a }
}

const META: Record<K2MeasurePlanType, { title: string; instruction: string }> = {
  geld_komma: { title: 'Geld mit Komma (€ und ct)', instruction: 'Schreibe Geldbeträge sauber mit Komma (zwei Stellen für die Cent).' },
  geld_rueckgeld: { title: 'Einkaufen und Rückgeld berechnen', instruction: 'Berechne das passende Rückgeld sorgfältig.' },
  geld_vergleich_k2: { title: 'Geldbeträge vergleichen (<, >, =)', instruction: 'Wandle bei Bedarf um und setze <, > oder = ein.' },
  laengen_messen: { title: 'Längen mit dem Lineal messen', instruction: 'Lege das Lineal exakt an der 0 an und miss in Zentimetern (cm).' },
  laengen_umrechnen: { title: 'Längen umrechnen (m und cm)', instruction: 'Merke: 1 m = 100 cm. Wandle die Längen sauber um.' },
  laengen_vergleich: { title: 'Längen vergleichen und ordnen', instruction: 'Achte auf die Einheiten (m und cm) und vergleiche genau.' },
  uhrzeit_ablesen_k2: { title: 'Uhrzeiten ablesen (Viertel- & halbe Stunden)', instruction: 'Lies Stunden- und Minutenzeiger genau ab.' },
  uhrzeit_zeichnen_k2: { title: 'Uhrzeiten einzeichnen (Klasse 2)', instruction: 'Zeichne den kurzen Stundenzeiger und den langen Minutenzeiger sauber ein.' },
  zeitspannen_k2: { title: 'Zeitspannen berechnen', instruction: 'Berechne die Dauer in Minuten oder bestimme die Endzeit.' },
  kalender_datum: { title: 'Kalender, Monate und Datum', instruction: 'Nutze dein Kalenderwissen (Wochen, Monate, Monatsübergang).' },
}

export function generateK2MeasurePlan(
  type: K2MeasurePlanType,
  levels: MathTaskDemandLevel[]
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seed = randInt(11)

  const items: K2MeasurePlanItem[] = safeLevels.map((level, index) => {
    const prefix = `${String.fromCharCode(97 + index)})`
    switch (type) {
      case 'geld_komma': return buildGeldKomma(prefix, level, index, seed)
      case 'geld_rueckgeld': return buildGeldRueckgeld(prefix, level, index, seed)
      case 'geld_vergleich_k2': return buildGeldVergleichK2(prefix, level, index, seed)
      case 'laengen_messen': return buildLaengenMessen(prefix, level, index, seed)
      case 'laengen_umrechnen': return buildLaengenUmrechnen(prefix, level, index, seed)
      case 'laengen_vergleich': return buildLaengenVergleich(prefix, level, index, seed)
      case 'uhrzeit_ablesen_k2': return buildUhrAblesenK2(prefix, level, index, seed)
      case 'uhrzeit_zeichnen_k2': return buildUhrZeichnenK2(prefix, level, index, seed)
      case 'zeitspannen_k2': return buildZeitspannenK2(prefix, level, index, seed)
      case 'kalender_datum': return buildKalenderK2(prefix, level, index, seed)
    }
  })

  return {
    id: 1,
    type,
    title: META[type].title,
    instruction: META[type].instruction,
    items,
    solutionItems: items.map(item => `${item.prefix} ${item.solution}`),
  }
}
