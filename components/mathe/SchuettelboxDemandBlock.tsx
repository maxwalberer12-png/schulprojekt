import type { GeneratedTask } from '@/types/tools'
import { mathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type { SchuettelboxItemData } from '@/lib/generators/mathe/schuettelboxGenerator'
import type { DecompositionInvestigation } from '@/lib/generators/mathe/zerlegungAnforderungsbereiche'
import { decorateTaskGraphics } from './StyledInstructionalGraphics'
import { SchuettelboxCard, ShakeBoxSVG } from './items/AnschauungItems'
import { useTaskGraphicStyle } from '../WorksheetGraphicStyle'

type TaskView = { data: DecompositionInvestigation; solution: boolean; colorMode: 'color' | 'bw' }

function MoveCounters({ data, solution, colorMode, styleKey, compact = false }: TaskView & { styleKey: string; compact?: boolean }) {
  const { style } = useTaskGraphicStyle(styleKey, 'schuettelboxen')
  const move = data.change || 1
  const left = data.left + move
  const right = data.right - move
  const boxWidth = compact ? 112 : 132
  return <div className="flex flex-wrap items-start gap-3 rounded-lg border border-slate-200/80 bg-white/60 p-2 print:border-slate-300">
    <div className="flex items-center gap-2 shrink-0">
      <div className="text-center" style={{ width: boxWidth }}>
        <p className="mb-1 text-xs font-medium">Vorher</p>
        <ShakeBoxSVG total={data.total} leftCount={data.left} rightCount={data.right} isSolution showTotal={false} width={boxWidth} colorMode={colorMode} graphicStyle={style} />
      </div>
      <span className="pt-5 text-lg" aria-hidden="true">→</span>
      <div className="text-center" style={{ width: boxWidth }}>
        <p className="mb-1 text-xs font-medium">Nachher</p>
        <ShakeBoxSVG total={data.total} leftCount={solution ? left : 0} rightCount={solution ? right : 0} isSolution showTotal={false} width={boxWidth} colorMode={colorMode} graphicStyle={style} />
      </div>
    </div>
    <div className="min-w-0 flex-1 space-y-1">
      <p className="text-sm leading-snug"><strong>{data.prefix}</strong> Schiebe {move} Plättchen von rechts nach links. Zeichne das Ergebnis in die zweite Box. Was bleibt gleich?</p>
      {solution ? <p className="text-sm">Es bleiben {data.total} Plättchen. Sie wechseln nur die Seite.</p>
        : <div aria-label="Platz für die Erklärung" className="h-7 border-b border-dashed border-slate-500" />}
    </div>
  </div>
}

function CollectDecompositions({ data, solution, colorMode, styleKey, compact }: TaskView & { styleKey: string; compact: boolean }) {
  const { style } = useTaskGraphicStyle(styleKey, 'schuettelboxen')
  const restricted = 'leftMustBeLarger' in data && data.leftMustBeLarger === true
  const start = restricted ? Math.floor(data.total / 2) + 1 : 0
  const rows = data.total - start + 1
  const columns = compact ? 'grid-cols-6' : rows === 5 ? 'grid-cols-5' : 'grid-cols-4'
  return <>
    <p><strong>{data.prefix}</strong> Wie kannst du {data.total} Plättchen in der Schüttelbox verteilen? Finde alle Möglichkeiten.</p>
    <p>{restricted && 'Links sollen immer mehr Plättchen liegen als rechts. '}Zeichne jede Verteilung in eine eigene Box. {restricted ? 'Rechts darf leer bleiben.' : 'Vertauschte Seiten zählen extra. Eine Hälfte darf leer bleiben.'}</p>
    <div role="group" aria-label="Zerlegungen" className={`grid ${columns} gap-x-3 gap-y-2 py-1`}>
      {Array.from({ length: rows }, (_, left) => <div key={left} data-decomposition-box className="min-w-0">
        <ShakeBoxSVG total={data.total} leftCount={solution ? start + left : 0} rightCount={solution ? data.total - start - left : 0}
          isSolution showTotal={false} width={compact ? 100 : 126} graphicStyle={style} colorMode={colorMode} />
      </div>)}
    </div>
      <div>
        <p className="mb-1">Woher weißt du, dass du alle gefunden hast?</p>
        {solution ? <p>{restricted
          ? `Links muss mehr als die Hälfte liegen. Deshalb fange ich links mit ${start} an und gehe in Einerschritten bis ${data.total}. Rechts liegen immer die übrigen Plättchen.`
          : `Ich fange links mit 0 an und schiebe immer ein Plättchen nach links. So kommt jede linke Anzahl bis ${data.total} vor. Rechts liegen die übrigen Plättchen.`}</p>
          : <div aria-label="Platz für die Erklärung" className="h-8 border-b border-slate-500" />}
      </div>
  </>
}

export function SchuettelboxDemandBlock({ task, solution, colorMode }: { task: GeneratedTask; solution: boolean; colorMode: 'color' | 'bw' }) {
  const compact = task.graphicSize === 'small'
  return <div className="gap-x-3 gap-y-2.5" style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
    {task.items.map((item, index) => {
      const level = mathTaskDemandLevel(item)
      const styleKey = task.graphicStyleKeys?.[index] || JSON.stringify([task.documentPageId, task.sourceTopicId, task.id, (item as { prefix?: string }).prefix])
      if (level === 'AB_I') {
        const data = item as SchuettelboxItemData
        const graphic = decorateTaskGraphics(<SchuettelboxCard data={data} isSolution={solution} colorMode={colorMode} />, {
          ...task, items: [item],
          graphicStyleKeys: [styleKey],
        }, colorMode)
        return <div key={data.prefix} data-demand-level={level} data-math-measure-item={data.prefix} className="min-w-0 overflow-hidden break-inside-avoid">{graphic}</div>
      }
      const data = item as DecompositionInvestigation
      return <div key={data.prefix} data-demand-level={level} data-math-measure-item={data.prefix} style={{ gridColumn: '1 / -1' }} className="min-w-0 space-y-1.5 break-inside-avoid">
        {level === 'AB_II' ? <MoveCounters data={data} solution={solution} colorMode={colorMode} styleKey={styleKey} compact={compact} />
          : <CollectDecompositions data={data} solution={solution} colorMode={colorMode} styleKey={styleKey} compact={compact} />}
      </div>
    })}
  </div>
}
