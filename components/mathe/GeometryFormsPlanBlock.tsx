'use client'

import type { GeneratedTask } from '@/types/tools'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'
import type { GeometryFormsPlanItem } from '@/lib/generators/mathe/geometryFormsPlans'
import {
  EbeneFormSVG,
  GeobrettSVG,
  GeometrieMusterItem,
  PatternShapeSVG,
} from './items/GeometrieItems'

function AnswerBox({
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
      style={{ minWidth: width, height: 30 }}
      className={`inline-flex items-center justify-center rounded border-2 px-1.5 font-mono text-sm font-bold select-none ${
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

function WritingLines({ height, label }: { height: number; label?: string }) {
  const lineCount = Math.max(1, Math.round(height / 34))
  return (
    <div aria-label={label || 'Platz zum Schreiben oder Zeichnen'} className="w-full space-y-6 pt-3">
      {Array.from({ length: lineCount }, (_, idx) => (
        <div key={idx} className="w-full border-b border-dashed border-slate-400" />
      ))}
    </div>
  )
}

export function GeometryFormsPlanBlock({
  task,
  isSolution = false,
  colorMode = 'color',
}: {
  task: GeneratedTask
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const items = task.items as GeometryFormsPlanItem[]
  const spans = balancedDemandSpans(task.type || items[0]?.cardType || '', items, task.rowDensity)

  return (
    <div
      className="gap-x-4 gap-y-2 text-sm text-slate-900"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))' }}
    >
      {items.map((item, index) => {
        const span = spans[index]
        const cardShell =
          item.variant === 'patternContinue'
            ? 'min-w-0 break-inside-avoid'
            : 'min-w-0 break-inside-avoid rounded-xl border border-slate-200 bg-white p-2.5 print:border-slate-400'

        return (
          <div
            key={`${item.prefix}-${index}`}
            style={{ gridColumn: `span ${span}` }}
            className={cardShell}
            data-demand-level={item.level}
            data-demand-variant={item.variant}
            data-math-measure-item={item.prefix}
          >
            {/* ── 1. Grundformen erkennen & zählen ───────────────────── */}
            {item.variant === 'countBox' && item.miniShapes && item.targets && (
              <div className="space-y-2">
                <p className="text-sm leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div
                  className={`${
                    item.fullWidth ? 'flex flex-wrap items-center justify-around gap-3' : 'grid grid-cols-4 gap-1.5 place-items-center'
                  } rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 print:bg-white print:border-slate-400`}
                >
                  {item.miniShapes.map((entry, sIdx) => (
                    <EbeneFormSVG
                      key={sIdx}
                      shape={entry.shape}
                      rotation={entry.rotation}
                      colorMode={colorMode}
                      size={24}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-0.5">
                  {item.targets.map(target => (
                    <div key={target.shape} className="inline-flex items-center gap-1.5">
                      <EbeneFormSVG shape={target.shape} colorMode={colorMode} size={20} />
                      <span className="font-medium text-xs text-slate-800">{target.label}:</span>
                      <AnswerBox value={target.count} isSolution={isSolution} colorMode={colorMode} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {(item.variant === 'oddShapeOut' || item.variant === 'ownShapeRule') && item.compareShapes && (
              <div className="space-y-2">
                <p className="text-sm leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="grid grid-cols-4 gap-2.5">
                  {item.compareShapes.map((shape, sIdx) => {
                    const markedOdd = isSolution && item.variant === 'oddShapeOut' && item.oddIndex === sIdx
                    return (
                      <div
                        key={`${shape}-${sIdx}`}
                        className={`relative flex flex-col items-center justify-center gap-1 rounded-lg border py-2 px-1.5 ${
                          markedOdd
                            ? isBw
                              ? 'border-2 border-black bg-white'
                              : 'border-2 border-emerald-700 bg-emerald-50/60'
                            : 'border-slate-200 bg-slate-50/40 print:bg-white print:border-slate-400'
                        }`}
                      >
                        <EbeneFormSVG shape={shape} colorMode={colorMode} size={28} />
                        {markedOdd && (
                          <span className={`text-[11px] font-bold ${isBw ? 'text-black' : 'text-emerald-800'}`}>
                            [X] passt nicht
                          </span>
                        )}
                      </div>
                    )
                  })}
                </div>
                {isSolution ? (
                  <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                ) : (
                  <WritingLines height={item.space} />
                )}
              </div>
            )}

            {/* ── 2. Geometrische Musterreihen ──────────────────────── */}
            {item.variant === 'patternContinue' && item.patternData && (
              <GeometrieMusterItem
                data={{ ...item.patternData, prefix: item.prefix }}
                isSolution={isSolution}
                colorMode={colorMode}
              />
            )}

            {item.variant === 'patternCore' && item.patternData && (
              <div className="space-y-1.5">
                <p className="text-sm leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <GeometrieMusterItem
                  data={{ ...item.patternData, prefix: '' }}
                  isSolution={isSolution}
                  colorMode={colorMode}
                />
                {isSolution && (
                  <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                )}
              </div>
            )}

            {item.variant === 'patternError' && item.patternData && (
              <div className="space-y-2">
                <p className="text-sm leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 print:bg-white print:border-slate-400">
                    {item.patternData.sequence.map((shape, sIdx) => {
                      const isErr = isSolution && sIdx === item.errorIndex
                      return (
                        <div
                          key={sIdx}
                          className={`relative w-7 h-7 flex items-center justify-center rounded ${
                            isErr
                              ? isBw
                                ? 'ring-2 ring-black'
                                : 'ring-2 ring-rose-600 bg-rose-50'
                              : ''
                          }`}
                        >
                          <PatternShapeSVG shape={shape} colorMode={colorMode} size={22} />
                        </div>
                      )
                    })}
                  </div>
                  <span className="text-xs font-semibold text-slate-700">Richtig:</span>
                  <div
                    className={`w-9 h-9 border-2 border-dashed rounded flex items-center justify-center bg-white ${
                      isBw ? 'border-slate-700' : 'border-slate-400'
                    }`}
                  >
                    {isSolution && item.errorCorrectedShape && (
                      <PatternShapeSVG shape={item.errorCorrectedShape} colorMode={colorMode} size={22} />
                    )}
                  </div>
                </div>
                {isSolution && (
                  <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                )}
              </div>
            )}

            {item.variant === 'ownPattern' && item.ownPatternStart && (
              <div className="space-y-2">
                <p className="text-sm leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-1.5 print:bg-white print:border-slate-400">
                    {item.ownPatternStart.map((shape, sIdx) => (
                      <div key={sIdx} className="w-7 h-7 flex items-center justify-center">
                        <PatternShapeSVG shape={shape} colorMode={colorMode} size={22} />
                      </div>
                    ))}
                  </div>
                  <span className="font-bold text-slate-500">→</span>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {Array.from({ length: 6 }, (_, bIdx) => (
                      <div
                        key={bIdx}
                        aria-label={isSolution ? undefined : `Musterfeld ${bIdx + 1}`}
                        className={`w-8 h-8 border-2 border-dashed rounded flex items-center justify-center bg-white ${
                          isBw ? 'border-slate-700' : 'border-slate-400'
                        }`}
                      >
                        {isSolution && (
                          <PatternShapeSVG
                            shape={item.ownPatternStart![bIdx % 2]}
                            colorMode={colorMode}
                            size={20}
                          />
                        )}
                      </div>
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

            {/* ── 3. Figuren am Punktgitter ─────────────────────────── */}
            {(item.variant === 'gridDraw' || item.variant === 'gridComplete') && (
              <div className="flex flex-col items-center gap-1.5 text-center">
                <p className="text-xs font-medium leading-snug text-slate-900">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <GeobrettSVG
                  targetShape={item.gridTarget || 'Quadrat'}
                  givenGridPoints={item.givenGridPoints}
                  solutionGridPoints={item.solutionGridPoints}
                  cols={item.cols || 5}
                  rows={item.rows || 5}
                  isSymmetry={false}
                  isSolution={isSolution}
                  colorMode={colorMode}
                />
                {isSolution && item.level !== 'AB_I' && (
                  <p className={`text-xs leading-snug text-left w-full ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                )}
              </div>
            )}

            {item.variant === 'gridTwoFigures' && (
              <div className="space-y-2">
                <p className="text-sm leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-6">
                  <GeobrettSVG
                    targetShape={item.gridTarget || 'Rechteck'}
                    solutionGridPoints={item.solutionGridPoints}
                    cols={5}
                    rows={5}
                    isSymmetry={false}
                    isSolution={isSolution}
                    colorMode={colorMode}
                  />
                  <GeobrettSVG
                    targetShape={item.gridTarget || 'Rechteck'}
                    solutionGridPoints={item.secondSolutionGridPoints}
                    cols={5}
                    rows={5}
                    isSymmetry={false}
                    isSolution={isSolution}
                    colorMode={colorMode}
                  />
                </div>
                {isSolution ? (
                  <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                ) : (
                  <WritingLines height={item.space} />
                )}
              </div>
            )}

            {/* ── 4. Spiegelbilder am Punktgitter ───────────────────── */}
            {(item.variant === 'mirrorDraw' || item.variant === 'mirrorCheck' || item.variant === 'ownMirror') && (
              <div className="flex flex-col items-center gap-1.5 text-center">
                <p className="text-xs font-medium leading-snug text-slate-900">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <GeobrettSVG
                  targetShape="Spiegelbild"
                  givenGridPoints={item.givenGridPoints}
                  proposedGridPoints={item.proposedGridPoints}
                  leftSolutionGridPoints={item.variant === 'ownMirror' ? item.secondSolutionGridPoints : undefined}
                  solutionGridPoints={item.solutionGridPoints}
                  cols={6}
                  rows={5}
                  isSymmetry
                  isSolution={isSolution}
                  colorMode={colorMode}
                />
                {item.variant === 'mirrorCheck' && (
                  <div className="flex items-center justify-center gap-4 text-xs font-medium pt-0.5">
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
                  </div>
                )}
                {isSolution && item.level !== 'AB_I' && (
                  <p className={`text-xs leading-snug text-left w-full ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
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
