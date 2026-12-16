/**
 * Shared mathematics quantities: repeatable exercises allow 1..24, existing defaults
 * remain 3 (UI), 4 (generator), 2 (audit), and 12 for the K1 orientation topic.
 * Fixed content pools expose their real limits; quantities are not A4 fit promises.
 */
export const DEFAULT_MATH_UI_TASK_COUNT = 3
export const DEFAULT_MATH_UI_MIN_TASK_COUNT = 1
export const DEFAULT_MATH_UI_MAX_TASK_COUNT = 24
export const DEFAULT_MATH_GENERATOR_TASK_COUNT = 4
export const DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT = 24
export const DEFAULT_MATH_AUDIT_EXPORT_TASK_COUNT = 2

export const K1_ORIENT20_TOPIC_ID = 'k1_zr20_orientierung'
export const K1_SHORT_ORIENTATION_DEFAULT_TASK_COUNT = 12
export const K1_SHORT_ORIENTATION_MAX_TASK_COUNT = 24

/** Existing fixed content pools are real limits, not an A4 capacity estimate. */
export const MATH_FIXED_TASK_LIMITS: Record<string, number> = {
  messbecher_fuellstand: 5,
  hohlmasse_ergaenzen_liter: 4,
  punktgitter_figuren: 3,
  punktgitter_spiegeln: 1,
  geometrie_punktgitter: 4,
  geometrie_koerper: 4,
  koerpernetze: 3,
  achsensymmetrie: 4,
  // Klasse 3 symmetry has a repeatable varied pool and uses the default 24 limit.
  wuerfelgebaeude_bauplan: 2,
  rechte_winkel_parallelen: 4,
  laengen_messen: 8,
  kalender_datum: 8,
  messbecher_ablesen: 5,
  zahlenstrahl_1000: 4,
  wuerfelnetze: 4,
  strichliste_zaehlen: 1,
  geometrie_formen_zaehlen: 1,
  raum_gitter_orientierung: 1,
  raum_pfeile_zaehlen: 1,
  raum_gitter_zeichnen: 1,
  diagramm_k2: 1,
  diagramm: 1,
  tabelle_k2: 1,
  tabellen: 1,
  kombinatorik_k2: 1,
  balkendiagramm_k3: 1,
}

export type K1ShortOrientationTaskKey = 'nachbarzahlen' | 'groesser_kleiner_gleich'

export const K1_SHORT_ORIENTATION_TASK_KEYS: readonly K1ShortOrientationTaskKey[] = [
  'nachbarzahlen',
  'groesser_kleiner_gleich',
] as const

function normalizeText(value?: string): string {
  return (value || '').normalize('NFC').toLowerCase().replace(/\s+/g, ' ').trim()
}

/**
 * Normalisiert einen Aufgabentyp-Schlüssel oder Chip-Label auf die kanonischen
 * kurzen K1-Orientierungstypen (`nachbarzahlen`, `groesser_kleiner_gleich`),
 * ohne K2/K3-Spezialtypen oder Größen-/Geldvergleiche fälschlich einzuschließen.
 */
export function normalizeMathPolicyTaskType(rawType?: string): string {
  const lower = normalizeText(rawType)
  if (!lower) return ''

  // Explizite Ausschlüsse für K2/K3/K4- und Größen-Spezialtypen
  if (
    lower === 'nachbarzahlen_k2' ||
    lower === 'nachbarzahlen_k3' ||
    lower === 'groesser_kleiner_ordnen_k3' ||
    lower === 'geld_vergleich' ||
    lower === 'geld_vergleich_k2' ||
    lower === 'laengen_vergleich' ||
    lower.includes('nachbarhunderter') ||
    lower.includes('vorgänger, nachbarzehner') ||
    (lower.includes('nachbar') && (lower.includes('100') || lower.includes('nachbarzehner'))) ||
    (lower.includes('ordnen') && (lower.includes('größer') || lower.includes('groesser'))) ||
    lower.includes('geld') ||
    lower.includes('länge') ||
    lower.includes('laenge') ||
    lower.includes('gewicht')
  ) {
    return lower
  }

  if (
    lower === 'nachbarzahlen' ||
    lower === 'nachbarzahlen & zahlenstrahl' ||
    lower.includes('nachbar') ||
    lower.includes('vorgänger') ||
    lower.includes('nachfolger')
  ) {
    return 'nachbarzahlen'
  }

  if (
    lower === 'groesser_kleiner_gleich' ||
    lower === 'größer/kleiner/gleich (< > =)' ||
    lower.includes('größer') ||
    lower.includes('groesser') ||
    lower.includes('< > =') ||
    lower.includes('kleiner') ||
    lower.includes('vergleich')
  ) {
    return 'groesser_kleiner_gleich'
  }

  return lower
}

