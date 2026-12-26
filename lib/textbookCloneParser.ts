import type {
  AssistantSubject,
  WorksheetAssistantActionPlan,
} from './worksheetAssistantTypes'

export type TextbookSubject =
  | 'Mathematik'
  | 'Deutsch'
  | 'Sachunterricht'
  | 'Englisch'

export type TextbookGradeLabel =
  | '1. Klasse'
  | '2. Klasse'
  | '3. Klasse'
  | '4. Klasse'

export type TextbookOperation = 'add' | 'sub' | 'mul' | 'div'
export type TextbookNumberRange = 10 | 20 | 100 | 1000 | 1000000

export interface TextbookDetectedMetadata {
  subject: TextbookSubject
  gradeLabel: TextbookGradeLabel
  topicId?: string
  numberRange?: TextbookNumberRange
  operations: TextbookOperation[]
  hasTenCrossing: boolean
  units: string[]
  sampleCount: number
  pageRef?: string
}

export interface TextbookCloneResult {
  ok: boolean
  error?: string
  summary: string
  detectedMetadata: TextbookDetectedMetadata
  copyrightNote: string
  plan: WorksheetAssistantActionPlan
}

const COPYRIGHT_NOTE =
  '100 % neu generierte Parallelaufgaben ohne Übernahme geschützter Vorlagen.'

const EMPTY_INPUT_ERROR =
  'Bitte füge zuerst Aufgaben oder einen kurzen Buchausschnitt ein.'

const PAGE_REF_RE = /\b(S\.|Seite)\s*(\d{1,4})\b/i
const PAGE_REF_STRIP_RE = /\b(?:S\.|Seite)\s*\d{1,4}\s*[:.,;\-–—]?\s*/gi
const EXPLICIT_GRADE_RE =
  /\b(?:Klasse|Kl\.?)\s*([1-4])\b|\b([1-4])\.\s*Klasse\b/i
const MATH_EXPR_RE = /(\d{1,7})\s*([+\-−·*×:÷/])\s*(\d{1,7})/g

interface MathExprSample {
  a: number
  b: number
  op: TextbookOperation
}

function toAssistantSubject(subject: TextbookSubject): AssistantSubject {
  if (subject === 'Sachunterricht') return 'Sachunterricht (HSU)'
  return subject
}

function toGradeLabel(grade: 1 | 2 | 3 | 4): TextbookGradeLabel {
  return `${grade}. Klasse` as TextbookGradeLabel
}

function mapOperator(symbol: string): TextbookOperation {
  if (symbol === '+') return 'add'
  if (symbol === '-' || symbol === '−') return 'sub'
  if (symbol === '·' || symbol === '*' || symbol === '×') return 'mul'
  return 'div'
}

function extractPageRef(text: string): string | undefined {
  const match = text.match(PAGE_REF_RE)
  if (!match) return undefined
  const prefix = match[1].toLowerCase().startsWith('s.') ? 'S.' : 'Seite'
  return `${prefix} ${match[2]}`
}

function extractExplicitGrade(text: string): (1 | 2 | 3 | 4) | undefined {
  const match = text.match(EXPLICIT_GRADE_RE)
  if (!match) return undefined
  const raw = Number(match[1] || match[2])
  if (raw === 1 || raw === 2 || raw === 3 || raw === 4) return raw
  return undefined
}

function extractMathExpressions(text: string): MathExprSample[] {
  // Strip page references (e.g. "S. 42: 14+8") so "42: 14" is never misread as division.
  const cleaned = text.replace(PAGE_REF_STRIP_RE, ' ')
  const samples: MathExprSample[] = []
  let match: RegExpExecArray | null
  MATH_EXPR_RE.lastIndex = 0
  while ((match = MATH_EXPR_RE.exec(cleaned)) !== null) {
    const a = Number(match[1])
    const b = Number(match[3])
    if (!Number.isFinite(a) || !Number.isFinite(b)) continue
    samples.push({
      a,
      b,
      op: mapOperator(match[2]),
    })
  }
  return samples
}

