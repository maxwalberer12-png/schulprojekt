import type { GeneratedTask, GeneratedWorksheet } from '@/types/tools'

export type DeutschNiveau = 'all' | 'AB I' | 'AB II' | 'AB III'

export const DEUTSCH_NIVEAU_OPTIONS: Array<{
  value: DeutschNiveau
  shortLabel: string
  badge: string
  description: string
  silbenschrift: 'true' | 'false'
  lineatur: 'true' | 'false'
}> = [
  {
    value: 'all',
    shortLabel: 'Alle (AB I–III)',
    badge: '',
    description: 'Gemischtes Anforderungsniveau für die ganze Klasse',
    silbenschrift: 'false',
    lineatur: 'false',
  },
  {
    value: 'AB I',
    shortLabel: '★ AB I',
    badge: '★ AB I · Basis',
    description: 'Grundlagen mit Silbenhilfe & Schreiblineatur',
    silbenschrift: 'true',
    lineatur: 'true',
  },
  {
    value: 'AB II',
    shortLabel: '★★ AB II',
    badge: '★★ AB II · Sicher anwenden',
    description: 'Regelgeleitetes Üben im Kernniveau',
    silbenschrift: 'false',
    lineatur: 'true',
  },
  {
    value: 'AB III',
    shortLabel: '★★★ AB III',
    badge: '★★★ AB III · Profi',
    description: 'Selbstständiges Arbeiten & Transfer ohne Lesehilfe',
    silbenschrift: 'false',
    lineatur: 'false',
  },
]

export function normalizeDeutschNiveau(value?: string): DeutschNiveau {
  if (value === 'AB I' || value === 'AB II' || value === 'AB III') return value
  return 'all'
}

export function getDeutschNiveauMeta(value?: string) {
  const norm = normalizeDeutschNiveau(value)
  return DEUTSCH_NIVEAU_OPTIONS.find(o => o.value === norm) || DEUTSCH_NIVEAU_OPTIONS[0]
}

export function readDeutschCardLevels(raw?: string): Record<string, DeutschNiveau> {
  if (!raw) return {}
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>
    const out: Record<string, DeutschNiveau> = {}
    for (const [k, v] of Object.entries(parsed || {})) {
      if (typeof v === 'string') out[k] = normalizeDeutschNiveau(v)
    }
    return out
  } catch {
    return {}
  }
}

const EXTRA_UPPER_LETTERS = ['B', 'D', 'F', 'G', 'H', 'K', 'L', 'M', 'N', 'P', 'R', 'S', 'T', 'W', 'Z']

export function resolveCardNiveau(
  cardLevels: Record<string, string> | undefined,
  rawType: string,
  canonicalType: string,
  labelByKey?: Record<string, string>
): DeutschNiveau {
  if (!cardLevels) return 'all'
  const label = labelByKey?.[canonicalType]
  return normalizeDeutschNiveau(
    cardLevels[rawType] || cardLevels[canonicalType] || (label ? cardLevels[label] : undefined)
  )
}

/**
 * Oversamples a Deutsch generator (up to 6 items) when AB I / AB II / AB III is requested,
 * then slices the easiest (AB I), middle (AB II), or hardest (AB III) subset so AB I and AB III
 * receive genuinely distinct tasks instead of the same items re-ordered.
 */
export function selectDeutschTaskForNiveau(
  generateWithCount: (count: number) => GeneratedTask | null,
  requestedCount: number,
  niveau: DeutschNiveau
): GeneratedTask | null {
  if (niveau === 'all' || requestedCount >= 6) {
    return generateWithCount(requestedCount)
  }
  const full = generateWithCount(Math.max(6, requestedCount))
  if (!full || !Array.isArray(full.items) || full.items.length <= requestedCount) {
    return full
  }
  const items = full.items
  const solutions = Array.isArray(full.solutionItems) ? full.solutionItems : undefined
  const hasDemandLevels = items.some(
    (it): it is { demandLevel?: string } => typeof it === 'object' && it !== null && 'demandLevel' in it
  )

  let chosenIndices: number[]
  if (hasDemandLevels) {
    const matching: number[] = []
    const rest: number[] = []
    items.forEach((it, idx) => {
      if ((it as { demandLevel?: string })?.demandLevel === niveau) matching.push(idx)
      else rest.push(idx)
    })
    chosenIndices = [...matching, ...rest].slice(0, requestedCount)
  } else {
    const scored = items.map((item, idx) => ({ idx, score: itemComplexityScore(item) }))
    scored.sort((a, b) => a.score - b.score)
    if (niveau === 'AB I') {
      chosenIndices = scored.slice(0, requestedCount).map(x => x.idx)
    } else if (niveau === 'AB III') {
      chosenIndices = scored.slice(scored.length - requestedCount).reverse().map(x => x.idx)
    } else {
      const start = Math.max(0, Math.floor((scored.length - requestedCount) / 2))
      chosenIndices = scored.slice(start, start + requestedCount).map(x => x.idx)
    }
  }

  return {
    ...full,
    items: chosenIndices.map(i => items[i]),
    ...(solutions ? { solutionItems: chosenIndices.map(i => solutions[i]) } : {}),
  }
}

