import { resolveMathTopicRoute } from './curriculum/mathe/mathTopicRoutes'
import type { GeneratedTask } from '@/types/tools'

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
  const item = raw as {variant?:string; puzzlePlan?:boolean; carryPlan?:boolean; geometryFormsPlan?:boolean; geometrySpacePlan?:boolean; moneyPlan?:boolean; timePlan?:boolean; tallyPlan?:boolean; zr100OrientationPlan?:boolean; zr100SeqComparePlan?:boolean; k2ArithmeticPlan?:boolean; k2MeasurePlan?:boolean; k2GeoDataStoryPlan?:boolean; k3BatchAPlan?:boolean; k3BatchBPlan?:boolean; k3BatchCPlan?:boolean; k3BatchDPlan?:boolean; k4BatchAPlan?:boolean; k4BatchBPlan?:boolean; fullWidth?:boolean; diagrams?:unknown[]; examples?:number}
  const level = mathTaskDemandLevel(raw)
  if (item.k4BatchBPlan) {
    if (level === 'AB_III') return 4
    const narrowK4B =
      type === 'laengen_komma_k4' ||
      type === 'laengen_umrechnen_k4' ||
      type === 'gewichte_umrechnen_k4' ||
      type === 'bruchteile_groessen_k4' ||
      type === 'gewichte_hohlmasse'
    if (level === 'AB_I') return narrowK4B ? 1 : 2
    if (level === 'AB_II') return type === 'bruchteile_groessen_k4' || type === 'laengen_komma_k4' ? 1 : 2
    return 4
  }
  if (item.k4BatchAPlan) {
    if (level === 'AB_III') return 4
    const narrowK4 =
      type === 'runden' ||
      type === 'groesser_kleiner_gleich' ||
      type === 'kopfrechnen' ||
      type === 'schriftlich_multiplikation'
    if (level === 'AB_I') return narrowK4 ? 1 : 2
    if (level === 'AB_II') return type === 'runden' || type === 'kopfrechnen' ? 1 : 2
    return 4
  }
  if (item.k3BatchDPlan) {
    if (level === 'AB_III') return 4
    if (type === 'sachaufgaben_k3' || type === 'balkendiagramm_k3') return 2
    return 2
  }
  if (item.k3BatchCPlan) {
    const narrowMeasure =
      type === 'laengen_umrechnen_einzeln_k3' ||
      type === 'laengen_ergaenzen_km' ||
      type === 'laengen_komma_k3' ||
      type === 'gewichte_umrechnen_einzeln_k3' ||
      type === 'gewichte_ergaenzen_kg' ||
      type === 'hohlmasse_ergaenzen_liter' ||
      type === 'zeiteinheiten_k3' ||
      type === 'geld_schriftlich'
    if (level === 'AB_I') return narrowMeasure ? 1 : 2
    if (level === 'AB_II') return type === 'geld_schriftlich' || type === 'laengen_ergaenzen_km' || type === 'gewichte_ergaenzen_kg' ? 1 : 2
    return 4
  }
  if (item.k3BatchBPlan) {
    const narrowGridOrDrill =
      type === 'schriftlich_addition' ||
      type === 'schriftlich_subtraktion' ||
      type === 'schriftlich_fehlende_ziffern' ||
      type === 'zehner_einmaleins' ||
      type === 'kopfrechnen'
    if (level === 'AB_I' || level === 'AB_II') return narrowGridOrDrill ? 1 : 2
    return 4
  }
  if (item.k3BatchAPlan) {
    if (type === 'zahlenstrahl_1000') return 4
    const narrowAB1 =
      type === 'nachbarzahlen_k3' ||
      type === 'runden_zehner_k3' ||
      type === 'runden_hunderter_k3' ||
      type === 'zahlen_vergleichen_k3' ||
      type === 'kopfrechnen_k3' ||
      type === 'zahlenmauern_k3'
    if (level === 'AB_I') return narrowAB1 ? 1 : 2
    if (level === 'AB_II') {
      if (type === 'runden_zehner_k3' || type === 'runden_hunderter_k3' || type === 'kopfrechnen_k3') return 1
      return 2
    }
    return 4
  }
  if (item.k2GeoDataStoryPlan) {
    return level === 'AB_III' ? 4 : 2
  }
  if (item.k2MeasurePlan) {
    const narrowAB1 = type === 'geld_vergleich_k2' || type === 'laengen_umrechnen' || type === 'laengen_vergleich' || type === 'uhrzeit_ablesen_k2' || type === 'uhrzeit_zeichnen_k2'
    if (level === 'AB_I') return narrowAB1 ? 1 : 2
    return level === 'AB_II' ? 2 : 4
  }
  if (item.k2ArithmeticPlan) {
    const narrowAB1 = type === 'kopfrechnen_k2' || type === 'einmaleins' || type === 'einmaleins_quadratzahlen' || type === 'einmaleins_tauschaufgaben' || type === 'division' || type === 'division_rest' || type === 'zahlenmauern'
    if (level === 'AB_I') return narrowAB1 ? 1 : 2
    if (level === 'AB_II') {
      if (type === 'kopfrechnen_k2' || type === 'einmaleins' || type === 'division') return 1
      return 2
    }
    return 4
  }
  if (item.zr100SeqComparePlan) {
    if (type === 'groesser_kleiner_gleich') {
      return level === 'AB_I' ? 1 : level === 'AB_II' ? 2 : 4
    }
    return level === 'AB_III' ? 4 : 2
  }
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
  if (type === 'zwanzigerfeld' || type === 'schuettelboxen') return 4
  if (typeof item.examples === 'number' && item.examples > 2) return 4
  return 2
}

