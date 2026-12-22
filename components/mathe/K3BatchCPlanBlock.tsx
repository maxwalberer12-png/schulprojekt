'use client'

import React from 'react'
import type { GeneratedTask } from '@/types/tools'
import type { K3BatchCItem } from '@/lib/generators/mathe/k3MeasurePlans'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'

interface Props {
  task: GeneratedTask
  isSolution: boolean
  colorMode?: 'color' | 'bw'
}

function ScaleDialSvg({ grams, maxGrams, isBW }: { grams: number; maxGrams: number; isBW: boolean }) {
  const cx = 64
  const cy = 62
  const r = 46
  // 0g at top (-90 deg), clockwise to 1000g (270 deg)
  const angleDeg = -90 + (grams / maxGrams) * 360
  const rad = (angleDeg * Math.PI) / 180
  const px = cx + Math.cos(rad) * (r - 11)
  const py = cy + Math.sin(rad) * (r - 11)
  const pointerCol = isBW ? '#111827' : '#dc2626'

  return (
    <svg viewBox="0 0 128 122" className="w-[104px] h-auto shrink-0" aria-label={`Waage zeigt ${grams} g`}>
      <circle cx={cx} cy={cy} r={r} fill="#ffffff" stroke="#1e293b" strokeWidth={1.6} />
      {Array.from({ length: 20 }, (_, i) => {
        const g = i * 50
        const deg = -90 + (g / maxGrams) * 360
        const a = (deg * Math.PI) / 180
        const isMajor = g % 100 === 0
        const r1 = isMajor ? r - 8 : r - 4
        const x1 = cx + Math.cos(a) * r1
        const y1 = cy + Math.sin(a) * r1
        const x2 = cx + Math.cos(a) * r
        const y2 = cy + Math.sin(a) * r
        const lx = cx + Math.cos(a) * (r - 16)
        const ly = cy + Math.sin(a) * (r - 16) + 3
        return (
          <g key={g}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#334155" strokeWidth={isMajor ? 1.3 : 0.8} />
            {g % 200 === 0 && (
              <text x={lx} y={ly} textAnchor="middle" fontSize={7.5} fontWeight={700} fill="#334155">
                {g === 0 ? '0' : g}
              </text>
            )}
          </g>
        )
      })}
      <line x1={cx} y1={cy} x2={px} y2={py} stroke={pointerCol} strokeWidth={2} strokeLinecap="round" />
      <circle cx={cx} cy={cy} r={3.5} fill="#1e293b" />
      <text x={cx} y={cy + 20} textAnchor="middle" fontSize={7.5} fill="#64748b" fontWeight={600}>
        g (1 kg)
      </text>
    </svg>
  )
}

