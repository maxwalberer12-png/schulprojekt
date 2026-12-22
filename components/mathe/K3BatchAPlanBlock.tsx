'use client'

import React from 'react'
import type { GeneratedTask } from '@/types/tools'
import type { K3BatchAItem } from '@/lib/generators/mathe/k3OrientationArithmeticPlans'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'

interface Props {
  task: GeneratedTask
  isSolution: boolean
  colorMode?: 'color' | 'bw'
}

function DienesSvg({ h, z, e, isBW }: { h: number; z: number; e: number; isBW: boolean }) {
  const stroke = isBW ? '#1e293b' : '#334155'
  const hFill = isBW ? '#e2e8f0' : '#dbeafe'
  const zFill = isBW ? '#cbd5e1' : '#dcfce7'
  const eFill = isBW ? '#f8fafc' : '#fef3c7'
  const hCols = Math.min(h, 5)
  const hRows = Math.ceil(h / 5)
  const hBlockW = Math.max(hCols * 24, 24)
  const zStart = h > 0 ? hBlockW + 10 : 4
  const zBlockW = z > 0 ? z * 8 + 4 : 0
  const eStart = zStart + zBlockW + (z > 0 ? 8 : 0)
  const totalW = Math.max(eStart + Math.ceil(e / 3) * 10 + 12, 130)
  const totalH = Math.max(hRows * 24 + 8, 50)

  return (
    <svg viewBox={`0 0 ${totalW} ${totalH}`} className="w-full max-w-[230px] h-auto" aria-label={`${h} Hunderter, ${z} Zehner, ${e} Einer`}>
      {Array.from({ length: h }, (_, i) => {
        const x = 4 + (i % 5) * 24
        const y = 4 + Math.floor(i / 5) * 24
        return (
          <g key={`h-${i}`}>
            <rect x={x} y={y} width={20} height={20} fill={hFill} stroke={stroke} strokeWidth={1.1} rx={1} />
            <line x1={x + 6.6} y1={y} x2={x + 6.6} y2={y + 20} stroke={stroke} strokeWidth={0.4} strokeOpacity={0.5} />
            <line x1={x + 13.3} y1={y} x2={x + 13.3} y2={y + 20} stroke={stroke} strokeWidth={0.4} strokeOpacity={0.5} />
            <line x1={x} y1={y + 6.6} x2={x + 20} y2={y + 6.6} stroke={stroke} strokeWidth={0.4} strokeOpacity={0.5} />
            <line x1={x} y1={y + 13.3} x2={x + 20} y2={y + 13.3} stroke={stroke} strokeWidth={0.4} strokeOpacity={0.5} />
          </g>
        )
      })}
      {Array.from({ length: z }, (_, i) => (
        <rect
          key={`z-${i}`}
          x={zStart + i * 8}
          y={4}
          width={5.5}
          height={36}
          fill={zFill}
          stroke={stroke}
          strokeWidth={1}
          rx={1}
        />
      ))}
      {Array.from({ length: e }, (_, i) => (
        <rect
          key={`e-${i}`}
          x={eStart + Math.floor(i / 3) * 10}
          y={4 + (i % 3) * 11}
          width={7}
          height={7}
          fill={eFill}
          stroke={stroke}
          strokeWidth={1}
          rx={1}
        />
      ))}
    </svg>
  )
}