/**
 * Packs a task's items into full-width 12-column A4 rows so mixed worksheets
 * never leave awkward right-edge notches (e.g. 1+2 -> 4+8, 1+1+1 -> 4+4+4,
 * 1+1 -> 6+6, lone text-rich AB II/III -> 12). Compact AB I cards stay neat
 * rather than stretching sparse content across the entire page.
 */
export function balancedDemandSpans(type: string, items: unknown[], rowDensity?: number): number[] {
  if (typeof rowDensity === 'number' && Number.isFinite(rowDensity) && rowDensity >= 1 && rowDensity <= 4) {
    const cols = Math.max(1, Math.min(4, Math.round(rowDensity)))
    const out = new Array<number>(items.length).fill(12)
    for (let i = 0; i < items.length; i += cols) {
      const count = Math.min(cols, items.length - i)
      const span = Math.floor(12 / count)
      for (let k = 0; k < count; k++) {
        out[i + k] = span
      }
    }
    return out
  }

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

const AB_STAGE_META: Record<MathTaskDemandLevel, { suffix: string; instruction?: string }> = {
  AB_I: { suffix: 'Üben' },
  AB_II: { suffix: 'Entdecken & Anwenden', instruction: 'Nutze Zusammenhänge und löse die Aufgaben.' },
  AB_III: { suffix: 'Knobeln & Begründen', instruction: 'Untersuche genau, begründe oder finde alle Lösungen.' },
}

function reletterItem(item: unknown, prefix: string): unknown {
  if (typeof item === 'string') {
    return item.replace(/^[a-z]\)\s*/i, `${prefix} `)
  }
  if (item && typeof item === 'object' && 'prefix' in item) {
    return { ...(item as Record<string, unknown>), prefix }
  }
  return item
}

function reletterSolution(entry: string, prefix: string): string {
  return /^[a-z]\)\s*/i.test(entry) ? entry.replace(/^[a-z]\)\s*/i, `${prefix} `) : `${prefix} ${entry}`
}

/**
 * Splits any AB-planned task that mixes multiple demand levels (AB I / AB II / AB III)
 * into dedicated numbered worksheet blocks (1., 2., 3.) — one per AB level — with fresh
 * a), b), c) prefixes and clear stage-specific headings.
 */
export function splitPlannedTasksByDemandLevel(tasks: GeneratedTask[]): GeneratedTask[] {
  const result: GeneratedTask[] = []
  let nextId = 1

  for (const task of tasks) {
    const levels = task.items.map(mathTaskDemandLevel)
    const allPlanned = task.items.length > 0 && levels.every((lvl): lvl is MathTaskDemandLevel => Boolean(lvl))
    const distinctLevels = allPlanned
      ? MATH_TASK_DEMAND_LEVELS.filter(lvl => levels.includes(lvl))
      : []

    if (!allPlanned || distinctLevels.length <= 1) {
      result.push({ ...task, id: nextId++ })
      continue
    }

    const baseTitle = task.title.replace(/\s*[–-]\s*(Üben|Entdecken\s*&\s*Anwenden|Knobeln\s*&\s*Begründen)\s*$/i, '').trim()

    for (const stage of distinctLevels) {
      const indices: number[] = []
      levels.forEach((lvl, idx) => {
        if (lvl === stage) indices.push(idx)
      })
      const meta = AB_STAGE_META[stage]
      const stageItems = indices.map((origIdx, pos) => {
        const prefix = `${String.fromCharCode(97 + pos)})`
        return reletterItem(task.items[origIdx], prefix)
      })
      const stageSolutions = Array.isArray(task.solutionItems)
        ? indices.map((origIdx, pos) => {
            const prefix = `${String.fromCharCode(97 + pos)})`
            return reletterSolution(String(task.solutionItems?.[origIdx] ?? ''), prefix)
          })
        : undefined
      const stageStyleKeys = Array.isArray(task.graphicStyleKeys)
        ? indices.map(origIdx => task.graphicStyleKeys![origIdx]).filter((k): k is string => typeof k === 'string')
        : undefined
      const stageWorkGridRows = Array.isArray(task.workGridRows)
        ? indices.map(origIdx => task.workGridRows![origIdx] ?? 0)
        : undefined

      result.push({
        ...task,
        id: nextId++,
        title: `${baseTitle} – ${meta.suffix}`,
        instruction: stage === 'AB_I' ? task.instruction : (meta.instruction ?? task.instruction),
        items: stageItems,
        ...(stageSolutions ? { solutionItems: stageSolutions } : {}),
        ...(stageStyleKeys && stageStyleKeys.length ? { graphicStyleKeys: stageStyleKeys } : {}),
        ...(stageWorkGridRows ? { workGridRows: stageWorkGridRows } : {}),
      })
    }
  }

  return result
}
