'use client'

import React from 'react'
import type { GeneratedTask } from '@/types/tools'
import type { K4BatchBItem } from '@/lib/generators/mathe/k4MeasureGeoDataPlans'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'

interface Props {
  task: GeneratedTask
  isSolution: boolean
  colorMode?: 'color' | 'bw'
}

function RectSketchSvg({
  a,
  b,
  unit,
  hideB,
  isSolution,
  isBW,
}: {
  a: number
  b: number
  unit: string
  hideB?: boolean
  isSolution: boolean
  isBW: boolean
}) {
  const ratio = Math.max(0.45, Math.min(1, b / Math.max(a, 1)))
  const rw = 104
  const rh = Math.round(rw * ratio * 0.72)
  const x = 18
  const y = 16
  const solCol = isBW ? '#0f172a' : '#15803d'

  return (
    <svg viewBox={`0 0 186 ${rh + 34}`} className="w-[160px] h-auto shrink-0" aria-label={`Rechteck ${a} ${unit} mal ${b} ${unit}`}>
      <rect x={x} y={y} width={rw} height={rh} fill={isBW ? '#f1f5f9' : '#eff6ff'} stroke="#1e293b" strokeWidth={1.6} />
      <text x={x + rw / 2} y={y - 4} textAnchor="middle" fontSize={9.5} fontWeight={700} fill="#0f172a">
        a = {a} {unit}
      </text>
      <text
        x={x + rw + 6}
        y={y + rh / 2 + 3}
        fontSize={9.5}
        fontWeight={700}
        fill={hideB ? (isSolution ? solCol : '#475569') : '#0f172a'}
      >
        {hideB ? (isSolution ? `b = ${b} ${unit}` : 'b = ?') : `b = ${b} ${unit}`}
      </text>
    </svg>
  )
}

export function K4BatchBPlanBlock({ task, isSolution, colorMode = 'color' }: Props) {
  const items = task.items as K4BatchBItem[]
  const taskType = task.type || items[0]?.kind || 'flaecheninhalt_einzeln'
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

            {item.rectSvg && (
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <RectSketchSvg
                  a={item.rectSvg.a}
                  b={item.rectSvg.b}
                  unit={item.rectSvg.unit}
                  hideB={item.rectSvg.hideB}
                  isSolution={isSolution}
                  isBW={isBW}
                />
                {item.equation && (
                  <div className={`font-mono font-semibold ${textSz} text-slate-900`}>
                    {item.equation.left}{' '}
                    {isSolution ? <span className={solText}>{item.equation.answer}</span> : '________'}
                  </div>
                )}
              </div>
            )}

            {item.equation && !item.rectSvg && (
              <div className={`font-mono font-semibold ${textSz} text-slate-900 text-center`}>
                {item.equation.left}{' '}
                {isSolution ? <span className={solText}>{item.equation.answer}</span> : '________'}
              </div>
            )}

            {item.bodyCard && item.bodyCard.ask === 'stats' && (
              <div className={`flex justify-center gap-3 font-mono ${subSz} text-slate-800 flex-wrap`}>
                <span>Ecken: {isSolution ? <span className={solText}>{item.bodyCard.vertices}</span> : '____'}</span>
                <span>Kanten: {isSolution ? <span className={solText}>{item.bodyCard.edges}</span> : '____'}</span>
                <span>Flächen: {isSolution ? <span className={solText}>{item.bodyCard.faces}</span> : '____'}</span>
              </div>
            )}

            {item.table && (
              <div className="overflow-hidden">
                <div className={`${subSz} font-bold text-slate-800 mb-1`}>{item.table.title}</div>
                <table className={`w-full border-collapse ${subSz} text-left`}>
                  <thead>
                    <tr className={isBW ? 'bg-slate-200' : 'bg-blue-50'}>
                      {item.table.headers.map(h => (
                        <th key={h} className="border border-slate-400 px-2 py-0.5 font-bold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {item.table.rows.map((r, rIdx) => (
                      <tr key={rIdx}>
                        {r.map((cell, cIdx) => (
                          <td key={cIdx} className="border border-slate-300 px-2 py-0.5">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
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
          </div>
        )
      })}
    </div>
  )
}
