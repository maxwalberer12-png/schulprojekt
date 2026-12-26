export type TripletTier = 'basis' | 'regel' | 'profi'

export interface TripletMeta {
  tier: TripletTier
  symbol: string
  symbolName: string
  teacherLabel: string
  description: string
  targetDemand: 'AB I' | 'AB II' | 'AB III'
}

export const TRIPLET_ORDER: TripletTier[] = ['basis', 'regel', 'profi']

export const TRIPLET_META: Record<TripletTier, TripletMeta> = {
  basis: {
    tier: 'basis',
    symbol: '○',
    symbolName: 'Kreis',
    teacherLabel: 'Basis',
    description:
      'Mit Strukturhilfen wie Wortspeicher, Silbengliederung und Lineatur sowie kompaktem Aufgabenkatalog.',
    targetDemand: 'AB I',
  },
  regel: {
    tier: 'regel',
    symbol: '◇',
    symbolName: 'Raute',
    teacherLabel: 'Regel',
    description:
      'Ausgewogenes Zielniveau der Lerngruppe mit vertrauten Aufgabenformaten.',
    targetDemand: 'AB II',
  },
  profi: {
    tier: 'profi',
    symbol: '△',
    symbolName: 'Dreieck',
    teacherLabel: 'Profi',
    description:
      'Eigenständiges Arbeiten ohne Wortspeicher mit zusätzlichem Begründungs- oder Knobelimpuls.',
    targetDemand: 'AB III',
  },
}

function parseCardLevels(raw: string | undefined): Record<string, string> {
  if (!raw || typeof raw !== 'string') return {}
  try {
    const parsed: unknown = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
      const next: Record<string, string> = {}
      const source = parsed as Record<string, unknown>
      for (const key of Object.keys(source)) {
        const value = source[key]
        if (typeof value === 'string') {
          next[key] = value
        }
      }
      return next
    }
  } catch {
    return {}
  }
  return {}
}

function buildUpdatedCardLevels(
  raw: string | undefined,
  activeTypes: string[],
  level: 'AB I' | 'AB II' | 'AB III'
): string {
  const levels = parseCardLevels(raw)
  for (const taskType of activeTypes) {
    if (typeof taskType === 'string' && taskType.trim()) {
      levels[taskType.trim()] = level
    }
  }
  return JSON.stringify(levels)
}

/**
 * Erstellt einen nicht-mutierenden Patch für Formularwerte und Aufgabenmengen
 * für die gewählte Differenzierungsstufe (○ Basis, ◇ Regel, △ Profi).
 */
export function buildTripletFormPatch(
  tier: TripletTier,
  currentFormValues: Record<string, string>,
  currentTaskCounts: Record<string, number>,
  activeTypes: string[]
): { formPatch: Record<string, string>; countPatch: Record<string, number> } {
  const meta = TRIPLET_META[tier]
  const formPatch: Record<string, string> = {}
  const countPatch: Record<string, number> = {}

  const countKeys = Object.keys(currentTaskCounts || {})

  if (tier === 'basis') {
    formPatch.show_wortspeicher = 'true'
    formPatch.silbenschrift_aktiv = 'true'
    formPatch.use_lineatur = 'true'
    formPatch.math_demand_mode = 'AB I'
    formPatch.deutsch_card_levels = buildUpdatedCardLevels(
      currentFormValues?.deutsch_card_levels,
      activeTypes || [],
      meta.targetDemand
    )

    for (const key of countKeys) {
      const rawCount = currentTaskCounts[key]
      const count = Number.isFinite(rawCount) ? Math.floor(rawCount) : 1
      countPatch[key] = count >= 2 ? Math.max(2, Math.floor(count * 0.7)) : 1
    }
  } else if (tier === 'regel') {
    formPatch.math_demand_mode = 'mixed'
    formPatch.deutsch_card_levels = buildUpdatedCardLevels(
      currentFormValues?.deutsch_card_levels,
      activeTypes || [],
      meta.targetDemand
    )

    for (const key of countKeys) {
      countPatch[key] = currentTaskCounts[key]
    }
  } else {
    formPatch.show_wortspeicher = 'false'
    formPatch.silbenschrift_aktiv = 'false'
    formPatch.math_demand_mode = 'AB III'
    formPatch.deutsch_card_levels = buildUpdatedCardLevels(
      currentFormValues?.deutsch_card_levels,
      activeTypes || [],
      meta.targetDemand
    )

    for (const key of countKeys) {
      const rawCount = currentTaskCounts[key]
      const count = Number.isFinite(rawCount) ? Math.floor(rawCount) : 1
      countPatch[key] = Math.min(6, Math.max(1, count + 1))
    }
  }

  return { formPatch, countPatch }
}

/**
 * Neutraler, stigmatisierungsfreier Titel für Tooltip und Screenreader auf dem Schülerblatt.
 */
export function getTripletBadgeTitle(tier: TripletTier): string {
  const meta = TRIPLET_META[tier]
  return `Variante ${meta.symbol}`
}

/**
 * Interner Hinweis ausschließlich für das Lehrkraft-Lösungsblatt.
 */
export function buildTripletVariantNote(tier: TripletTier): string {
  const meta = TRIPLET_META[tier]
  if (tier === 'basis') {
    return `${meta.symbol} ${meta.teacherLabel} (${meta.targetDemand} · mit Hilfen)`
  }
  if (tier === 'regel') {
    return `${meta.symbol} ${meta.teacherLabel} (${meta.targetDemand} · Zielniveau)`
  }
  return `${meta.symbol} ${meta.teacherLabel} (${meta.targetDemand} · ohne Hilfen · Transfer)`
}
