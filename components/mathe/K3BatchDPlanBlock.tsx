'use client'

import React from 'react'
import type { GeneratedTask } from '@/types/tools'
import type { K3BatchDItem } from '@/lib/generators/mathe/k3GeoDataStoryPlans'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'

interface Props {
  task: GeneratedTask
  isSolution: boolean
  colorMode?: 'color' | 'bw'
}

function CubeNetSvg({
  cells,
  baseCell,
  oppositeCell,
  isSolution,
  isBW,
}: {
  cells: [number, number][]
  baseCell?: [number, number]
  oppositeCell?: [number, number]
  isSolution: boolean
  isBW: boolean
}) {
  const s = 22
  const maxC = Math.max(...cells.map(c => c[1])) + 1
  const maxR = Math.max(...cells.map(c => c[0])) + 1
  const w = maxC * s + 12
  const h = maxR * s + 12
  const baseFill = isBW ? '#cbd5e1' : '#dbeafe'
  const oppFill = isBW ? '#94a3b8' : '#bbf7d0'

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-[135px] h-auto" aria-label="Würfelnetz">
      {cells.map(([r, c], idx) => {
        const isBase = baseCell && baseCell[0] === r && baseCell[1] === c
        const isOpp = oppositeCell && oppositeCell[0] === r && oppositeCell[1] === c
        const fill = isBase ? baseFill : isOpp && isSolution ? oppFill : '#ffffff'
        return (
          <g key={idx}>
            <rect x={6 + c * s} y={6 + r * s} width={s} height={s} fill={fill} stroke="#1e293b" strokeWidth={1.3} />
            {isBase && (
              <text x={6 + c * s + s / 2} y={6 + r * s + s / 2 + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill="#0f172a">
                G
              </text>
            )}
            {isOpp && isSolution && (
              <text x={6 + c * s + s / 2} y={6 + r * s + s / 2 + 4} textAnchor="middle" fontSize={11} fontWeight={700} fill={isBW ? '#0f172a' : '#15803d'}>
                D
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function SymmetryGridSvg({
  leftPoints,
  rightPoints,
  gridW,
  gridH,
  isSolution,
  isBW,
}: {
  leftPoints: [number, number][]
  rightPoints: [number, number][]
  gridW: number
  gridH: number
  isSolution: boolean
  isBW: boolean
}) {
  const s = 18
  const w = gridW * s + 12
  const h = gridH * s + 12
  const ptsStr = (pts: [number, number][]) => pts.map(([x, y]) => `${6 + x * s},${6 + y * s}`).join(' ')
  const axisX = 6 + (gridW / 2) * s

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-[175px] h-auto" aria-label="Achsensymmetrie am Gitternetz">
      {Array.from({ length: gridW + 1 }, (_, i) => (
        <line key={`v-${i}`} x1={6 + i * s} y1={6} x2={6 + i * s} y2={6 + gridH * s} stroke="#cbd5e1" strokeWidth={0.8} />
      ))}
      {Array.from({ length: gridH + 1 }, (_, i) => (
        <line key={`h-${i}`} x1={6} y1={6 + i * s} x2={6 + gridW * s} y2={6 + i * s} stroke="#cbd5e1" strokeWidth={0.8} />
      ))}
      <polygon points={ptsStr(leftPoints)} fill={isBW ? '#cbd5e1' : '#dbeafe'} stroke="#0f172a" strokeWidth={1.6} />
      {isSolution && (
        <polygon points={ptsStr(rightPoints)} fill={isBW ? '#e2e8f0' : '#dcfce7'} stroke={isBW ? '#0f172a' : '#15803d'} strokeWidth={1.6} />
      )}
      <line x1={axisX} y1={2} x2={axisX} y2={h - 2} stroke={isBW ? '#0f172a' : '#dc2626'} strokeWidth={1.8} strokeDasharray="4 3" />
    </svg>
  )
}

function AnglesLinesSvg({ shape, isSolution, isBW }: { shape: string; isSolution: boolean; isBW: boolean }) {
  const stroke = '#1e293b'
  const mark = isBW ? '#1e293b' : '#15803d'
  return (
    <svg viewBox="0 0 140 72" className="w-full max-w-[140px] h-auto" aria-label="Geometrische Figur">
      {/* Dezentes 5-mm-Geodreieck-Karo zum Prüfen und Anlegen */}
      <g stroke={isBW ? '#e5e7eb' : '#e2e8f0'} strokeWidth={0.6}>
        {[14, 28, 42, 56, 70, 84, 98, 112, 126].map(gx => (
          <line key={`vx-${gx}`} x1={gx} y1={4} x2={gx} y2={68} />
        ))}
        {[14, 28, 42, 56].map(gy => (
          <line key={`hy-${gy}`} x1={4} y1={gy} x2={136} y2={gy} />
        ))}
      </g>
      {shape === 'rect' && (
        <g>
          <rect x={24} y={14} width={92} height={44} fill={isBW ? '#f8fafc' : '#eff6ff'} stroke={stroke} strokeWidth={1.6} />
          {isSolution && (
            <>
              <path d="M 24 23 A 9 9 0 0 0 33 14" fill="none" stroke={mark} strokeWidth={1.3} />
              <path d="M 107 14 A 9 9 0 0 0 116 23" fill="none" stroke={mark} strokeWidth={1.3} />
              <path d="M 24 49 A 9 9 0 0 1 33 58" fill="none" stroke={mark} strokeWidth={1.3} />
              <path d="M 107 58 A 9 9 0 0 1 116 49" fill="none" stroke={mark} strokeWidth={1.3} />
            </>
          )}
        </g>
      )}
      {shape === 'tri_right' && (
        <g>
          <polygon points="28,58 28,14 112,58" fill={isBW ? '#f8fafc' : '#eff6ff'} stroke={stroke} strokeWidth={1.6} />
          {isSolution && <path d="M 28 47 A 11 11 0 0 1 39 58" fill="none" stroke={mark} strokeWidth={1.5} />}
        </g>
      )}
      {shape === 'trap' && (
        <g>
          <polygon points="26,58 26,16 86,16 112,58" fill={isBW ? '#f8fafc' : '#eff6ff'} stroke={stroke} strokeWidth={1.6} />
          {isSolution && (
            <>
              <path d="M 26 26 A 10 10 0 0 0 36 16" fill="none" stroke={mark} strokeWidth={1.5} />
              <path d="M 26 48 A 10 10 0 0 1 36 58" fill="none" stroke={mark} strokeWidth={1.5} />
            </>
          )}
        </g>
      )}
      {shape === 'parallel_pair' && (
        <g>
          <line x1={18} y1={24} x2={120} y2={24} stroke={stroke} strokeWidth={1.8} />
          <line x1={18} y1={48} x2={120} y2={48} stroke={stroke} strokeWidth={1.8} />
          <text x={124} y={27} fontSize={8.5} fontWeight={700} fill={stroke}>g</text>
          <text x={124} y={51} fontSize={8.5} fontWeight={700} fill={stroke}>h</text>
        </g>
      )}
      {shape === 'perp_pair' && (
        <g>
          <line x1={22} y1={46} x2={118} y2={46} stroke={stroke} strokeWidth={1.8} />
          <line x1={70} y1={10} x2={70} y2={62} stroke={stroke} strokeWidth={1.8} />
          <text x={122} y={49} fontSize={8.5} fontWeight={700} fill={stroke}>g</text>
          <text x={74} y={14} fontSize={8.5} fontWeight={700} fill={stroke}>h</text>
          {isSolution && (
            <>
              <path d="M 70 36 A 10 10 0 0 1 80 46" fill="none" stroke={mark} strokeWidth={1.5} />
              <circle cx={74.5} cy={41.5} r={1.3} fill={mark} />
            </>
          )}
        </g>
      )}
      {shape === 'skew_pair' && (
        <g>
          <line x1={18} y1={20} x2={120} y2={54} stroke={stroke} strokeWidth={1.8} />
          <line x1={20} y1={52} x2={118} y2={28} stroke={stroke} strokeWidth={1.8} />
          <text x={122} y={56} fontSize={8.5} fontWeight={700} fill={stroke}>g</text>
          <text x={120} y={30} fontSize={8.5} fontWeight={700} fill={stroke}>h</text>
        </g>
      )}
    </svg>
  )
}

function BarChartSvg({
  title,
  maxY,
  stepY,
  bars,
  isBW,
}: {
  title: string
  maxY: number
  stepY: number
  bars: { label: string; value: number }[]
  isBW: boolean
}) {
  const w = 240
  const h = 116
  const padL = 28
  const padB = 22
  const padT = 18
  const plotH = h - padT - padB
  const plotW = w - padL - 12
  const barW = Math.floor(plotW / bars.length) - 12
  const ticks: number[] = []
  for (let v = 0; v <= maxY; v += stepY) ticks.push(v)
  const fills = isBW ? ['#cbd5e1', '#94a3b8', '#64748b', '#e2e8f0'] : ['#60a5fa', '#34d399', '#fbbf24', '#a78bfa']

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-full max-w-[260px] h-auto" aria-label={title}>
      <text x={w / 2} y={11} textAnchor="middle" fontSize={8.5} fontWeight={700} fill="#1e293b">
        {title}
      </text>
      {ticks.map(v => {
        const y = padT + plotH - (v / maxY) * plotH
        return (
          <g key={v}>
            <line x1={padL} y1={y} x2={w - 8} y2={y} stroke="#e2e8f0" strokeWidth={0.8} />
            <text x={padL - 4} y={y + 3} textAnchor="end" fontSize={7.5} fill="#475569">
              {v}
            </text>
          </g>
        )
      })}
      <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke="#1e293b" strokeWidth={1.2} />
      <line x1={padL} y1={padT + plotH} x2={w - 8} y2={padT + plotH} stroke="#1e293b" strokeWidth={1.2} />
      {bars.map((b, i) => {
        const bh = (b.value / maxY) * plotH
        const x = padL + 8 + i * (barW + 12)
        const y = padT + plotH - bh
        return (
          <g key={b.label}>
            <rect x={x} y={y} width={barW} height={bh} fill={fills[i % fills.length]} stroke="#1e293b" strokeWidth={1} />
            <text x={x + barW / 2} y={padT + plotH + 12} textAnchor="middle" fontSize={7.5} fontWeight={600} fill="#334155">
              {b.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function MarbleBagSvg({ dark, light, isBW }: { dark: number; light: number; isBW: boolean }) {
  const total = dark + light
  const balls = Array.from({ length: total }, (_, i) => (i < dark ? 'dark' : 'light'))
  return (
    <svg viewBox="0 0 110 66" className="w-[106px] h-auto shrink-0" aria-label={`${dark} dunkle, ${light} helle Kugeln`}>
      <rect x={6} y={6} width={98} height={54} rx={14} fill="#f8fafc" stroke="#334155" strokeWidth={1.4} />
      {balls.map((kind, i) => {
        const cx = 22 + (i % 4) * 22
        const cy = 23 + Math.floor(i / 4) * 20
        return (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r={7.5}
            fill={kind === 'dark' ? (isBW ? '#334155' : '#1d4ed8') : '#ffffff'}
            stroke="#0f172a"
            strokeWidth={1.3}
          />
        )
      })}
    </svg>
  )
}

export function K3BatchDPlanBlock({ task, isSolution, colorMode = 'color' }: Props) {
  const items = task.items as K3BatchDItem[]
  const taskType = task.type || items[0]?.kind || 'wuerfelnetze'
  const isBW = colorMode === 'bw'
  const spans = balancedDemandSpans(taskType, items, task.rowDensity)
  const textSz = 'text-[12.5px]'
  const subSz = 'text-[11px]'
  const solText = isBW ? 'font-bold text-slate-900 underline' : 'font-bold text-emerald-700'
  const borderCol = isBW ? 'border-slate-500' : 'border-slate-300'

  return (
    <div data-self-managed-grid="true" className="grid grid-cols-12 gap-2">
      {items.map((item, idx) => {
        const prefix = item.prefix || `${String.fromCharCode(97 + (idx % 26))})`
        const colSpan = spans[idx] ?? 6
        return (
          <div
            key={`${item.kind}-${idx}`}
            data-demand-level={item.plannedDemandLevel}
            data-math-measure-item={prefix}
            style={{ gridColumn: `span ${colSpan} / span ${colSpan}` }}
            className={`min-w-0 rounded-md border ${borderCol} bg-white px-2.5 py-2 break-inside-avoid flex flex-col justify-between gap-1.5`}
          >
            <div className={`flex items-baseline gap-1.5 ${subSz} text-slate-700 leading-snug`}>
              <span className="font-bold text-slate-900 shrink-0">{prefix}</span>
              <span>{item.prompt}</span>
            </div>

            {item.cubeNet && (
              <div className="flex justify-center">
                <CubeNetSvg
                  cells={item.cubeNet.cells}
                  baseCell={item.cubeNet.baseCell}
                  oppositeCell={item.cubeNet.oppositeCell}
                  isSolution={isSolution}
                  isBW={isBW}
                />
              </div>
            )}

            {item.bauplan && (
              <div className="flex justify-center">
                <table className="border-collapse">
                  <tbody>
                    {item.bauplan.grid.map((row, r) => (
                      <tr key={r}>
                        {row.map((val, c) => (
                          <td
                            key={c}
                            className={`w-7 h-7 border border-slate-500 text-center font-mono text-[12px] font-bold ${
                              val === null ? 'bg-amber-50' : val === 0 ? 'bg-slate-50 text-slate-300' : 'bg-white text-slate-900'
                            }`}
                          >
                            {val === null ? (isSolution ? <span className={solText}>{item.bauplan!.solutionGrid[r][c]}</span> : '?') : val}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {item.symmetry && (
              <div className="flex justify-center">
                <SymmetryGridSvg
                  leftPoints={item.symmetry.leftPoints}
                  rightPoints={item.symmetry.rightPoints}
                  gridW={item.symmetry.gridW}
                  gridH={item.symmetry.gridH}
                  isSolution={isSolution}
                  isBW={isBW}
                />
              </div>
            )}

            {item.angles && (
              <div className="flex justify-center">
                <AnglesLinesSvg shape={item.angles.shape} isSolution={isSolution} isBW={isBW} />
              </div>
            )}

            {item.barChart && (
              <div className="flex justify-center">
                <BarChartSvg
                  title={item.barChart.title}
                  maxY={item.barChart.maxY}
                  stepY={item.barChart.stepY}
                  bars={item.barChart.bars}
                  isBW={isBW}
                />
              </div>
            )}

            {item.marbles && (
              <div className="flex justify-center">
                <MarbleBagSvg dark={item.marbles.dark} light={item.marbles.light} isBW={isBW} />
              </div>
            )}

            {item.tree && (
              <div className={`flex items-center justify-center gap-3 ${subSz} text-slate-800 flex-wrap`}>
                <div className="flex flex-col gap-0.5">
                  {item.tree.groupA.map(a => (
                    <span key={a} className="px-1.5 py-0.5 rounded border border-slate-300 bg-slate-50 font-semibold">
                      {a}
                    </span>
                  ))}
                </div>
                <span className="font-bold text-slate-400">×</span>
                <div className="flex flex-col gap-0.5">
                  {item.tree.groupB.map(b => (
                    <span key={b} className="px-1.5 py-0.5 rounded border border-slate-300 bg-white font-semibold">
                      {b}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {item.story && (
              <div className={`space-y-1 ${subSz} text-slate-800`}>
                <p className="leading-snug text-slate-900">{item.story.text}</p>
                <p className="font-semibold text-slate-800">F: {item.story.question}</p>
                <div className={`font-mono ${textSz}`}>
                  R:{' '}
                  {isSolution ? (
                    <span className={solText}>{item.story.calc}</span>
                  ) : (
                    '______________________________________'
                  )}
                </div>
                <div>
                  A:{' '}
                  {isSolution ? (
                    <span className={solText}>{item.story.answer}</span>
                  ) : (
                    '______________________________________'
                  )}
                </div>
              </div>
            )}

            {item.statement && (
              <div className={`${subSz} text-slate-700`}>
                {isSolution ? <span className={solText}>{item.solution}</span> : item.statement}
              </div>
            )}

            {!item.statement && !item.story && isSolution && (
              <div className={`${subSz} ${solText}`}>{item.solution}</div>
            )}
          </div>
        )
      })}
    </div>
  )
}
