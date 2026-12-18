import type { GeneratedTask } from '@/types/tools'

const TWO_POINT_TYPES = new Set([
  'sachaufgaben',
  'rechenhaeuser',
  'rechendreiecke',
  'zahlenmauern',
  'schuettelboxen',
  'hsu_beschriftung',
  'hsu_zeitstrahl',
  'raetsel_kreuzwort',
  'raetsel_suchsel',
  'aufsatz_vorgang_3',
  'aufsatz_brief_4',
  'umstellprobe_3',
  'satzglieder_4_komplett',
  'woertliche_rede_4',
  'lesetext_3klasse',
  'lesetext_4klasse',
])

/**
 * Computes transparent primary-school points for a single task block.
 * Continuation fragments ("(Fortsetzung)") return 0 so split tasks are never double-counted.
 */
export function estimateTaskPoints(task: GeneratedTask): number {
  if (/\(Fortsetzung\)/i.test(task.title || '')) return 0
  const count = Array.isArray(task.items) ? task.items.length : 1
  if (count <= 0) return 0
  const type = (task.type || '').toLowerCase()
  const multiplier = TWO_POINT_TYPES.has(type) ? 2 : 1
  return Math.max(1, Math.min(24, count * multiplier))
}

export function computeWorksheetTotalPoints(tasks: GeneratedTask[]): number {
  return (tasks || []).reduce((sum, t) => sum + estimateTaskPoints(t), 0)
}

export interface GradeBand {
  note: 1 | 2 | 3 | 4 | 5 | 6
  minPoints: number
  maxPoints: number
}

/**
 * Classic Bavarian Grundschule grading reference scale for teachers (non-binding helper):
 * Note 1 >= 92%, Note 2 >= 80%, Note 3 >= 65%, Note 4 >= 50%, Note 5 >= 25%, Note 6 < 25%.
 */
export function buildBavarianGradeScale(totalPoints: number): GradeBand[] {
  const total = Math.max(1, Math.floor(totalPoints))
  const t1 = Math.ceil(total * 0.92)
  const t2 = Math.min(t1 - 1, Math.ceil(total * 0.8))
  const t3 = Math.min(t2 - 1, Math.ceil(total * 0.65))
  const t4 = Math.min(t3 - 1, Math.ceil(total * 0.5))
  const t5 = Math.min(t4 - 1, Math.ceil(total * 0.25))

  const clampMin = (n: number) => Math.max(0, n)
  return [
    { note: 1, minPoints: clampMin(t1), maxPoints: total },
    { note: 2, minPoints: clampMin(t2), maxPoints: Math.max(clampMin(t2), t1 - 1) },
    { note: 3, minPoints: clampMin(t3), maxPoints: Math.max(clampMin(t3), t2 - 1) },
    { note: 4, minPoints: clampMin(t4), maxPoints: Math.max(clampMin(t4), t3 - 1) },
    { note: 5, minPoints: clampMin(t5), maxPoints: Math.max(clampMin(t5), t4 - 1) },
    { note: 6, minPoints: 0, maxPoints: Math.max(0, t5 - 1) },
  ]
}
