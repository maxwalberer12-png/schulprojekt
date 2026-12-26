export type RegionId = 'BY' | 'BW' | 'NRW' | 'NI' | 'HE' | 'BE' | 'DE_ALL' | 'AT' | 'CH'

export interface RegionalProfile {
  id: RegionId
  label: string
  shortLabel: string
  country: 'DE' | 'AT' | 'CH'
  sachunterrichtLabel: string
  examLabel: string
  curriculumLabel: string
  gradeDirection: '1-6' | '1-5' | '6-1'
  gradeNumbers: number[]
}

export const REGIONAL_PROFILES: RegionalProfile[] = [
  {
    id: 'BY',
    label: 'Bayern',
    shortLabel: 'BY',
    country: 'DE',
    sachunterrichtLabel: 'Sachunterricht (HSU)',
    examLabel: 'Probearbeit',
    curriculumLabel: 'LehrplanPLUS Bayern',
    gradeDirection: '1-6',
    gradeNumbers: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'BW',
    label: 'Baden-Württemberg',
    shortLabel: 'BW',
    country: 'DE',
    sachunterrichtLabel: 'Sachunterricht',
    examLabel: 'Klassenarbeit',
    curriculumLabel: 'Bildungsplan Baden-Württemberg',
    gradeDirection: '1-6',
    gradeNumbers: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'NRW',
    label: 'Nordrhein-Westfalen',
    shortLabel: 'NRW',
    country: 'DE',
    sachunterrichtLabel: 'Sachunterricht',
    examLabel: 'Lernzielkontrolle',
    curriculumLabel: 'Kernlehrplan NRW',
    gradeDirection: '1-6',
    gradeNumbers: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'NI',
    label: 'Niedersachsen',
    shortLabel: 'NI',
    country: 'DE',
    sachunterrichtLabel: 'Sachunterricht',
    examLabel: 'Lernzielkontrolle',
    curriculumLabel: 'Kerncurriculum Niedersachsen',
    gradeDirection: '1-6',
    gradeNumbers: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'HE',
    label: 'Hessen',
    shortLabel: 'HE',
    country: 'DE',
    sachunterrichtLabel: 'Sachunterricht',
    examLabel: 'Lernkontrolle',
    curriculumLabel: 'Kerncurriculum Hessen',
    gradeDirection: '1-6',
    gradeNumbers: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'BE',
    label: 'Berlin-Brandenburg',
    shortLabel: 'BE/BB',
    country: 'DE',
    sachunterrichtLabel: 'Sachunterricht',
    examLabel: 'Lernerfolgskontrolle',
    curriculumLabel: 'Rahmenlehrplan Berlin-Brandenburg',
    gradeDirection: '1-6',
    gradeNumbers: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'DE_ALL',
    label: 'Deutschland (allgemein)',
    shortLabel: 'DE',
    country: 'DE',
    sachunterrichtLabel: 'Sachunterricht',
    examLabel: 'Lernzielkontrolle',
    curriculumLabel: 'Grundschule (allgemein)',
    gradeDirection: '1-6',
    gradeNumbers: [1, 2, 3, 4, 5, 6],
  },
  {
    id: 'AT',
    label: 'Österreich',
    shortLabel: 'AT',
    country: 'AT',
    sachunterrichtLabel: 'Sachunterricht',
    examLabel: 'Schularbeit',
    curriculumLabel: 'Lehrplan Österreich',
    gradeDirection: '1-5',
    gradeNumbers: [1, 2, 3, 4, 5],
  },
  {
    id: 'CH',
    label: 'Schweiz',
    shortLabel: 'CH',
    country: 'CH',
    sachunterrichtLabel: 'NMG',
    examLabel: 'Lernkontrolle',
    curriculumLabel: 'Lehrplan 21',
    gradeDirection: '6-1',
    gradeNumbers: [6, 5, 4, 3, 2, 1],
  },
]

const PROFILE_BY_ID: Record<string, RegionalProfile> = REGIONAL_PROFILES.reduce(
  (acc, profile) => {
    acc[profile.id] = profile
    return acc
  },
  {} as Record<string, RegionalProfile>
)

export function getRegionalProfile(id?: string): RegionalProfile {
  if (id && Object.prototype.hasOwnProperty.call(PROFILE_BY_ID, id)) {
    return PROFILE_BY_ID[id]
  }
  return PROFILE_BY_ID.BY
}