function itemComplexityScore(item: unknown): number {
  if (!item || typeof item !== 'object') return String(item || '').length
  const rec = item as Record<string, unknown>
  if (Array.isArray(rec.silben)) return rec.silben.length * 10 + String(rec.wort || '').length
  if (typeof rec.wort === 'string') return rec.wort.length
  if (typeof rec.satz === 'string') return rec.satz.length
  if (typeof rec.prompt === 'string') return rec.prompt.length
  return JSON.stringify(rec).length
}

function adaptItemForNiveau(item: unknown, niveau: DeutschNiveau): unknown {
  if (!item || typeof item !== 'object') return item
  const rec = item as Record<string, unknown>
  const out: Record<string, unknown> = { ...rec }

  // 1. Silbenbögen: show syllable helper dots in AB I, hide in AB II/III
  if (typeof rec.zeigeSilbenTrenner === 'boolean') {
    out.zeigeSilbenTrenner = niveau === 'AB I'
  }

  // 2. Lückenwörter: adapt vokalOptionen (AB I: 3 vowels, AB II: 5 vowels, AB III: + umlaut distractor)
  if (Array.isArray(rec.vokalOptionen) && Array.isArray(rec.fehlendeVokale)) {
    const req = new Set(rec.fehlendeVokale.map(v => String(v).toUpperCase()))
    const base = rec.vokalOptionen.map(v => String(v).toUpperCase())
    if (niveau === 'AB I' && base.length > 3) {
      const keep = Array.from(req)
      for (const v of base) {
        if (keep.length >= 3) break
        if (!keep.includes(v)) keep.push(v)
      }
      out.vokalOptionen = keep.sort((a, b) => a.localeCompare(b, 'de'))
    } else if (niveau === 'AB III' && !base.includes('Ä')) {
      out.vokalOptionen = [...base, 'Ä', 'Ö'].slice(0, 7)
    }
  }

  // 3. Anlaute / MC items (`optionen` or `options`): AB I = 3 choices, AB II = 4 choices, AB III = 5 choices
  const optField = Array.isArray(rec.optionen) ? 'optionen' : Array.isArray(rec.options) ? 'options' : null
  if (optField) {
    const opts = (rec[optField] as unknown[]).map(String)
    const isSingleLetterOpts = opts.every(o => /^[A-ZÄÖÜ]$/i.test(o.trim()))
    const correctKey =
      typeof rec.anlaut === 'string'
        ? rec.anlaut
        : typeof rec.korrekt === 'string'
        ? rec.korrekt
        : typeof rec.loesung === 'string'
        ? rec.loesung
        : typeof rec.reimwort === 'string'
        ? rec.reimwort
        : undefined

    if (niveau === 'AB I' && correctKey && opts.length >= 4) {
      const correctIdx = opts.findIndex(o => o.toLowerCase() === correctKey.toLowerCase())
      if (correctIdx >= 0) {
        const distractors = opts.filter((_, i) => i !== correctIdx).slice(0, 2)
        out[optField] = [opts[correctIdx], ...distractors].sort((a, b) => a.localeCompare(b, 'de'))
      }
    } else if (niveau === 'AB III' && isSingleLetterOpts && opts.length <= 4) {
      const upperSet = new Set(opts.map(o => o.toUpperCase()))
      const extra = EXTRA_UPPER_LETTERS.find(ch => !upperSet.has(ch))
      if (extra) {
        out[optField] = [...opts, extra].sort((a, b) => a.localeCompare(b, 'de'))
      }
    }
  }

  return out
}

