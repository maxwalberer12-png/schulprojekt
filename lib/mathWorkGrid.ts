import type { GeneratedTask } from '@/types/tools'
import { SEPARATED_MATH_TASKS } from './separatedMathTasks'

const routineTypes = new Set(['kopfrechnen', 'kopfrechnen_k2', 'kopfrechnen_k3', 'halbschriftlich', 'halbschriftlich_k3', 'halbschriftlich_multiplikation', 'halbschriftlich_division', 'zehner_einmaleins', 'einmaleins', 'division', 'division_rest', 'sachaufgabe', 'sachaufgaben', 'sachaufgaben_k3', 'sachaufgaben_k4', 'textaufgabe', 'textaufgaben', 'rechengeschichten', 'rechnen_laengen', 'rechnen_laengen_k4', 'rechnen_gewichte_k4', 'geld_rechnen', 'geld_rueckgeld'])
const reasoningTypes = new Set(['schriftlich_entdecken_k3', 'schriftlich_entdecken_k4', 'plusminus_entdecken_k3', 'plusminus_entdecken_k2', 'mult_div_entdecken_k3', 'multiplikation_entdecken_k4', 'division_entdecken_k4', 'sachaufgaben_entdecken', 'sachaufgaben_entdecken_k2', 'sachaufgaben_entdecken_k3', 'sachaufgaben_entdecken_k4', 'laengen_entdecken_k4', 'gewichte_entdecken_k4', 'hohlmasse_entdecken_k4'])
const arithmeticVariants = new Set(['carry', 'unbundle', 'carryMillion', 'unbundleZeros', 'carryError', 'estimateLimit', 'compareAddition', 'compareSubtraction', 'arithmeticError', 'subtractionError', 'oneDigit', 'partialProducts', 'shiftError', 'quotientZero', 'withRemainder', 'zeroError', 'remainderError', 'tripCost', 'packCompare', 'busRemainder', 'mixedSum', 'fraction'])

export function canAddWorkGrid(task: GeneratedTask, index: number): boolean {
  if (!task.items || index < 0 || index >= task.items.length) return false
  const rawType = (task.type || '').toLowerCase()
  const type = SEPARATED_MATH_TASKS[rawType]?.source || rawType
  if (routineTypes.has(type)) return true
  const item = task.items[index]
  return reasoningTypes.has(type) && typeof item === 'object' && item !== null && arithmeticVariants.has(String((item as { variant?: string }).variant))
}

export function normalizeWorkGridRows(value: number): number {
  return Number.isFinite(value) ? Math.max(0, Math.min(40, Math.floor(value))) : 0
}

export function workGridRows(task: GeneratedTask, index: number): number {
  return canAddWorkGrid(task, index) ? normalizeWorkGridRows(task.workGridRows?.[index] || 0) : 0
}

export function hasWorkGrid(task: GeneratedTask): boolean {
  return Array.isArray(task.items) && task.items.some((_, index) => workGridRows(task, index) > 0)
}

export function workGridPrefix(task: GeneratedTask, index: number): string {
  const item = task.items[index]
  if (item && typeof item === 'object' && typeof (item as { prefix?: string }).prefix === 'string') return (item as { prefix: string }).prefix
  if (typeof item === 'string') {
    const prefix = item.match(/^\s*([a-z]\)|\d+[.)])/i)?.[1]
    if (prefix) return prefix
  }
  return `${String.fromCharCode(97 + (task.workGridItemOffset || 0) + index)})`
}

export function workGridSingleTask(task: GeneratedTask, index: number): GeneratedTask {
  const item = task.items[index], prefix = workGridPrefix(task, index)
  const value = item && typeof item === 'object' ? { ...item, prefix } : typeof item === 'string' && !/^\s*([a-z]\)|\d+[.)])/i.test(item) ? `${prefix} ${item}` : item
  return { ...task, workGridRows: undefined, workGridItemOffset: (task.workGridItemOffset || 0) + index, items: [value], solutionItems: task.solutionItems ? [task.solutionItems[index]] : undefined }
}
