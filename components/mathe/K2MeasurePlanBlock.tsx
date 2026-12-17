'use client'

import type { GeneratedTask } from '@/types/tools'
import type { K2MeasurePlanItem } from '@/lib/generators/mathe/k2MeasurePlans'
import { balancedDemandSpans } from '@/lib/mathTaskDemandPlan'

function MBox({
  value,
  isSolution,
  colorMode = 'color',
  width = 56,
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
      className={`inline-flex items-center justify-center rounded border px-1.5 font-mono text-xs font-bold ${
        isSolution
          ? isBw
            ? 'border-slate-800 bg-slate-100 text-slate-900'
            : 'border-emerald-700 bg-emerald-50 text-emerald-800'
          : 'border-dashed border-slate-500 bg-white text-transparent'
      }`}
    >
      {isSolution ? value : '000'}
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
      className={`inline-flex h-6 w-6 items-center justify-center rounded-full border-2 font-mono text-xs font-bold ${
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

/** Crisp Grade-2 analog clock supporting :00, :15, :30, :45 (empty or with hands). */
function K2ClockSVG({
  hour,
  minute,
  showHands,
  colorMode = 'color',
  size = 82,
}: {
  hour: number
  minute: number
  showHands: boolean
  colorMode?: 'color' | 'bw'
  size?: number
}) {
  const isBw = colorMode === 'bw'
  const cx = 50
  const cy = 50
  const r = 44
  const minuteAngle = (minute * 6 - 90) * (Math.PI / 180)
  const hourAngle = (((hour % 12) + minute / 60) * 30 - 90) * (Math.PI / 180)

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" className="shrink-0 select-none">
      <circle cx={cx} cy={cy} r={r} fill="white" stroke="#1e293b" strokeWidth="2.5" />
      {Array.from({ length: 12 }, (_, idx) => {
        const n = idx + 1
        const a = (n * 30 - 90) * (Math.PI / 180)
        const x1 = cx + Math.cos(a) * 38
        const y1 = cy + Math.sin(a) * 38
        const x2 = cx + Math.cos(a) * 42
        const y2 = cy + Math.sin(a) * 42
        const tx = cx + Math.cos(a) * 31
        const ty = cy + Math.sin(a) * 31 + 3
        return (
          <g key={n}>
            <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#334155" strokeWidth={n % 3 === 0 ? '2' : '1.2'} />
            <text x={tx} y={ty} textAnchor="middle" fontSize="9.5" fontWeight="700" fill="#0f172a">
              {n}
            </text>
          </g>
        )
      })}
      {showHands && (
        <>
          <line
            x1={cx}
            y1={cy}
            x2={cx + Math.cos(minuteAngle) * 31}
            y2={cy + Math.sin(minuteAngle) * 31}
            stroke={isBw ? '#111827' : '#2563eb'}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <line
            x1={cx}
            y1={cy}
            x2={cx + Math.cos(hourAngle) * 21}
            y2={cy + Math.sin(hourAngle) * 21}
            stroke="#0f172a"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </>
      )}
      <circle cx={cx} cy={cy} r="3" fill="#0f172a" />
    </svg>
  )
}

function TrueCmBar({ cm, label, colorMode }: { cm: number; label?: string; colorMode: 'color' | 'bw' }) {
  const isBw = colorMode === 'bw'
  return (
    <div className="flex items-center gap-2">
      {label && <span className="text-xs font-medium text-slate-600">{label}</span>}
      <div
        style={{ width: `${cm * 10}mm`, height: 10 }}
        className={`relative border-l-2 border-r-2 ${isBw ? 'border-black' : 'border-slate-800'}`}
      >
        <div
          className={`absolute left-0 right-0 top-1/2 -translate-y-1/2 ${isBw ? 'bg-black' : 'bg-blue-700'}`}
          style={{ height: 2.5 }}
        />
      </div>
    </div>
  )
}

export function K2MeasurePlanBlock({
  task,
  isSolution = false,
  colorMode = 'color',
}: {
  task: GeneratedTask
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const items = task.items as K2MeasurePlanItem[]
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
            {/* ── Geld & Längen Umrechnen / Addieren ─────────────────── */}
            {(item.variant === 'moneyCommaConvert' || item.variant === 'lengthConvert') &&
              item.leftText &&
              item.answerText && (
                <div className="flex items-center gap-1.5 font-mono text-xs flex-wrap">
                  <strong>{item.prefix}</strong>
                  <span className="font-bold">{item.leftText} =</span>
                  <MBox value={item.answerText} isSolution={isSolution} colorMode={colorMode} width={52} />
                </div>
              )}

            {(item.variant === 'moneyCommaAdd' || item.variant === 'lengthToMeter') && item.answerText && (
              <div className="space-y-1 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-1.5 flex-wrap font-mono">
                  {item.variant === 'moneyCommaAdd' ? (
                    <>
                      <span className="font-bold">{item.leftText} =</span>
                      <MBox value={item.answerText} isSolution={isSolution} colorMode={colorMode} width={60} />
                    </>
                  ) : (
                    <>
                      <span className="font-bold">{item.cmA} cm +</span>
                      <MBox value={item.answerText} isSolution={isSolution} colorMode={colorMode} width={52} />
                      <span className="font-bold">= 1 m</span>
                    </>
                  )}
                </div>
              </div>
            )}

            {(item.variant === 'moneyCommaError' || item.variant === 'lengthConvertError' || item.variant === 'lengthRulerError') &&
              item.answerText && (
                <div className="space-y-1 text-xs">
                  <p className="font-medium leading-snug">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span>Richtig:</span>
                    <MBox value={item.answerText} isSolution={isSolution} colorMode={colorMode} width={62} />
                    {isSolution && <span className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</span>}
                  </div>
                </div>
              )}

            {/* ── Rückgeld ───────────────────────────────────────────── */}
            {item.variant === 'moneyChangeSingle' && item.answerText && (
              <div className="space-y-1 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-1.5">
                  <span>Rückgeld:</span>
                  <MBox value={item.answerText} isSolution={isSolution} colorMode={colorMode} width={62} />
                </div>
              </div>
            )}

            {(item.variant === 'moneyChangeTwo' || item.variant === 'moneyEnough') &&
              item.answerText &&
              item.answerText2 && (
                <div className="space-y-1 text-xs">
                  <p className="font-medium leading-snug">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span>{item.variant === 'moneyChangeTwo' ? 'Gesamt:' : 'Reicht es?'}</span>
                    <MBox value={item.answerText} isSolution={isSolution} colorMode={colorMode} width={56} />
                    <span>{item.variant === 'moneyChangeTwo' ? 'Rückgeld:' : 'Unterschied:'}</span>
                    <MBox value={item.answerText2} isSolution={isSolution} colorMode={colorMode} width={58} />
                  </div>
                </div>
              )}

            {/* ── Vergleiche (< > =) & Ordnen ────────────────────────── */}
            {(item.variant === 'moneyCompareK2' || item.variant === 'lengthCompare') &&
              item.leftText &&
              item.rightText &&
              item.sign && (
                <div className="flex items-center justify-center gap-1.5 font-mono text-xs">
                  <strong className="mr-auto">{item.prefix}</strong>
                  <span className="font-bold">{item.leftText}</span>
                  <SignCircle sign={item.sign} isSolution={isSolution} colorMode={colorMode} />
                  <span className="font-bold">{item.rightText}</span>
                </div>
              )}

            {item.variant === 'moneyCompareSumK2' && item.leftText && item.rightText && item.sign && (
              <div className="space-y-1 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2 font-mono">
                  <span className="font-bold">{item.leftText}</span>
                  <SignCircle sign={item.sign} isSolution={isSolution} colorMode={colorMode} />
                  <span className="font-bold">{item.rightText}</span>
                </div>
              </div>
            )}

            {(item.variant === 'moneyOrderK2' || item.variant === 'lengthOrder') &&
              item.unorderedTexts &&
              item.orderedTexts && (
                <div className="space-y-1.5 text-xs">
                  <p className="font-medium">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-1.5 flex-wrap font-mono">
                    {item.unorderedTexts.map((t, i) => (
                      <span key={i} className="rounded border border-slate-300 bg-slate-50 px-1.5 py-0.5 font-bold">
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-1 flex-wrap font-mono">
                    {item.orderedTexts.map((t, i) => (
                      <span key={i} className="inline-flex items-center gap-1">
                        <MBox value={t} isSolution={isSolution} colorMode={colorMode} width={60} />
                        {i < item.orderedTexts!.length - 1 && <span>&lt;</span>}
                      </span>
                    ))}
                  </div>
                </div>
              )}

            {/* ── Längen messen & Einheit wählen ─────────────────────── */}
            {item.variant === 'lengthMeasureBar' && item.cmA !== undefined && item.answerText && (
              <div className="space-y-2 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <TrueCmBar cm={item.cmA} colorMode={colorMode} />
                  <div className="flex items-center gap-1">
                    <span>Länge:</span>
                    <MBox value={item.answerText} isSolution={isSolution} colorMode={colorMode} width={48} />
                  </div>
                </div>
              </div>
            )}

            {item.variant === 'lengthCompareBars' && item.cmA !== undefined && item.cmB !== undefined && item.answerText && (
              <div className="space-y-1.5 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="space-y-1.5">
                  <TrueCmBar cm={item.cmA} label="1:" colorMode={colorMode} />
                  <TrueCmBar cm={item.cmB} label="2:" colorMode={colorMode} />
                </div>
                <div className="flex items-center gap-1.5">
                  <span>Unterschied:</span>
                  <MBox value={item.answerText} isSolution={isSolution} colorMode={colorMode} width={48} />
                </div>
              </div>
            )}

            {item.variant === 'lengthUnitChoice' && item.unitOptions && item.answerText && (
              <div className="space-y-1.5 text-xs">
                <p className="font-medium">
                  <strong>{item.prefix}</strong> {item.prompt}
                </p>
                <div className="flex items-center gap-2">
                  {item.unitOptions.map(u => (
                    <span
                      key={u}
                      className={`rounded border px-2 py-0.5 font-mono font-bold ${
                        isSolution && u === item.answerText
                          ? isBw
                            ? 'border-2 border-slate-900 bg-slate-100'
                            : 'border-2 border-emerald-700 bg-emerald-50 text-emerald-800'
                          : 'border-slate-300 bg-slate-50'
                      }`}
                    >
                      {u}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* ── Uhrzeit Klasse 2 (:00, :15, :30, :45) ──────────────── */}
            {(item.variant === 'clockReadK2' || item.variant === 'clockDrawK2') &&
              item.hour !== undefined &&
              item.minute !== undefined &&
              item.answerText && (
                <div className="flex flex-col items-center gap-1">
                  <div className="flex w-full items-center justify-between text-xs font-bold">
                    <span className="font-mono">{item.prefix}</span>
                    {item.variant === 'clockDrawK2' && <span>{item.prompt}</span>}
                  </div>
                  <K2ClockSVG
                    hour={item.hour}
                    minute={item.minute}
                    showHands={item.variant === 'clockReadK2' || isSolution}
                    colorMode={colorMode}
                    size={80}
                  />
                  {item.variant === 'clockReadK2' && (
                    <div className="flex items-center gap-1 text-xs">
                      <MBox value={item.answerText} isSolution={isSolution} colorMode={colorMode} width={46} />
                      <span>Uhr</span>
                    </div>
                  )}
                </div>
              )}

            {(item.variant === 'clockDayNightK2' ||
              item.variant === 'clockHalfErrorK2' ||
              item.variant === 'clockDrawShiftK2' ||
              item.variant === 'clockMatchK2') &&
              item.hour !== undefined &&
              item.minute !== undefined &&
              item.answerText && (
                <div className="flex items-center gap-3 text-xs">
                  <K2ClockSVG
                    hour={item.hour}
                    minute={item.minute}
                    showHands={item.variant === 'clockDayNightK2' || item.variant === 'clockHalfErrorK2' || isSolution}
                    colorMode={colorMode}
                    size={78}
                  />
                  <div className="min-w-0 flex-1 space-y-1">
                    <p className="font-medium leading-snug">
                      <strong>{item.prefix}</strong> {item.prompt}
                    </p>
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <MBox value={item.answerText} isSolution={isSolution} colorMode={colorMode} width={48} />
                      {item.answerText2 && (
                        <>
                          <span>/</span>
                          <MBox value={item.answerText2} isSolution={isSolution} colorMode={colorMode} width={48} />
                        </>
                      )}
                      <span>Uhr</span>
                    </div>
                    {isSolution && item.variant === 'clockHalfErrorK2' && (
                      <p className={isBw ? 'text-slate-700' : 'text-emerald-800'}>{item.solution}</p>
                    )}
                  </div>
                </div>
              )}

            {/* ── Zeitspannen & Kalender ─────────────────────────────── */}
            {(item.variant === 'durationReadK2' ||
              item.variant === 'durationEndK2' ||
              item.variant === 'durationCompareK2' ||
              item.variant === 'calendarFact' ||
              item.variant === 'calendarJump' ||
              item.variant === 'calendarYearRule') &&
              item.answerText && (
                <div className="space-y-1 text-xs">
                  <p className="font-medium leading-snug">
                    <strong>{item.prefix}</strong> {item.prompt}
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span>Antwort:</span>
                    <MBox value={item.answerText} isSolution={isSolution} colorMode={colorMode} width={68} />
                    {item.answerText2 && (
                      <>
                        <span>Unterschied:</span>
                        <MBox value={item.answerText2} isSolution={isSolution} colorMode={colorMode} width={54} />
                      </>
                    )}
                  </div>
                </div>
              )}
          </div>
        )
      })}
    </div>
  )
}
