'use client'

import React from 'react'
import type { GeneratedTask } from '@/types/tools'
import type { K3BatchBItem, WrittenGridData } from '@/lib/generators/mathe/k3WrittenMultDivPlans'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'

interface Props {
  task: GeneratedTask
  isSolution: boolean
  colorMode?: 'color' | 'bw'
}

function WrittenCalcGrid({
  grid,
  isSolution,
  isBW,
}: {
  grid: WrittenGridData
  isSolution: boolean
  isBW: boolean
}) {
  const solColor = isBW ? 'text-slate-900 font-bold underline' : 'text-emerald-700 font-bold'
  const carryColor = isBW ? 'text-slate-700' : 'text-blue-700'
  const klecksBg = isBW ? 'bg-slate-200' : 'bg-amber-50'
  const cellCls = 'w-7 h-7 border border-slate-400 text-center font-mono text-[13px] font-bold leading-none align-middle'

  return (
    <div className="flex justify-center">
      <table className="border-collapse bg-white">
        <thead>
          <tr className={isBW ? 'bg-slate-100 text-slate-700' : 'bg-slate-50 text-slate-500'}>
            <th className="w-6 h-5 text-[9px] font-semibold border border-slate-300"> </th>
            <th className="w-7 h-5 text-[9px] font-semibold border border-slate-300">H</th>
            <th className="w-7 h-5 text-[9px] font-semibold border border-slate-300">Z</th>
            <th className="w-7 h-5 text-[9px] font-semibold border border-slate-300">E</th>
          </tr>
        </thead>
        <tbody>
          {grid.rows.map((row, rIdx) => (
            <tr key={`r-${rIdx}`}>
              <td className="w-6 h-7 border border-slate-300 text-center font-mono text-[13px] font-bold text-slate-700">
                {rIdx === grid.rows.length - 1 ? (grid.op === '+' ? '+' : '−') : ''}
              </td>
              {row.map((digit, cIdx) => {
                const isBlank = digit === null
                const solDigit = grid.solutionRows[rIdx]?.[cIdx]
                return (
                  <td key={`c-${cIdx}`} className={`${cellCls} ${isBlank ? klecksBg : ''}`}>
                    {isBlank ? (isSolution ? <span className={solColor}>{solDigit}</span> : '•') : digit}
                  </td>
                )
              })}
            </tr>
          ))}
          {/* Carry / Borrow row */}
          <tr className="bg-slate-50/60">
            <td className="w-6 h-5 border border-slate-300 text-[8px] text-slate-400 text-center">Ü</td>
            {grid.carryRow.map((cVal, cIdx) => (
              <td key={`carry-${cIdx}`} className="w-7 h-5 border border-slate-300 text-center font-mono text-[10px]">
                {isSolution && cVal ? <span className={carryColor}>{cVal}</span> : '\u00A0'}
              </td>
            ))}
          </tr>
          {/* Result row */}
          <tr className="border-t-2 border-slate-900">
            <td className="w-6 h-7 border border-slate-400 text-center font-mono text-[12px] font-bold">=</td>
            {grid.resultDigits.map((digit, cIdx) => {
              const isBlank = digit === null
              const solDigit = grid.solutionResult[cIdx]
              return (
                <td key={`res-${cIdx}`} className={`${cellCls} ${isBlank ? 'bg-white' : klecksBg}`}>
                  {isBlank ? (isSolution ? <span className={solColor}>{solDigit}</span> : '\u00A0') : digit}
                </td>
              )
            })}
          </tr>
        </tbody>
      </table>
    </div>
  )
}

export function K3BatchBPlanBlock({ task, isSolution, colorMode = 'color' }: Props) {
  const items = task.items as K3BatchBItem[]
  const taskType = task.type || items[0]?.kind || 'schriftlich_addition'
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

            {item.writtenGrid && (
              <WrittenCalcGrid grid={item.writtenGrid} isSolution={isSolution} isBW={isBW} />
            )}

            {item.estimate && (
              <div className={`space-y-1 font-mono ${textSz} text-slate-900`}>
                <div className="font-bold text-center">
                  {item.estimate.a} {item.estimate.op === '+' ? '+' : '−'} {item.estimate.b}
                  {item.estimate.claimed !== undefined ? ` = ${item.estimate.claimed} ?` : ''}
                </div>
                <div className={`${subSz} text-slate-700 text-center`}>
                  Ü:{' '}
                  {isSolution ? (
                    <span className={solText}>
                      {item.estimate.roundA} {item.estimate.op === '+' ? '+' : '−'} {item.estimate.roundB} = {item.estimate.estimateVal}
                    </span>
                  ) : (
                    '______ ' + (item.estimate.op === '+' ? '+' : '−') + ' ______ = ______'
                  )}
                </div>
              </div>
            )}

            {item.drill && (
              <div className={`font-mono ${textSz} text-slate-900`}>
                {item.drill.subLines ? (
                  <div className="grid grid-cols-2 gap-x-4 gap-y-0.5">
                    {item.drill.subLines.map((line, lIdx) => (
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
                        {item.drill.expr.replace('____', '')}
                        <span className={solText}>{item.drill.answer}</span>
                      </span>
                    ) : (
                      item.drill.expr
                    )}
                  </div>
                )}
              </div>
            )}

            {item.stepCalc && (
              <div className={`space-y-1 font-mono ${textSz}`}>
                <div className="font-bold text-slate-900">
                  {item.stepCalc.expr} = {isSolution ? <span className={solText}>{item.stepCalc.result}</span> : '______'}
                </div>
                <div className={`space-y-0.5 ${subSz} text-slate-700`}>
                  {item.stepCalc.steps.map((s, sIdx) => (
                    <div key={sIdx} className="border-b border-dotted border-slate-300 pb-0.5">
                      {isSolution ? <span className={solText}>{s}</span> : `${sIdx + 1}. ___________________________`}
                    </div>
                  ))}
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
