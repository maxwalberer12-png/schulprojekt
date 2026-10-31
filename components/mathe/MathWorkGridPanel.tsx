'use client'
import type { GeneratedTask } from '@/types/tools'
import { canAddWorkGrid, workGridPrefix, workGridRows } from '@/lib/mathWorkGrid'

export function MathWorkGridPanel({ tasks, edit }: { tasks: GeneratedTask[]; edit: (taskId: number, index: number | 'all', rows: number) => void }) {
  const eligible = tasks.filter(task => task.items.some((_, index) => canAddWorkGrid(task, index)))
  if (!eligible.length) return null
  return <details className="no-print w-full max-w-[794px] border border-slate-300 rounded-xl bg-white p-3" data-work-grid-panel="true">
    <summary className="cursor-pointer font-semibold text-sm">Rechenkästchen hinzufügen</summary>
    <p className="text-xs text-slate-600 mt-2">Nur für passende Rechen- und Sachaufgaben. Kästchen: 5 mm. Klein: 4, Mittel: 8, Groß: 12 Zeilen. Das Lösungsblatt bleibt ohne Zusatzraster.</p>
    {eligible.map(task => <fieldset key={task.id} className="mt-3 border-t border-slate-200 pt-2"><legend className="text-sm font-semibold">{task.id}. {task.title}</legend>
      <div className="flex flex-wrap gap-2 my-2">{[[4, 'Klein'], [8, 'Mittel'], [12, 'Groß'], [0, 'Entfernen']].map(([rows, label]) => <button key={rows} type="button" className="border rounded px-2 py-1 text-xs hover:bg-blue-50" onClick={() => edit(task.id, 'all', Number(rows))}>{label} für diesen Block</button>)}</div>
      {task.items.map((item, index) => {
        if (!canAddWorkGrid(task, index)) return null
        const value = workGridRows(task, index)
        const data = typeof item === 'object' && item !== null ? item as { prompt?: string; text?: string; storyText?: string; num1?: number; num2?: number; operation?: string } : undefined
        const text = (typeof item === 'string' ? item : data?.prompt || data?.text || data?.storyText || (data?.num1 !== undefined && data?.num2 !== undefined ? `${data.num1} ${data.operation || ''} ${data.num2}` : 'Rechenaufgabe')).replace(/^\s*(?:[a-z]\)|\d+[.)])\s*/i, '')
        return <div key={index} className="flex flex-wrap items-center gap-2 py-2 border-t border-slate-100" data-work-grid-control={`${task.id}:${index}`}>
          <span className="text-xs flex-1 min-w-[180px]">{workGridPrefix(task, index)} {text.slice(0, 120)}</span>
          <select aria-label={`Rastergröße Aufgabe ${task.id} ${workGridPrefix(task, index)}`} className="border rounded p-1 text-xs" value={[0, 4, 8, 12].includes(value) ? value : 'custom'} onChange={event => { edit(task.id, index, event.target.value === 'custom' ? 6 : Number(event.target.value)) }}>
            <option value={0}>Ohne Kästchen</option><option value={4}>Klein</option><option value={8}>Mittel</option><option value={12}>Groß</option><option value="custom">Eigene Zeilenanzahl</option>
          </select>
          <label className="text-xs">Zeilen <input aria-label={`Zeilen Aufgabe ${task.id} ${workGridPrefix(task, index)}`} type="number" min={0} max={40} value={value} className="border rounded p-1 w-16" onChange={event => edit(task.id, index, Number(event.target.value))} /></label>
        </div>
      })}
    </fieldset>)}
  </details>
}