export interface RegionalGradeBand {
  note: number
  minPoints: number
  maxPoints: number
  label?: string
}

interface BandSpec {
  note: number
  label: string
  ratio: number
}

const DE_BAND_SPECS: BandSpec[] = [
  { note: 1, label: 'Sehr gut', ratio: 0.92 },
  { note: 2, label: 'Gut', ratio: 0.8 },
  { note: 3, label: 'Befriedigend', ratio: 0.65 },
  { note: 4, label: 'Ausreichend', ratio: 0.5 },
  { note: 5, label: 'Mangelhaft', ratio: 0.25 },
  { note: 6, label: 'Ungenügend', ratio: 0 },
]

const AT_BAND_SPECS: BandSpec[] = [
  { note: 1, label: 'Sehr gut', ratio: 0.9 },
  { note: 2, label: 'Gut', ratio: 0.78 },
  { note: 3, label: 'Befriedigend', ratio: 0.64 },
  { note: 4, label: 'Genügend', ratio: 0.5 },
  { note: 5, label: 'Nicht genügend', ratio: 0 },
]

const CH_BAND_SPECS: BandSpec[] = [
  { note: 6, label: 'Sehr gut', ratio: 0.92 },
  { note: 5, label: 'Gut', ratio: 0.8 },
  { note: 4, label: 'Genügend', ratio: 0.68 },
  { note: 3, label: 'Ungenügend', ratio: 0.56 },
  { note: 2, label: 'Schwach', ratio: 0.4 },
  { note: 1, label: 'Sehr schwach', ratio: 0 },
]

function buildScaleFromSpecs(totalPoints: number, specs: BandSpec[]): RegionalGradeBand[] {
  const total = Math.max(1, Math.floor(Number.isFinite(totalPoints) ? totalPoints : 1))
  const count = specs.length

  if (total < count) {
    // Degenerate tiny point totals: distribute non-overlapping bands across [0, total].
    const bands: RegionalGradeBand[] = []
    for (let i = 0; i < count; i++) {
      const spec = specs[i]
      if (i <= total) {
        const pt = total - i
        bands.push({ note: spec.note, minPoints: pt, maxPoints: pt, label: spec.label })
      } else {
        bands.push({ note: spec.note, minPoints: 0, maxPoints: 0, label: spec.label })
      }
    }
    return bands
  }

  const bands: RegionalGradeBand[] = []
  let prevMin = total + 1

  for (let i = 0; i < count; i++) {
    const spec = specs[i]
    const maxPoints = prevMin - 1
    if (i === count - 1) {
      bands.push({ note: spec.note, minPoints: 0, maxPoints, label: spec.label })
      break
    }
    const remainingAfter = count - 1 - i
    const rawMin = Math.ceil(total * spec.ratio - 1e-9)
    const minPoints = Math.max(remainingAfter, Math.min(maxPoints, rawMin))
    bands.push({ note: spec.note, minPoints, maxPoints, label: spec.label })
    prevMin = minPoints
  }

  return bands
}

/**
 * Builds a deterministic, gapless, non-overlapping grading reference scale.
 * - DE (1-6): Note 1 >= 92%, 2 >= 80%, 3 >= 65%, 4 >= 50%, 5 >= 25%, 6 < 25%.
 * - AT (1-5): Note 1 >= 90%, 2 >= 78%, 3 >= 64%, 4 >= 50%, 5 < 50%.
 * - CH (6-1): Note 6 >= 92%, 5 >= 80%, 4 >= 68%, 3 >= 56%, 2 >= 40%, 1 < 40%.
 */
export function buildRegionalGradeScale(totalPoints: number, regionId: RegionId = 'BY'): RegionalGradeBand[] {
  const profile = getRegionalProfile(regionId)
  if (profile.gradeDirection === '1-5') {
    return buildScaleFromSpecs(totalPoints, AT_BAND_SPECS)
  }
  if (profile.gradeDirection === '6-1') {
    return buildScaleFromSpecs(totalPoints, CH_BAND_SPECS)
  }
  return buildScaleFromSpecs(totalPoints, DE_BAND_SPECS)
}