function NumberLine1000Svg({
  min,
  max,
  step,
  markers,
  isSolution,
  isBW,
}: {
  min: number
  max: number
  step: number
  markers: { label: string; value: number }[]
  isSolution: boolean
  isBW: boolean
}) {
  const width = 460
  const height = 74
  const padX = 24
  const lineY = 44
  const span = max - min
  const toX = (v: number) => padX + ((v - min) / span) * (width - 2 * padX)
  const ticks: number[] = []
  for (let v = min; v <= max; v += step) ticks.push(v)
  const accent = isBW ? '#111827' : '#1d4ed8'
  const solColor = isBW ? '#111827' : '#b91c1c'

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" aria-label={`Zahlenstrahl von ${min} bis ${max}`}>
      <line x1={padX - 6} y1={lineY} x2={width - padX + 8} y2={lineY} stroke="#1e293b" strokeWidth={1.6} />
      <polygon points={`${width - padX + 12},${lineY} ${width - padX + 5},${lineY - 3.5} ${width - padX + 5},${lineY + 3.5}`} fill="#1e293b" />
      {ticks.map((t, idx) => {
        const x = toX(t)
        const showLabel = ticks.length <= 6 || idx % 2 === 0 || idx === ticks.length - 1
        return (
          <g key={t}>
            <line x1={x} y1={lineY - 6} x2={x} y2={lineY + 6} stroke="#1e293b" strokeWidth={1.2} />
            {showLabel && (
              <text x={x} y={lineY + 19} textAnchor="middle" fontSize={10} fill="#334155" fontWeight={600}>
                {t}
              </text>
            )}
          </g>
        )
      })}
      {markers.map(m => {
        const x = toX(m.value)
        return (
          <g key={m.label}>
            <line x1={x} y1={lineY - 22} x2={x} y2={lineY - 3} stroke={accent} strokeWidth={1.4} />
            <polygon points={`${x},${lineY - 1} ${x - 3},${lineY - 7} ${x + 3},${lineY - 7}`} fill={accent} />
            <text x={x} y={lineY - 26} textAnchor="middle" fontSize={10.5} fontWeight={700} fill={isSolution ? solColor : accent}>
              {isSolution ? `${m.label}=${m.value}` : m.label}
            </text>
          </g>
        )
      })}
    </svg>
  )
}

function NumberWallSvg({
  rows,
  solutionRows,
  isSolution,
  isBW,
}: {
  rows: (number | null)[][]
  solutionRows: number[][]
  isSolution: boolean
  isBW: boolean
}) {
  const bw = 54
  const bh = 22
  const width = bw * 3 + 12
  const height = bh * 3 + 10
  const solColor = isBW ? '#111827' : '#b91c1c'
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-[185px] h-auto" aria-label="Zahlenmauer">
      {rows.map((row, rIdx) => {
        const offsetX = 6 + ((3 - row.length) * bw) / 2
        const y = 5 + rIdx * bh
        return row.map((val, cIdx) => {
          const x = offsetX + cIdx * bw
          const solVal = solutionRows[rIdx]?.[cIdx]
          const isBlank = val === null
          return (
            <g key={`${rIdx}-${cIdx}`}>
              <rect
                x={x}
                y={y}
                width={bw}
                height={bh}
                fill={isBlank ? '#ffffff' : isBW ? '#f1f5f9' : '#eff6ff'}
                stroke="#334155"
                strokeWidth={1.1}
              />
              <text
                x={x + bw / 2}
                y={y + bh / 2 + 4}
                textAnchor="middle"
                fontSize={11}
                fontWeight={700}
                fill={isBlank ? (isSolution ? solColor : 'transparent') : '#0f172a'}
              >
                {isBlank ? (isSolution ? solVal : '') : val}
              </text>
            </g>
          )
        })
      })}
    </svg>
  )
}

