import type { GeneratedTask, GeneratedWorksheet } from '@/types/tools'
import { supportsTaskGraphicStyle } from './taskGraphicStyle'
import { inspectMathWorksheetLayout, resolveMathBudgetsFromSnapshot, verifyMathPaginationIntegrity, type MathDomMeasurementSnapshot, type MathPaginationOptions, type MathPaginationLayoutResult } from './mathWorksheetPagination'

/** One document, with explicit page starts. Empty pages are real A4 pages. */
export function composeWorksheetDocument(pageIds: string[], contents: Record<string, string>, title: string, titleOverride?: string, withGraphicStyleKeys = false): string {
  if (!withGraphicStyleKeys && pageIds.length === 1 && titleOverride === undefined) return contents[pageIds[0]] || ''
  // Non-worksheet legacy text stays untouched. Structured diagrams receive stable
  // identities before pagination; continuation materialization retains these keys.
  if (pageIds.length === 1 && titleOverride === undefined) {
    try { if (!Array.isArray(JSON.parse(contents[pageIds[0]] || '').tasks)) return contents[pageIds[0]] || '' } catch { return contents[pageIds[0]] || '' }
  }
  const documents = pageIds.map(id => {
    try { return JSON.parse(contents[id] || '{}') as Partial<GeneratedWorksheet> } catch { return {} }
  })
  const tasks = documents.flatMap((doc, index) => (doc.tasks || []).map((task, taskIndex) => ({
    ...task, ...(pageIds.length > 1 ? { id: Number(pageIds[index]) * 100000 + taskIndex + 1, documentPageId: pageIds[index] } : {}),
    ...(withGraphicStyleKeys && supportsTaskGraphicStyle(task.type || '') ? { graphicStyleKeys: task.items.map((item, itemIndex) => task.graphicStyleKeys?.[itemIndex] || JSON.stringify([pageIds[index], task.sourceTopicId || '', task.type, itemIndex, item])) } : {}),
  })))
  const inlineTextOverrides = Object.assign({}, ...documents.map(doc => doc.inlineTextOverrides || {})) as Record<string, string>
  return JSON.stringify({
    titel: titleOverride ?? (documents[0]?.titel || title),
    ...(pageIds.length > 1 ? { documentPages: pageIds } : {}),
    ...(Object.keys(inlineTextOverrides).length > 0 ? { inlineTextOverrides } : {}),
    tasks,
  })
}

export function inspectDocumentLayout(tasks: GeneratedTask[], pageIds: string[] | undefined, options: MathPaginationOptions, snapshot?: MathDomMeasurementSnapshot | null): MathPaginationLayoutResult & { pageOwners?: string[] } {
  if (!pageIds?.length) return inspectMathWorksheetLayout(tasks, options, snapshot)
  const budgets = resolveMathBudgetsFromSnapshot(snapshot, options)
  const layouts = pageIds.map((id, index) => inspectMathWorksheetLayout(tasks.filter(task => task.documentPageId === id),
    index > 0 ? { ...options, page1Budget: budgets.subsequentBudget, subsequentBudget: budgets.subsequentBudget } : options, snapshot))
  const pages = layouts.flatMap(layout => layout.pages.length ? layout.pages : [[]])
  return {
    ...layouts[0], pages,
    pageOwners: layouts.flatMap((layout, index) => Array(Math.max(1, layout.pages.length)).fill(pageIds[index]) as string[]),
    pageHeightsPx: layouts.flatMap(layout => layout.pageHeightsPx.length ? layout.pageHeightsPx : [0]),
    oversizedTasks: layouts.flatMap(layout => layout.oversizedTasks),
    integrity: verifyMathPaginationIntegrity(tasks, pages),
    singlePageOverflow: layouts.some(layout => layout.singlePageOverflow),
    singlePageOverflowPageCount: pages.length,
    usedDomMeasurements: layouts.some(layout => layout.usedDomMeasurements),
  }
}
