'use client'

import type { GeneratedTask } from '@/types/tools'
import type { Zr100SeqComparePlanItem } from '@/lib/generators/mathe/zr100SequencesComparePlans'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'

function Box({
  value,
  isSolution,
  colorMode = 'color',
  width = 36,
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
      style={{ minWidth: width, height: 26 }}
      className={`inline-flex items-center justify-center rounded border px-1.5 font-mono text-sm font-bold ${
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

function SignCircle({
  sign,
  isSolution,
  colorMode = 'color',
}: {
  sign: '<' | '>' | '='
  isSolution: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  return (
    <span
      data-reasoning-blank="true"
      className={`inline-flex h-7 w-7 items-center justify-center rounded-full border-2 font-mono text-sm font-bold ${
        isSolution
          ? isBw
            ? 'border-slate-800 bg-slate-100 text-slate-900'
            : 'border-emerald-700 bg-emerald-50 text-emerald-800'
          : 'border-slate-600 bg-white text-transparent'
      }`}
    >
      {isSolution ? sign : '='}
    </span>
  )
}

export function Zr100SequencesComparePlanBlock({
  task,
  isSolution = false,
  colorMode = 'color',
}: {
  task: GeneratedTask
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const items = task.items as Zr100SeqComparePlanItem[]
  const spans = balancedDemandSpans(task.type || items[0]?.cardType || '', items, task.rowDensity)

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
            {/* ── 1. Zahlenfolgen ──────────────────────────────────── */}
            {(item.variant === 'seqContinue' || item.variant === 'seqMiddleRule') && item.sequence && (
              <div className="space-y-1.5">
                {item.prompt && (
                  <p className="text-xs font-medium leading-snug">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                )}
                <div className="flex items-center gap-1.5 flex-wrap font-mono text-sm">
                  {!item.prompt && <strong className="text-xs">{item.prefix}</strong>}
                  {item.sequence.map((val, idx) => {
                    const isHidden = item.hiddenIndices?.includes(idx)
                    return (
                      <span key={idx} className="inline-flex items-center gap-1">
                        {isHidden ? (
                          <Box value={val} isSolution={isSolution} colorMode={colorMode} width={34} />
                        ) : (
                          <span className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-bold">{val}</span>
                        )}
                        {idx < item.sequence!.length - 1 && <span className="text-slate-400">,</span>}
                      </span>
                    )
                  })}
                </div>
                {item.variant === 'seqMiddleRule' && item.ruleText && (
                  <div className="flex items-center gap-1.5 text-xs">
                    <span>Regel:</span>
                    <Box value={item.ruleText} isSolution={isSolution} colorMode={colorMode} width={44} />
                  </div>
                )}
              </div>
            )}

            {item.variant === 'seqError' && item.sequence && item.correctValue !== undefined && item.ruleText && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-1.5 flex-wrap font-mono text-sm">
                  {item.sequence.map((val, idx) => {
                    const isWrong = idx === item.wrongIndex
                    return (
                      <span key={idx} className="inline-flex items-center gap-1">
                        <span
                          className={`rounded border px-1.5 py-0.5 font-bold ${
                            isWrong && isSolution
                              ? isBw
                                ? 'border-slate-900 bg-slate-200 line-through'
                                : 'border-rose-500 bg-rose-50 text-rose-700 line-through'
                              : 'border-slate-300 bg-slate-50'
                          }`}
                        >
                          {val}
                        </span>
                        {idx < item.sequence!.length - 1 && <span className="text-slate-400">,</span>}
                      </span>
                    )
                  })}
                </div>
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span>Richtige Zahl:</span>
                  <Box value={item.correctValue} isSolution={isSolution} colorMode={colorMode} width={36} />
                  <span>Regel:</span>
                  <Box value={item.ruleText} isSolution={isSolution} colorMode={colorMode} width={44} />
                </div>
              </div>
            )}

            {/* ── 2. Vergleiche (< > =) & Ordnen ───────────────────── */}
            {item.variant === 'compareNums100' && item.leftText && item.rightText && item.sign && (
              <div className="flex items-center justify-center gap-2 font-mono text-sm">
                <strong className="mr-auto text-xs">{item.prefix}</strong>
                <span className="font-bold">{item.leftText}</span>
                <SignCircle sign={item.sign} isSolution={isSolution} colorMode={colorMode} />
                <span className="font-bold">{item.rightText}</span>
              </div>
            )}

            {item.variant === 'compareExpr100' && item.leftText && item.rightText && item.sign && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2 font-mono text-sm">
                  <span className="font-bold">{item.leftText}</span>
                  <SignCircle sign={item.sign} isSolution={isSolution} colorMode={colorMode} />
                  <span className="font-bold">{item.rightText}</span>
                  {isSolution && (
                    <span className={`ml-1 text-xs ${isBw ? 'text-slate-700' : 'text-emerald-800'}`}>
                      ({item.leftValue} {item.sign} {item.rightValue})
                    </span>
                  )}
                </div>
              </div>
            )}

            {item.variant === 'orderNums100' && item.unorderedNums && item.orderedNums && (
              <div className="space-y-2">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2 flex-wrap font-mono text-xs">
                  <span className="text-slate-500">Zahlen:</span>
                  {item.unorderedNums.map((n, idx) => (
                    <span key={idx} className="rounded border border-slate-300 bg-slate-50 px-2 py-0.5 font-bold text-sm">
                      {n}
                    </span>
                  ))}
                </div>
                <div className="flex items-center gap-1.5 flex-wrap font-mono text-sm">
                  {item.orderedNums.map((n, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1.5">
                      <Box value={n} isSolution={isSolution} colorMode={colorMode} width={38} />
                      {idx < item.orderedNums!.length - 1 && <span className="font-bold text-slate-500">&lt;</span>}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
