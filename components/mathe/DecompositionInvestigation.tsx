import type { GeneratedTask } from '@/types/tools'
import type { DecompositionInvestigation } from '@/lib/generators/mathe/zerlegungAnforderungsbereiche'

const box = <span className="inline-block w-8 h-8 border border-dashed border-slate-500 align-middle" />

export function DecompositionInvestigationBlock({ task, isSolution = false, colorMode = 'color' }: {
  task: GeneratedTask; isSolution?: boolean; colorMode?: 'color' | 'bw'
}) {
  return <div className="space-y-4 text-base">
    {(task.items as DecompositionInvestigation[]).map((item, index) => <div key={index} className="space-y-2 break-inside-avoid" data-demand-level={item.level}>
      <p className="font-semibold">{item.prefix || `${String.fromCharCode(97 + index)})`} {item.level.replace('_', ' ')}</p>
      {item.level === 'AB_I' && <>
        <p>Ergänze die fehlende Zahl.</p>
        <p className="text-xl">{item.left} + {isSolution ? item.right : box} = {item.total}</p>
      </>}
      {item.level === 'AB_II' && <>
        <p>Verschiebe {item.change || 1} Plättchen von rechts nach links. Nutze die erste Aufgabe und ergänze die zweite. Was verändert sich, was bleibt gleich? Erkläre oder zeichne.</p>
        <p className="text-xl">{item.left} + {item.right} = {item.total}</p>
        <p className="text-xl">{item.left + (item.change || 1)} + {isSolution ? item.right - (item.change || 1) : box} = {item.total}</p>
      </>}
      {item.level === 'AB_III' && <>
        <p>Finde alle Zerlegungen der {item.total} in zwei Zahlen, auch die Zerlegungen mit 0. Vertauschte Zahlen zählen als verschiedene Paare.</p>
        <p>Ordne deine Paare so, dass du keines vergisst. Warum sind es alle? Erkläre oder zeichne.</p>
        {!isSolution && <div className="grid grid-cols-2 gap-2">
          {Array.from({ length: item.total + 1 }, (_, row) => <p key={row} className="text-xl whitespace-nowrap">{box} + {box} = {item.total}</p>)}
        </div>}
      </>}
      {isSolution && item.level !== 'AB_I' ? <p className={colorMode === 'bw' ? 'text-black' : 'text-emerald-800'}>{String(task.solutionItems?.[index] || '')}</p>
        : !isSolution && item.level !== 'AB_I' && <div aria-label="Platz zum Zeichnen oder Erklären" className="h-24 border-b border-dashed border-slate-400" />}
    </div>)}
  </div>
}
