import { demandSpan } from '@/lib/mathTaskDemandPlan'
import type { ReactNode } from 'react'
import type { GeneratedTask } from '@/types/tools'
import type { DecompositionDemandType } from '@/lib/mathTaskDemandPlan'
import type { DecompositionPlanItem, DemandDiagram } from '@/lib/generators/mathe/decompositionDemandPlans'
import { RechendreieckItem, RechenhausItem, ZahlenmauerSVG, type RechenhausData } from './items/RechenformateItems'
import { TwentyFrameSVG } from './items/AnschauungItems'
import { useTaskGraphicStyle } from '../WorksheetGraphicStyle'

function Diagram({ type, values, colorMode }: { type: DecompositionDemandType; values: DemandDiagram; colorMode: 'color' | 'bw' }) {
  const { style } = useTaskGraphicStyle('', type)
  if (type === 'rechenhaeuser') {
    const floors: RechenhausData['floors'] = []
    for (let i = 1; i < values.length; i += 2) {
      const left = values[i], right = values[i + 1]
      floors.push({ left: left ?? 0, right: right ?? 0,
        missing: left === null ? (right === null ? 'both' : 'left') : (right === null ? 'right' : 'none') })
    }
    return <div className="w-32"><RechenhausItem colorMode={colorMode} graphicStyle={style} data={{ roof: values[0] ?? 0, floors }} /></div>
  }
  if (type === 'zahlenmauern') {
    const rows = [values.slice(0, 3), values.slice(3, 5), values.slice(5)]
    const missing = rows.flatMap((cells, row) => cells.flatMap((value, col) => value === null ? [{ row, col }] : []))
    return <div className="w-32 [&_svg]:h-auto [&_svg]:max-w-full"><ZahlenmauerSVG colorMode={colorMode} graphicStyle={style}
      data={{ rows: 3, layers: rows.map(cells => cells.map(value => value ?? 0)), missing }} /></div>
  }
  if (type === 'rechendreiecke') {
    const [a, b, c, ab, bc, ca] = values
    const missing = values.flatMap((value, i) => value === null ? [i < 3 ? `inner_${i}` : `outer_${i - 3}`] : [])
    return <div className="w-36"><RechendreieckItem colorMode={colorMode} graphicStyle={style}
      data={{ inner: [a ?? 0, b ?? 0, c ?? 0], outer: [ab ?? 0, bc ?? 0, ca ?? 0], missing }} /></div>
  }
  const [first, second] = values
  const label = colorMode === 'bw' ? 'dunkle und helle' : 'rote und blaue'
  return <div role="img" aria-label={first === null ? 'Leeres Zehnerfeld' : `${label}: ${first} und ${second} Plättchen`} className="w-48">
    <TwentyFrameSVG isTenFrame num1={first ?? 0} num2={second ?? 0} colorMode={colorMode} graphicStyle={style} />
  </div>
}

export function DecompositionPlanBlock({ task, type, solution, colorMode, renderRoutine }: {
  task: GeneratedTask; type: DecompositionDemandType; solution: boolean; colorMode: 'color' | 'bw'; renderRoutine: (task: GeneratedTask) => ReactNode
}) {
  const columns = type === 'zwanzigerfeld' ? 3 : 4
  const wording = (text: string) => type === 'zwanzigerfeld' && colorMode === 'color'
    ? text.replace(/dunkl/g, 'rot').replace(/hell/g, 'blau') : text
  return <div data-self-managed-grid="true" className="grid gap-x-3 gap-y-2" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
    {(task.items as DecompositionPlanItem[]).map((item, index) => {
      const wrapper = { 'data-demand-level': item.plannedDemandLevel, 'data-math-measure-item': item.prefix }
      if ('routineItem' in item) return <div key={index} {...wrapper} className="min-w-0 break-inside-avoid">
        {renderRoutine({ ...task, items: [item.routineItem], solutionItems: task.solutionItems?.slice(index, index + 1),
          graphicStyleKeys: task.graphicStyleKeys?.slice(index, index + 1), rowDensity: undefined, paginationGridCols: 1 })}
      </div>
      const diagrams = solution ? item.answers : Array.from({ length: item.examples ?? item.diagrams.length },
        (_, i) => item.diagrams[i] ?? item.diagrams[0])
      if (item.plannedDemandLevel === 'AB_I') return <div key={index} {...wrapper} className="min-w-0 break-inside-avoid">
        <strong>{item.prefix}</strong><Diagram type={type} values={diagrams[0]} colorMode={colorMode} />
      </div>
      const beside = diagrams.length <= 2 && type !== 'zwanzigerfeld'
      return <div key={index} {...wrapper} className={demandSpan(type,item) === 2 ? 'col-span-2 min-w-0 space-y-1 break-inside-avoid' : 'col-span-full min-w-0 space-y-1 break-inside-avoid'}>
        {!beside && <p><strong>{item.prefix} </strong>{wording(item.prompt)}</p>}
        <div className="flex flex-wrap items-start gap-3">
          {diagrams.map((diagram, i) => <Diagram key={i} type={type} values={diagram} colorMode={colorMode} />)}
          {beside && <div className="min-w-0 flex-1 basis-[180px] space-y-1">
            <p><strong>{item.prefix} </strong>{wording(item.prompt)}</p>
            {solution ? <p>{wording(String(task.solutionItems?.[index] ?? ''))}</p>
              : <div role="group" aria-label="Platz für die Erklärung" className="min-h-10 border-b border-dashed border-slate-400" />}
          </div>}
          {!beside && !solution && <div role="group" aria-label="Platz für die Erklärung"
            className="min-h-10 min-w-40 flex-1 self-end border-b border-dashed border-slate-400" />}
        </div>
        {!beside && solution && <p>{wording(String(task.solutionItems?.[index] ?? ''))}</p>}
      </div>
    })}
  </div>
}
