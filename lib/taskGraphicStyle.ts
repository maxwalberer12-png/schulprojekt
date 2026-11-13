import { rowDensityTypeKey } from './taskRowDensity'
import type { TaskGraphicStyle } from '@/components/mathe/ArithmeticStyleShapes'
export const TASK_GRAPHIC_STYLES: { value: TaskGraphicStyle; label: string }[] = [
  { value: 'classic', label: 'Normal gezeichnet' },
  { value: 'illustrated', label: 'Illustriert' },
]
export function supportsTaskGraphicStyle(type: string): boolean {
  return /^(rechenhaeuser|zahlenmauern|zahlenmauern_k3|rechendreiecke|schuettelboxen|zwanzigerfeld)$/.test(rowDensityTypeKey(type))
}
export function taskGraphicStyleChoices(type: string) {
  if (!supportsTaskGraphicStyle(type)) return []
  return rowDensityTypeKey(type) === 'rechendreiecke' ? [...TASK_GRAPHIC_STYLES, { value: 'partitioned' as const, label: 'Dreigeteilt' }] : TASK_GRAPHIC_STYLES
}
/** Migrate retired drawing variants without losing existing illustrated artwork. */
export function normalizeTaskGraphicStyle(value: unknown): 'classic' | 'illustrated' | 'partitioned' {
  if (value === 'partitioned') return 'partitioned'
  return value === 'illustrated' || value === 'storybook' ? 'illustrated' : 'classic'
}
export function resolveTaskGraphicStyle(style: TaskGraphicStyle, type: string): TaskGraphicStyle {
  if (style === 'partitioned') return rowDensityTypeKey(type) === 'rechendreiecke' ? 'partitioned' : 'classic'
  if (normalizeTaskGraphicStyle(style) === 'classic' || !supportsTaskGraphicStyle(type)) return 'classic'
  return rowDensityTypeKey(type) === 'rechenhaeuser' ? 'illustrated' : 'storybook'
}