export function K3BatchAPlanBlock({
  task,
  isSolution,
  colorMode = 'color',
}: Props) {
  const items = task.items as K3BatchAItem[]
  const taskType = task.type || items[0]?.kind || 'stellenwert_hze_einzeln'
  const isBW = colorMode === 'bw'
  const spans = balancedDemandSpans(taskType, items, task.rowDensity)
  const textSz = 'text-[12.5px]'
  const subSz = 'text-[11px]'
  const cardPad = 'px-2.5 py-2'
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
            className={`min-w-0 rounded-md border ${borderCol} bg-white ${cardPad} break-inside-avoid flex flex-col justify-between gap-1`}
          >
            <div className={`flex items-baseline gap-1.5 ${subSz} text-slate-700 leading-snug`}>
              <span className="font-bold text-slate-900 shrink-0">{prefix}</span>
              <span>{item.prompt}</span>
            </div>

            {item.hze && (
              <div className="mt-0.5 space-y-1">
                {item.hze.unbundled && (
                  <div className={`${textSz} font-semibold text-slate-900`}>{item.hze.unbundled}</div>
                )}
                <div className="flex items-center gap-2 flex-wrap">
                  <table className={`border-collapse ${subSz} text-center`}>
                    <thead>
                      <tr className={isBW ? 'bg-slate-200' : 'bg-blue-50'}>
                        <th className="border border-slate-400 px-2 py-0.5 font-bold">H</th>
                        <th className="border border-slate-400 px-2 py-0.5 font-bold">Z</th>
                        <th className="border border-slate-400 px-2 py-0.5 font-bold">E</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-slate-400 px-2 py-0.5 font-mono font-bold">
                          {item.hze.hideHze ? (isSolution ? <span className={solText}>{item.hze.h}</span> : '\u00A0') : item.hze.h}
                        </td>
                        <td className="border border-slate-400 px-2 py-0.5 font-mono font-bold">
                          {item.hze.hideHze ? (isSolution ? <span className={solText}>{item.hze.z}</span> : '\u00A0') : item.hze.z}
                        </td>
                        <td className="border border-slate-400 px-2 py-0.5 font-mono font-bold">
                          {item.hze.hideHze ? (isSolution ? <span className={solText}>{item.hze.e}</span> : '\u00A0') : item.hze.e}
                        </td>
                      </tr>
                    </tbody>
                  </table>
                  <div className={`${textSz} font-mono font-semibold text-slate-900`}>
                    = {item.hze.hideNumber ? (isSolution ? <span className={solText}>{item.hze.number}</span> : '______') : item.hze.number}
                  </div>
                </div>
              </div>
            )}

            {item.wordTask && (
              <div className={`${textSz} space-y-1 mt-0.5`}>
                <div className="font-semibold text-slate-900 break-words">{item.wordTask.given}</div>
                <div className="text-slate-700">
                  → {isSolution ? <span className={solText}>{item.wordTask.answer}</span> : '_______________________'}
                </div>
              </div>
            )}

            {item.dienes && (
              <div className="mt-0.5 flex items-center justify-between gap-2 flex-wrap">
                <DienesSvg h={item.dienes.h} z={item.dienes.z} e={item.dienes.e} isBW={isBW} />
                <div className={`${textSz} font-mono font-semibold text-slate-900`}>
                  Zahl: {isSolution ? <span className={solText}>{item.dienes.number}</span> : '______'}
                </div>
              </div>
            )}

            {item.neighbors && (
              <div className={`mt-0.5 flex items-center justify-center gap-1.5 font-mono ${textSz}`}>
                <span className="inline-block min-w-[3.2rem] border-b border-slate-500 text-center">
                  {isSolution ? <span className={solText}>{item.neighbors.left}</span> : '\u00A0'}
                </span>
                <span className="text-slate-400">·</span>
                <span className="font-bold text-slate-900 px-1.5 py-0.5 rounded bg-slate-100">{item.neighbors.center}</span>
                <span className="text-slate-400">·</span>
                <span className="inline-block min-w-[3.2rem] border-b border-slate-500 text-center">
                  {isSolution ? <span className={solText}>{item.neighbors.right}</span> : '\u00A0'}
                </span>
              </div>
            )}

            {item.numberLine && (
              <div className="mt-0.5 space-y-1">
                <NumberLine1000Svg
                  min={item.numberLine.min}
                  max={item.numberLine.max}
                  step={item.numberLine.step}
                  markers={item.numberLine.markers}
                  isSolution={isSolution}
                  isBW={isBW}
                />
                <div className={`flex flex-wrap gap-3 ${subSz} font-mono text-slate-800`}>
                  {item.numberLine.markers.map(m => (
                    <span key={m.label}>
                      {m.label} = {isSolution ? <span className={solText}>{m.value}</span> : '_____'}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {item.rounding && (
              <div className={`mt-0.5 font-mono font-semibold ${textSz} text-slate-900 text-center`}>
                {item.rounding.value} ≈ {isSolution ? <span className={solText}>{item.rounding.rounded}</span> : '_____'}
              </div>
            )}

            {item.compare && (
              <div className={`mt-0.5 flex items-center justify-center gap-2 font-mono font-semibold ${textSz} text-slate-900`}>
                <span>{item.compare.left}</span>
                <span className="inline-flex items-center justify-center w-6 h-6 rounded border border-slate-500 bg-slate-50">
                  {isSolution ? <span className={solText}>{item.compare.symbol}</span> : ''}
                </span>
                <span>{item.compare.right}</span>
              </div>
            )}

            {item.order && (
              <div className={`mt-0.5 space-y-1 ${subSz}`}>
                <div className="flex flex-wrap gap-1.5 font-mono font-bold text-slate-900">
                  {item.order.numbers.map((n, i) => (
                    <span key={`${n}-${i}`} className="px-1.5 py-0.5 rounded border border-slate-300 bg-slate-50">
                      {n}
                    </span>
                  ))}
                </div>
                <div className="font-mono text-slate-800">
                  {isSolution ? (
                    <span className={solText}>{item.solution}</span>
                  ) : (
                    item.order.numbers.map((_, i) => (
                      <span key={i}>
                        _____{i < item.order!.numbers.length - 1 ? (item.order!.direction === 'asc' ? ' < ' : ' > ') : ''}
                      </span>
                    ))
                  )}
                </div>
              </div>
            )}

            {item.semiWritten && (
              <div className={`mt-0.5 space-y-1 font-mono ${textSz}`}>
                <div className="font-bold text-slate-900 flex items-center justify-between gap-2">
                  <span>
                    {item.semiWritten.a} {item.semiWritten.op === '+' ? '+' : '−'} {item.semiWritten.b} ={' '}
                    {isSolution ? <span className={solText}>{item.semiWritten.result}</span> : '_____'}
                  </span>
                  <span className={`font-sans ${subSz} font-normal text-slate-500`}>{item.semiWritten.strategyLabel}</span>
                </div>
                <div className={`space-y-0.5 ${subSz} text-slate-700`}>
                  {item.semiWritten.steps.map((stepStr, sIdx) => (
                    <div key={sIdx} className="border-b border-dotted border-slate-300 pb-0.5">
                      {isSolution ? <span className={solText}>{stepStr}</span> : `${sIdx + 1}. ___________________________`}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {item.mental && (
              <div className={`mt-0.5 font-mono ${textSz} text-slate-900`}>
                {item.mental.lines ? (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                    {item.mental.lines.map((line, lIdx) => (
                      <div key={lIdx}>
                        {isSolution ? (
                          <span>
                            {line.expr.replace('____', '')} <span className={solText}>{line.answer}</span>
                          </span>
                        ) : (
                          line.expr
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center font-semibold">
                    {isSolution ? (
                      <span>
                        {item.mental.expr.replace('____', '')}
                        <span className={solText}>{item.mental.answer}</span>
                      </span>
                    ) : (
                      item.mental.expr
                    )}
                  </div>
                )}
              </div>
            )}

            {item.wall && (
              <div className="mt-0.5 flex justify-center">
                <NumberWallSvg
                  rows={item.wall.rows}
                  solutionRows={item.wall.solutionRows}
                  isSolution={isSolution}
                  isBW={isBW}
                />
              </div>
            )}

            {item.statement && (
              <div className={`mt-0.5 ${subSz} text-slate-700`}>
                {isSolution ? <span className={solText}>{item.solution}</span> : item.statement}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
