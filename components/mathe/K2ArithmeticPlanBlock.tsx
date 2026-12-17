'use client'

import type { GeneratedTask } from '@/types/tools'
import type { K2ArithmeticPlanItem } from '@/lib/generators/mathe/k2ArithmeticPlans'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'
import { ZahlenmauerSVG } from './items/RechenformateItems'
import { useTaskGraphicStyle } from '../WorksheetGraphicStyle'

function AnsBox({
  value,
  isSolution,
  colorMode = 'color',
  width = 34,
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
      className={`inline-flex items-center justify-center rounded border px-1 font-mono text-sm font-bold ${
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

function DotArrayMiniSVG({
  rows,
  cols,
  splitAtRow,
  colorMode = 'color',
}: {
  rows: number
  cols: number
  splitAtRow?: number
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const gap = 12
  const pad = 7
  const w = pad * 2 + (cols - 1) * gap
  const h = pad * 2 + (rows - 1) * gap + (splitAtRow ? 6 : 0)
  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="shrink-0 select-none">
      {Array.from({ length: rows }, (_, r) =>
        Array.from({ length: cols }, (_, c) => {
          const cx = pad + c * gap
          const cy = pad + r * gap + (splitAtRow && r >= splitAtRow ? 6 : 0)
          const secondGroup = Boolean(splitAtRow && r >= splitAtRow)
          return (
            <circle
              key={`${r}-${c}`}
              cx={cx}
              cy={cy}
              r={3.8}
              fill={secondGroup ? (isBw ? '#ffffff' : '#f59e0b') : isBw ? '#111827' : '#2563eb'}
              stroke={isBw ? '#111827' : secondGroup ? '#b45309' : '#1d4ed8'}
              strokeWidth="1.2"
            />
          )
        })
      )}
      {splitAtRow && (
        <line
          x1={2}
          y1={pad + (splitAtRow - 1) * gap + gap / 2 + 3}
          x2={w - 2}
          y2={pad + (splitAtRow - 1) * gap + gap / 2 + 3}
          stroke="#64748b"
          strokeDasharray="3 2"
          strokeWidth="1.2"
        />
      )}
    </svg>
  )
}

export function K2ArithmeticPlanBlock({
  task,
  isSolution = false,
  colorMode = 'color',
}: {
  task: GeneratedTask
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const items = task.items as K2ArithmeticPlanItem[]
  const spans = balancedDemandSpans(task.type || items[0]?.cardType || '', items, task.rowDensity)
  const { style: wallStyle } = useTaskGraphicStyle('', 'zahlenmauern')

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
            className="min-w-0 break-inside-avoid rounded-xl border border-slate-200 bg-white p-2 print:border-slate-400"
            data-demand-level={item.level}
            data-demand-variant={item.variant}
            data-math-measure-item={item.prefix}
          >
            {/* ── Halbschriftliche Addition & Subtraktion ─────────────── */}
            {(item.variant === 'semiAddStep' || item.variant === 'semiSubStep') &&
              item.a !== undefined &&
              item.b !== undefined &&
              item.c !== undefined && (
                <div className="space-y-1 font-mono text-xs">
                  <div className="flex items-center gap-1.5 text-sm font-bold">
                    <span className="text-xs">{item.prefix}</span>
                    <span>
                      {item.a} {item.variant === 'semiAddStep' ? '+' : '−'} {item.b} =
                    </span>
                    <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} />
                  </div>
                  <div className="flex items-center gap-1 pl-4">
                    <span>
                      {item.step1A} {item.variant === 'semiAddStep' ? '+' : '−'} {item.step1B} =
                    </span>
                    <AnsBox value={item.step1Res ?? 0} isSolution={isSolution} colorMode={colorMode} width={30} />
                  </div>
                  <div className="flex items-center gap-1 pl-4">
                    <AnsBox value={item.step2A ?? 0} isSolution={isSolution} colorMode={colorMode} width={30} />
                    <span>
                      {item.variant === 'semiAddStep' ? '+' : '−'} {item.step2B} =
                    </span>
                    <AnsBox value={item.step2Res ?? 0} isSolution={isSolution} colorMode={colorMode} width={30} />
                  </div>
                </div>
              )}

            {item.variant === 'semiAddSplit' && item.a !== undefined && item.b !== undefined && item.c !== undefined && (
              <div className="space-y-1 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-1.5 font-mono text-sm font-bold">
                  <span>
                    {item.a} + {item.b} =
                  </span>
                  <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} />
                </div>
                <div className="flex items-center gap-2 flex-wrap font-mono">
                  <span>
                    {item.step1A} + {item.step1B} =
                  </span>
                  <AnsBox value={item.step1Res ?? 0} isSolution={isSolution} colorMode={colorMode} width={30} />
                  <span>
                    {item.step2A} + {item.step2B} =
                  </span>
                  <AnsBox value={item.step2Res ?? 0} isSolution={isSolution} colorMode={colorMode} width={30} />
                </div>
              </div>
            )}

            {item.variant === 'semiSubCheck' && item.a !== undefined && item.b !== undefined && item.c !== undefined && (
              <div className="space-y-1 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-1.5 flex-wrap font-mono">
                  <span className="font-bold">
                    {item.a} − {item.b} =
                  </span>
                  <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} />
                  <span>| Probe:</span>
                  <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={30} />
                  <span>+ {item.b} =</span>
                  <AnsBox value={item.a} isSolution={isSolution} colorMode={colorMode} width={30} />
                </div>
              </div>
            )}

            {(item.variant === 'semiAddError' || item.variant === 'semiSubError') &&
              item.a !== undefined &&
              item.b !== undefined &&
              item.c !== undefined && (
                <div className="space-y-1 text-xs">
                  <p className="font-medium">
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
                    <span className="font-mono">
                      Richtig: {item.a} {item.variant === 'semiAddError' ? '+' : '−'} {item.b} =
                    </span>
                    <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} />
                  </div>
                  {isSolution && <p className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</p>}
                </div>
              )}

            {/* ── Kopfrechnen ZR 100 ─────────────────────────────────── */}
            {item.variant === 'mental100' && item.a !== undefined && item.b !== undefined && item.c !== undefined && (
              <div className="flex items-center gap-1 font-mono text-sm">
                <strong className="text-xs">{item.prefix}</strong>
                <span className="font-bold">
                  {item.a} {item.op} {item.b} =
                </span>
                <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={32} />
              </div>
            )}

            {item.variant === 'mental100Gap' && item.a !== undefined && item.b !== undefined && item.c !== undefined && (
              <div className="flex items-center gap-1 font-mono text-sm">
                <strong className="text-xs">{item.prefix}</strong>
                <span className="font-bold">
                  {item.a} {item.op}
                </span>
                <AnsBox value={item.b} isSolution={isSolution} colorMode={colorMode} width={30} />
                <span className="font-bold">= {item.c}</span>
              </div>
            )}

            {item.variant === 'mental100Trick' && item.c !== undefined && (
              <div className="space-y-1 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2 flex-wrap font-mono">
                  <span>Rechenweg:</span>
                  <AnsBox value={item.trickText || ''} isSolution={isSolution} colorMode={colorMode} width={96} />
                  <span>=</span>
                  <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} />
                </div>
              </div>
            )}

            {/* ── Zahlenmauern ZR 100 ────────────────────────────────── */}
            {(item.variant === 'wall100Base' || item.variant === 'wall100Mixed' || item.variant === 'wall100Error') &&
              item.wallLayers &&
              item.wallMissing && (
                <div className="flex items-center gap-2.5">
                  <div className="flex flex-col items-center shrink-0">
                    <strong className="self-start font-mono text-xs">{item.prefix}</strong>
                    <div className="w-32 [&_svg]:h-auto [&_svg]:max-w-full">
                      <ZahlenmauerSVG
                        colorMode={colorMode}
                        graphicStyle={wallStyle}
                        isSolution={isSolution}
                        data={{ rows: 3, layers: item.wallLayers, missing: item.wallMissing }}
                      />
                    </div>
                  </div>
                  {item.prompt && (
                    <div className="min-w-0 flex-1 space-y-1 text-xs">
                      <p className="font-medium leading-snug">{item.prompt}</p>
                      {isSolution && <p className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</p>}
                    </div>
                  )}
                </div>
              )}

            {/* ── Einmaleins am Punktefeld ───────────────────────────── */}
            {(item.variant === 'dotArrayRead' || item.variant === 'dotArrayBoth' || item.variant === 'dotArraySplit') &&
              item.rows !== undefined &&
              item.cols !== undefined &&
              item.c !== undefined && (
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-start gap-1 shrink-0">
                    <strong className="font-mono text-xs">{item.prefix}</strong>
                    <DotArrayMiniSVG
                      rows={item.rows}
                      cols={item.cols}
                      splitAtRow={item.variant === 'dotArraySplit' ? item.splitA : undefined}
                      colorMode={colorMode}
                    />
                  </div>
                  <div className="min-w-0 flex-1 space-y-1 text-xs">
                    {item.prompt && <p className="font-medium leading-snug">{item.prompt}</p>}
                    <div className="flex items-center gap-1 flex-wrap font-mono">
                      <AnsBox value={item.rows} isSolution={isSolution} colorMode={colorMode} width={26} />
                      <span>·</span>
                      <AnsBox value={item.cols} isSolution={isSolution} colorMode={colorMode} width={26} />
                      <span>=</span>
                      <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={32} />
                    </div>
                    {item.variant === 'dotArrayBoth' && (
                      <div className="flex items-center gap-1 flex-wrap font-mono">
                        <AnsBox value={item.cols} isSolution={isSolution} colorMode={colorMode} width={26} />
                        <span>·</span>
                        <AnsBox value={item.rows} isSolution={isSolution} colorMode={colorMode} width={26} />
                        <span>=</span>
                        <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={32} />
                      </div>
                    )}
                    {item.variant === 'dotArraySplit' && item.splitA !== undefined && item.splitB !== undefined && (
                      <div className="flex items-center gap-1 flex-wrap font-mono">
                        <span>
                          {item.splitA}·{item.cols} + {item.splitB}·{item.cols} =
                        </span>
                        <AnsBox value={item.splitA * item.cols} isSolution={isSolution} colorMode={colorMode} width={28} />
                        <span>+</span>
                        <AnsBox value={item.splitB * item.cols} isSolution={isSolution} colorMode={colorMode} width={28} />
                        <span>=</span>
                        <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={32} />
                      </div>
                    )}
                  </div>
                </div>
              )}

            {/* ── Kleines 1×1, Quadratzahlen, Tauschaufgaben ─────────── */}
            {(item.variant === 'multDirect' || item.variant === 'squareDirect') &&
              item.a !== undefined &&
              item.b !== undefined &&
              item.c !== undefined && (
                <div className="flex items-center gap-1 font-mono text-sm">
                  <strong className="text-xs">{item.prefix}</strong>
                  <span className="font-bold">
                    {item.a} · {item.b} =
                  </span>
                  <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={32} />
                </div>
              )}

            {item.variant === 'multGap' && item.a !== undefined && item.b !== undefined && item.c !== undefined && (
              <div className="flex items-center gap-1 font-mono text-sm">
                <strong className="text-xs">{item.prefix}</strong>
                <AnsBox value={item.a} isSolution={isSolution} colorMode={colorMode} width={28} />
                <span className="font-bold">
                  · {item.b} = {item.c}
                </span>
              </div>
            )}

            {item.variant === 'multSameProduct' &&
              item.a !== undefined &&
              item.b !== undefined &&
              item.altA !== undefined &&
              item.altB !== undefined &&
              item.c !== undefined && (
                <div className="space-y-1 text-xs">
                  <p className="font-medium">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-2 flex-wrap font-mono">
                    <AnsBox value={`${item.a} · ${item.b}`} isSolution={isSolution} colorMode={colorMode} width={54} />
                    <span>= {item.c} und</span>
                    <AnsBox value={`${item.altA} · ${item.altB}`} isSolution={isSolution} colorMode={colorMode} width={54} />
                    <span>= {item.c}</span>
                  </div>
                </div>
              )}

            {(item.variant === 'coreDerive' || item.variant === 'coreTenMinus') &&
              item.a !== undefined &&
              item.b !== undefined &&
              item.c !== undefined && (
                <div className="space-y-1 text-xs">
                  <p className="font-medium">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-1.5 flex-wrap font-mono">
                    <span>
                      {item.step1A} · {item.step1B} =
                    </span>
                    <AnsBox value={item.step1Res ?? 0} isSolution={isSolution} colorMode={colorMode} width={30} />
                    <span>
                      → {item.a} · {item.b} =
                    </span>
                    <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={32} />
                  </div>
                </div>
              )}

            {item.variant === 'coreSplitExplain' &&
              item.b !== undefined &&
              item.c !== undefined &&
              item.splitA !== undefined &&
              item.splitB !== undefined && (
                <div className="space-y-1 text-xs">
                  <p className="font-medium">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-1 flex-wrap font-mono">
                    <span>
                      {item.splitA}·{item.b} =
                    </span>
                    <AnsBox value={item.splitA * item.b} isSolution={isSolution} colorMode={colorMode} width={28} />
                    <span>
                      , {item.splitB}·{item.b} =
                    </span>
                    <AnsBox value={item.splitB * item.b} isSolution={isSolution} colorMode={colorMode} width={28} />
                    <span>→ 7·{item.b} =</span>
                    <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={32} />
                  </div>
                </div>
              )}

            {item.variant === 'squareNeighbor' && item.a !== undefined && item.b !== undefined && item.c !== undefined && (
              <div className="space-y-1 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-1.5 flex-wrap font-mono">
                  <span>
                    {item.a} · {item.a} =
                  </span>
                  <AnsBox value={item.step1Res ?? 0} isSolution={isSolution} colorMode={colorMode} width={30} />
                  <span>
                    → {item.b} · {item.a} =
                  </span>
                  <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={32} />
                </div>
              </div>
            )}

            {item.variant === 'squareIntruder' && item.numberSet && item.intruder !== undefined && (
              <div className="space-y-1.5 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2 flex-wrap font-mono text-sm">
                  {item.numberSet.map(n => (
                    <span
                      key={n}
                      className={`rounded border px-2 py-0.5 font-bold ${
                        isSolution && n === item.intruder
                          ? isBw
                            ? 'border-slate-900 bg-slate-200 line-through'
                            : 'border-rose-500 bg-rose-50 text-rose-700 line-through'
                          : 'border-slate-300 bg-slate-50'
                      }`}
                    >
                      {n}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {item.variant === 'swapPair' && item.a !== undefined && item.b !== undefined && item.c !== undefined && (
              <div className="space-y-0.5 font-mono text-xs">
                <div className="flex items-center gap-1">
                  <strong>{item.prefix}</strong>
                  <span>
                    {item.a} · {item.b} =
                  </span>
                  <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={28} />
                </div>
                <div className="flex items-center gap-1 pl-4">
                  <span>
                    {item.b} · {item.a} =
                  </span>
                  <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={28} />
                </div>
              </div>
            )}

            {item.variant === 'swapComplete' && item.a !== undefined && item.b !== undefined && item.c !== undefined && (
              <div className="space-y-1 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-1.5 flex-wrap font-mono">
                  <span className="font-bold">
                    {item.a} · {item.b} =
                  </span>
                  <AnsBox value={`${item.b} · ${item.a}`} isSolution={isSolution} colorMode={colorMode} width={54} />
                  <span>=</span>
                  <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={32} />
                </div>
              </div>
            )}

            {item.variant === 'swapExplain' && (
              <div className="space-y-1 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                {isSolution ? (
                  <p className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</p>
                ) : (
                  <div className="h-6 border-b border-dashed border-slate-400" />
                )}
              </div>
            )}

            {/* ── Division, Division mit Rest & Aufgabenfamilien ─────── */}
            {item.variant === 'divDirect' && item.a !== undefined && item.b !== undefined && item.c !== undefined && (
              <div className="flex items-center gap-1 font-mono text-sm">
                <strong className="text-xs">{item.prefix}</strong>
                <span className="font-bold">
                  {item.a} : {item.b} =
                </span>
                <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={30} />
              </div>
            )}

            {item.variant === 'divGap' && item.a !== undefined && item.b !== undefined && item.c !== undefined && (
              <div className="flex items-center gap-1 font-mono text-sm">
                <strong className="text-xs">{item.prefix}</strong>
                <AnsBox value={item.a} isSolution={isSolution} colorMode={colorMode} width={30} />
                <span className="font-bold">
                  : {item.b} = {item.c}
                </span>
              </div>
            )}

            {item.variant === 'divError' && item.a !== undefined && item.b !== undefined && item.c !== undefined && (
              <div className="space-y-1 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-1.5 flex-wrap font-mono">
                  <span>
                    Richtig: {item.a} : {item.b} =
                  </span>
                  <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={30} />
                  <span>
                    (Probe: {item.c} · {item.b} = {item.a})
                  </span>
                </div>
              </div>
            )}

            {item.variant === 'divRestDirect' &&
              item.a !== undefined &&
              item.b !== undefined &&
              item.quotient !== undefined &&
              item.remainder !== undefined && (
                <div className="flex items-center gap-1 font-mono text-xs">
                  <strong>{item.prefix}</strong>
                  <span className="font-bold">
                    {item.a} : {item.b} =
                  </span>
                  <AnsBox value={item.quotient} isSolution={isSolution} colorMode={colorMode} width={24} />
                  <span>R</span>
                  <AnsBox value={item.remainder} isSolution={isSolution} colorMode={colorMode} width={24} />
                </div>
              )}

            {item.variant === 'divRestCheck' &&
              item.a !== undefined &&
              item.b !== undefined &&
              item.quotient !== undefined &&
              item.remainder !== undefined && (
                <div className="space-y-1 text-xs">
                  <p className="font-medium">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-1 flex-wrap font-mono">
                    <span className="font-bold">
                      {item.a} : {item.b} =
                    </span>
                    <AnsBox value={item.quotient} isSolution={isSolution} colorMode={colorMode} width={24} />
                    <span>R</span>
                    <AnsBox value={item.remainder} isSolution={isSolution} colorMode={colorMode} width={24} />
                    <span>| Probe:</span>
                    <AnsBox value={item.quotient} isSolution={isSolution} colorMode={colorMode} width={24} />
                    <span>· {item.b} +</span>
                    <AnsBox value={item.remainder} isSolution={isSolution} colorMode={colorMode} width={24} />
                    <span>= {item.a}</span>
                  </div>
                </div>
              )}

            {item.variant === 'divRestError' &&
              item.a !== undefined &&
              item.b !== undefined &&
              item.quotient !== undefined &&
              item.remainder !== undefined && (
                <div className="space-y-1 text-xs">
                  <p className="font-medium">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-1.5 flex-wrap font-mono">
                    <span>
                      Richtig: {item.a} : {item.b} =
                    </span>
                    <AnsBox value={item.quotient} isSolution={isSolution} colorMode={colorMode} width={26} />
                    <span>R</span>
                    <AnsBox value={item.remainder} isSolution={isSolution} colorMode={colorMode} width={26} />
                  </div>
                  {isSolution && <p className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</p>}
                </div>
              )}

            {(item.variant === 'familyComplete' || item.variant === 'familyFromTriple') &&
              item.a !== undefined &&
              item.b !== undefined &&
              item.c !== undefined && (
                <div className="space-y-1 text-xs">
                  <div className="flex items-center gap-2 flex-wrap">
                    <strong className="font-mono">{item.prefix}</strong>
                    {item.prompt ? (
                      <span className="font-medium">{item.prompt}</span>
                    ) : (
                      <span className="rounded border border-slate-300 bg-slate-50 px-2 py-0.5 font-mono font-bold">
                        {item.a} · {item.b} · {item.c}
                      </span>
                    )}
                  </div>
                  <div className="grid grid-cols-2 gap-1 font-mono">
                    <div className="flex items-center gap-1">
                      <span>{item.a} · {item.b} =</span>
                      <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={28} />
                    </div>
                    <div className="flex items-center gap-1">
                      <span>{item.b} · {item.a} =</span>
                      <AnsBox value={item.c} isSolution={isSolution} colorMode={colorMode} width={28} />
                    </div>
                    <div className="flex items-center gap-1">
                      <span>{item.c} : {item.a} =</span>
                      <AnsBox value={item.b} isSolution={isSolution} colorMode={colorMode} width={28} />
                    </div>
                    <div className="flex items-center gap-1">
                      <span>{item.c} : {item.b} =</span>
                      <AnsBox value={item.a} isSolution={isSolution} colorMode={colorMode} width={28} />
                    </div>
                  </div>
                </div>
              )}

            {item.variant === 'familySquareWhy' && item.a !== undefined && item.c !== undefined && (
              <div className="space-y-1 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2 flex-wrap font-mono">
                  <AnsBox value={`${item.a} · ${item.a} = ${item.c}`} isSolution={isSolution} colorMode={colorMode} width={80} />
                  <AnsBox value={`${item.c} : ${item.a} = ${item.a}`} isSolution={isSolution} colorMode={colorMode} width={80} />
                </div>
                {isSolution && <p className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</p>}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