function detectUnits(text: string): string[] {
  const found: string[] = []
  const add = (unit: string) => {
    if (!found.includes(unit)) found.push(unit)
  }

  if (/€|\b(?:euro|eur|cent|ct)\b/i.test(text)) add('€')
  if (/\bmm\b|millimeter/i.test(text)) add('mm')
  if (/\bcm\b|zentimeter/i.test(text)) add('cm')
  if (/\bkm\b|kilometer/i.test(text)) add('km')
  if (/\d\s*m\b|\bmeter\b/i.test(text)) add('m')
  if (/\buhr\b|uhrzeit/i.test(text)) add('Uhr')
  if (/\bstd\.?\b|stunde\w*/i.test(text)) add('Std')
  if (/\bmin\.?\b|minute\w*/i.test(text)) add('Min')
  if (/\bkg\b|kilogramm/i.test(text)) add('kg')
  if (/\d\s*g\b|\bgramm\b/i.test(text)) add('g')
  if (/\bml\b|milliliter/i.test(text)) add('ml')
  if (/\d\s*l\b|\bliter\b/i.test(text)) add('l')

  return found
}

function countPatternMatches(text: string, patterns: RegExp[]): number {
  let score = 0
  for (let i = 0; i < patterns.length; i++) {
    if (patterns[i].test(text)) score += 1
  }
  return score
}

const MATH_PATTERNS: RegExp[] = [
  /\bmathe(?:matik)?\b/i,
  /\baddition\b/i,
  /\bsubtraktion\b/i,
  /\bmultiplikation\b/i,
  /\bdivision\b/i,
  /\beinmaleins\b|\b1\s*[x×·]\s*1\b/i,
  /\bschriftlich\w*/i,
  /\bhalbschriftlich\w*/i,
  /\bsachaufgabe\w*/i,
  /\bgeld\b|\beuro\b|€/i,
  /\buhr(?:zeit)?\b/i,
  /\bcm\b|\bmeter\b/i,
  /\breche(?:nhaus|nhäuser|nhaeuser|ngeschichte\w*)\b/i,
  /\bzahlenmauer\w*/i,
  /\bzehnerübergang\b|\bzehneruebergang\b/i,
  /\bzahlenraum\b|\bzr\s*\d+/i,
]

const DEUTSCH_PATTERNS: RegExp[] = [
  /\bdeutsch\b/i,
  /\bnomen\b/i,
  /\bverb(?:en)?\b/i,
  /\badjektiv\w*/i,
  /\bsilbe\w*/i,
  /\bsatzglied\w*/i,
  /\bpräteritum\b|\bpraeteritum\b/i,
  /\bdiktat\w*/i,
  /\brechtschreibung\b/i,
  /\bdas\s*\/\s*dass\b/i,
  /\bgedicht\w*/i,
  /\bwortart\w*/i,
  /\bartikel\b|\beinzahl\b|\bmehrzahl\b|\bwörtliche\s+rede\b/i,
]

const HSU_PATTERNS: RegExp[] = [
  /\bsachunterricht\b|\bhsu\b/i,
  /\bfahrrad\w*/i,
  /\bwasserkreislauf\b/i,
  /\bbayern\b/i,
  /\bwald\w*/i,
  /\bjahreszeit\w*/i,
  /\bkörper\w*|\bkoerper\w*/i,
  /\bsinne\b|\bsinnesorgan\w*/i,
  /\bwetter\b/i,
  /\bmüll\w*|\bmuell\w*/i,
  /\bverkehr\w*/i,
  /\bplanet\w*/i,
  /\bfeuerwehr\w*/i,
  /\bpflanze\w*|\bblütenpflanze\w*/i,
  /\bmagnet\w*|\bstromkreis\w*/i,
]

const ENGLISH_PATTERNS: RegExp[] = [
  /\benglish\b/i,
  /\benglisch\b/i,
  /\bvocabulary\b/i,
  /\bschool\b/i,
  /\banimals\b/i,
  /\bfamily\b/i,
  /\bweather\b/i,
  /\bfood\b/i,
  /\bcolou?rs\b/i,
  /\bin\s+town\b/i,
  /\bdialog\w*/i,
  /\blistening\b/i,
]

