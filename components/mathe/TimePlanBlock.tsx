'use client'

import type { GeneratedTask } from '@/types/tools'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'
import { WEEKDAYS, type TimePlanItem } from '@/lib/generators/mathe/timePlans'
import { AnalogClockSVG } from './items/UhrenItems'

function TimeBox({
  value,
  isSolution,
  colorMode,
  width = 36,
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
      style={{ minWidth: width, height: 28 }}
      className={`inline-flex items-center justify-center rounded border-2 px-1.5 font-mono text-xs font-bold select-none ${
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

export function TimePlanBlock({
  task,
  isSolution = false,
  colorMode = 'color',
}: {
  task: GeneratedTask
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const items = task.items as TimePlanItem[]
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
            className="min-w-0 break-inside-avoid rounded-xl border border-slate-200 bg-white p-2 print:border-slate-400"
            data-demand-level={item.level}
            data-demand-variant={item.variant}
            data-math-measure-item={item.prefix}
          >
            {/* ── 1. Analoge Uhren ablesen ──────────────────────────── */}
            {item.variant === 'readClock' && item.hour !== undefined && (
              <div className="flex flex-col items-center gap-1.5">
                <strong className="self-start font-mono text-xs">{item.prefix}</strong>
                <AnalogClockSVG hour={item.hour} showHourHand colorMode={colorMode} size={86} />
                <div className="flex items-center gap-1 text-xs font-medium">
                  <TimeBox value={item.hour} isSolution={isSolution} colorMode={colorMode} width={34} />
                  <span>Uhr</span>
                </div>
              </div>
            )}

            {item.variant === 'clockShift' && item.hour !== undefined && item.resultHour !== undefined && (
              <div className="flex items-center gap-3">
                <AnalogClockSVG hour={item.hour} showHourHand colorMode={colorMode} size={84} />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-xs font-medium leading-snug">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-1 text-xs font-medium">
                    <span>Dann ist es:</span>
                    <TimeBox value={item.resultHour} isSolution={isSolution} colorMode={colorMode} width={34} />
                    <span>Uhr</span>
                  </div>
                  {isSolution && (
                    <p className={`text-[11px] leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                      {item.solution}
                    </p>
                  )}
                </div>
              </div>
            )}

            {item.variant === 'clockClaim' && item.hour !== undefined && item.resultHour !== undefined && (
              <div className="flex items-center gap-3">
                <AnalogClockSVG hour={item.hour} showHourHand colorMode={colorMode} size={84} />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-xs font-medium leading-snug">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-3 text-xs font-medium flex-wrap">
                    <span className="inline-flex items-center gap-1">
                      <span className="inline-flex w-4 h-4 border border-slate-600 items-center justify-center text-[10px]">
                        {' '}
                      </span>
                      Stimmt
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="inline-flex w-4 h-4 border border-slate-600 items-center justify-center text-[10px] font-bold">
                        {isSolution ? 'X' : ''}
                      </span>
                      Falsch
                    </span>
                    <span className="inline-flex items-center gap-1">
                      Richtig:
                      <TimeBox value={item.resultHour} isSolution={isSolution} colorMode={colorMode} width={32} />
                      Uhr
                    </span>
                  </div>
                  {isSolution && (
                    <p className={`text-[11px] leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                      {item.solution}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* ── 2. Stundenzeiger einzeichnen ──────────────────────── */}
            {item.variant === 'drawClock' && item.hour !== undefined && (
              <div className="flex flex-col items-center gap-1.5">
                <div className="w-full flex items-center justify-between text-xs">
                  <strong className="font-mono">{item.prefix}</strong>
                  <span className="font-bold text-slate-900">{item.prompt}</span>
                </div>
                <AnalogClockSVG
                  hour={item.hour}
                  showHourHand={isSolution}
                  isHourHandSolution={isSolution}
                  colorMode={colorMode}
                  size={86}
                />
              </div>
            )}

            {item.variant === 'drawDuration' && item.hour !== undefined && item.resultHour !== undefined && (
              <div className="flex items-center gap-3">
                <AnalogClockSVG
                  hour={item.hour}
                  showHourHand={isSolution}
                  isHourHandSolution={isSolution}
                  colorMode={colorMode}
                  size={84}
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-xs font-medium leading-snug">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-1 text-xs font-medium">
                    <span>Ende:</span>
                    <TimeBox value={item.resultHour} isSolution={isSolution} colorMode={colorMode} width={34} />
                    <span>Uhr</span>
                  </div>
                  {isSolution && (
                    <p className={`text-[11px] leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                      {item.solution}
                    </p>
                  )}
                </div>
              </div>
            )}

            {item.variant === 'ownDayTime' && item.hour !== undefined && (
              <div className="flex items-center gap-3">
                <AnalogClockSVG
                  hour={item.hour}
                  showHourHand={isSolution}
                  isHourHandSolution={isSolution}
                  colorMode={colorMode}
                  size={84}
                />
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="text-xs font-medium leading-snug">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-1 text-xs font-medium">
                    <span>Meine Zeit:</span>
                    <TimeBox value={item.exampleHour ?? item.hour} isSolution={isSolution} colorMode={colorMode} width={34} />
                    <span>Uhr</span>
                  </div>
                  {isSolution && (
                    <p className={`text-[11px] leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                      {item.solution}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* ── 3. Wochentage ─────────────────────────────────────── */}
            {item.variant === 'weekdayNeighbors' && item.yesterday && item.today && item.tomorrow && (
              <div className="space-y-1.5">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> Heute ist <strong>{item.today}</strong>.
                </p>
                <div className="grid grid-cols-3 gap-1.5 text-center text-[11px]">
                  <div className="space-y-1">
                    <span className="block text-slate-600">gestern</span>
                    <TimeBox value={item.yesterday} isSolution={isSolution} colorMode={colorMode} width={84} />
                  </div>
                  <div className="space-y-1">
                    <span className="block text-slate-600">heute</span>
                    <span className="inline-flex items-center justify-center rounded border border-slate-300 bg-slate-50 px-1.5 h-7 font-semibold text-xs text-slate-900 print:bg-white">
                      {item.today}
                    </span>
                  </div>
                  <div className="space-y-1">
                    <span className="block text-slate-600">morgen</span>
                    <TimeBox value={item.tomorrow} isSolution={isSolution} colorMode={colorMode} width={84} />
                  </div>
                </div>
              </div>
            )}

            {item.variant === 'weekdayJump' && item.targetDay && (
              <div className="space-y-2">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-1.5 text-xs">
                  <span>Antwort:</span>
                  <TimeBox value={item.targetDay} isSolution={isSolution} colorMode={colorMode} width={110} />
                </div>
                {isSolution && (
                  <p className={`text-[11px] leading-snug ${isBw ? 'text-black font-medium' : 'text-emerald-800'}`}>
                    {item.solution}
                  </p>
                )}
              </div>
            )}

            {item.variant === 'weekdayWeek' && item.missingIndices && (
              <div className="space-y-2">
                <p className="text-xs font-medium leading-snug">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="grid grid-cols-7 gap-1 text-center text-[11px]">
                  {WEEKDAYS.map((day, dIdx) => {
                    const isMissing = item.missingIndices!.includes(dIdx)
                    const isWeekend = dIdx >= 5
                    return (
                      <div
                        key={day}
                        className={`rounded-lg border p-1 flex flex-col items-center justify-center min-h-[38px] ${
                          isSolution && isWeekend
                            ? isBw
                              ? 'border-2 border-black bg-white'
                              : 'border-2 border-emerald-700 bg-emerald-50/70'
                            : 'border-slate-200 bg-slate-50/50 print:bg-white print:border-slate-400'
                        }`}
                      >
                        {isMissing ? (
                          <span
                            data-reasoning-blank="true"
                            aria-label={isSolution ? undefined : `Wochentag ${dIdx + 1}`}
                            className={`w-full inline-flex items-center justify-center rounded border border-dashed px-0.5 py-0.5 font-mono text-[10px] font-bold ${
                              isSolution
                                ? isBw
                                  ? 'border-black text-black'
                                  : 'border-emerald-700 text-emerald-800'
                                : 'border-slate-400 h-5'
                            }`}
                          >
                            {isSolution ? day : ''}
                          </span>
                        ) : (
                          <span className="font-semibold text-[11px] text-slate-900">{day}</span>
                        )}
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
          </div>
        )
      })}
    </div>
  )
}
