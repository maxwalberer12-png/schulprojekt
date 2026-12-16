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
  const item = raw as {variant?:string; puzzlePlan?:boolean; carryPlan?:boolean; geometryFormsPlan?:boolean; geometrySpacePlan?:boolean; moneyPlan?:boolean; timePlan?:boolean; tallyPlan?:boolean; fullWidth?:boolean; diagrams?:unknown[]; examples?:number}
  const level = mathTaskDemandLevel(raw)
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
