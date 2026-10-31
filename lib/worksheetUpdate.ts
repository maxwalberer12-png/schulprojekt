import type { GeneratedTask, GeneratedWorksheet } from '@/types/tools'

export const worksheetTaskKey = (task: GeneratedTask) => JSON.stringify([task.type || '', task.title])

/** Retain the longest version of each block, including its matching solutions. */
export function updateWorksheet(generated: GeneratedWorksheet, cache: Map<string, GeneratedTask>): GeneratedWorksheet {
  return { ...generated, tasks: generated.tasks.map(task => {
    const key = worksheetTaskKey(task)
    const previous = cache.get(key)
    const count = task.items.length
    if (!previous) { cache.set(key, task); return task }
    const items = [...previous.items, ...task.items.slice(previous.items.length)]
    const solutionItems = task.solutionItems && previous.solutionItems
      ? [...previous.solutionItems, ...task.solutionItems.slice(previous.items.length)]
      : task.solutionItems
    const retained = { ...task, items, solutionItems }
    cache.set(key, retained)
    return { ...retained, items: items.slice(0, count), solutionItems: solutionItems?.slice(0, count) }
  }) }
}
