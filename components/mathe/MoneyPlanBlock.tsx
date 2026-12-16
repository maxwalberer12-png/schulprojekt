'use client'

import type { GeneratedTask } from '@/types/tools'
import { demandSpan } from '@/lib/mathTaskDemandPlan'
import type { MoneyPlanItem } from '@/lib/generators/mathe/moneyPlans'
import { MoneyPiece } from './items/GeldItems'

function MoneyBox({
  value,
  isSolution,
  colorMode,
  width = 40,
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
      style={{ minWidth: width, height: 30 }}
      className={`inline-flex items-center justify-center rounded border-2 px-1.5 font-mono text-sm font-bold select-none ${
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

function CompareCircle({
  operator,
  isSolution,
  colorMode,
}: {
  operator: '<' | '>' | '='
  isSolution: boolean
  colorMode: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  return (
    <span
      data-reasoning-blank="true"
      aria-label={isSolution ? undefined : 'Vergleichszeichen'}
      className={`inline-flex w-8 h-8 rounded-full border-2 items-center justify-center font-mono text-base font-bold shrink-0 select-none ${
        isSolution
          ? isBw
            ? 'border-black bg-white text-black'
            : 'border-emerald-700 bg-emerald-50/70 text-emerald-800'
          : isBw
            ? 'border-slate-700 bg-white'
            : 'border-slate-400 bg-white'
      }`}
    >
      {isSolution ? operator : ''}
    </span>
  )
}

function WritingLines({ height }: { height: number }) {
  const lineCount = Math.max(1, Math.round(height / 30))
  return (
    <div aria-label="Platz zum Rechnen oder Schreiben" className="w-full space-y-6 pt-3">
      {Array.from({ length: lineCount }, (_, idx) => (
        <div key={idx} className="w-full border-b border-dashed border-slate-400" />
      ))}
    </div>
  )
}

export function MoneyPlanBlock({
  task,
  isSolution = false,
  colorMode = 'color',
}: {
  task: GeneratedTask
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const items = task.items as MoneyPlanItem[]

  return (
    <div
      className="gap-x-4 gap-y-2 text-sm text-slate-900"
      style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}
    >
      {items.map((item, index) => {
        const span = demandSpan(task.type || item.cardType, item)
        return (
          <div
            key={`${item.prefix}-${index}`}
            style={{ gridColumn: `span ${span}` }}
            className="min-w-0 break-inside-avoid rounded-xl border border-slate-200 bg-white p-2.5 print:border-slate-400"
            data-demand-level={item.level}
            data-demand-variant={item.variant}
            data-math-measure-item={item.prefix}
          >
            {/* ── 1. Münzen & Scheine zählen ────────────────────────── */}
            {item.variant === 'countPieces' && item.denominations && item.total !== undefined && (
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2 flex-wrap">
                  <strong className="font-mono text-xs">{item.prefix}</strong>
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {item.denominations.map((val, dIdx) => (
                      <MoneyPiece key={dIdx} value={val} unit={item.unit} colorMode={colorMode} />
                    ))}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="font-bold text-slate-600">=</span>
                  <MoneyBox value={item.total} isSolution={isSolution} colorMode={colorMode} />
                  <span className="font-mono font-bold text-sm">{item.unit}</span>
                </div>
              </div>
            )}

            {item.variant === 'payExact' && item.trayPieces && item.selectedIndices && (
              <div className="space-y-2">
                <p className="text-sm leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2.5 flex-wrap rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 print:bg-white print:border-slate-400">
                  {item.trayPieces.map((val, pIdx) => {
                    const selected = isSolution && item.selectedIndices!.includes(pIdx)
                    return (
                      <div
                        key={pIdx}
                        className={`rounded-lg p-1 ${
                          selected
                            ? isBw
                              ? 'ring-2 ring-black bg-white'
                              : 'ring-2 ring-emerald-700 bg-emerald-50/80'
                            : ''
                        }`}
                      >
                        <MoneyPiece value={val} unit={item.unit} colorMode={colorMode} />
                      </div>
                    )
                  })}
                </div>
                {isSolution && (
                  <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                )}
              </div>
            )}

            {item.variant === 'twoWays' && item.exampleWay1 && item.exampleWay2 && (
              <div className="space-y-2">
                <p className="text-sm leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    { label: 'Legung 1:', pieces: item.exampleWay1 },
                    { label: 'Legung 2:', pieces: item.exampleWay2 },
                  ].map(box => (
                    <div
                      key={box.label}
                      className="rounded-lg border border-dashed border-slate-400 bg-white p-2 min-h-[58px]"
                    >
                      <span className="block text-[11px] font-semibold text-slate-600 mb-1">{box.label}</span>
                      {isSolution && (
                        <div className="flex items-center gap-1.5 flex-wrap">
                          {box.pieces.map((val, idx) => (
                            <MoneyPiece key={idx} value={val} unit={item.unit} colorMode={colorMode} />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                {isSolution ? (
                  <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                ) : (
                  <WritingLines height={item.space} />
                )}
              </div>
            )}

            {/* ── 2. Rechnen mit Geld ───────────────────────────────── */}
            {item.variant === 'moneyCalc' && item.num1 !== undefined && item.num2 !== undefined && item.result !== undefined && (
              <div className="flex items-center gap-2 flex-wrap font-mono text-sm">
                <strong className="text-xs">{item.prefix}</strong>
                <span>
                  {item.num1} {item.unit} {item.op} {item.num2} {item.unit} =
                </span>
                <MoneyBox value={item.result} isSolution={isSolution} colorMode={colorMode} />
                <span className="font-bold">{item.unit}</span>
              </div>
            )}

            {item.variant === 'makeChange' && item.paidPieces && item.change !== undefined && (
              <div className="space-y-2">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    {item.paidPieces.map((val, idx) => (
                      <MoneyPiece key={idx} value={val} unit={item.unit} colorMode={colorMode} />
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs shrink-0">
                    <span className="font-medium">Rückgeld:</span>
                    <MoneyBox value={item.change} isSolution={isSolution} colorMode={colorMode} />
                    <span className="font-mono font-bold">{item.unit}</span>
                  </div>
                </div>
                {isSolution && (
                  <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                )}
              </div>
            )}

            {item.variant === 'budgetShop' && item.shopItems && (
              <div className="space-y-2">
                <p className="text-sm leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="grid grid-cols-4 gap-2">
                  {item.shopItems.map(thing => (
                    <div
                      key={thing.name}
                      className="rounded-lg border border-slate-200 bg-slate-50/70 px-2 py-1.5 text-center print:bg-white print:border-slate-400"
                    >
                      <div className="text-xs font-semibold text-slate-900">{thing.name}</div>
                      <div className="font-mono text-xs font-bold text-slate-700 mt-0.5">
                        {thing.price} {item.unit}
                      </div>
                    </div>
                  ))}
                </div>
                {isSolution ? (
                  <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                ) : (
                  <WritingLines height={item.space} />
                )}
              </div>
            )}

            {/* ── 3. Geldbeträge vergleichen ────────────────────────── */}
            {item.variant === 'compareAmounts' && item.operator && (
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <strong className="font-mono text-xs">{item.prefix}</strong>
                <div className="flex-1 flex items-center justify-center gap-2.5 flex-wrap">
                  {item.leftPieces ? (
                    <div className="flex items-center gap-1 flex-wrap">
                      {item.leftPieces.map((val, idx) => (
                        <MoneyPiece key={idx} value={val} unit={item.unit} colorMode={colorMode} />
                      ))}
                    </div>
                  ) : (
                    <span className="font-mono font-semibold text-sm">{item.leftText}</span>
                  )}
                  <CompareCircle operator={item.operator} isSolution={isSolution} colorMode={colorMode} />
                  {item.rightPieces ? (
                    <div className="flex items-center gap-1 flex-wrap">
                      {item.rightPieces.map((val, idx) => (
                        <MoneyPiece key={idx} value={val} unit={item.unit} colorMode={colorMode} />
                      ))}
                    </div>
                  ) : (
                    <span className="font-mono font-semibold text-sm">{item.rightText}</span>
                  )}
                </div>
              </div>
            )}

            {item.variant === 'whoHasMore' && item.leftPieces && item.rightPieces && item.leftVal !== undefined && item.rightVal !== undefined && (
              <div className="space-y-2">
                <p className="text-sm leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { key: 'A' as const, label: 'Kind A', pieces: item.leftPieces, val: item.leftVal },
                    { key: 'B' as const, label: 'Kind B', pieces: item.rightPieces, val: item.rightVal },
                  ].map(side => (
                    <div
                      key={side.key}
                      className="rounded-lg border border-slate-200 bg-slate-50/50 p-2 space-y-1.5 print:bg-white print:border-slate-400"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>{side.label}</span>
                        <span className="inline-flex items-center gap-1">
                          <MoneyBox value={side.val} isSolution={isSolution} colorMode={colorMode} width={34} />
                          <span className="font-mono">{item.unit}</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap">
                        {side.pieces.map((val, idx) => (
                          <MoneyPiece key={idx} value={val} unit={item.unit} colorMode={colorMode} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-4 flex-wrap text-xs font-medium pt-0.5">
                  {(['A', 'B', 'gleich'] as const).map(choice => (
                    <span key={choice} className="inline-flex items-center gap-1.5">
                      <span className="inline-flex w-4 h-4 border border-slate-600 items-center justify-center text-[10px] font-bold">
                        {isSolution && item.winner === choice ? 'X' : ''}
                      </span>
                      {choice === 'gleich' ? 'Beide haben gleich viel' : `Kind ${choice} hat mehr`}
                    </span>
                  ))}
                </div>
                {isSolution && (
                  <p className={`text-xs leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                )}
              </div>
            )}

            {item.variant === 'orderPouches' && item.pouches && item.orderedTotals && (
              <div className="space-y-2">
                <p className="text-sm leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {item.pouches.map(pouch => (
                    <div
                      key={pouch.label}
                      className="rounded-lg border border-slate-200 bg-slate-50/50 p-2 space-y-1.5 print:bg-white print:border-slate-400"
                    >
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span>{pouch.label}</span>
                        <span className="inline-flex items-center gap-1">
                          <MoneyBox value={pouch.total} isSolution={isSolution} colorMode={colorMode} width={32} />
                          <span className="font-mono">{item.unit}</span>
                        </span>
                      </div>
                      <div className="flex items-center gap-1 flex-wrap">
                        {pouch.pieces.map((val, idx) => (
                          <MoneyPiece key={idx} value={val} unit={item.unit} colorMode={colorMode} />
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center gap-2 flex-wrap text-xs font-medium pt-0.5">
                  <span>Geordnet:</span>
                  {item.orderedTotals.map((total, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1.5">
                      {idx > 0 && <span className="font-bold text-slate-600">&lt;</span>}
                      <MoneyBox value={total} isSolution={isSolution} colorMode={colorMode} width={36} />
                      <span className="font-mono font-bold">{item.unit}</span>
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