/**
 * Applies per-card (or global) AB I / AB II / AB III differentiation cleanly across
 * all 48 Deutsch task types without breaking any existing generator contract.
 */
export function applyDeutschDifferentiation(
  worksheet: GeneratedWorksheet,
  niveauOrMap?: string | Record<string, string>,
  labelByKey?: Record<string, string>
): GeneratedWorksheet {
  if (!niveauOrMap) return worksheet

  const isGlobalString = typeof niveauOrMap === 'string'
  const globalNiveau = isGlobalString ? normalizeDeutschNiveau(niveauOrMap) : 'all'
  if (isGlobalString && globalNiveau === 'all') return worksheet

  const resolveTaskNiveau = (task: GeneratedTask): DeutschNiveau => {
    if (isGlobalString) return globalNiveau
    const key = task.type || ''
    const label = (labelByKey && key ? labelByKey[key] : undefined) || ''
    return normalizeDeutschNiveau(niveauOrMap[key] || (label ? niveauOrMap[label] : undefined))
  }

  let anyDifferentiated = false
  const appliedLevels = new Set<DeutschNiveau>()

  const tasks: GeneratedTask[] = (worksheet.tasks || []).map(task => {
    const niveau = resolveTaskNiveau(task)
    if (niveau === 'all') return task
    anyDifferentiated = true
    appliedLevels.add(niveau)

    const items = Array.isArray(task.items) ? task.items : []
    const solutions = Array.isArray(task.solutionItems) ? task.solutionItems : undefined
    const hasDemandLevels = items.some(
      (it): it is { demandLevel?: string } => typeof it === 'object' && it !== null && 'demandLevel' in it
    )

    let nextItems = items
    let nextSolutions = solutions

    if (hasDemandLevels) {
      const indexed = items.map((item, idx) => ({
        item,
        sol: solutions?.[idx],
        match: (item as { demandLevel?: string })?.demandLevel === niveau,
      }))
      const matching = indexed.filter(x => x.match)
      const rest = indexed.filter(x => !x.match)
      if (matching.length > 0) {
        const ordered = [...matching, ...rest].slice(0, items.length)
        nextItems = ordered.map(x => x.item)
        if (solutions) nextSolutions = ordered.map(x => x.sol)
      }
    } else if (items.length > 1) {
      // Order legacy Deutsch items by complexity (AB I: easiest/shortest first; AB III: hardest/longest first)
      const indexed = items.map((item, idx) => ({
        item: adaptItemForNiveau(item, niveau),
        sol: solutions?.[idx],
        score: itemComplexityScore(item),
      }))
      if (niveau === 'AB I') {
        indexed.sort((a, b) => a.score - b.score)
      } else if (niveau === 'AB III') {
        indexed.sort((a, b) => b.score - a.score)
      }
      nextItems = indexed.map(x => x.item)
      if (solutions) nextSolutions = indexed.map(x => x.sol)
    } else if (items.length === 1) {
      nextItems = [adaptItemForNiveau(items[0], niveau)]
    }

    const extraHint =
      niveau === 'AB I'
        ? ' (Basis-Stufe: Arbeite Schritt für Schritt mit den Hilfen.)'
        : niveau === 'AB III'
        ? ' (Profi-Stufe: Prüfe deine Lösung anschließend selbstständig.)'
        : ''

    const baseInstruction = task.instruction || ''
    const instruction =
      extraHint && !baseInstruction.includes('Stufe:')
        ? `${baseInstruction}${extraHint}`.trim()
        : baseInstruction

    return {
      ...task,
      deutschNiveau: niveau,
      items: nextItems,
      ...(nextSolutions !== undefined ? { solutionItems: nextSolutions } : {}),
      instruction,
    }
  })

  if (!anyDifferentiated) return worksheet

  let titel = worksheet.titel
  if (appliedLevels.size === 1) {
    const onlyLevel = Array.from(appliedLevels)[0]
    const meta = getDeutschNiveauMeta(onlyLevel)
    if (meta.badge && !titel.includes(meta.badge)) {
      titel = `${titel} (${meta.badge})`
    }
  }

  return {
    ...worksheet,
    titel,
    tasks,
  }
}
