'use client'

import type { GeneratedTask } from '@/types/tools'
import type { K2GeoDataStoryPlanItem } from '@/lib/generators/mathe/k2GeometryDataStoryPlans'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'
import { useTaskGraphicStyle } from '../WorksheetGraphicStyle'
import { IllustratedInlineMotif } from './IllustratedTaskFrame'
import { matchContextIllustration } from '@/lib/mathe/grade1IllustrationCatalog'

function GBox({
  value,
  isSolution,
  colorMode = 'color',
  width = 48,
}: {
  value: string | number
  isSolution: boolean
  colorMode?: 'color' | 'bw'
  width?: number
}) {
  const isBw = colorMode === 'bw'
  return (
    <span
      data-reasoning-blank="true"
      style={{ minWidth: width, height: 24 }}
      className={`inline-flex items-center justify-center rounded border px-1.5 font-mono text-xs font-bold ${
        isSolution
          ? isBw
            ? 'border-slate-800 bg-slate-100 text-slate-900'
            : 'border-emerald-700 bg-emerald-50 text-emerald-800'
          : 'border-dashed border-slate-500 bg-white text-transparent'
      }`}
    >
      {isSolution ? value : '00'}
    </span>
  )
}

function CubeNetSVG({
  cells,
  markedCell,
  oppositeCell,
  isSolution,
  colorMode,
}: {
  cells: Array<[number, number]>
  markedCell?: [number, number]
  oppositeCell?: [number, number]
  isSolution: boolean
  colorMode: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const s = 18
  const maxC = Math.max(...cells.map(([, c]) => c)) + 1
  const maxR = Math.max(...cells.map(([r]) => r)) + 1
  return (
    <svg width={maxC * s + 4} height={maxR * s + 4} viewBox={`0 0 ${maxC * s + 4} ${maxR * s + 4}`} className="shrink-0">
      {cells.map(([r, c], idx) => {
        const isMarked = markedCell && markedCell[0] === r && markedCell[1] === c
        const isOpp = isSolution && oppositeCell && oppositeCell[0] === r && oppositeCell[1] === c
        return (
          <rect
            key={idx}
            x={2 + c * s}
            y={2 + r * s}
            width={s}
            height={s}
            fill={isOpp ? (isBw ? '#64748b' : '#10b981') : isMarked ? '#94a3b8' : '#ffffff'}
            stroke="#1e293b"
            strokeWidth="1.5"
          />
        )
      })}
    </svg>
  )
}

function SymmetryGridSVG({
  cells,
  isSolution,
  colorMode,
}: {
  cells: Array<[number, number]>
  isSolution: boolean
  colorMode: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const s = 16
  const cols = 6
  const rows = 4
  const isLeftFilled = (r: number, c: number) => cells.some(([rr, cc]) => rr === r && cc === c)
  const isRightFilled = (r: number, c: number) => cells.some(([rr, cc]) => rr === r && 5 - cc === c)
  return (
    <svg width={cols * s + 4} height={rows * s + 4} viewBox={`0 0 ${cols * s + 4} ${rows * s + 4}`} className="shrink-0">
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
          const left = isLeftFilled(r, c)
          const right = isSolution && isRightFilled(r, c)
          return (
            <rect
              key={`${r}-${c}`}
              x={2 + c * s}
              y={2 + r * s}
              width={s}
              height={s}
              fill={left ? '#64748b' : right ? (isBw ? '#94a3b8' : '#34d399') : '#ffffff'}
              stroke="#cbd5e1"
              strokeWidth="1"
            />
          )
        })
      )}
      <line x1={2 + 3 * s} y1={0} x2={2 + 3 * s} y2={rows * s + 4} stroke={isBw ? '#000000' : '#dc2626'} strokeWidth="2.2" />
    </svg>
  )
}

function MiniBarChartSVG({
  bars,
  colorMode,
}: {
  bars: Array<{ label: string; value: number }>
  colorMode: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const maxVal = Math.max(10, ...bars.map(b => b.value))
  const w = 180
  const h = 86
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0">
      <line x1="20" y1="8" x2="20" y2="66" stroke="#334155" strokeWidth="1.4" />
      <line x1="20" y1="66" x2={w - 6} y2="66" stroke="#334155" strokeWidth="1.4" />
      {[0, 5, 10].map(tick => {
        const y = 66 - (tick / maxVal) * 54
        return (
          <g key={tick}>
            <line x1="17" y1={y} x2={w - 6} y2={y} stroke="#e2e8f0" strokeWidth="0.8" />
            <text x="14" y={y + 3} textAnchor="end" fontSize="8" fill="#475569">{tick}</text>
          </g>
        )
      })}
      {bars.map((bar, idx) => {
        const bw = 24
        const x = 28 + idx * 36
        const bh = (bar.value / maxVal) * 54
        return (
          <g key={bar.label}>
            <rect x={x} y={66 - bh} width={bw} height={bh} fill={isBw ? '#475569' : '#3b82f6'} stroke="#1e293b" strokeWidth="1" rx="2" />
            <text x={x + bw / 2} y="78" textAnchor="middle" fontSize="7.5" fill="#1e293b">{bar.label.slice(0, 7)}</text>
          </g>
        )
      })}
    </svg>
  )
}

