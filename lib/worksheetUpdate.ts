import type { GeneratedTask, GeneratedWorksheet } from '@/types/tools'
import type { EnglishDialogueItem, EnglishDialogueSolution } from './curriculum/englisch/englisch'
import { mathTaskDemandLevel } from './mathTaskDemandPlan'

export const worksheetTaskKey = (task: GeneratedTask) => JSON.stringify([task.type || '', task.title, ...(task.type === 'rechenhaeuser' && task.houseFloors ? [task.houseFloors] : []), ...(task.items.some(mathTaskDemandLevel) ? ['demand-plan'] : []), ...(task.deutschNiveau ? [task.deutschNiveau] : [])])

/** Retain the longest version of each block, including its matching solutions. */
export function updateWorksheet(generated: GeneratedWorksheet, cache: Map<string, GeneratedTask>): GeneratedWorksheet {
  return { ...generated, tasks: generated.tasks.map(task => {
    const key = worksheetTaskKey(task)
    const previous = cache.get(key)
    const count = task.items.length
    if (!previous) { cache.set(key, task); return task }
    if (task.items.some(mathTaskDemandLevel)) {
      // Changing one requirement replaces only that position and its solution.
      const keep = task.items.map((item, index) => mathTaskDemandLevel(item) === mathTaskDemandLevel(previous.items[index]))
      const getPrefix = (item: unknown) => item && typeof item === 'object' && 'prefix' in item ? item.prefix : undefined
      const next = {
        ...task,
        items: task.items.map((item, index) => {
          if (keep[index]) return previous.items[index]
          const prefix = getPrefix(previous.items[index])
          return prefix && item && typeof item === 'object' ? { ...item, prefix } : item
        }),
        solutionItems: task.solutionItems?.map((solution, index) => keep[index] ? previous.solutionItems?.[index] ?? solution : solution),
        ...(previous.graphicStyleKeys ? { graphicStyleKeys: task.items.map((_, index) => previous.graphicStyleKeys?.[index] || '') } : {}),
      }
      cache.set(key, next)
      return next
    }
    const getItemId = (item: unknown): string | null =>
      item && typeof item === 'object' && typeof (item as { id?: unknown }).id === 'string'
        ? (item as { id: string }).id
        : null
    const seenIds = new Set<string>()
    for (const prevItem of previous.items) {
      const id = getItemId(prevItem)
      if (id !== null) seenIds.add(id)
    }
    const extraItems: unknown[] = []
    const extraSolutions: unknown[] = []
    const hasPairedSolutions = Boolean(task.solutionItems && previous.solutionItems)
    task.items.forEach((candidate, idx) => {
      const id = getItemId(candidate)
      if (id !== null) {
        if (!seenIds.has(id)) {
          seenIds.add(id)
          extraItems.push(candidate)
          if (hasPairedSolutions) extraSolutions.push(task.solutionItems![idx])
        }
      } else if (idx >= previous.items.length) {
        extraItems.push(candidate)
        if (hasPairedSolutions) extraSolutions.push(task.solutionItems![idx])
      }
    })
    const items = [...previous.items, ...extraItems]
    const solutionItems = hasPairedSolutions
      ? [...previous.solutionItems!, ...extraSolutions]
      : task.solutionItems
    // Display identities belong to the retained items, not the fresh candidate
    // block. In particular, a materialized continuation must keep its overrides.
    const graphicStyleKeys = previous.graphicStyleKeys || task.graphicStyleKeys
      ? items.map((_, index) => previous.graphicStyleKeys?.[index] ?? task.graphicStyleKeys?.[index] ?? '') : undefined
    const retained = { ...task, items, solutionItems, ...(graphicStyleKeys ? { graphicStyleKeys } : {}) }
    cache.set(key, retained)
    const visibleSolutions = solutionItems?.slice(0, count)
    let dialogueWordBank = task.dialogueWordBank
    if (task.type === 'english_dialogue' && visibleSolutions?.length === count) {
      const answers = (visibleSolutions as EnglishDialogueSolution[]).map(solution => solution.answer)
      const generatedAnswers = (task.solutionItems as EnglishDialogueSolution[] | undefined)?.map(solution => solution.answer)
      const bank = task.dialogueWordBank ?? (task.items[0] as EnglishDialogueItem | undefined)?.wordBank
      dialogueWordBank = bank && answers.every((answer, index) => answer === generatedAnswers?.[index])
        ? bank
        : [...answers.slice(1), ...answers.slice(0, 1)]
    }
    return { ...retained, items: items.slice(0, count), solutionItems: visibleSolutions, ...(dialogueWordBank ? { dialogueWordBank } : {}), ...(graphicStyleKeys ? { graphicStyleKeys: graphicStyleKeys.slice(0, count) } : {}) }
  }) }
}
