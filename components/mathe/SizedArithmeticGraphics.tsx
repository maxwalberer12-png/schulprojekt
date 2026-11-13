import type { GeneratedTask } from '@/types/tools'
import { TaskGraphicStyleControl, useTaskGraphicStyle } from '../WorksheetGraphicStyle'
import { normalizeTaskGraphicSize, taskGraphicColumns, taskGraphicWidth } from '@/lib/taskGraphicSize'
import { workGridPrefix, workGridSingleTask } from '@/lib/mathWorkGrid'
import { rowDensityTypeKey } from '@/lib/taskRowDensity'
import { parseRechenhausData, RechenhausItem, parseZahlenmauerData, ZahlenmauerSVG } from './items/RechenformateItems'

/** Arrangement owns the cells; the inner frame independently caps illustration size. */
export function SizedArithmeticGraphics({ task, colorMode, solution }: { task: GeneratedTask; colorMode: 'color' | 'bw'; solution: boolean }) {
  const cols = taskGraphicColumns(task)
  const house = /rechenh/.test(rowDensityTypeKey(task.type || ''))
  return <div className="grid gap-3 my-1.5" data-row-density={task.rowDensity} data-density-graphic="true"
    data-task-graphic-size={normalizeTaskGraphicSize(task.graphicSize)} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
    {task.items.map((_, index) => {
      const item = workGridSingleTask(task, index).items[0]
      const houseData = house ? parseRechenhausData(item, index) : null
      const wallData = house ? null : parseZahlenmauerData(item, index)
      return <div key={index} data-density-item data-math-measure-item={workGridPrefix(task, index)} className="min-w-0 break-inside-avoid">
        <div data-task-graphic-frame style={{ width: `min(100%, ${taskGraphicWidth(task)}px)`, marginInline: 'auto' }}>
          <StyledArithmeticItem type={task.type || ''} styleKey={task.graphicStyleKeys?.[index] || JSON.stringify([task.documentPageId, task.sourceTopicId, task.id, index, item])} label={`${house ? 'Rechenhaus' : 'Zahlenmauer'} ${houseData?.prefix || wallData?.prefix || index + 1}`} houseData={houseData} wallData={wallData} solution={solution} colorMode={colorMode} fallback={String(solution ? task.solutionItems?.[index] ?? item : item)} />
        </div>
      </div>
    })}
  </div>
}

function StyledArithmeticItem({ type, styleKey, label, houseData, wallData, solution, colorMode, fallback }: {
  type: string; styleKey: string; label: string; houseData: ReturnType<typeof parseRechenhausData>; wallData: ReturnType<typeof parseZahlenmauerData>; solution: boolean; colorMode: 'color' | 'bw'; fallback: string
}) {
  const { style } = useTaskGraphicStyle(styleKey, type)
  const effectiveStyle = !houseData && style === 'illustrated' ? 'classic' : style
  return <div data-graphic-style-key={styleKey} data-graphic-style-type={type} data-graphic-style={effectiveStyle} style={{ position: 'relative' }}>
    <TaskGraphicStyleControl type={type} styleKey={styleKey} label={label} illustratedHouse={!!houseData} />
    {houseData ? <RechenhausItem data={houseData} isSolution={solution} colorMode={colorMode} graphicStyle={effectiveStyle} /> : wallData ? <ZahlenmauerSVG data={wallData} isSolution={solution} colorMode={colorMode} graphicStyle={effectiveStyle} /> : <div className="p-1 font-mono">{fallback}</div>}
  </div>
}
