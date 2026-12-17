'use client'

import type { GeneratedTask } from '@/types/tools'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'
import { useTaskGraphicStyle } from '../WorksheetGraphicStyle'
import { IllustratedInlineMotif } from './IllustratedTaskFrame'
import { matchContextIllustration } from '@/lib/mathe/grade1IllustrationCatalog'
import type { TallyPlanItem } from '@/lib/generators/mathe/tallyPlans'
import { ShapeIconSVG, TallyMarksSVG } from './items/GeometrieItems'

function TallyBox({
  value,
  isSolution,
  colorMode,
  width = 36,
}: {
  value: string | number
  isSolution: boolean
  colorMode: 'color' | 'bw'
  width?: number
}) {
  const isBw = colorMode === 'bw'
  return (
    <span
      data-reasoning-blank="true"
      aria-label={isSolution ? undefined : 'Antwortfeld'}
      style={{ minWidth: width, height: 28 }}
      className={`inline-flex items-center justify-center rounded border-2 px-1.5 font-mono text-xs font-bold select-none ${
        isSolution
          ? isBw
            ? 'border-black bg-white text-black'
            : 'border-emerald-700 bg-emerald-50/70 text-emerald-800'
          : isBw
            ? 'border-dashed border-slate-700 bg-white'
            : 'border-dashed border-slate-400 bg-white'
      }`}
    >
      {isSolution ? value : ''}
    </span>
  )
}