function detectSubject(text: string, mathSampleCount: number): TextbookSubject {
  const mathScore =
    countPatternMatches(text, MATH_PATTERNS) * 2 +
    (mathSampleCount > 0 ? 4 + Math.min(mathSampleCount, 4) : 0)
  const deutschScore = countPatternMatches(text, DEUTSCH_PATTERNS) * 2
  const hsuScore = countPatternMatches(text, HSU_PATTERNS) * 2
  const englishScore = countPatternMatches(text, ENGLISH_PATTERNS) * 2

  const candidates: Array<{ subject: TextbookSubject; score: number }> = [
    { subject: 'Mathematik', score: mathScore },
    { subject: 'Deutsch', score: deutschScore },
    { subject: 'Sachunterricht', score: hsuScore },
    { subject: 'Englisch', score: englishScore },
  ]

  let best = candidates[0]
  for (let i = 1; i < candidates.length; i++) {
    if (candidates[i].score > best.score) best = candidates[i]
  }
  return best.score > 0 ? best.subject : 'Mathematik'
}

function classifyNumberRange(maxVal: number): TextbookNumberRange {
  if (maxVal <= 10) return 10
  if (maxVal <= 20) return 20
  if (maxVal <= 100) return 100
  if (maxVal <= 1000) return 1000
  return 1000000
}

function detectRangeFromKeywords(text: string): TextbookNumberRange | undefined {
  if (/\b(?:1\.?000\.?000|million)\b/i.test(text)) return 1000000
  if (/\bzr\s*1\.?000\b|\btausenderraum\b/i.test(text)) return 1000
  if (/\bzr\s*100\b|\bhunderterraum\b/i.test(text)) return 100
  if (/\bzr\s*20\b|\bzwanzigerraum\b/i.test(text)) return 20
  if (/\bzr\s*10\b/i.test(text)) return 10
  return undefined
}

function analyzeMathSamples(
  samples: MathExprSample[],
  text: string
): {
  operations: TextbookOperation[]
  numberRange?: TextbookNumberRange
  hasTenCrossing: boolean
} {
  const operations: TextbookOperation[] = []
  const addOp = (op: TextbookOperation) => {
    if (!operations.includes(op)) operations.push(op)
  }

  let hasTenCrossing = false
  let maxVal = 0

  for (let i = 0; i < samples.length; i++) {
    const { a, b, op } = samples[i]
    addOp(op)
    if (a > maxVal) maxVal = a
    if (b > maxVal) maxVal = b

    if (op === 'add') {
      const sum = a + b
      if (sum > maxVal) maxVal = sum
      if ((a >= 10 || b >= 10 || sum > 10) && (a % 10) + (b % 10) >= 10) {
        hasTenCrossing = true
      }
    } else if (op === 'sub') {
      const diff = a - b
      if (diff > maxVal) maxVal = diff
      if (a >= 10 && a % 10 < b % 10) {
        hasTenCrossing = true
      }
    } else if (op === 'mul') {
      const prod = a * b
      if (prod > maxVal) maxVal = prod
    }
  }

  if (operations.length === 0) {
    if (/\baddition\b|\bplus\b/i.test(text)) addOp('add')
    if (/\bsubtraktion\b|\bminus\b/i.test(text)) addOp('sub')
    if (/\bmultiplikation\b|\beinmaleins\b|\b1\s*[x×·]\s*1\b/i.test(text)) {
      addOp('mul')
    }
    if (/\bdivision\b|\bgeteilt\b/i.test(text)) addOp('div')
  }

  const numberRange =
    samples.length > 0
      ? classifyNumberRange(maxVal)
      : detectRangeFromKeywords(text)

  return { operations, numberRange, hasTenCrossing }
}

function inferGrade(
  subject: TextbookSubject,
  text: string,
  explicitGrade: (1 | 2 | 3 | 4) | undefined,
  numberRange: TextbookNumberRange | undefined,
  operations: TextbookOperation[]
): 1 | 2 | 3 | 4 {
  if (explicitGrade) return explicitGrade

  if (subject === 'Mathematik') {
    if (numberRange === 10 || numberRange === 20) return 1
    if (numberRange === 1000000) return 4
    if (numberRange === 1000 || /\bschriftlich\w*/i.test(text)) return 3
    if (
      numberRange === 100 ||
      operations.includes('mul') ||
      operations.includes('div') ||
      /\beinmaleins\b|\b1\s*[x×·]\s*1\b/i.test(text)
    ) {
      return 2
    }
    return 2
  }

  if (subject === 'Deutsch') {
    if (/\bsatzglied\w*|\bpräteritum\b|\bpraeteritum\b|\bdas\s*\/\s*dass\b/i.test(text)) {
      return 3
    }
    if (/\bsilbe\w*|\banlaut\w*|\breim\w*/i.test(text)) return 1
    return 2
  }

  if (subject === 'Sachunterricht') {
    if (/\bfahrrad\w*|\bverkehr\w*|\bwasser\w*|\bbayern\b|\bplanet\w*|\bfeuerwehr\w*|\bmüll\w*/i.test(text)) {
      return 4
    }
    if (/\bsinne\b|\bjahreszeit\w*|\bkörper\w*/i.test(text)) return 2
    return 3
  }

  // Englisch
  if (/\bin\s+town\b|\bdialog\w*|\blistening\b/i.test(text)) return 4
  return 3
}

