import { REGIONAL_PROFILES, type RegionId } from './regionalProfile'

export type WorksheetFontChoice = 'standard' | 'andika' | 'nunito' | 'lexend' | 'atkinson'
export type InclusionMode = 'none' | 'lrs' | 'large_print'
export type ParentFooterLang = 'none' | 'de' | 'tr' | 'ar' | 'uk' | 'ru' | 'pl' | 'en'

export interface TeacherClassDna {
  region: RegionId
  defaultGrade: 1 | 2 | 3 | 4
  classLabel: string
  defaultFont: WorksheetFontChoice
  defaultColorMode: 'bw' | 'color'
  showSelfCheckSmiley: boolean
  inclusionMode: InclusionMode
  parentFooterLang: ParentFooterLang
}

export const CLASS_DNA_STORAGE_KEY = 'schul-assistent.class-dna.v1'
export const CLASS_DNA_UPDATED_EVENT = 'class-dna-updated'

export const DEFAULT_CLASS_DNA: TeacherClassDna = {
  region: 'BY',
  defaultGrade: 1,
  classLabel: '',
  defaultFont: 'standard',
  defaultColorMode: 'bw',
  showSelfCheckSmiley: false,
  inclusionMode: 'none',
  parentFooterLang: 'none',
}

const VALID_REGIONS = new Set<string>(REGIONAL_PROFILES.map((p) => p.id))
const VALID_FONTS = new Set<string>(['standard', 'andika', 'nunito', 'lexend', 'atkinson'])
const VALID_COLOR_MODES = new Set<string>(['bw', 'color'])
const VALID_INCLUSION_MODES = new Set<string>(['none', 'lrs', 'large_print'])
const VALID_PARENT_LANGS = new Set<string>(['none', 'de', 'tr', 'ar', 'uk', 'ru', 'pl', 'en'])

const MAX_CLASS_LABEL_LENGTH = 40

export function sanitizeClassDna(raw: unknown): TeacherClassDna {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return { ...DEFAULT_CLASS_DNA }
  }
  const obj = raw as Record<string, unknown>

  const region: RegionId =
    typeof obj.region === 'string' && VALID_REGIONS.has(obj.region)
      ? (obj.region as RegionId)
      : DEFAULT_CLASS_DNA.region

  const defaultGrade: 1 | 2 | 3 | 4 =
    obj.defaultGrade === 1 || obj.defaultGrade === 2 || obj.defaultGrade === 3 || obj.defaultGrade === 4
      ? obj.defaultGrade
      : DEFAULT_CLASS_DNA.defaultGrade

  const classLabel =
    typeof obj.classLabel === 'string'
      ? obj.classLabel.trim().slice(0, MAX_CLASS_LABEL_LENGTH)
      : DEFAULT_CLASS_DNA.classLabel

  const defaultFont: WorksheetFontChoice =
    typeof obj.defaultFont === 'string' && VALID_FONTS.has(obj.defaultFont)
      ? (obj.defaultFont as WorksheetFontChoice)
      : DEFAULT_CLASS_DNA.defaultFont

  const defaultColorMode: 'bw' | 'color' =
    typeof obj.defaultColorMode === 'string' && VALID_COLOR_MODES.has(obj.defaultColorMode)
      ? (obj.defaultColorMode as 'bw' | 'color')
      : DEFAULT_CLASS_DNA.defaultColorMode

  const showSelfCheckSmiley =
    typeof obj.showSelfCheckSmiley === 'boolean'
      ? obj.showSelfCheckSmiley
      : DEFAULT_CLASS_DNA.showSelfCheckSmiley

  const inclusionMode: InclusionMode =
    typeof obj.inclusionMode === 'string' && VALID_INCLUSION_MODES.has(obj.inclusionMode)
      ? (obj.inclusionMode as InclusionMode)
      : DEFAULT_CLASS_DNA.inclusionMode

  const parentFooterLang: ParentFooterLang =
    typeof obj.parentFooterLang === 'string' && VALID_PARENT_LANGS.has(obj.parentFooterLang)
      ? (obj.parentFooterLang as ParentFooterLang)
      : DEFAULT_CLASS_DNA.parentFooterLang

  return {
    region,
    defaultGrade,
    classLabel,
    defaultFont,
    defaultColorMode,
    showSelfCheckSmiley,
    inclusionMode,
    parentFooterLang,
  }
}

export function loadClassDna(): TeacherClassDna {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_CLASS_DNA }
  }
  try {
    const raw = window.localStorage.getItem(CLASS_DNA_STORAGE_KEY)
    if (!raw) return { ...DEFAULT_CLASS_DNA }
    return sanitizeClassDna(JSON.parse(raw))
  } catch {
    return { ...DEFAULT_CLASS_DNA }
  }
}

export function saveClassDna(dna: Partial<TeacherClassDna>): TeacherClassDna {
  const current = loadClassDna()
  const safePatch = dna && typeof dna === 'object' && !Array.isArray(dna) ? dna : {}
  const next = sanitizeClassDna({ ...current, ...safePatch })

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(CLASS_DNA_STORAGE_KEY, JSON.stringify(next))
    } catch {
      // Ignore storage quota or private browsing errors.
    }
    try {
      if (typeof CustomEvent === 'function' && typeof window.dispatchEvent === 'function') {
        window.dispatchEvent(new CustomEvent(CLASS_DNA_UPDATED_EVENT, { detail: next }))
      }
    } catch {
      // Ignore event dispatch errors in restricted environments.
    }
  }

  return next
}
