import type { GeneratedTask } from '@/types/tools'
import type { ReactNode } from 'react'
import type { ReasoningItem } from '@/lib/generators/mathe/doubleHalfReasoning'
/** Shared layout for explicit reasoning tasks; never exposes stored answers in pupil text. */
export function MathReasoningBlock({ task, isSolution = false, colorMode = 'color', renderMaterial, measureItems = false }: { task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw'; renderMaterial?: (item: ReasoningItem<unknown>) => ReactNode; measureItems?: boolean }) {
  return <div className="space-y-4 text-base">{(task.items as ReasoningItem[]).map((item, index) => <div key={index} className="space-y-2 break-inside-avoid" data-demand-level={item.level} data-demand-variant={item.variant} data-math-measure-item={measureItems ? item.prefix : undefined}>
    <p className="font-semibold">{item.prefix} {item.level.replace('_', ' ')}</p>
    <p>{item.prompt}</p>
    {renderMaterial?.(item)}
    {item.lines.map((line, row) => <div key={row} className="flex gap-2 items-center flex-wrap">{line.map((segment, col) => typeof segment === 'string' ? <span key={col}>{segment}</span> : <span key={col} data-reasoning-blank="true" style={{ width: segment.width, height: segment.height }} className={`inline-flex w-8 h-8 border border-dashed border-slate-500 items-center justify-center ${isSolution && colorMode !== 'bw' ? 'text-emerald-800' : ''}`}>{isSolution ? segment.answer : ''}</span>)}</div>)}
    {isSolution ? <p className={colorMode === 'bw' ? '' : 'text-emerald-800'}>{item.solution}</p> : item.space > 0 && <div aria-label="Platz zum Zeichnen oder Begründen" style={{ height: item.space }} className="border-b border-dashed border-slate-400" />}
  </div>)}</div>
}