function resolveTopic(
  subject: TextbookSubject,
  grade: 1 | 2 | 3 | 4,
  text: string,
  numberRange: TextbookNumberRange | undefined,
  operations: TextbookOperation[],
  hasTenCrossing: boolean,
  units: string[]
): { topicId: string; topicTitle: string } {
  if (subject === 'Mathematik') {
    if (grade === 1) {
      if (units.includes('€')) {
        return { topicId: 'k1_geld', topicTitle: 'Geld – Euro und Cent bis 20 €' }
      }
      if (units.includes('Uhr') || units.includes('Std') || units.includes('Min')) {
        return { topicId: 'k1_groessen_zeit', topicTitle: 'Zeit & Uhrzeit' }
      }
      if (numberRange === 10) {
        return { topicId: 'k1_zr10_plusminus', topicTitle: 'Plus- und Minusaufgaben im ZR 10' }
      }
      if (hasTenCrossing) {
        return { topicId: 'k1_zr20_mit_uebergang', topicTitle: 'Mit Zehnerübergang (ZR 20)' }
      }
      return { topicId: 'k1_zr20_ohne_uebergang', topicTitle: 'Plus und Minus ohne Zehnerübergang (ZR 20)' }
    }

    if (grade === 2) {
      if (units.includes('€')) {
        return { topicId: 'k2_geld_komma', topicTitle: 'Geld mit Komma (€/ct)' }
      }
      if (units.includes('cm') || units.includes('m') || units.includes('mm')) {
        return { topicId: 'k2_laengen_messen', topicTitle: 'Längen messen & vergleichen' }
      }
      if (units.includes('Uhr') || units.includes('Std') || units.includes('Min')) {
        return { topicId: 'k2_uhrzeit_kalender', topicTitle: 'Uhrzeit, Zeitspannen & Kalender' }
      }
      const onlyMul = operations.includes('mul') && !operations.includes('add') && !operations.includes('sub')
      const onlyDiv = operations.includes('div') && !operations.includes('add') && !operations.includes('sub')
      if (onlyMul) {
        return { topicId: 'k2_basic_multiply', topicTitle: 'Einmaleins · Multiplikation' }
      }
      if (onlyDiv) {
        return { topicId: 'k2_basic_divide', topicTitle: 'Teilen · Division' }
      }
      return {
        topicId: 'k2_zr100_plusminus',
        topicTitle: hasTenCrossing
          ? 'Addition & Subtraktion mit Zehnerübergang (ZR 100)'
          : 'Addition & Subtraktion (ZR 100)',
      }
    }

    if (grade === 3) {
      if (operations.includes('mul') && !operations.includes('add') && !operations.includes('sub')) {
        return { topicId: 'k3_basic_multiply', topicTitle: 'Einmaleins · Multiplikation' }
      }
      if (/\bschriftlich\w*/i.test(text) || numberRange === 1000) {
        return {
          topicId: 'k3_zr1000_schriftlich',
          topicTitle: 'Schriftliche Addition & Subtraktion (ZR 1.000)',
        }
      }
      return {
        topicId: 'k3_zr1000_halbschriftlich',
        topicTitle: 'Halbschriftliche Addition & Subtraktion (ZR 1.000)',
      }
    }

    // grade === 4
    if (operations.includes('mul') && !operations.includes('add') && !operations.includes('sub')) {
      return { topicId: 'k4_schriftlich_multiplikation', topicTitle: 'Schriftliche Multiplikation' }
    }
    if (operations.includes('div') && !operations.includes('add') && !operations.includes('sub')) {
      return { topicId: 'k4_schriftlich_division', topicTitle: 'Schriftliche Division' }
    }
    return {
      topicId: 'k4_zr1m_schriftlich_add_sub',
      topicTitle: 'Schriftliche Addition & Subtraktion bis 1.000.000',
    }
  }

  if (subject === 'Deutsch') {
    if (grade === 1) {
      return /\bsilbe\w*/i.test(text)
        ? { topicId: 'k1_de_silben', topicTitle: 'Silben & Laute' }
        : { topicId: 'k1_de_wortarten', topicTitle: 'Erste Wortarten' }
    }
    if (grade === 2) {
      if (/\bnomen\b|\bverb\w*|\badjektiv\w*|\bwortart\w*/i.test(text)) {
        return { topicId: 'k2_de_wortarten', topicTitle: 'Wortarten: Nomen, Verben & Adjektive' }
      }
      if (/\bpräteritum\b|\bpraeteritum\b|\bzeitform\w*/i.test(text)) {
        return { topicId: 'k2_de_zeitformen', topicTitle: 'Zeitformen' }
      }
      return { topicId: 'k2_de_lautbuchstabe', topicTitle: 'Rechtschreibung & Laut-Buchstabe' }
    }
    if (grade === 3) {
      if (/\bsatzglied\w*/i.test(text)) {
        return { topicId: 'k3_de_satzglieder', topicTitle: 'Satzglieder bestimmen' }
      }
      if (/\bpräteritum\b|\bpraeteritum\b|\bzeitform\w*/i.test(text)) {
        return { topicId: 'k3_de_zeitformen', topicTitle: 'Zeitformen & Präteritum' }
      }
      return { topicId: 'k3_de_rechtschreibung', topicTitle: 'Rechtschreibung' }
    }
    if (/\bsatzglied\w*/i.test(text)) {
      return { topicId: 'k4_de_satzglieder', topicTitle: 'Satzglieder' }
    }
    if (/\bpräteritum\b|\bpraeteritum\b|\bzeit/i.test(text)) {
      return { topicId: 'k4_de_zeitstufen', topicTitle: 'Zeitstufen & Präteritum' }
    }
    return { topicId: 'k4_de_rechtschreibung', topicTitle: 'Rechtschreibung' }
  }

  if (subject === 'Sachunterricht') {
    if (/\bfahrrad\w*|\bverkehr\w*/i.test(text)) {
      return { topicId: 'verkehr34', topicTitle: 'Verkehrserziehung & Fahrrad' }
    }
    if (/\bwasser\w*/i.test(text)) {
      return { topicId: 'wasser34', topicTitle: 'Wasserkreislauf & Aggregatzustände' }
    }
    if (/\bbayern\b/i.test(text)) {
      return { topicId: 'bayern34', topicTitle: 'Bayern, Deutschland & Himmelsrichtungen' }
    }
    if (/\bmüll\w*|\bmuell\w*/i.test(text)) {
      return { topicId: 'umwelt34', topicTitle: 'Mülltrennung & Umweltschutz' }
    }
    if (/\bfeuerwehr\w*/i.test(text)) {
      return { topicId: 'feuer34', topicTitle: 'Feuer & Feuerwehr' }
    }
    if (/\bkörper\w*|\bkoerper\w*/i.test(text)) {
      return { topicId: 'koerper', topicTitle: 'Körperteile' }
    }
    if (/\bsinne\b/i.test(text)) {
      return { topicId: 'sinne12', topicTitle: 'Unsere fünf Sinne' }
    }
    if (/\bjahreszeit\w*|\bwetter\b/i.test(text)) {
      return { topicId: 'jahreszeiten12', topicTitle: 'Jahreszeiten und Wetter' }
    }
    if (/\bwald\w*|\bpflanze\w*/i.test(text)) {
      return { topicId: 'pflanze', topicTitle: 'Pflanzen & Natur' }
    }
    return grade <= 2
      ? { topicId: 'natur12', topicTitle: 'Tiere und Pflanzen' }
      : { topicId: 'wissen34', topicTitle: 'Sachwissen' }
  }

  // Englisch
  if (/\bschool\b/i.test(text)) {
    return { topicId: 'school', topicTitle: 'School – Klassenzimmer' }
  }
  if (/\banimals\b/i.test(text)) {
    return { topicId: 'animals', topicTitle: 'Animals – Tiere' }
  }
  if (/\bcolou?rs\b/i.test(text)) {
    return { topicId: 'colours_numbers', topicTitle: 'Colours – Farben im Alltag' }
  }
  if (/\bfamily\b/i.test(text)) {
    return { topicId: 'family_body', topicTitle: 'Family & Body' }
  }
  if (/\bfood\b/i.test(text)) {
    return { topicId: 'food_drinks', topicTitle: 'Food & Drinks' }
  }
  if (/\bweather\b/i.test(text)) {
    return { topicId: 'clothes_weather', topicTitle: 'Clothes & Weather' }
  }
  if (/\bin\s+town\b/i.test(text)) {
    return { topicId: 'in_town', topicTitle: 'In Town – In der Stadt' }
  }
  return { topicId: 'school', topicTitle: 'School – Klassenzimmer' }
}

