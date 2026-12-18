import { balancedDemandSpans, mathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import type { GeneratedTask } from '@/types/tools'
import type { ReactNode } from 'react'
import type { ReasoningItem } from '@/lib/generators/mathe/doubleHalfReasoning'
import { useTaskGraphicStyle } from '../WorksheetGraphicStyle'
import { IllustratedInlineMotif } from './IllustratedTaskFrame'
import { matchContextIllustration } from '@/lib/mathe/grade1IllustrationCatalog'

/** Shared layout for explicit reasoning tasks; never exposes stored answers in pupil text. */
export function MathReasoningBlock({
  task,
  isSolution = false,
  colorMode = 'color',
  renderMaterial,
  measureItems = false,
}: {
  task: GeneratedTask
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
  renderMaterial?: (item: ReasoningItem<unknown>) => ReactNode
  measureItems?: boolean
}) {
  const planned = task.items.some(mathTaskDemandLevel)
  const puzzle = task.type === 'zahlenraetsel'
  const compact = planned || puzzle
  const items = task.items as ReasoningItem[]
  const spans = planned ? balancedDemandSpans(task.type || '', items, task.rowDensity) : items.map(() => 6)
  const { style: graphicStyle } = useTaskGraphicStyle('', task.type || '')
  const isIllustratedStory = graphicStyle === 'illustrated' && task.type === 'sachaufgaben'

  return (
    <div
      className={compact ? 'gap-x-4 gap-y-2 text-base' : 'space-y-4 text-base'}
      style={compact ? { display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))' } : undefined}
    >
      {items.map((item, index) => {
        const simple = planned && item.level === 'AB_I' && !item.prompt
        const inline = simple || (planned && item.variant === 'routine' && task.type !== 'zehnerstopp')
        const span = spans[index]
        const storyMotif = isIllustratedStory ? matchContextIllustration(item.prompt || '') : undefined
        return (
          <div
            key={index}
            style={compact ? { gridColumn: 'span ' + span } : undefined}
            className={inline ? 'min-w-0 flex items-center gap-1 break-inside-avoid' : 'min-w-0 space-y-1 break-inside-avoid'}
            data-demand-level={item.level}
            data-demand-variant={item.variant}
            data-math-measure-item={measureItems ? item.prefix : undefined}
          >
            {inline ? (
              <strong>{item.prefix}</strong>
            ) : planned ? (
              storyMotif ? (
                <div className="flex items-start gap-2">
                  <IllustratedInlineMotif src={storyMotif.src} alt={storyMotif.alt} colorMode={colorMode} size={28} />
                  <p className="min-w-0 flex-1">
                    <strong>{item.prefix} </strong>
                    {item.prompt}
                  </p>
                </div>
              ) : (
                <p>
                  <strong>{item.prefix} </strong>
                  {item.prompt}
                </p>
              )
            ) : (
              <>
                <p className="font-semibold">
                  {item.prefix} {item.level.replace('_', ' ')}
                </p>
                <p>{item.prompt}</p>
              </>
            )}
            <div className={planned && item.variant === 'pairs' ? 'grid gap-1' : 'min-w-0 space-y-1'}
              style={planned && item.variant === 'pairs' ? {gridTemplateColumns: 'repeat(auto-fit, minmax(154px, 1fr))'} : undefined}>
              {renderMaterial?.(item)}
              {item.lines.map((line, row) => (
                <div key={row} className="flex gap-1 items-center flex-wrap">
                  {line.map((segment, col) =>
                    typeof segment === 'string' ? (
                      <span key={col}>{segment}</span>
                    ) : (
                      <span
                        key={col}
                        data-reasoning-blank="true"
                        style={{ width: segment.width, height: segment.height }}
                        className={`inline-flex w-8 h-8 border border-dashed border-slate-500 items-center justify-center ${
                          isSolution && colorMode !== 'bw' ? 'text-emerald-800' : ''
                        }`}
                      >
                        {isSolution ? segment.answer : ''}
                      </span>
                    )
                  )}
                </div>
              ))}
            </div>
            {isSolution ? (
              (!planned || item.level !== 'AB_I') && (
                <p className={colorMode === 'bw' ? '' : 'text-emerald-800'}>{item.solution}</p>
              )
            ) : (
              item.space > 0 && (
                <div
                  aria-label="Platz zum Zeichnen oder Begründen"
                  style={{ height: item.space }}
                  className="border-b border-dashed border-slate-400"
                />
              )
            )}
          </div>
        )
      })}
    </div>
  )
}