export function K2GeometryDataStoryPlanBlock({
  task,
  isSolution = false,
  colorMode = 'color',
}: {
  task: GeneratedTask
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const items = task.items as K2GeoDataStoryPlanItem[]
  const spans = balancedDemandSpans(task.type || items[0]?.cardType || '', items, task.rowDensity)
  const { style: graphicStyle } = useTaskGraphicStyle('', task.type || items[0]?.cardType || '')
  const isIllustratedStory = graphicStyle === 'illustrated' && task.type === 'sachaufgaben_k2'

  return (
    <div
      className="gap-x-3 gap-y-2 text-sm text-slate-900"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))' }}
    >
      {items.map((item, index) => {
        const span = spans[index]
        const storyMotif = isIllustratedStory ? matchContextIllustration(item.prompt || '') : undefined
        return (
          <div
            key={`${item.prefix}-${index}`}
            style={{ gridColumn: `span ${span}` }}
            className="min-w-0 break-inside-avoid rounded-xl border border-slate-200 bg-white p-2.5 print:border-slate-400"
            data-demand-level={item.level}
            data-demand-variant={item.variant}
            data-math-measure-item={item.prefix}
          >
            {/* ── Körper ─────────────────────────────────────────────── */}
            {item.variant === 'solidProps' && item.solidName && (
              <div className="space-y-1.5 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span>Ecken:</span>
                  <GBox value={item.ecken ?? 0} isSolution={isSolution} colorMode={colorMode} width={28} />
                  <span>Kanten:</span>
                  <GBox value={item.kanten ?? 0} isSolution={isSolution} colorMode={colorMode} width={28} />
                  <span>Flächen:</span>
                  <GBox value={item.flaechen ?? 0} isSolution={isSolution} colorMode={colorMode} width={28} />
                </div>
              </div>
            )}

            {(item.variant === 'solidCompare' || item.variant === 'solidRiddle' || item.variant === 'symAxisCount' || item.variant === 'symAxisCheck') &&
              item.answerText && (
                <div className="space-y-1.5 text-xs">
                  <p className="font-medium leading-snug">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  {item.variant === 'solidCompare' ? (
                    isSolution ? (
                      <p className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</p>
                    ) : (
                      <div className="h-7 border-b border-dashed border-slate-400" />
                    )
                  ) : (
                    <div className="flex items-center gap-2 flex-wrap">
                      <span>Antwort:</span>
                      <GBox value={item.answerText} isSolution={isSolution} colorMode={colorMode} width={76} />
                      {isSolution && item.variant === 'symAxisCheck' && (
                        <span className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</span>
                      )}
                    </div>
                  )}
                </div>
              )}

            {/* ── Körpernetze ────────────────────────────────────────── */}
            {(item.variant === 'netValid' || item.variant === 'netOpposite' || item.variant === 'netFix') && item.netCells && (
              <div className="flex items-center gap-3 text-xs">
                <div className="flex flex-col items-start gap-1 shrink-0">
                  <strong className="font-mono">{item.prefix}</strong>
                  <CubeNetSVG
                    cells={item.netCells}
                    markedCell={item.markedCell}
                    oppositeCell={item.oppositeCell}
                    isSolution={isSolution}
                    colorMode={colorMode}
                  />
                </div>
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="font-medium leading-snug">{item.prompt}</p>
                  {item.variant === 'netValid' && (
                    <div className="flex items-center gap-3">
                      <span className="inline-flex items-center gap-1">
                        <span className="inline-flex h-4 w-4 items-center justify-center border border-slate-500 text-[10px] font-bold">
                          {isSolution && item.netValidFlag ? 'X' : ''}
                        </span>
                        Ja
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <span className="inline-flex h-4 w-4 items-center justify-center border border-slate-500 text-[10px] font-bold">
                          {isSolution && !item.netValidFlag ? 'X' : ''}
                        </span>
                        Nein
                      </span>
                    </div>
                  )}
                  {item.variant === 'netFix' &&
                    (isSolution ? (
                      <p className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</p>
                    ) : (
                      <div className="h-6 border-b border-dashed border-slate-400" />
                    ))}
                </div>
              </div>
            )}

            {/* ── Achsensymmetrie ────────────────────────────────────── */}
            {item.variant === 'symMirrorGrid' && item.symCells && (
              <div className="flex items-center gap-3 text-xs">
                <div className="flex flex-col items-start gap-1 shrink-0">
                  <strong className="font-mono">{item.prefix}</strong>
                  <SymmetryGridSVG cells={item.symCells} isSolution={isSolution} colorMode={colorMode} />
                </div>
                <p className="min-w-0 flex-1 font-medium leading-snug">{item.prompt}</p>
              </div>
            )}

            {/* ── Säulendiagramm ─────────────────────────────────────── */}
            {(item.variant === 'barRead' || item.variant === 'barDiffTotal' || item.variant === 'barClaim') && item.bars && (
              <div className="flex items-center gap-3 text-xs flex-wrap">
                <MiniBarChartSVG bars={item.bars} colorMode={colorMode} />
                <div className="min-w-[160px] flex-1 space-y-1.5">
                  <p className="font-medium leading-snug">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span>{item.variant === 'barDiffTotal' ? 'Gesamt:' : 'Antwort:'}</span>
                    <GBox value={item.answerText || ''} isSolution={isSolution} colorMode={colorMode} width={64} />
                    {item.answerText2 && (
                      <>
                        <span>{item.variant === 'barDiffTotal' ? 'Unterschied:' : 'Stimmen:'}</span>
                        <GBox value={item.answerText2} isSolution={isSolution} colorMode={colorMode} width={40} />
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ── Häufigkeitstabelle ─────────────────────────────────── */}
            {(item.variant === 'tableRead' || item.variant === 'tableMissing' || item.variant === 'tableClaim') && item.bars && (
              <div className="space-y-1.5 text-xs">
                <p className="font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-3 flex-wrap">
                  <table className="border-collapse text-xs">
                    <tbody>
                      <tr>
                        {item.bars.map(b => (
                          <th key={b.label} className="border border-slate-300 bg-slate-50 px-2 py-0.5 font-semibold">
                            {b.label}
                          </th>
                        ))}
                      </tr>
                      <tr>
                        {item.bars.map((b, idx) => (
                          <td key={b.label} className="border border-slate-300 px-2 py-0.5 text-center font-mono font-bold">
                            {idx === item.missingRowIndex && !isSolution ? '?' : b.value}
                          </td>
                        ))}
                      </tr>
                    </tbody>
                  </table>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span>Antwort:</span>
                    <GBox value={item.answerText || ''} isSolution={isSolution} colorMode={colorMode} width={44} />
                    {item.answerText2 && (
                      <>
                        <span>(Summe:</span>
                        <GBox value={item.answerText2} isSolution={isSolution} colorMode={colorMode} width={34} />
                        <span>)</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* ── Kombinatorik ───────────────────────────────────────── */}
            {(item.variant === 'comboBasic' || item.variant === 'comboList' || item.variant === 'comboDelta') && (
              <div className="space-y-1.5 text-xs">
                <p className="font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span>{item.variant === 'comboDelta' ? 'Neu dazu:' : 'Möglichkeiten:'}</span>
                  <GBox value={item.answerText || ''} isSolution={isSolution} colorMode={colorMode} width={44} />
                  {item.answerText2 && (
                    <>
                      <span>Gesamt:</span>
                      <GBox value={item.answerText2} isSolution={isSolution} colorMode={colorMode} width={44} />
                    </>
                  )}
                </div>
                {item.variant === 'comboList' &&
                  (isSolution ? (
                    <p className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</p>
                  ) : (
                    <div className="h-6 border-b border-dashed border-slate-400" />
                  ))}
              </div>
            )}

            {/* ── Sachaufgaben ZR 100 ────────────────────────────────── */}
            {(item.variant === 'story100OneStep' || item.variant === 'story100TwoStep' || item.variant === 'story100ExtraInfo') && (
              <div className="space-y-1.5 text-xs">
                <div className="flex items-start gap-2">
                  {storyMotif && <IllustratedInlineMotif src={storyMotif.src} alt={storyMotif.alt} colorMode={colorMode} size={28} />}
                  <p className="min-w-0 flex-1 font-medium leading-snug">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span>Rechnung:</span>
                  <GBox value={item.equationText || ''} isSolution={isSolution} colorMode={colorMode} width={96} />
                  <span>Antwort:</span>
                  <GBox value={item.answerText || ''} isSolution={isSolution} colorMode={colorMode} width={110} />
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