const OP_LABELS: Record<TextbookOperation, string> = {
  add: 'Addition',
  sub: 'Subtraktion',
  mul: 'Multiplikation',
  div: 'Division',
}

function buildSummary(meta: TextbookDetectedMetadata): string {
  const parts: string[] = [meta.subject, meta.gradeLabel]
  if (meta.numberRange) parts.push(`ZR ${meta.numberRange.toLocaleString('de-DE')}`)
  if (meta.operations.length > 0) {
    parts.push(meta.operations.map(op => OP_LABELS[op]).join(' / '))
  }
  if (meta.hasTenCrossing) parts.push('mit Zehnerübergang')
  if (meta.units.length > 0) parts.push(`Größen: ${meta.units.join(', ')}`)
  if (meta.pageRef) parts.push(`Bezug: ${meta.pageRef}`)
  return parts.join(' · ')
}

export function parseTextbookSnippet(rawText: string): TextbookCloneResult {
  const trimmed = typeof rawText === 'string' ? rawText.trim() : ''

  if (!trimmed || trimmed.length < 3 || !/[a-zA-ZäöüÄÖÜß0-9]/.test(trimmed)) {
    return {
      ok: false,
      error: EMPTY_INPUT_ERROR,
      summary: 'Kein auswertbarer Buchausschnitt erkannt.',
      detectedMetadata: {
        subject: 'Mathematik',
        gradeLabel: '1. Klasse',
        operations: [],
        hasTenCrossing: false,
        units: [],
        sampleCount: 0,
      },
      copyrightNote: COPYRIGHT_NOTE,
      plan: {},
    }
  }

  const pageRef = extractPageRef(trimmed)
  const explicitGrade = extractExplicitGrade(trimmed)
  const mathSamples = extractMathExpressions(trimmed)
  const units = detectUnits(trimmed)
  const subject = detectSubject(trimmed, mathSamples.length)

  const mathAnalysis =
    subject === 'Mathematik'
      ? analyzeMathSamples(mathSamples, trimmed)
      : { operations: [] as TextbookOperation[], numberRange: undefined, hasTenCrossing: false }

  const grade = inferGrade(
    subject,
    trimmed,
    explicitGrade,
    mathAnalysis.numberRange,
    mathAnalysis.operations
  )
  const gradeLabel = toGradeLabel(grade)
  const { topicId, topicTitle } = resolveTopic(
    subject,
    grade,
    trimmed,
    mathAnalysis.numberRange,
    mathAnalysis.operations,
    mathAnalysis.hasTenCrossing,
    units
  )

  const detectedMetadata: TextbookDetectedMetadata = {
    subject,
    gradeLabel,
    topicId,
    numberRange: mathAnalysis.numberRange,
    operations: mathAnalysis.operations,
    hasTenCrossing: mathAnalysis.hasTenCrossing,
    units,
    sampleCount: mathSamples.length,
    ...(pageRef ? { pageRef } : {}),
  }

  const documentTitleParts: string[] = ['Parallelübungen', topicTitle]
  const plan: WorksheetAssistantActionPlan = {
    subject: toAssistantSubject(subject),
    grade,
    topicId,
    topicTitle,
    documentTitle: documentTitleParts.join(' · '),
    customInstruction: pageRef
      ? `Bearbeite die neu erstellten Parallelaufgaben passend zu ${pageRef} (${topicTitle}).`
      : `Bearbeite die neu erstellten Parallelaufgaben zum Thema ${topicTitle}.`,
  }

  if (mathSamples.length >= 6) {
    plan.rowDensity = 2
  }

  return {
    ok: true,
    summary: buildSummary(detectedMetadata),
    detectedMetadata,
    copyrightNote: COPYRIGHT_NOTE,
    plan,
  }
}