function MeasuringJugSvg({ ml, maxMl, isBW }: { ml: number; maxMl: number; isBW: boolean }) {
  const x0 = 26
  const yTop = 10
  const yBot = 102
  const w = 52
  const h = yBot - yTop
  const fillH = Math.max(0, Math.min(h, (ml / maxMl) * h))
  const fillY = yBot - fillH
  const liquidFill = isBW ? '#cbd5e1' : '#bae6fd'

  return (
    <svg viewBox="0 0 116 112" className="w-[96px] h-auto shrink-0" aria-label={`Messbecher zeigt ${ml} ml`}>
      {/* Liquid */}
      <rect x={x0 + 1} y={fillY} width={w - 2} height={fillH} fill={liquidFill} />
      <line x1={x0 + 1} y1={fillY} x2={x0 + w - 1} y2={fillY} stroke="#0f172a" strokeWidth={1.3} />
      {/* Beaker outline + spout + handle */}
      <path d={`M ${x0 - 5} ${yTop} L ${x0} ${yTop + 4} L ${x0} ${yBot} L ${x0 + w} ${yBot} L ${x0 + w} ${yTop} Z`} fill="none" stroke="#1e293b" strokeWidth={1.6} />
      <path d={`M ${x0 + w} ${yTop + 18} C ${x0 + w + 16} ${yTop + 18}, ${x0 + w + 16} ${yBot - 22}, ${x0 + w} ${yBot - 22}`} fill="none" stroke="#1e293b" strokeWidth={1.6} />
      {/* Graduation marks 100..1000 ml */}
      {Array.from({ length: 10 }, (_, idx) => {
        const val = (idx + 1) * 100
        const y = yBot - (val / maxMl) * h
        const isMajor = val % 200 === 0
        return (
          <g key={val}>
            <line x1={x0} y1={y} x2={x0 + (isMajor ? 14 : 8)} y2={y} stroke="#1e293b" strokeWidth={isMajor ? 1.1 : 0.8} />
            {isMajor && (
              <text x={x0 + 17} y={y + 3} fontSize={7.5} fontWeight={700} fill="#334155">
                {val === 1000 ? '1 l' : `${val}`}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

function MoneyWrittenGrid({
  op,
  aCents,
  bCents,
  resCents,
  isSolution,
  isBW,
}: {
  op: '+' | '-'
  aCents: number
  bCents: number
  resCents: number
  isSolution: boolean
  isBW: boolean
}) {
  const split = (c: number) => {
    const e = Math.floor(c / 100)
    const ct = c % 100
    return [Math.floor(e / 10), e % 10, ',', Math.floor(ct / 10), ct % 10]
  }
  const r1 = split(aCents)
  const r2 = split(bCents)
  const res = split(resCents)
  const solColor = isBW ? 'text-slate-900 font-bold underline' : 'text-emerald-700 font-bold'
  const cell = 'w-6 h-6 border border-slate-400 text-center font-mono text-[12px] font-bold leading-none'

  return (
    <div className="flex justify-center">
      <table className="border-collapse bg-white">
        <tbody>
          <tr>
            <td className="w-5 h-6 border border-slate-300" />
            {r1.map((ch, i) => (
              <td key={`a-${i}`} className={`${cell} ${ch === ',' ? 'w-3.5 bg-slate-50' : ''}`}>
                {ch}
              </td>
            ))}
            <td className="w-5 h-6 border border-slate-300 text-center text-[11px] font-bold">€</td>
          </tr>
          <tr>
            <td className="w-5 h-6 border border-slate-300 text-center font-mono text-[12px] font-bold">
              {op === '+' ? '+' : '−'}
            </td>
            {r2.map((ch, i) => (
              <td key={`b-${i}`} className={`${cell} ${ch === ',' ? 'w-3.5 bg-slate-50' : ''}`}>
                {ch}
              </td>
            ))}
            <td className="w-5 h-6 border border-slate-300 text-center text-[11px] font-bold">€</td>
          </tr>
          <tr className="border-t-2 border-slate-900">
            <td className="w-5 h-6 border border-slate-400 text-center font-mono text-[11px] font-bold">=</td>
            {res.map((ch, i) => (
              <td key={`r-${i}`} className={`${cell} ${ch === ',' ? 'w-3.5 bg-slate-50' : ''}`}>
                {ch === ',' ? ',' : isSolution ? <span className={solColor}>{ch}</span> : '\u00A0'}
              </td>
            ))}
            <td className="w-5 h-6 border border-slate-400 text-center text-[11px] font-bold">€</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export function K3BatchCPlanBlock({ task, isSolution, colorMode = 'color' }: Props) {
  const items = task.items as K3BatchCItem[]
  const taskType = task.type || items[0]?.kind || 'laengen_umrechnen_einzeln_k3'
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

            {item.scaleSvg && (
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <ScaleDialSvg grams={item.scaleSvg.grams} maxGrams={item.scaleSvg.maxGrams} isBW={isBW} />
                {item.equation && (
                  <div className={`font-mono font-semibold ${textSz} text-slate-900`}>
                    {item.equation.left}{' '}
                    {isSolution ? <span className={solText}>{item.equation.answer}</span> : '________'}
                  </div>
                )}
              </div>
            )}

            {item.jugSvg && (
              <div className="flex items-center justify-center gap-3 flex-wrap">
                <MeasuringJugSvg ml={item.jugSvg.ml} maxMl={item.jugSvg.maxMl} isBW={isBW} />
                {item.equation && (
                  <div className={`font-mono font-semibold ${textSz} text-slate-900`}>
                    {item.equation.left}{' '}
                    {isSolution ? <span className={solText}>{item.equation.answer}</span> : '________'}
                  </div>
                )}
              </div>
            )}

            {item.equation && !item.scaleSvg && !item.jugSvg && (
              <div className={`font-mono font-semibold ${textSz} text-slate-900 text-center`}>
                {item.equation.left.includes('_____') ? (
                  isSolution ? (
                    <span>
                      {item.equation.left.split('_____')[0]}
                      <span className={solText}>{item.equation.answer.replace(/\s*(m|g|ml|cm|km|kg|l)$/i, '')}</span>
                      {item.equation.left.split('_____')[1]}
                    </span>
                  ) : (
                    item.equation.left
                  )
                ) : (
                  <>
                    {item.equation.left}{' '}
                    {isSolution ? <span className={solText}>{item.equation.answer}</span> : '________'}
                  </>
                )}
              </div>
            )}

            {item.timeSpan && (
              <div className={`flex items-center justify-center gap-2 font-mono ${textSz} text-slate-900 flex-wrap`}>
                <span className="px-1.5 py-0.5 rounded bg-slate-100 font-bold">{item.timeSpan.start}</span>
                <span className="text-slate-500">→</span>
                {item.timeSpan.hide === 'duration' ? (
                  <>
                    <span className="px-1.5 py-0.5 rounded bg-slate-100 font-bold">{item.timeSpan.end}</span>
                    <span>
                      = {isSolution ? <span className={solText}>{item.timeSpan.durationMin} min</span> : '_____ min'}
                    </span>
                  </>
                ) : (
                  <>
                    <span className={`${subSz} font-sans font-semibold text-slate-700`}>(+ {item.timeSpan.durationMin} min)</span>
                    <span>
                      → {isSolution ? <span className={solText}>{item.timeSpan.end}</span> : '________ Uhr'}
                    </span>
                  </>
                )}
              </div>
            )}

            {item.moneyGrid && (
              <MoneyWrittenGrid
                op={item.moneyGrid.op}
                aCents={item.moneyGrid.aCents}
                bCents={item.moneyGrid.bCents}
                resCents={item.moneyGrid.resCents}
                isSolution={isSolution}
                isBW={isBW}
              />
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