/**
 * Prüft, ob es sich um einen der zwei kurzen einzeiligen K1-Orientierungstypen handelt.
 */
export function isK1ShortOrientationTaskType(
  grade: number,
  rawType?: string
): boolean {
  if (Number(grade) !== 1) return false
  const norm = normalizeMathPolicyTaskType(rawType)
  return norm === 'nachbarzahlen' || norm === 'groesser_kleiner_gleich'
}

/**
 * Prüft, ob das aktive Thema das K1-Orientierungsthema im ZR 20 (`k1_zr20_orientierung`) ist.
 */
export function isK1OrientierungTopic(
  grade: number,
  topicOrId?: string
): boolean {
  if (Number(grade) !== 1) return false
  const norm = normalizeText(topicOrId)
  if (!norm) return false

  if (
    norm === 'k1_zr20_orientierung' ||
    norm === 'by_k1_zr20_orientierung' ||
    norm === 'orientierung im zr 20 (vorgänger, nachfolger, zahlen vergleichen)' ||
    norm === 'zahlenraum bis 20: vorgänger, nachfolger & zahlenstrahl' ||
    norm === 'vorgänger, nachfolger & zahlenstrahl'
  ) {
    return true
  }

  if (/\bk1_zr20_orientierung\b/.test(norm)) return true
  if (/orientierung im zr\s*20\b/.test(norm)) return true
  if (
    /vorgänger/.test(norm) &&
    /nachfolger/.test(norm) &&
    !/\bzr\s*10\b|\bbis\s*10\b|100|1\.?000/.test(norm)
  ) {
    return true
  }

  return false
}

/**
 * Liefert das zulässige Maximum für einen Mathematik-Aufgabentyp.
 * - Kurze K1-Orientierungstypen (`nachbarzahlen`, `groesser_kleiner_gleich` in Klasse 1): 24
 * - Wiederholbare Typen: 24 in UI und Generator; feste Inhalte siehe MATH_FIXED_TASK_LIMITS
 */
export function getMathTaskMaxCount(
  grade: number,
  rawType: string,
  mode: 'ui' | 'generator' = 'ui',
  _topicOrId?: string
): number {
  const fixed = MATH_FIXED_TASK_LIMITS[(rawType || '').trim().toLowerCase()]
  if (fixed !== undefined) return fixed
  if (isK1ShortOrientationTaskType(grade, rawType)) {
    return K1_SHORT_ORIENTATION_MAX_TASK_COUNT
  }
  return mode === 'generator'
    ? DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT
    : DEFAULT_MATH_UI_MAX_TASK_COUNT
}

/**
 * Liefert die Standard-Aufgabenmenge für ein Thema und einen Aufgabentyp,
 * sofern der Nutzer keinen eigenen Zähler gesetzt hat.
 * - Für `k1_zr20_orientierung` und die beiden kurzen K1-Orientierungstypen: 12
 * - Für alle anderen Themen/Typen: `fallbackCount` (Standard 3 in UI, 4 im Generator)
 */
export function getMathDefaultTaskCount(
  grade: number,
  topicOrId: string | undefined,
  rawType: string,
  fallbackCount: number = DEFAULT_MATH_UI_TASK_COUNT
): number {
  if (
    isK1OrientierungTopic(grade, topicOrId) &&
    isK1ShortOrientationTaskType(grade, rawType)
  ) {
    return K1_SHORT_ORIENTATION_DEFAULT_TASK_COUNT
  }
  return fallbackCount
}

export interface ResolveMathTaskCountOptions {
  grade: number
  topic?: string
  taskType: string
  explicitCount?: number
  fallbackCount?: number
  mode?: 'ui' | 'generator'
}

