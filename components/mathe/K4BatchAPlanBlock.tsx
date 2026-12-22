'use client'

import React from 'react'
import type { GeneratedTask } from '@/types/tools'
import { fmtDE, type K4BatchAItem } from '@/lib/generators/mathe/k4ArithmeticPlans'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'

interface Props {
  task: GeneratedTask
  isSolution: boolean
  colorMode?: 'color' | 'bw'
}

function Written5DigitGrid({
  op,
  a,
  b,
  result,
  isSolution,
  isBW,
}: {
  op: '+' | '-'
  a: number
  b: number
  result: number
  isSolution: boolean
  isBW: boolean
}) {
  const pad5 = (n: number) => String(n).padStart(5, ' ').split('')
  const r1 = pad5(a)
  const r2 = pad5(b)
  const res = pad5(result)
  const solCol = isBW ? 'text-slate-900 font-bold underline' : 'text-emerald-700 font-bold'
  const cell = 'w-6 h-6 border border-slate-400 text-center font-mono text-[12px] font-bold leading-none'

  return (
    <div className="flex justify-center">
      <table className="border-collapse bg-white">
        <thead>
          <tr className="bg-slate-50 text-slate-500">
            <th className="w-5 h-4 text-[8px] border border-slate-300"> </th>
            {['ZT', 'T', 'H', 'Z', 'E'].map(h => (
              <th key={h} className="w-6 h-4 text-[8px] border border-slate-300 font-semibold">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="w-5 h-6 border border-slate-300" />
            {r1.map((d, i) => (
              <td key={`a-${i}`} className={cell}>
                {d === ' ' ? '\u00A0' : d}
              </td>
            ))}
          </tr>
          <tr>
            <td className="w-5 h-6 border border-slate-300 text-center font-mono text-[12px] font-bold">
              {op === '+' ? '+' : '−'}
            </td>
            {r2.map((d, i) => (
              <td key={`b-${i}`} className={cell}>
                {d === ' ' ? '\u00A0' : d}
              </td>
            ))}
          </tr>
          <tr className="bg-slate-50/50">
            <td className="w-5 h-4 border border-slate-300 text-[8px] text-slate-400 text-center">Ü</td>
            {Array.from({ length: 5 }, (_, i) => (
              <td key={`u-${i}`} className="w-6 h-4 border border-slate-300" />
            ))}
          </tr>
          <tr className="border-t-2 border-slate-900">
            <td className="w-5 h-6 border border-slate-400 text-center font-mono text-[11px] font-bold">=</td>
            {res.map((d, i) => (
              <td key={`r-${i}`} className={cell}>
                {isSolution ? <span className={solCol}>{d === ' ' ? '' : d}</span> : '\u00A0'}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  )
}

function WrittenMultGrid({
  a,
  b,
  result,
  partials,
  isSolution,
  isBW,
}: {
  a: number
  b: number
  result: number
  partials: number[]
  isSolution: boolean
  isBW: boolean
}) {
  const solCol = isBW ? 'text-slate-900 font-bold underline' : 'text-emerald-700 font-bold'
  const header = `${a} · ${b}`
  const rowsCount = partials.length > 1 ? partials.length + 1 : 1

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="w-full max-w-[190px] border border-slate-400 rounded bg-white p-1.5 font-mono text-[12px]">
        <div className="border-b-2 border-slate-900 pb-0.5 text-center font-bold tracking-wider">{header}</div>
        {isSolution ? (
          <div className="pt-1 space-y-0.5 text-right pr-2">
            {partials.length > 1 &&
              partials.map((p, i) => (
                <div key={i} className="text-slate-700 text-[11px]">
                  {i === partials.length - 1 ? '+ ' : ''}
                  {fmtDE(p)}
                </div>
              ))}
            <div className={`${partials.length > 1 ? 'border-t border-slate-700 pt-0.5' : ''} ${solCol}`}>
              {fmtDE(result)}
            </div>
          </div>
        ) : (
          <div className="pt-1 space-y-1">
            {Array.from({ length: rowsCount }, (_, r) => (
              <div key={r} className="grid grid-cols-6 gap-0">
                {Array.from({ length: 6 }, (_, c) => (
                  <span key={c} className="h-5 border border-slate-300/80 block" />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function WrittenDivGrid({
  dividend,
  divisor,
  quotient,
  remainder,
  isSolution,
  isBW,
}: {
  dividend: number
  divisor: number
  quotient: number
  remainder: number
  isSolution: boolean
  isBW: boolean
}) {
  const solCol = isBW ? 'text-slate-900 font-bold underline' : 'text-emerald-700 font-bold'
  const resText = remainder > 0 ? `${quotient} R ${remainder}` : String(quotient)
  return (
    <div className="flex flex-col items-center">
      <div className="w-full max-w-[210px] border border-slate-400 rounded bg-white p-1.5 font-mono text-[12px]">
        <div className="font-bold text-slate-900 border-b border-slate-300 pb-0.5">
          {fmtDE(dividend)} : {divisor} = {isSolution ? <span className={solCol}>{resText}</span> : '______'}
        </div>
        {!isSolution && (
          <div className="pt-1 space-y-0.5">
            {Array.from({ length: 4 }, (_, r) => (
              <div key={r} className="grid grid-cols-7 gap-0">
                {Array.from({ length: 7 }, (_, c) => (
                  <span key={c} className="h-4 border border-slate-200 block" />
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export function K4BatchAPlanBlock({ task, isSolution, colorMode = 'color' }: Props) {
  const items = task.items as K4BatchAItem[]
  const taskType = task.type || items[0]?.kind || 'stellenwert_million'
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

            {item.placeTable && (
              <div className="space-y-1">
                <table className={`border-collapse ${subSz} text-center mx-auto`}>
                  <thead>
                    <tr className={isBW ? 'bg-slate-200' : 'bg-blue-50'}>
                      {['HT', 'ZT', 'T', 'H', 'Z', 'E'].map(h => (
                        <th key={h} className="border border-slate-400 px-1.5 py-0.5 font-bold">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      {item.placeTable.digits.map((d, i) => (
                        <td key={i} className="border border-slate-400 px-1.5 py-0.5 font-mono font-bold">
                          {item.placeTable!.hideTable ? (isSolution ? <span className={solText}>{d}</span> : '\u00A0') : d}
                        </td>
                      ))}
                    </tr>
                  </tbody>
                </table>
                <div className={`text-center font-mono font-semibold ${textSz} text-slate-900`}>
                  Zahl:{' '}
                  {item.placeTable.hideNumber ? (
                    isSolution ? (
                      <span className={solText}>{fmtDE(item.placeTable.number)}</span>
                    ) : (
                      '__________'
                    )
                  ) : (
                    fmtDE(item.placeTable.number)
                  )}
                </div>
              </div>
            )}

            {item.rounding && (
              <div className={`font-mono font-semibold ${textSz} text-slate-900 text-center`}>
                {fmtDE(item.rounding.value)} ≈{' '}
                {isSolution ? <span className={solText}>{fmtDE(item.rounding.rounded)}</span> : '_________'}
              </div>
            )}

            {item.compare && (
              <div className={`flex items-center justify-center gap-2 font-mono font-semibold ${textSz} text-slate-900 flex-wrap`}>
                <span>{item.compare.left}</span>
                <span className="inline-flex items-center justify-center w-6 h-6 rounded border border-slate-500 bg-slate-50">
                  {isSolution ? <span className={solText}>{item.compare.symbol}</span> : ''}
                </span>
                <span>{item.compare.right}</span>
              </div>
            )}

            {item.writtenAddSub && (
              <Written5DigitGrid
                op={item.writtenAddSub.op}
                a={item.writtenAddSub.a}
                b={item.writtenAddSub.b}
                result={item.writtenAddSub.result}
                isSolution={isSolution}
                isBW={isBW}
              />
            )}

            {item.estimate && (
              <div className={`space-y-1 font-mono ${textSz} text-slate-900 text-center`}>
                <div className="font-bold">
                  {fmtDE(item.estimate.a)} {item.estimate.op === '+' ? '+' : '−'} {fmtDE(item.estimate.b)}
                  {item.estimate.claimed !== undefined ? ` = ${fmtDE(item.estimate.claimed)} ?` : ''}
                </div>
                <div className={`${subSz} text-slate-700`}>
                  Ü:{' '}
                  {isSolution ? (
                    <span className={solText}>
                      {fmtDE(item.estimate.roundA)} {item.estimate.op === '+' ? '+' : '−'} {fmtDE(item.estimate.roundB)} ={' '}
                      {fmtDE(item.estimate.estimateVal)}
                    </span>
                  ) : (
                    `________ ${item.estimate.op === '+' ? '+' : '−'} ________ = ________`
                  )}
                </div>
              </div>
            )}

            {item.writtenMult && (
              <WrittenMultGrid
                a={item.writtenMult.a}
                b={item.writtenMult.b}
                result={item.writtenMult.result}
                partials={item.writtenMult.partials}
                isSolution={isSolution}
                isBW={isBW}
              />
            )}

            {item.writtenDiv && (
              <WrittenDivGrid
                dividend={item.writtenDiv.dividend}
                divisor={item.writtenDiv.divisor}
                quotient={item.writtenDiv.quotient}
                remainder={item.writtenDiv.remainder}
                isSolution={isSolution}
                isBW={isBW}
              />
            )}

            {item.drill && (
              <div className={`font-mono font-semibold ${textSz} text-slate-900 text-center`}>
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
