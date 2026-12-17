import type { GeneratedTask } from '@/types/tools'
import { rowDensityTypeKey } from '@/lib/taskRowDensity'
import { mathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'

export type TaskGraphicSize = 'small' | 'normal' | 'large'
export const TASK_GRAPHIC_SIZES: { value: TaskGraphicSize; label: string }[] = [
  { value: 'small', label: 'Klein' }, { value: 'normal', label: 'Normal' }, { value: 'large', label: 'Groß' },
]
const widths: Record<TaskGraphicSize, number> = { small: 144, normal: 200, large: 280 }

export function supportsTaskGraphicSize(type: string): boolean {
  return /^(zahlenmauern|zahlenmauern_k3|zahlenmauer|rechenhaeuser|rechenhaus)$/.test(rowDensityTypeKey(type))
}
export function normalizeTaskGraphicSize(value: unknown): TaskGraphicSize {
  return value === 'small' || value === 'large' ? value : 'normal'
}
/** More wall levels need more bricks, not smaller writing fields by default. */
export function taskGraphicWidth(task: GeneratedTask): number {
  let factor = 1
  if (/zahlenmauer/.test(rowDensityTypeKey(task.type || ''))) {
    const rows = Math.max(3, ...task.items.map(item => {
      if (!item || typeof item !== 'object') return 3
      const data = item as { rows?: unknown; layers?: unknown[] }
      const count = Number(data.rows) || data.layers?.length || 3
      return Number.isFinite(count) ? Math.min(6, count) : 3
    }))
    factor = (rows * 42 + 8) / 134
  }
  return widths[normalizeTaskGraphicSize(task.graphicSize)] * factor
}
/** Auto uses the preferred size; explicit columns may shrink, never enlarge it. */
export function taskGraphicColumns(task: GeneratedTask): number {
  if ([1, 2, 3, 4].includes(task.rowDensity || 0)) return task.rowDensity!
  if ([1, 2, 3, 4].includes(task.paginationGridCols || 0)) return task.paginationGridCols!
  return Math.max(1, Math.min(4, Math.floor((703 + 12) / (taskGraphicWidth(task) + 12))))
}
export function applyTaskGraphicSize(task: GeneratedTask, value: unknown): GeneratedTask {
  if (!supportsTaskGraphicSize(task.type || '') && !(task.type === 'schuettelboxen' && task.items.some(mathTaskDemandLevel))) return task
  const { paginationGridCols: _geometry, ...rest } = task
  return { ...rest, graphicSize: normalizeTaskGraphicSize(value) }
}
