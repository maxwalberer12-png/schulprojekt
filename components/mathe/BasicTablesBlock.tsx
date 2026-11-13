import type { GeneratedTask } from '@/types/tools'

export function BasicTablesBlock({ task, solution }: { task: GeneratedTask; solution: boolean }) {
  return <div data-basic-tables-block data-row-density={task.rowDensity} className="grid gap-x-5 gap-y-3 my-2" style={{ gridTemplateColumns: `repeat(${task.rowDensity || task.paginationGridCols || 2}, minmax(0, 1fr))` }}>
    {(solution ? task.solutionItems || [] : task.items).map((item, i) => <div key={i} data-density-item={Boolean(task.rowDensity)} className="flex items-center gap-1 whitespace-nowrap text-base" style={{ minHeight: 32 }}>
      {String(item).split('___').map((text, part) => <span key={part} className="contents">{part > 0 && <span aria-label="Antwortfeld" className="inline-block border border-dashed border-gray-600 rounded" style={{ width: 44, height: 28 }} />}{text}</span>)}
    </div>)}
  </div>
}
