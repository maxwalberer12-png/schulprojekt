import { Fragment, type ReactNode } from 'react'
import type { GeneratedTask } from '@/types/tools'
import type { RelationPlanItem } from '@/lib/generators/mathe/relationDemandPlans'

function LineSegment({ ticks }: { ticks: (number | null)[] }) {
  return <div role="group" aria-label="Ausschnitt vom Zahlenstrahl" className="relative inline-flex min-w-32 justify-between border-t border-slate-800">
    {ticks.map((value, i) => <span key={i} className="relative inline-flex w-8 justify-center pt-2 text-sm
      before:absolute before:left-1/2 before:top-0 before:h-2 before:border-l before:border-slate-800">
      {value ?? <span className="inline-block h-6 w-6 rounded border border-dashed border-slate-500" />}
    </span>)}
  </div>
}

export function RelationPlanBlock({ task, solution, renderRoutine }: {
  task: GeneratedTask; solution: boolean; renderRoutine: (task: GeneratedTask) => ReactNode
}) {
  return <div className="grid grid-cols-2 gap-x-2 gap-y-1">
    {(task.items as RelationPlanItem[]).map((item, index) => {
      const wrapper = { 'data-demand-level': item.plannedDemandLevel, 'data-math-measure-item': item.prefix }
      if ('routineItem' in item) return <div key={index} {...wrapper} className={`min-w-0 break-inside-avoid ${task.type === 'zahlenstrahl_20' ? 'col-span-full' : ''}`}>
        {renderRoutine({ ...task, items: [item.routineItem], solutionItems: task.solutionItems?.slice(index, index + 1), rowDensity: undefined, paginationGridCols: 1 })}
      </div>
      const count = solution ? item.solvedLines.length : item.lines.length
      const beside = count <= 2 && !(item.numberLine && item.plannedDemandLevel === 'AB_III') && task.type !== 'aufgabenfamilien'
      return <div key={index} {...wrapper} className="min-w-0 space-y-1 break-inside-avoid">
        <div className={beside ? 'space-y-1 leading-tight' : 'space-y-1'}>
        <div>
          <p><strong>{item.prefix} </strong>{item.prompt}</p>
          {solution && beside && <p className="mt-1">{String(task.solutionItems?.[index] ?? '')}</p>}
        </div>
        <div className="flex flex-wrap items-end gap-x-4 gap-y-1">
          {item.numberLine && (solution
            ? item.solvedNumberLine && <LineSegment ticks={item.solvedNumberLine} />
            : Array.from({ length: item.plannedDemandLevel === 'AB_III' ? 3 : 1 }, (_, i) =>
              <LineSegment key={i} ticks={item.numberLine!} />))}
          {(solution ? item.solvedLines : item.lines).map((line, i) => <p key={i} className="whitespace-pre text-base">
            {line.split('□').map((part, j) => <Fragment key={j}>
              {j > 0 && <span className="inline-block h-7 w-7 rounded border border-dashed border-slate-500 align-middle" />}{part}
            </Fragment>)}
          </p>)}
          {!solution && <div role="group" aria-label="Platz für die Erklärung" className="min-h-8 min-w-32 flex-1 border-b border-dashed border-slate-400" />}
        </div>
        </div>
        {solution && !beside && <p>{String(task.solutionItems?.[index] ?? '')}</p>}
      </div>
    })}
  </div>
}
