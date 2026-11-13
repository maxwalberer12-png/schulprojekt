import { applyTaskRowDensity, taskDensityValue, rowDensityTypeKey } from '@/lib/taskRowDensity'
import { applyTaskGraphicSize } from '@/lib/taskGraphicSize'
import type { GeneratedTask, GeneratedWorksheet } from '@/types/tools'
import { resolveMathTopicRoute } from '@/lib/curriculum/mathe/mathTopicRoutes'
import { generateUniversalMathArbeitsblatt, getTopicConfig, normalizeUniversalTaskType, type UniversalMathOptions } from '@/lib/generators/mathe/universalMathGenerator'
import { updateWorksheet, worksheetTaskKey } from '@/lib/worksheetUpdate'
import { isCompositeSingleMathTask } from '@/lib/mathWorksheetPagination'
import { MATHE_KEY_TO_LABEL } from '@/lib/curriculum/mathe/mathTaskLabels'

export type MathTopicSelection = UniversalMathOptions
export type MathTopicCache = Map<string, Map<string, GeneratedTask>>

export function mathTopicIdentity(selection: MathTopicSelection) {
  const topic = resolveMathTopicRoute(selection.grade, selection.thema)
  if (!topic) throw new Error('Unbekanntes Thema für diese Klassenstufe.')
  return topic
}

function context(selection: MathTopicSelection): string {
  return JSON.stringify([selection.grade, mathTopicIdentity(selection).id, selection.demandMode || 'mixed', selection.wallRows || 3, selection.diffModus || '', selection.basicTables || null])
}

export function upsertMathTopicSelection(selections: MathTopicSelection[], selection: MathTopicSelection): MathTopicSelection[] {
  if (selections.some(saved => saved.grade !== selection.grade)) throw new Error('Alle Themen müssen derselben Klassenstufe angehören.')
  const topic = mathTopicIdentity(selection)
  const next = { ...selection, basicTables: selection.basicTables && { ...selection.basicTables, rows: [...selection.basicTables.rows] }, thema: topic.title, selectedTaskTypes: selection.selectedTaskTypes && [...selection.selectedTaskTypes], taskCounts: selection.taskCounts && { ...selection.taskCounts }, taskRowDensities: { ...selection.taskRowDensities }, taskGraphicSizes: { ...selection.taskGraphicSizes } }
  const index = selections.findIndex(saved => mathTopicIdentity(saved).id === topic.id)
  return index < 0 ? [...selections, next] : selections.map((saved, i) => i === index ? next : saved)
}

function compositeKey(selection: MathTopicSelection, task: GeneratedTask, index: number): string {
  const raw = selection.selectedTaskTypes?.[index] || getTopicConfig(selection.grade, selection.thema).defaultTaskTypes[index] || task.type || ''
  const type = normalizeUniversalTaskType(raw)
  const count = selection.taskCounts?.[raw] ?? selection.taskCounts?.[type] ?? selection.taskCounts?.[MATHE_KEY_TO_LABEL[type]] ?? selection.tasksPerLevel ?? 3
  return JSON.stringify(['composite', worksheetTaskKey(task), count])
}

/** Seed a topic with the actual current worksheet so pinning does not reroll it. */
export function primeMathTopicCache(selection: MathTopicSelection, worksheet: GeneratedWorksheet, cache: MathTopicCache): void {
  const id = mathTopicIdentity(selection).id
  const tasks = worksheet.tasks.filter(task => !task.sourceTopicId || task.sourceTopicId === id)
  cache.set(context(selection), new Map(tasks.map((task, index) => [isCompositeSingleMathTask(task) ? compositeKey(selection, task, index) : worksheetTaskKey(task), task])))
}

export function generateMixedMathWorksheet(selections: MathTopicSelection[], cache: MathTopicCache = new Map(), reroll = false): GeneratedWorksheet {
  if (!selections.length) throw new Error('Mindestens ein Thema auswählen.')
  const unique = selections.reduce(upsertMathTopicSelection, [] as MathTopicSelection[])
  if (reroll) cache.clear()
  const tasks: GeneratedTask[] = []
  let singleTitle = ''
  for (const selection of unique) {
    const topic = mathTopicIdentity(selection)
    const key = context(selection)
    const topicCache = cache.get(key) || new Map<string, GeneratedTask>()
    cache.set(key, topicCache)
    const fresh = generateUniversalMathArbeitsblatt(selection)
    const generated = { ...fresh, tasks: fresh.tasks.map((task, index) => {
      if (!isCompositeSingleMathTask(task)) return updateWorksheet({ ...fresh, tasks: [task] }, topicCache).tasks[0]
      // A shared graphic can have several solution lines for one source item.
      // Cache it whole, per requested quantity, never slice its solution list.
      const taskKey = compositeKey(selection, task, index)
      const previous = topicCache.get(taskKey)
      if (previous) return previous
      topicCache.set(taskKey, task)
      return task
    }) }
    singleTitle = generated.titel
    for (const task of generated.tasks) tasks.push({ ...applyTaskGraphicSize(applyTaskRowDensity(task, taskDensityValue(selection.taskRowDensities || {}, task.type || '')), selection.taskGraphicSizes?.[rowDensityTypeKey(task.type || '')]), id: tasks.length + 1, sourceTopicId: topic.id, sourceTopicTitle: unique.length > 1 ? topic.title : undefined })
  }
  return { titel: unique.length === 1 ? singleTitle : `Mathematik · Klasse ${unique[0].grade} · Themenmix`, tasks }
}
