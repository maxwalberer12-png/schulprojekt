'use client'
import type { GeneratedTask } from '@/types/tools'
import { SEPARATED_MATH_TASKS } from '@/lib/separatedMathTasks'
import { renderWorksheetItem, renderSolutionItem } from './items/WorksheetItemRenderers'
import { HundredDotFieldSVG } from './items/AnschauungItems'
import { ScaleSVG, MeasuringCupSVG, FlaecheUmfangCard, parseFlaecheUmfangItemData } from './items/Klasse34Items'

export function SeparatedMathBlock({ task, colorMode, solution = false }: { task: GeneratedTask; colorMode: 'color' | 'bw'; solution?: boolean }) {
  const spec = SEPARATED_MATH_TASKS[task.type || '']
  return <div data-separated-type={task.type} className="grid gap-3 my-1.5" style={{ gridTemplateColumns: `repeat(${task.paginationGridCols || (spec.mode === 'word' ? task.rowDensity || 2 : 2)}, minmax(0, 1fr))` }}>
    {task.items.map((raw, index) => {
      const data = raw && typeof raw === 'object' ? raw as Record<string, unknown> : {}
      return <div key={index} data-density-item={task.paginationGridCols === 1 ? undefined : true} data-math-measure-item={String(data.prefix || `${index + 1})`)} className="min-w-0 break-inside-avoid text-sm text-slate-900">
        {spec.mode === 'cupRead' && <div className="flex justify-center mb-2"><MeasuringCupSVG levelMl={Number(data.fillMl)} colorMode={colorMode} /></div>}
        {spec.mode === 'scaleRead' && <div className="flex justify-center mb-2"><ScaleSVG weights={data.weights as number[]} colorMode={colorMode} /></div>}
        {(spec.mode === 'dotCount' || spec.mode === 'dotComplement') && <div className="flex justify-center mb-2"><HundredDotFieldSVG count={Number(data.count)} colorMode={colorMode} /></div>}
        {spec.mode === 'word' ? <div className="flex items-baseline gap-3 min-w-0">
          <span className="shrink-0 font-mono">{String(data.prefix)} {String(data.num)}:</span>
          {solution ? <span className="min-w-0 break-words">{String(data.zahlwort)}</span> : <span data-number-word-writing-space aria-label="Schreibfeld für das Zahlwort" className="flex-1 min-w-0 border-b border-slate-500" style={{ minHeight: 40 }} />}
        </div> : spec.mode === 'area' || spec.mode === 'perimeter' ? <FlaecheUmfangCard data={parseFlaecheUmfangItemData(raw,index)!} isSolution={solution} colorMode={colorMode} part={spec.mode} /> : spec.mode === 'hze' ? <div className="space-y-2"><span>{String(data.prefix)} Zahl: {String(data.num)}</span><table className="w-full border-collapse text-center text-sm"><thead><tr>{['Hunderter','Zehner','Einer'].map(x=><th key={x} className="border border-slate-400 p-1">{x}</th>)}</tr></thead><tbody><tr>{['h','z','e'].map(x=><td key={x} className="border border-slate-400 h-9">{solution?String(data[x]):''}</td>)}</tr></tbody></table>{solution ? <div className="font-mono whitespace-normal break-words">{String(data.zerlegung)}</div> : renderWorksheetItem(`${data.num} = [___] + [___] + [___]`,task.title,task.instruction,task.type)}</div> : spec.mode === 'cross' ? <div><span>{String(data.prefix)}</span><div className="grid grid-cols-3 gap-1 w-[124px] mx-auto">{[null,'top',null,'left','center','right',null,'bottom',null].map((key,i) => key ? <span key={i} aria-label={key === 'center' || solution ? undefined : 'Antwortfeld'} className="w-10 h-10 border border-slate-500 inline-flex items-center justify-center font-mono">{solution || key === 'center' ? String(data[key]) : ''}</span> : <span key={i} />)}</div></div> : spec.mode === 'ze' ? <div className="flex items-center gap-2 flex-wrap font-mono">
          <span>{String(data.prefix)} {String(data.num)} =</span>
          {['Zehner', 'Einer'].map((name, i) => <span key={name} className="inline-flex items-center gap-1"><span aria-label={solution ? undefined : `Antwortfeld ${name}`} className="inline-flex min-w-[40px] h-8 px-2 items-center justify-center border border-slate-500 rounded">{solution ? i ? Number(data.num) % 10 : Math.floor(Number(data.num) / 10) : ''}</span>{name}</span>)}
        </div> : solution ? renderSolutionItem(String(task.solutionItems?.[index] || ''), String(data.exercisePrompt || raw), task.title, task.instruction, task.type, colorMode) : renderWorksheetItem(String(data.exercisePrompt || raw), task.title, task.instruction, task.type)}
      </div>
    })}
  </div>
}
