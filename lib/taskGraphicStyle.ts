import { rowDensityTypeKey } from './taskRowDensity'
import { isGrade1IllustratedTaskType } from './mathe/grade1IllustrationCatalog'
import type { TaskGraphicStyle } from '@/components/mathe/ArithmeticStyleShapes'

export const TASK_GRAPHIC_STYLES: { value: TaskGraphicStyle; label: string }[] = [
  { value: 'classic', label: 'Normal gezeichnet' },
  { value: 'illustrated', label: 'Illustriert' },
]

const CORE_ARITHMETIC_STYLE_RE = /^(rechenhaeuser|zahlenmauern|zahlenmauern_k3|rechendreiecke|schuettelboxen|zwanzigerfeld)$/

export function isCoreArithmeticGraphicStyleType(type: string): boolean {
  return CORE_ARITHMETIC_STYLE_RE.test(rowDensityTypeKey(type))
}

export function supportsTaskGraphicStyle(type: string): boolean {
  const key = rowDensityTypeKey(type)
  return CORE_ARITHMETIC_STYLE_RE.test(key) || isGrade1IllustratedTaskType(key)
}

export function taskGraphicStyleChoices(type: string) {
  if (!supportsTaskGraphicStyle(type)) return []
  return rowDensityTypeKey(type) === 'rechendreiecke'
    ? [...TASK_GRAPHIC_STYLES, { value: 'partitioned' as const, label: 'Dreigeteilt' }]
    : TASK_GRAPHIC_STYLES
}

/** Migrate retired drawing variants without losing existing illustrated artwork. */
export function normalizeTaskGraphicStyle(value: unknown): 'classic' | 'illustrated' | 'partitioned' {
  if (value === 'partitioned') return 'partitioned'
  return value === 'illustrated' || value === 'storybook' ? 'illustrated' : 'classic'
}

export function resolveTaskGraphicStyle(style: TaskGraphicStyle, type: string): TaskGraphicStyle {
  const key = rowDensityTypeKey(type)
  if (style === 'partitioned') return key === 'rechendreiecke' ? 'partitioned' : 'classic'
  if (normalizeTaskGraphicStyle(style) === 'classic' || !supportsTaskGraphicStyle(key)) return 'classic'
  if (CORE_ARITHMETIC_STYLE_RE.test(key)) {
    return key === 'rechenhaeuser' ? 'illustrated' : 'storybook'
  }
  return 'illustrated'
}
