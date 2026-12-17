'use client'

import type { GeneratedTask } from '@/types/tools'
import type { Zr100OrientationPlanItem } from '@/lib/generators/mathe/zr100OrientationPlans'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'
import { DienesBlocksSVG, HundredDotFieldSVG } from './items/AnschauungItems'

function NumBox({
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

function MiniCross({
  item,
  isSolution,
  colorMode,
}: {
  item: Zr100OrientationPlanItem
  isSolution: boolean
  colorMode: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const show = (slot: 'center' | 'top' | 'bottom' | 'left' | 'right') => {
    if (item.variant === 'crossError') return true
    if (isSolution) return true
    return item.givenSlot === slot
  }
  const valOf = (slot: 'center' | 'top' | 'bottom' | 'left' | 'right') => {
    if (item.variant === 'crossError' && item.wrongSlot === slot) {
      return isSolution ? item.answerNumber : item.wrongValue
    }
    return item[slot]
  }
  const cell = (slot: 'center' | 'top' | 'bottom' | 'left' | 'right') => {
    const visible = show(slot)
    const isGiven = item.givenSlot === slot
    const isFixedErr = item.variant === 'crossError' && item.wrongSlot === slot && isSolution
    return (
      <div
        data-reasoning-blank={!visible ? 'true' : undefined}
        className={`flex h-8 w-10 items-center justify-center rounded border font-mono text-sm font-bold ${
          isFixedErr
            ? isBw
              ? 'border-2 border-slate-900 bg-slate-100 text-slate-900'
              : 'border-2 border-emerald-700 bg-emerald-50 text-emerald-800'
            : isGiven || (item.variant === 'crossError' && !isFixedErr)
            ? 'border-slate-500 bg-slate-50 text-slate-900'
            : isSolution
            ? isBw
              ? 'border-slate-700 bg-white text-slate-900'
              : 'border-emerald-600 bg-emerald-50/70 text-emerald-800'
            : 'border-dashed border-slate-500 bg-white text-transparent'
        }`}
      >
        {visible ? valOf(slot) : '00'}
      </div>
    )
  }

  return (
    <div className="inline-grid grid-cols-3 gap-1">
      <div />
      {cell('top')}
      <div />
      {cell('left')}
      {cell('center')}
      {cell('right')}
      <div />
      {cell('bottom')}
      <div />
    </div>
  )
}

export function Zr100OrientationPlanBlock({
  task,
  isSolution = false,
  colorMode = 'color',
}: {
  task: GeneratedTask
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const items = task.items as Zr100OrientationPlanItem[]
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
            {/* ── 1. Zahlenkreuz ─────────────────────────────────────── */}
            {(item.variant === 'crossCenter' || item.variant === 'crossEdge' || item.variant === 'crossError') && (
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-center gap-1 shrink-0">
                  <strong className="self-start font-mono text-xs">{item.prefix}</strong>
                  <MiniCross item={item} isSolution={isSolution} colorMode={colorMode} />
                </div>
                {item.prompt && (
                  <div className="min-w-0 flex-1 space-y-1.5">
                    <p className="text-xs font-medium leading-snug">{item.prompt}</p>
                    {item.variant === 'crossError' && item.answerNumber !== undefined && (
                      <div className="flex items-center gap-1.5 text-xs">
                        <span>Richtig:</span>
                        <NumBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} />
                      </div>
                    )}
                    {isSolution && (
                      <p className={`text-xs ${isBw ? 'text-slate-700' : 'text-emerald-800'}`}>{item.solution}</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* ── 2. Stellenwerträtsel ───────────────────────────────── */}
            {(item.variant === 'riddleDirect' || item.variant === 'riddleRelation') && item.answerNumber !== undefined && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-1.5 text-xs">
                  <span>Meine Zahl:</span>
                  <NumBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} width={44} />
                </div>
              </div>
            )}

            {item.variant === 'riddleAllSolutions' && item.answerList && (
              <div className="space-y-2">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex flex-wrap items-center gap-1.5">
                  {item.answerList.map((val, idx) => (
                    <NumBox key={idx} value={val} isSolution={isSolution} colorMode={colorMode} width={40} />
                  ))}
                </div>
              </div>
            )}

            {/* ── 3. Nachbarzehner ───────────────────────────────────── */}
            {item.variant === 'neighborTens' && item.num !== undefined && item.prevTen !== undefined && item.nextTen !== undefined && (
              <div className="flex items-center gap-2 flex-wrap">
                <strong className="font-mono text-xs">{item.prefix}</strong>
                <NumBox value={item.prevTen} isSolution={isSolution} colorMode={colorMode} />
                <span className="font-bold text-slate-500">&lt;</span>
                <span className="rounded border border-slate-300 bg-slate-50 px-2 py-0.5 font-mono text-sm font-bold">{item.num}</span>
                <span className="font-bold text-slate-500">&lt;</span>
                <NumBox value={item.nextTen} isSolution={isSolution} colorMode={colorMode} />
              </div>
            )}

            {item.variant === 'closerTen' && item.prevTen !== undefined && item.nextTen !== undefined && item.closerTenValue !== undefined && item.distanceToCloser !== undefined && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span>Näher bei:</span>
                  <NumBox value={item.closerTenValue} isSolution={isSolution} colorMode={colorMode} />
                  <span>Abstand:</span>
                  <NumBox value={item.distanceToCloser} isSolution={isSolution} colorMode={colorMode} width={30} />
                </div>
              </div>
            )}

            {item.variant === 'ownBetweenTens' && item.answerList && (
              <div className="space-y-2">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  {item.answerList.map((val, idx) => (
                    <NumBox key={idx} value={val} isSolution={isSolution} colorMode={colorMode} width={42} />
                  ))}
                </div>
                {isSolution && <p className={`text-xs ${isBw ? 'text-slate-700' : 'text-emerald-800'}`}>{item.solution}</p>}
              </div>
            )}

            {/* ── 4 & 5. Hunderterfeld (Zählen & Ergänzen bis 100) ──── */}
            {(item.variant === 'hundredFieldRead' ||
              item.variant === 'hundredFieldCompare' ||
              item.variant === 'hundredFieldClaim' ||
              item.variant === 'hundredFieldTo100' ||
              item.variant === 'hundredFieldStep100' ||
              item.variant === 'hundredFieldHalf') &&
              item.num !== undefined && (
                <div className="flex items-center gap-3">
                  <div className="shrink-0">
                    <div className="mb-1 font-mono text-xs font-bold">{item.prefix}</div>
                    <div style={{ width: 108, height: 108 }}>
                      <div style={{ transform: 'scale(0.74)', transformOrigin: 'top left' }}>
                        <HundredDotFieldSVG count={item.num} colorMode={colorMode} />
                      </div>
                    </div>
                  </div>
                  <div className="min-w-0 flex-1 space-y-1.5 text-xs">
                    <p className="font-medium leading-snug">{item.prompt}</p>
                    {item.variant === 'hundredFieldRead' && item.zehner !== undefined && item.einer !== undefined && (
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <NumBox value={item.zehner} isSolution={isSolution} colorMode={colorMode} width={28} />
                        <span>Z</span>
                        <NumBox value={item.einer} isSolution={isSolution} colorMode={colorMode} width={28} />
                        <span>E =</span>
                        <NumBox value={item.num} isSolution={isSolution} colorMode={colorMode} width={36} />
                      </div>
                    )}
                    {item.variant === 'hundredFieldCompare' && item.answerNumber !== undefined && item.answerNumber2 !== undefined && (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span>Zahl:</span>
                          <NumBox value={item.num} isSolution={isSolution} colorMode={colorMode} />
                        </div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span>+10:</span>
                          <NumBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} />
                          <span>−1:</span>
                          <NumBox value={item.answerNumber2} isSolution={isSolution} colorMode={colorMode} />
                        </div>
                      </div>
                    )}
                    {item.variant === 'hundredFieldClaim' && item.answerNumber !== undefined && (
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="inline-flex items-center gap-1">
                            <span className="inline-flex h-4 w-4 items-center justify-center border border-slate-500 text-[10px]" />
                            Stimmt
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <span className="inline-flex h-4 w-4 items-center justify-center border border-slate-500 text-[10px] font-bold">
                              {isSolution ? 'X' : ''}
                            </span>
                            Falsch
                          </span>
                          <span>Richtig:</span>
                          <NumBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} />
                        </div>
                        {isSolution && <p className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</p>}
                      </div>
                    )}
                    {item.variant === 'hundredFieldTo100' && item.answerNumber !== undefined && (
                      <div className="flex items-center gap-1.5 flex-wrap font-mono">
                        <span className="font-bold">{item.num}</span>
                        <span>+</span>
                        <NumBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} />
                        <span>= 100</span>
                      </div>
                    )}
                    {item.variant === 'hundredFieldStep100' &&
                      item.nextTen !== undefined &&
                      item.answerNumber !== undefined &&
                      item.answerNumber2 !== undefined &&
                      item.diff !== undefined && (
                        <div className="space-y-1 font-mono">
                          <div className="flex items-center gap-1 flex-wrap">
                            <span>{item.num} +</span>
                            <NumBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} width={28} />
                            <span>=</span>
                            <NumBox value={item.nextTen} isSolution={isSolution} colorMode={colorMode} width={34} />
                          </div>
                          <div className="flex items-center gap-1 flex-wrap">
                            <span>{item.nextTen} +</span>
                            <NumBox value={item.answerNumber2} isSolution={isSolution} colorMode={colorMode} width={34} />
                            <span>= 100 → gesamt:</span>
                            <NumBox value={item.diff} isSolution={isSolution} colorMode={colorMode} width={34} />
                          </div>
                        </div>
                      )}
                    {item.variant === 'hundredFieldHalf' && item.answerNumber !== undefined && (
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span>Antwort:</span>
                          <NumBox value={item.deltaText || ''} isSolution={isSolution} colorMode={colorMode} width={64} />
                          <span>Unterschied:</span>
                          <NumBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} width={34} />
                        </div>
                        {isSolution && <p className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</p>}
                      </div>
                    )}
                  </div>
                </div>
              )}

            {/* ── 6. Zehnerstangen & Einerwürfel ─────────────────────── */}
            {(item.variant === 'dienesRead' || item.variant === 'dienesAddTenOne') &&
              item.zehner !== undefined &&
              item.einer !== undefined &&
              item.num !== undefined && (
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <strong className="font-mono text-xs">{item.prefix}</strong>
                    {item.prompt && <span className="text-xs font-medium">{item.prompt}</span>}
                  </div>
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <DienesBlocksSVG zehner={item.zehner} einer={item.einer} colorMode={colorMode} />
                    {item.variant === 'dienesRead' ? (
                      <div className="flex items-center gap-1 text-xs">
                        <NumBox value={item.zehner} isSolution={isSolution} colorMode={colorMode} width={26} />
                        <span>Z</span>
                        <NumBox value={item.einer} isSolution={isSolution} colorMode={colorMode} width={26} />
                        <span>E =</span>
                        <NumBox value={item.num} isSolution={isSolution} colorMode={colorMode} width={36} />
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-xs">
                        <span>Neu:</span>
                        <NumBox value={item.answerNumber ?? 0} isSolution={isSolution} colorMode={colorMode} width={40} />
                      </div>
                    )}
                  </div>
                </div>
              )}

            {item.variant === 'dienesExchange' && item.answerNumber !== undefined && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2 text-xs">
                  <span>Zahl:</span>
                  <NumBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} width={44} />
                  {isSolution && <span className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</span>}
                </div>
              </div>
            )}

            {/* ── 7. Stellenwerttafel Z | E ──────────────────────────── */}
            {item.variant === 'placeTableRead' && item.num !== undefined && item.zehner !== undefined && item.einer !== undefined && (
              <div className="flex items-center gap-3 flex-wrap">
                <strong className="font-mono text-xs">{item.prefix}</strong>
                <table className="border-collapse text-center font-mono text-xs">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-400 px-2.5 py-0.5">Z</th>
                      <th className="border border-slate-400 px-2.5 py-0.5">E</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-slate-400 px-2.5 py-1 font-bold">{item.zehner}</td>
                      <td className="border border-slate-400 px-2.5 py-1 font-bold">{item.einer}</td>
                    </tr>
                  </tbody>
                </table>
                <div className="flex items-center gap-1 font-mono text-xs">
                  <NumBox value={item.zehner * 10} isSolution={isSolution} colorMode={colorMode} width={34} />
                  <span>+</span>
                  <NumBox value={item.einer} isSolution={isSolution} colorMode={colorMode} width={28} />
                  <span>=</span>
                  <NumBox value={item.num} isSolution={isSolution} colorMode={colorMode} width={36} />
                </div>
              </div>
            )}

            {item.variant === 'placeTableSwap' && item.swappedNum !== undefined && item.diff !== undefined && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span>Neu:</span>
                  <NumBox value={item.swappedNum} isSolution={isSolution} colorMode={colorMode} width={38} />
                  <span>Unterschied:</span>
                  <NumBox value={item.diff} isSolution={isSolution} colorMode={colorMode} width={38} />
                  {isSolution && <span className={isBw ? 'text-slate-700' : 'text-emerald-800'}>({item.deltaText})</span>}
                </div>
              </div>
            )}

            {item.variant === 'placeTableCoins' && item.answerList && (
              <div className="space-y-2">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {item.answerList.map((val, idx) => (
                    <NumBox key={idx} value={val} isSolution={isSolution} colorMode={colorMode} width={40} />
                  ))}
                </div>
              </div>
            )}

            {/* ── 8. Ergänzen zur 100 ────────────────────────────────── */}
            {item.variant === 'complement100' && item.num !== undefined && item.answerNumber !== undefined && (
              <div className="flex items-center gap-1.5 font-mono text-sm">
                <strong className="text-xs">{item.prefix}</strong>
                <span className="font-bold">{item.num}</span>
                <span>+</span>
                <NumBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} width={34} />
                <span>= 100</span>
              </div>
            )}

            {item.variant === 'complement100Steps' &&
              item.num !== undefined &&
              item.nextTen !== undefined &&
              item.answerNumber !== undefined &&
              item.answerNumber2 !== undefined &&
              item.diff !== undefined && (
                <div className="space-y-1.5 text-xs">
                  <p className="font-medium">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-1.5 flex-wrap font-mono">
                    <span>{item.num} +</span>
                    <NumBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} width={28} />
                    <span>= {item.nextTen}</span>
                    <span>→ +</span>
                    <NumBox value={item.answerNumber2} isSolution={isSolution} colorMode={colorMode} width={32} />
                    <span>= 100 | gesamt:</span>
                    <NumBox value={item.diff} isSolution={isSolution} colorMode={colorMode} width={34} />
                  </div>
                </div>
              )}

            {item.variant === 'complement100Error' && item.answerNumber !== undefined && (
              <div className="space-y-1.5 text-xs">
                <p className="font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1">
                    <span className="inline-flex h-4 w-4 items-center justify-center border border-slate-500 text-[10px]" />
                    Stimmt
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <span className="inline-flex h-4 w-4 items-center justify-center border border-slate-500 text-[10px] font-bold">
                      {isSolution ? 'X' : ''}
                    </span>
                    Falsch
                  </span>
                  <span>Richtig: {item.num} +</span>
                  <NumBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} width={34} />
                  <span>= 100</span>
                </div>
                {isSolution && <p className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</p>}
              </div>
            )}

            {/* ── 9. Nachbarzahlen im ZR 100 ─────────────────────────── */}
            {item.variant === 'neighbors100' && item.num !== undefined && item.prevNum !== undefined && item.nextNum !== undefined && (
              <div className="flex items-center gap-1.5 font-mono text-sm">
                <strong className="text-xs">{item.prefix}</strong>
                <NumBox value={item.prevNum} isSolution={isSolution} colorMode={colorMode} width={32} />
                <span className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-bold">{item.num}</span>
                <NumBox value={item.nextNum} isSolution={isSolution} colorMode={colorMode} width={32} />
              </div>
            )}

            {item.variant === 'neighborsJump10' &&
              item.prevNum !== undefined &&
              item.nextNum !== undefined &&
              item.top !== undefined &&
              item.bottom !== undefined && (
                <div className="space-y-1.5 text-xs">
                  <p className="font-medium">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-1.5 flex-wrap font-mono">
                    <span>−1:</span>
                    <NumBox value={item.prevNum} isSolution={isSolution} colorMode={colorMode} width={32} />
                    <span>+1:</span>
                    <NumBox value={item.nextNum} isSolution={isSolution} colorMode={colorMode} width={32} />
                    <span>−10:</span>
                    <NumBox value={item.top} isSolution={isSolution} colorMode={colorMode} width={32} />
                    <span>+10:</span>
                    <NumBox value={item.bottom} isSolution={isSolution} colorMode={colorMode} width={32} />
                  </div>
                </div>
              )}

            {item.variant === 'neighborsRiddle' && item.answerNumber !== undefined && item.answerNumber2 !== undefined && (
              <div className="space-y-1.5 text-xs">
                <p className="font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2 flex-wrap">
                  <span>Zahl:</span>
                  <NumBox value={item.answerNumber} isSolution={isSolution} colorMode={colorMode} width={36} />
                  <span>{item.deltaText}:</span>
                  <NumBox value={item.answerNumber2} isSolution={isSolution} colorMode={colorMode} width={36} />
                </div>
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
