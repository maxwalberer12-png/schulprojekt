'use client'

import { MATH_TASK_DEMAND_LEVELS, type MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type { ReactNode } from 'react'

const labels = ['AB I', 'AB II', 'AB III']

export function TaskDemandControls({ title, plan: savedPlan, onChange, count, maximum, children }: {
  title: string; plan?: MathTaskDemandLevel[]; onChange: (plan?: MathTaskDemandLevel[]) => void; count: number; maximum: number; children?: ReactNode
}) {
  const plan: MathTaskDemandLevel[] = savedPlan ?? Array.from({ length: count }, () => 'AB_I')
  return <details data-task-demand-controls className="w-full min-w-0 text-xs">
    <summary aria-label={`Anforderungsbereiche: ${title}`} className="cursor-pointer rounded-md border border-current px-1 py-1 font-semibold">
      AB I–III{savedPlan ? ` · ${plan.length}` : ''}
    </summary>
    <div className="mt-2 space-y-2">
      {maximum >= 5 && <button type="button" data-short-practice
        className="w-full rounded-md border border-current px-1 py-2 leading-snug"
        onClick={() => onChange(['AB_I','AB_I','AB_I','AB_I','AB_II'])}>
        Kurzübung<br />4 üben + 1 entdecken
      </button>}
      <div className="grid gap-1">
        {MATH_TASK_DEMAND_LEVELS.map((level, index) => {
          const current = plan.filter(value => value === level).length
          const other = plan.length - current
          return <label key={level} className="flex flex-wrap items-center justify-between gap-1 font-medium">{labels[index]}
            <input data-demand-quantity={level} aria-label={`Anzahl ${labels[index]}`} type="number" step={1} min={other ? 0 : 1}
              max={maximum - other} value={current} className="w-12 max-w-full rounded-md border border-slate-300 bg-white px-1 py-1 text-slate-900"
              onChange={event => {
                if (!event.target.value) return
                const next = Number(event.target.value)
                if (!Number.isInteger(next) || next < 0 || next + other < 1 || next + other > maximum) return
                const counts = MATH_TASK_DEMAND_LEVELS.map(value => value === level ? next : plan.filter(entry => entry === value).length)
                onChange(MATH_TASK_DEMAND_LEVELS.flatMap((value, i) => Array.from({ length: counts[i] }, () => value)))
              }} />
          </label>
        })}
      </div>
      {children}
      <details className="rounded-md border border-slate-300 p-1">
        <summary className="cursor-pointer">Einzelne Aufgaben ändern</summary>
        {plan.map((level, index) => <label key={index} className="mt-1 flex flex-wrap items-center justify-between gap-1">
          Aufgabe {String.fromCharCode(97 + index)})
          <select aria-label={`Anforderungsbereich für Aufgabe ${String.fromCharCode(97 + index)})`} data-demand-slot={index}
            className="max-w-full rounded-md border border-slate-300 bg-white px-1 py-1 text-slate-900" value={level}
            onChange={event => onChange(plan.map((value, i) => i === index ? event.target.value as MathTaskDemandLevel : value))}>
            {MATH_TASK_DEMAND_LEVELS.map((value, i) => <option value={value} key={value}>{labels[i]}</option>)}
          </select>
        </label>)}
      </details>
      {savedPlan && <button type="button" className="underline" onClick={() => onChange()}>Zur normalen Anzahl</button>}
    </div>
  </details>
}