export function TallyPlanBlock({
  task,
  isSolution = false,
  colorMode = 'color',
}: {
  task: GeneratedTask
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const items = task.items as TallyPlanItem[]
  const spans = balancedDemandSpans(task.type || items[0]?.cardType || '', items, task.rowDensity)
  const { style: graphicStyle } = useTaskGraphicStyle('', task.type || items[0]?.cardType || '')
  const isIllustrated = graphicStyle === 'illustrated'

  return (
    <div
      className="gap-x-3 gap-y-2 text-sm text-slate-900"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))' }}
    >
      {items.map((item, index) => {
        const span = spans[index]
        return (
          <div
            key={`${item.prefix}-${index}`}
            style={{ gridColumn: `span ${span}` }}
            className="min-w-0 break-inside-avoid rounded-xl border border-slate-200 bg-white p-2.5 print:border-slate-400"
            data-demand-level={item.level}
            data-demand-variant={item.variant}
            data-math-measure-item={item.prefix}
          >
            {/* ── 1. Strichlisten ablesen ───────────────────────────── */}
            {item.variant === 'readTally' && item.count !== undefined && (
              <div className="flex items-center gap-2.5 flex-wrap">
                <strong className="font-mono text-xs">{item.prefix}</strong>
                <div className="rounded-lg border border-slate-200 bg-slate-50/60 px-2 py-1 print:bg-white print:border-slate-400">
                  <TallyMarksSVG count={item.count} colorMode={colorMode} />
                </div>
                <span className="font-bold text-slate-600">=</span>
                <TallyBox value={item.count} isSolution={isSolution} colorMode={colorMode} />
              </div>
            )}

            {item.variant === 'tallyCompare' && item.rows && item.answerNumber !== undefined && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="space-y-1 text-xs">
                  {item.rows.map(row => {
                    const motif = isIllustrated ? matchContextIllustration(row.label) : undefined
                    return (
                      <div key={row.label} className="flex items-center gap-2">
                        {motif && <IllustratedInlineMotif src={motif.src} alt={motif.alt} colorMode={colorMode} size={20} />}
                        <span className="w-14 font-medium text-slate-700">{row.label}:</span>
                        <TallyMarksSVG count={row.count} colorMode={colorMode} />
                      </div>
                    )
                  })}
                </div>
                <div className="flex items-center gap-1.5 text-xs pt-0.5">
                  <span className="font-medium">Antwort:</span>
                  <TallyBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} />
                </div>
                {isSolution && (
                  <p className={`text-[11px] leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                )}
              </div>
            )}

            {item.variant === 'tallyClaim' && item.count !== undefined && item.answerNumber !== undefined && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="inline-block rounded-lg border border-slate-200 bg-slate-50/60 px-2 py-1 print:bg-white print:border-slate-400">
                  <TallyMarksSVG count={item.count} colorMode={colorMode} />
                </div>
                <div className="flex items-center gap-3 flex-wrap text-xs font-medium">
                  <span className="inline-flex items-center gap-1">
                    <span className="inline-flex w-4 h-4 border border-slate-600 items-center justify-center text-[10px]">
                      {' '}
                    </span>
                    Stimmt
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="inline-flex w-4 h-4 border border-slate-600 items-center justify-center text-[10px] font-bold">
                      {isSolution ? 'X' : ''}
                    </span>
                    Falsch
                  </span>
                  <span className="inline-flex items-center gap-1">
                    Richtig:
                    <TallyBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} width={34} />
                  </span>
                </div>
                {isSolution && (
                  <p className={`text-[11px] leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                )}
              </div>
            )}

            {/* ── 2. Strichlisten zeichnen ──────────────────────────── */}
            {item.variant === 'drawTally' && item.count !== undefined && (
              <div className="flex items-center gap-2.5">
                <strong className="font-mono text-xs">{item.prefix}</strong>
                <span className="inline-flex w-9 h-8 items-center justify-center rounded-md border border-slate-300 bg-slate-50 font-mono text-sm font-bold print:bg-white">
                  {item.count}
                </span>
                <span className="font-bold text-slate-500">→</span>
                <div
                  aria-label={isSolution ? undefined : `Strichliste für ${item.count}`}
                  className={`flex-1 min-h-[34px] rounded-md border-2 border-dashed px-2 py-1 flex items-center bg-white ${
                    isBw ? 'border-slate-700' : 'border-slate-400'
                  }`}
                >
                  {isSolution && <TallyMarksSVG count={item.count} colorMode={colorMode} isSolution />}
                </div>
              </div>
            )}

            {item.variant === 'completeTally' &&
              item.startCount !== undefined &&
              item.count !== undefined &&
              item.missingCount !== undefined && (
                <div className="space-y-1.5">
                  <p className="text-xs font-medium leading-snug">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div
                    className={`min-h-[36px] rounded-md border-2 border-dashed px-2 py-1 flex items-center gap-2 bg-white ${
                      isBw ? 'border-slate-700' : 'border-slate-400'
                    }`}
                  >
                    <TallyMarksSVG count={isSolution ? item.count : item.startCount} colorMode={colorMode} isSolution={isSolution} />
                  </div>
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="font-medium">Es fehlen:</span>
                    <TallyBox value={item.missingCount} isSolution={isSolution} colorMode={colorMode} width={34} />
                  </div>
                  {isSolution && (
                    <p className={`text-[11px] leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                      {item.solution}
                    </p>
                  )}
                </div>
              )}

            {item.variant === 'ownSurvey' && item.rows && (
              <div className="space-y-2">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <table className="w-full border-collapse text-xs">
                  <thead>
                    <tr className="bg-slate-50 print:bg-white">
                      <th className="border border-slate-300 px-2 py-1 text-left w-28">Auswahl</th>
                      <th className="border border-slate-300 px-2 py-1 text-left">Strichliste (5er-Bündel)</th>
                      <th className="border border-slate-300 px-2 py-1 text-center w-20">Anzahl</th>
                    </tr>
                  </thead>
                  <tbody>
                    {item.rows.map(row => (
                      <tr key={row.label}>
                        <td className="border border-slate-300 px-2 py-1.5 font-medium">{row.label}</td>
                        <td className="border border-slate-300 px-2 py-1 h-9">
                          {isSolution && <TallyMarksSVG count={row.count} colorMode={colorMode} isSolution />}
                        </td>
                        <td className="border border-slate-300 px-2 py-1 text-center font-mono font-bold">
                          {isSolution ? row.count : ''}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {isSolution && (
                  <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                )}
              </div>
            )}

            {/* ── 3. Objekte zählen & Häufigkeitstabelle ────────────── */}
            {item.variant === 'countShapesTally' && item.shapes && item.rows && (
              <div className="space-y-2">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="grid grid-cols-5 gap-1.5 rounded-lg border border-slate-200 bg-slate-50/70 px-2 py-1.5 place-items-center print:bg-white print:border-slate-400">
                  {item.shapes.map((shape, sIdx) => (
                    <ShapeIconSVG key={sIdx} shape={shape} colorMode={colorMode} size={20} />
                  ))}
                </div>
                <div className="space-y-1.5">
                  {item.rows.map(row => (
                    <div key={row.label} className="flex items-center gap-2 text-xs">
                      {row.shape && <ShapeIconSVG shape={row.shape} colorMode={colorMode} size={18} />}
                      <div
                        className={`flex-1 min-h-[28px] rounded border border-dashed px-1.5 flex items-center bg-white ${
                          isBw ? 'border-slate-700' : 'border-slate-400'
                        }`}
                      >
                        {isSolution && <TallyMarksSVG count={row.count} colorMode={colorMode} isSolution />}
                      </div>
                      <TallyBox value={row.count} isSolution={isSolution} colorMode={colorMode} width={32} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {item.variant === 'evaluateTable' && item.rows && item.answerLabel && item.answerNumber !== undefined && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="space-y-1 text-xs">
                  {item.rows.map(row => (
                    <div key={row.label} className="flex items-center gap-2">
                      {row.shape && <ShapeIconSVG shape={row.shape} colorMode={colorMode} size={18} />}
                      <span className="w-16 font-medium">{row.label}:</span>
                      <TallyMarksSVG count={row.count} colorMode={colorMode} />
                    </div>
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs pt-0.5">
                  <span className="inline-flex items-center gap-1">
                    Am meisten:
                    <TallyBox value={item.answerLabel} isSolution={isSolution} colorMode={colorMode} width={70} />
                  </span>
                  <span className="inline-flex items-center gap-1">
                    Gesamt:
                    <TallyBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} width={34} />
                  </span>
                </div>
              </div>
            )}

            {item.variant === 'drawBoxFromTally' && item.rows && item.shapes && item.answerNumber !== undefined && (
              <div className="space-y-2">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-stretch gap-3 flex-wrap">
                  <div className="space-y-1.5 text-xs min-w-[160px]">
                    {item.rows.map(row => (
                      <div key={row.label} className="flex items-center gap-2">
                        {row.shape && <ShapeIconSVG shape={row.shape} colorMode={colorMode} size={18} />}
                        <TallyMarksSVG count={row.count} colorMode={colorMode} />
                      </div>
                    ))}
                    <div className="flex items-center gap-1.5 pt-1">
                      <span className="font-medium">Gesamt:</span>
                      <TallyBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} width={34} />
                    </div>
                  </div>
                  <div
                    aria-label={isSolution ? undefined : 'Zeichenkasten für Formen'}
                    className={`flex-1 min-w-[200px] min-h-[82px] rounded-lg border-2 border-dashed p-2 flex flex-wrap items-center justify-center gap-3 bg-white ${
                      isBw ? 'border-slate-700' : 'border-slate-400'
                    }`}
                  >
                    {isSolution &&
                      item.shapes.map((shape, sIdx) => (
                        <ShapeIconSVG key={sIdx} shape={shape} colorMode={colorMode} size={22} />
                      ))}
                  </div>
                </div>
                {isSolution && (
                  <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