export function gradeForPoints(points: number, totalPoints: number, regionId: RegionId = 'BY'): number {
  const total = Math.max(1, Math.floor(Number.isFinite(totalPoints) ? totalPoints : 1))
  const bands = buildRegionalGradeScale(total, regionId)
  if (!Number.isFinite(points)) {
    return bands[bands.length - 1].note
  }
  const clamped = Math.max(0, Math.min(total, points))
  for (let i = 0; i < bands.length; i++) {
    if (clamped >= bands[i].minPoints) {
      return bands[i].note
    }
  }
  return bands[bands.length - 1].note
}

export interface ClassScoreSummary {
  count: number
  averagePoints: number
  averageGrade: number
  medianPoints: number
  distribution: { note: number; count: number; percent: number }[]
  minPoints: number
  maxPoints: number
}

function round2(value: number): number {
  return Math.round(value * 100) / 100
}

function round1(value: number): number {
  return Math.round(value * 10) / 10
}

/**
 * Computes strictly anonymous class score statistics (no names or identifiers).
 * Filters non-finite values and clamps scores into [0, totalPoints].
 */
export function evaluateClassScores(
  scores: number[],
  totalPoints: number,
  regionId: RegionId = 'BY'
): ClassScoreSummary {
  const profile = getRegionalProfile(regionId)
  const total = Math.max(1, Math.floor(Number.isFinite(totalPoints) ? totalPoints : 1))
  const counts: Record<number, number> = {}
  for (let i = 0; i < profile.gradeNumbers.length; i++) {
    counts[profile.gradeNumbers[i]] = 0
  }

  const valid: number[] = []
  const input = Array.isArray(scores) ? scores : []
  for (let i = 0; i < input.length; i++) {
    const value = input[i]
    if (typeof value === 'number' && Number.isFinite(value)) {
      valid.push(Math.max(0, Math.min(total, value)))
    }
  }

  if (valid.length === 0) {
    return {
      count: 0,
      averagePoints: 0,
      averageGrade: 0,
      medianPoints: 0,
      distribution: profile.gradeNumbers.map((note) => ({ note, count: 0, percent: 0 })),
      minPoints: 0,
      maxPoints: 0,
    }
  }

  const sorted = valid.slice().sort((a, b) => a - b)
  let sumPoints = 0
  let sumGrades = 0

  for (let i = 0; i < valid.length; i++) {
    const pts = valid[i]
    sumPoints += pts
    const note = gradeForPoints(pts, total, profile.id)
    sumGrades += note
    counts[note] = (counts[note] || 0) + 1
  }

  const mid = Math.floor(sorted.length / 2)
  const medianPoints = sorted.length % 2 === 1 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2

  return {
    count: valid.length,
    averagePoints: round2(sumPoints / valid.length),
    averageGrade: round2(sumGrades / valid.length),
    medianPoints: round2(medianPoints),
    distribution: profile.gradeNumbers.map((note) => {
      const cnt = counts[note] || 0
      return {
        note,
        count: cnt,
        percent: round1((cnt / valid.length) * 100),
      }
    }),
    minPoints: sorted[0],
    maxPoints: sorted[sorted.length - 1],
  }
}

const STRICT_NUMBER_TOKEN = /^\d+(?:[.,]\d+)?$/

/**
 * Parses anonymous score lists separated by comma, whitespace, or semicolon.
 * Supports German decimal commas (e.g. "18,5; 20; 14,5" or "18,5 20 14,5").
 * Ignores non-numeric tokens such as names.
 */
export function parseAnonymousScoreInput(raw: string): number[] {
  if (typeof raw !== 'string') return []
  const trimmed = raw.trim()
  if (!trimmed) return []

  const normalizedSep = trimmed.replace(/[;\r\n\t]+/g, ' ')
  const wsTokens = normalizedSep.split(/\s+/).filter(Boolean)

  const hasListCommaToken = wsTokens.some(
    (tok) => tok.startsWith(',') || tok.endsWith(',') || (tok.split(',').length - 1) > 1
  )

  const candidateTokens = hasListCommaToken
    ? normalizedSep.split(/[\s,]+/).filter(Boolean)
    : wsTokens

  const result: number[] = []
  for (let i = 0; i < candidateTokens.length; i++) {
    const token = candidateTokens[i]
    if (!STRICT_NUMBER_TOKEN.test(token)) continue
    const num = Number(token.replace(',', '.'))
    if (Number.isFinite(num)) {
      result.push(num)
    }
  }
  return result
}
