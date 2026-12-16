import { resolveMathTopicRoute } from './curriculum/mathe/mathTopicRoutes'

import { DECOMPOSITION_DEMAND_TYPES, RELATION_DEMAND_TYPES, mathCard } from './curriculum/mathe/mathTaskRegistry'
export { DECOMPOSITION_DEMAND_TYPES, RELATION_DEMAND_TYPES }
export const MATH_TASK_DEMAND_LEVELS = ['AB_I', 'AB_II', 'AB_III'] as const
export type MathTaskDemandLevel = typeof MATH_TASK_DEMAND_LEVELS[number]
export type MathTaskDemandPlans = Record<string, MathTaskDemandLevel[]>

export type DecompositionDemandType = typeof DECOMPOSITION_DEMAND_TYPES[number]
export function isDecompositionDemandType(type: string): type is DecompositionDemandType {
  return DECOMPOSITION_DEMAND_TYPES.some(candidate => candidate === type)
}

export type RelationDemandType = typeof RELATION_DEMAND_TYPES[number]
export function isRelationDemandType(type: string): type is RelationDemandType {
  return RELATION_DEMAND_TYPES.some(candidate => candidate === type)
}

export function supportsMathTaskDemandPlan(grade: number, topic: string, type: string) {
  const route = resolveMathTopicRoute(grade, topic)
  return Boolean(route && mathCard(route.id, type)?.individual)
}

export function readMathTaskDemandPlans(raw?: string): MathTaskDemandPlans {
  try {
    const data: unknown = JSON.parse(raw || '{}')
    if (!data || typeof data !== 'object' || Array.isArray(data)) return {}
    return Object.fromEntries(Object.entries(data).flatMap(([type, levels]) =>
      Array.isArray(levels) && levels.length > 0 && levels.length <= 24 &&
      levels.every(level => MATH_TASK_DEMAND_LEVELS.includes(level))
        ? [[type, levels]] : []))
  } catch { return {} }
}

export function mathTaskDemandLevel(item: unknown) {
  const level = item && typeof item === 'object' && 'plannedDemandLevel' in item ? item.plannedDemandLevel : undefined
  return MATH_TASK_DEMAND_LEVELS.find(candidate => candidate === level)
}

// Width in quarters of the printable row. Keep the same spans on both sheets.
export function demandSpan(type: string, raw: unknown): 1 | 2 | 4 {
  const item = raw as {variant?:string; puzzlePlan?:boolean; carryPlan?:boolean; geometryFormsPlan?:boolean; geometrySpacePlan?:boolean; moneyPlan?:boolean; timePlan?:boolean; tallyPlan?:boolean; zr100OrientationPlan?:boolean; fullWidth?:boolean; diagrams?:unknown[]; examples?:number}
  const level = mathTaskDemandLevel(raw)
  if (item.zr100OrientationPlan) {
    if (type === 'ergaenzen100' || type === 'nachbarzahlen_k2') {
      if (level === 'AB_I') return 1
      return type === 'ergaenzen100' && level === 'AB_III' ? 4 : 2
    }
    if (type === 'zahlenkreuz_k2' || type === 'stellenwertraetsel_k2' || type === 'nachbarzehner_einzeln_k2' || type === 'stellenwert_ze_einzeln') {
      return level === 'AB_III' && type !== 'zahlenkreuz_k2' ? 4 : 2
    }
    return level === 'AB_III' ? 4 : 2
  }
  if (item.geometryFormsPlan) {
    if (item.fullWidth) return 4
    if (type === 'geometrie_muster') return 4
    if (type === 'geometrie_formen_zaehlen') return level === 'AB_I' ? 2 : 4
    return level === 'AB_III' ? 4 : 2
  }
  if (item.geometrySpacePlan) {
    if (item.fullWidth) return 4
    if (type === 'raum_gitter_orientierung') return level === 'AB_I' ? 2 : 4
    return level === 'AB_III' ? 4 : 2
  }
  if (item.moneyPlan) {
    if (item.fullWidth) return 4
    if (type === 'geld_zaehlen' || type === 'geld_rechnen') return level === 'AB_III' ? 4 : 2
    return level === 'AB_I' ? 2 : 4
  }
  if (item.timePlan) {
    if (type === 'wochentage') return level === 'AB_III' ? 4 : 2
    return level === 'AB_I' ? 1 : 2
  }
  if (item.tallyPlan) {
    if (type === 'strichliste_ablesen') return 2
    return level === 'AB_III' ? 4 : 2
  }
  if (item.puzzlePlan) return item.variant === 'calculate' ? 1 : 2
  if (type === 'sachaufgaben' || item.carryPlan) return 2
  if (level === 'AB_I') {
    if (type === 'zahlenstrahl_20') return 4
    return isRelationDemandType(type) ? 2 : 1
  }
  if (type === 'zwanzigerfeld' || (type === 'schuettelboxen' && level === 'AB_III')) return 4
  if (typeof item.examples === 'number' && item.examples > 2) return 4
  return 2
}

/**
 * Packs a task's items into full-width 12-column A4 rows so mixed worksheets
 * never leave awkward right-edge notches (e.g. 1+2 -> 4+8, 1+1+1 -> 4+4+4,
 * 1+1 -> 6+6, lone text-rich AB II/III -> 12). Compact AB I cards stay neat
 * rather than stretching sparse content across the entire page.
 */
export function balancedDemandSpans(type: string, items: unknown[]): number[] {
  const baseQuarters = items.map(item => demandSpan(type, item))
  const out = new Array<number>(items.length).fill(6)

  let i = 0
  while (i < items.length) {
    const rowIndices: number[] = []
    let used = 0
    while (i < items.length) {
      const q = baseQuarters[i]
      if (rowIndices.length > 0 && used + q > 4) break
      rowIndices.push(i)
      used += q
      i++
      if (used >= 4) break
    }

    if (used === 4) {
      for (const idx of rowIndices) out[idx] = baseQuarters[idx] * 3
    } else if (used === 3) {
      // [1, 1, 1] -> [4, 4, 4]; [1, 2] -> [4, 8]; [2, 1] -> [8, 4]
      for (const idx of rowIndices) out[idx] = baseQuarters[idx] * 4
    } else if (used === 2) {
      if (rowIndices.length === 2) {
        // [1, 1] -> [6, 6]
        out[rowIndices[0]] = 6
        out[rowIndices[1]] = 6
      } else {
        // Lone Span-2 card: expand text-rich AB II / AB III cards to full width (12),
        // keep short AB I cards compact at half width (6) unless explicitly fullWidth.
        const idx = rowIndices[0]
        const level = mathTaskDemandLevel(items[idx])
        out[idx] = level && level !== 'AB_I' ? 12 : 6
      }
    } else {
      // Single narrow Span-1 item alone on a row: tidy half-width (6)
      out[rowIndices[0]] = 6
    }
  }

  return out
}