/**
 * Bestimmt die effektive Aufgabenanzahl unter strikter Wahrung manuell gewählter
 * Mengen (`explicitCount`) und typspezifischer Ober-/Untergrenzen.
 */
export function resolveMathTaskCount(options: ResolveMathTaskCountOptions): number {
  const {
    grade,
    topic,
    taskType,
    explicitCount,
    fallbackCount,
    mode = 'generator',
  } = options

  const maxCount = getMathTaskMaxCount(grade, taskType, mode, topic)
  const hasExplicit =
    typeof explicitCount === 'number' &&
    Number.isFinite(explicitCount) &&
    explicitCount >= DEFAULT_MATH_UI_MIN_TASK_COUNT

  const baseCount = hasExplicit
    ? Math.trunc(explicitCount!)
    : getMathDefaultTaskCount(
        grade,
        topic,
        taskType,
        fallbackCount ??
          (mode === 'generator'
            ? DEFAULT_MATH_GENERATOR_TASK_COUNT
            : DEFAULT_MATH_UI_TASK_COUNT)
      )

  return Math.max(DEFAULT_MATH_UI_MIN_TASK_COUNT, Math.min(baseCount, maxCount))
}

export interface AuditExportCountPolicyInput {
  grade: number
  subject?: string
  id?: string
  topic?: string
  types?: string[]
  explicitCount?: number
}

export interface AuditExportCountPolicyResult {
  minCount: number
  maxCount: number
  defaultCount: number
  resolvedCount: number
  taskCounts: Record<string, number>
}

/**
 * Mengen-Policy für `scripts/export_audit_topic.mjs`:
 * - Mathematik erlaubt bis zu 24; feste Inhaltspools begrenzen einzelne Typen weiter.
 * - Andere Fächer bleiben bei 1 bis 10 (Default 2).
 * - Ohne explizites `--count` nutzt `k1_zr20_orientierung` die Themen-Standardmenge 12.
 */
export function getAuditExportCountPolicy(
  input: AuditExportCountPolicyInput
): AuditExportCountPolicyResult {
  const grade = Number(input.grade) || 1
  const isMath = /mathe|rechnen/i.test(input.subject || 'Mathematik')
  const isOrient20 =
    isMath &&
    (isK1OrientierungTopic(grade, input.id) ||
      isK1OrientierungTopic(grade, input.topic))

  const effectiveTypes =
    Array.isArray(input.types) && input.types.length > 0
      ? input.types
      : isOrient20
      ? [...K1_SHORT_ORIENTATION_TASK_KEYS]
      : []

  const hasShortOrientationType =
    isMath &&
    grade === 1 &&
    (isOrient20 ||
      effectiveTypes.some((t) => isK1ShortOrientationTaskType(grade, t)))

  const minCount = DEFAULT_MATH_UI_MIN_TASK_COUNT
  const maxCount = !isMath ? 10 : hasShortOrientationType
    ? K1_SHORT_ORIENTATION_MAX_TASK_COUNT
    : DEFAULT_MATH_GENERATOR_MAX_TASK_COUNT

  const defaultCount = isOrient20
    ? K1_SHORT_ORIENTATION_DEFAULT_TASK_COUNT
    : DEFAULT_MATH_AUDIT_EXPORT_TASK_COUNT

  const hasExplicit =
    typeof input.explicitCount === 'number' && !Number.isNaN(input.explicitCount)
  const resolvedCount = hasExplicit ? input.explicitCount! : defaultCount

  const taskCounts: Record<string, number> = {}
  for (const type of effectiveTypes) {
    if (isMath) {
      taskCounts[type] = resolveMathTaskCount({
        grade,
        topic: input.topic || input.id,
        taskType: type,
        explicitCount: hasExplicit ? resolvedCount : undefined,
        fallbackCount: DEFAULT_MATH_AUDIT_EXPORT_TASK_COUNT,
        mode: 'generator',
      })
    } else {
      taskCounts[type] = Math.max(
        minCount,
        Math.min(Math.trunc(resolvedCount), 10)
      )
    }
  }

  return {
    minCount,
    maxCount,
    defaultCount,
    resolvedCount,
    taskCounts,
  }
}
