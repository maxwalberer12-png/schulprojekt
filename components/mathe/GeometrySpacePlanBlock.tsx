'use client'

import type { GeneratedTask } from '@/types/tools'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'
import type { GeometrySpacePlanItem } from '@/lib/generators/mathe/geometrySpacePlans'
import type { PlacedGridSymbol } from '@/lib/generators/mathe/raumorientierungGenerator'
import { ArrowDirectionSVG, RaumSymbolSVG } from './items/GeometrieItems'

function WordBox({
  value,
  isSolution,
  colorMode,
  width = 76,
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

function MiniSymbolGrid3x3({
  symbols,
  colorMode,
  highlightSolutionKeys,
}: {
  symbols: PlacedGridSymbol[]
  colorMode: 'color' | 'bw'
  highlightSolutionKeys?: Set<string>
}) {
  const isBw = colorMode === 'bw'
  const byCell = new Map(symbols.map(item => [`${item.row}-${item.col}`, item]))
  return (
    <div
      className="grid grid-cols-3 border-2 border-slate-700 rounded-md overflow-hidden bg-white shrink-0 print:border-black"
      style={{ width: 108, height: 108 }}
    >
      {Array.from({ length: 9 }, (_, idx) => {
        const r = Math.floor(idx / 3)
        const c = idx % 3
        const key = `${r}-${c}`
        const cell = byCell.get(key)
        const isCenter = r === 1 && c === 1
        const isSolHighlight = highlightSolutionKeys?.has(key)
        return (
          <div
            key={key}
            className={`flex items-center justify-center border border-slate-300 print:border-slate-500 ${
              isSolHighlight
                ? isBw
                  ? 'bg-slate-100'
                  : 'bg-emerald-50'
                : isCenter
                  ? isBw
                    ? 'bg-slate-50'
                    : 'bg-amber-50/60'
                  : 'bg-white'
            }`}
          >
            {cell && <RaumSymbolSVG symbol={cell.symbol} colorMode={colorMode} size={20} />}
          </div>
        )
      })}
    </div>
  )
}

function NumberedGrid3x3({
  start,
  end,
  visited,
  isSolution,
  colorMode,
}: {
  start: number
  end?: number
  visited?: number[]
  isSolution: boolean
  colorMode: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const visitedSet = new Set(isSolution && visited ? visited : [])
  return (
    <div
      className="grid grid-cols-3 border-2 border-slate-700 rounded-md overflow-hidden bg-white shrink-0 print:border-black"
      style={{ width: 108, height: 108 }}
    >
      {Array.from({ length: 9 }, (_, idx) => {
        const num = idx + 1
        const isStart = num === start
        const isTarget = num === end
        const isVisited = visitedSet.has(num)
        return (
          <div
            key={num}
            className={`relative flex items-center justify-center border border-slate-300 font-mono text-sm font-bold print:border-slate-500 ${
              isStart
                ? isBw
                  ? 'bg-slate-200 text-black'
                  : 'bg-blue-100 text-blue-900'
                : isSolution && isTarget
                  ? isBw
                    ? 'bg-slate-300 text-black ring-2 ring-inset ring-black'
                    : 'bg-emerald-100 text-emerald-900 ring-2 ring-inset ring-emerald-700'
                  : isVisited
                    ? isBw
                      ? 'bg-slate-100 text-black'
                      : 'bg-emerald-50 text-emerald-800'
                    : 'bg-white text-slate-800'
            }`}
          >
            {num}
            {isStart && (
              <span className="absolute top-0.5 left-0.5 text-[8px] font-sans font-semibold leading-none">
                S
              </span>
            )}
            {!isSolution && isTarget && end !== undefined && !visited && (
              <span className="absolute bottom-0.5 right-0.5 text-[8px] font-sans font-semibold leading-none">
                Z
              </span>
            )}
          </div>
        )
      })}
    </div>
  )
}

function WritingLines({ height }: { height: number }) {
  const lineCount = Math.max(1, Math.round(height / 32))
  return (
    <div aria-label="Platz zum Schreiben" className="w-full space-y-6 pt-3">
      {Array.from({ length: lineCount }, (_, idx) => (
        <div key={idx} className="w-full border-b border-dashed border-slate-400" />
      ))}
    </div>
  )
}

export function GeometrySpacePlanBlock({
  task,
  isSolution = false,
  colorMode = 'color',
}: {
  task: GeneratedTask
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const items = task.items as GeometrySpacePlanItem[]
  const spans = balancedDemandSpans(task.type || items[0]?.cardType || '', items, task.rowDensity)

  return (
    <div
      className="gap-x-4 gap-y-2 text-sm text-slate-900"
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
            {/* ── 1. 3×3-Gitter Orientierung ────────────────────────── */}
            {item.variant === 'gridLocate' && item.gridSymbols && item.orientQuestions && (
              <div className="space-y-2">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  <MiniSymbolGrid3x3 symbols={item.gridSymbols} colorMode={colorMode} />
                  <div className="flex-1 min-w-[145px] space-y-2">
                    {item.orientQuestions.map((q, qIdx) => (
                      <div key={qIdx} className="flex items-center gap-1.5 flex-wrap text-xs">
                        <RaumSymbolSVG symbol={q.symbol} colorMode={colorMode} size={18} />
                        <span className="font-medium">{q.label}:</span>
                        <WordBox value={q.answerDirection} isSolution={isSolution} colorMode={colorMode} />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {item.variant === 'gridClaim' && item.gridSymbols && item.actualDirection && (
              <div className="space-y-2">
                <p className="text-sm leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-4 flex-wrap">
                  <MiniSymbolGrid3x3 symbols={item.gridSymbols} colorMode={colorMode} />
                  <div className="flex-1 min-w-[200px] space-y-2 text-xs">
                    <div className="flex items-center gap-4 font-medium">
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-flex w-4 h-4 border border-slate-600 items-center justify-center text-[10px]">
                          {' '}
                        </span>
                        Stimmt
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <span className="inline-flex w-4 h-4 border border-slate-600 items-center justify-center text-[10px] font-bold">
                          {isSolution ? 'X' : ''}
                        </span>
                        Falsch
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span>Richtig:</span>
                      <WordBox value={item.actualDirection} isSolution={isSolution} colorMode={colorMode} width={88} />
                      <span>vom Stern.</span>
                    </div>
                    {isSolution && (
                      <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                        {item.solution}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {item.variant === 'ownGridLayout' && item.gridSymbols && (
              <div className="space-y-2">
                <p className="text-sm leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-start gap-4 flex-wrap">
                  <MiniSymbolGrid3x3
                    symbols={isSolution && item.exampleGridSymbols ? item.exampleGridSymbols : item.gridSymbols}
                    colorMode={colorMode}
                    highlightSolutionKeys={
                      isSolution && item.exampleGridSymbols
                        ? new Set(item.exampleGridSymbols.filter(s => s.symbol !== 'star').map(s => `${s.row}-${s.col}`))
                        : undefined
                    }
                  />
                  <div className="flex-1 min-w-[200px] space-y-2">
                    <div className="flex items-center gap-3 text-xs text-slate-700">
                      <span className="inline-flex items-center gap-1">
                        <RaumSymbolSVG symbol="heart" colorMode={colorMode} size={16} /> Herz
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <RaumSymbolSVG symbol="triangle" colorMode={colorMode} size={16} /> Dreieck
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <RaumSymbolSVG symbol="square" colorMode={colorMode} size={16} /> Quadrat
                      </span>
                    </div>
                    {isSolution ? (
                      <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                        {item.solution}
                      </p>
                    ) : (
                      <WritingLines height={item.space} />
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ── 2. Pfeile zählen & Pfeilwege ──────────────────────── */}
            {item.variant === 'arrowCount' && item.arrows && item.arrowTargets && (
              <div className="space-y-2">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div
                  className={`${
                    item.fullWidth
                      ? 'flex flex-wrap items-center justify-around gap-3'
                      : 'grid grid-cols-4 gap-1.5 place-items-center'
                  } rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 print:bg-white print:border-slate-400`}
                >
                  {item.arrows.map((dir, aIdx) => (
                    <ArrowDirectionSVG
                      key={aIdx}
                      direction={dir}
                      colorMode={colorMode}
                      useDirectionColors={false}
                      size={22}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center gap-3 pt-0.5">
                  {item.arrowTargets.map(target => (
                    <div key={target.direction} className="inline-flex items-center gap-1.5 text-xs">
                      <ArrowDirectionSVG
                        direction={target.direction}
                        colorMode={colorMode}
                        useDirectionColors={false}
                        size={18}
                      />
                      <span className="font-medium">{target.label}:</span>
                      <WordBox value={target.count} isSolution={isSolution} colorMode={colorMode} width={36} />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {item.variant === 'arrowPath' && item.pathStart !== undefined && item.pathEnd !== undefined && item.pathSteps && (
              <div className="space-y-2">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  <NumberedGrid3x3
                    start={item.pathStart}
                    end={item.pathEnd}
                    visited={item.pathVisited}
                    isSolution={isSolution}
                    colorMode={colorMode}
                  />
                  <div className="flex-1 min-w-[130px] space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium">Weg:</span>
                      <div className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50/80 px-2 py-1 print:bg-white print:border-slate-400">
                        {item.pathSteps.map((step, sIdx) => (
                          <ArrowDirectionSVG
                            key={sIdx}
                            direction={step}
                            colorMode={colorMode}
                            useDirectionColors={false}
                            size={20}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs">
                      <span className="font-medium">Zielfeld:</span>
                      <WordBox value={item.pathEnd} isSolution={isSolution} colorMode={colorMode} width={40} />
                    </div>
                    {isSolution && (
                      <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                        {item.solution}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {item.variant === 'ownArrowPaths' &&
              item.pathStart !== undefined &&
              item.pathEnd !== undefined &&
              item.altPathSteps &&
              item.reversePathSteps && (
                <div className="space-y-2">
                  <p className="text-sm leading-snug">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-4 flex-wrap">
                    <NumberedGrid3x3
                      start={item.pathStart}
                      end={item.pathEnd}
                      isSolution={isSolution}
                      colorMode={colorMode}
                    />
                    <div className="flex-1 min-w-[220px] space-y-2 text-xs">
                      {[
                        { label: 'Weg 1:', arrows: item.altPathSteps[0] },
                        { label: 'Weg 2:', arrows: item.altPathSteps[1] },
                        { label: 'Rückweg:', arrows: item.reversePathSteps },
                      ].map(row => (
                        <div key={row.label} className="flex items-center gap-2">
                          <span className="w-16 font-medium">{row.label}</span>
                          {row.arrows.map((dir, bIdx) => (
                            <span
                              key={bIdx}
                              aria-label={isSolution ? undefined : `${row.label} Pfeil ${bIdx + 1}`}
                              className={`inline-flex w-8 h-8 border-2 border-dashed rounded items-center justify-center bg-white ${
                                isBw ? 'border-slate-700' : 'border-slate-400'
                              }`}
                            >
                              {isSolution && (
                                <ArrowDirectionSVG
                                  direction={dir}
                                  colorMode={colorMode}
                                  useDirectionColors={false}
                                  size={18}
                                />
                              )}
                            </span>
                          ))}
                        </div>
                      ))}
                      {isSolution && (
                        <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                          {item.solution}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

            {/* ── 3. Formen nach Anweisung zeichnen ─────────────────── */}
            {(item.variant === 'drawCardinal' || item.variant === 'drawCorners') && item.drawInstructions && (
              <div className="space-y-2">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  <MiniSymbolGrid3x3
                    symbols={[
                      { row: 1, col: 1, symbol: 'circle' as never, label: 'Kreis' },
                      ...(isSolution
                        ? item.drawInstructions.map(d => ({
                            row: d.row,
                            col: d.col,
                            symbol: d.symbol,
                            label: d.label,
                          }))
                        : []),
                    ]}
                    highlightSolutionKeys={
                      isSolution ? new Set(item.drawInstructions.map(d => `${d.row}-${d.col}`)) : undefined
                    }
                    colorMode={colorMode}
                  />
                  <div className="flex-1 min-w-[140px] space-y-1.5 text-xs">
                    {item.drawInstructions.map((inst, dIdx) => (
                      <div key={dIdx} className="flex items-center gap-1.5 leading-snug">
                        <RaumSymbolSVG symbol={inst.symbol} colorMode={colorMode} size={18} />
                        <span>{inst.text}</span>
                      </div>
                    ))}
                    {isSolution && item.level !== 'AB_I' && (
                      <p className={`text-xs leading-snug pt-0.5 ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                        {item.solution}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {item.variant === 'ownDrawDictation' && item.drawInstructions && (
              <div className="space-y-2">
                <p className="text-sm leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-start gap-4 flex-wrap">
                  <MiniSymbolGrid3x3
                    symbols={[
                      { row: 1, col: 1, symbol: 'circle' as never, label: 'Kreis' },
                      ...(isSolution
                        ? item.drawInstructions.map(d => ({
                            row: d.row,
                            col: d.col,
                            symbol: d.symbol,
                            label: d.label,
                          }))
                        : []),
                    ]}
                    highlightSolutionKeys={
                      isSolution ? new Set(item.drawInstructions.map(d => `${d.row}-${d.col}`)) : undefined
                    }
                    colorMode={colorMode}
                  />
                  <div className="flex-1 min-w-[200px]">
                    {isSolution ? (
                      <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                        {item.solution}
                      </p>
                    ) : (
                      <WritingLines height={item.space} />
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
