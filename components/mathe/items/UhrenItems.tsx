'use client'
import { WochentagItemData } from '@/lib/generators/mathe/uhrzeitGenerator'
import { AnalogClockGrade2ItemData, ZeigerEinzeichnenGrade2ItemData, ZeitspannenGrade2ItemData } from '@/lib/generators/mathe/klasse2Generator'


// ═════════════════════════════════════════════════════════════════
// UHRZEIT-KOMPONENTEN (KLASSE 1: VOLLE STUNDEN)
// ═════════════════════════════════════════════════════════════════

export interface AnalogClockSVGProps {
  hour: number // 1 .. 12
  showHourHand?: boolean
  isHourHandSolution?: boolean
  colorMode?: 'color' | 'bw'
  size?: number
}


export function AnalogClockSVG({
  hour,
  showHourHand = true,
  isHourHandSolution = false,
  colorMode = 'color',
  size = 90,
}: AnalogClockSVGProps) {
  const isBw = colorMode === 'bw'
  const normalizedHour = ((hour - 1) % 12) + 1

  // 12 Stunden-Ticks und Zahlen
  const ticks = Array.from({ length: 12 }, (_, i) => {
    const num = i + 1
    const angleDeg = num * 30 - 90
    const angleRad = (angleDeg * Math.PI) / 180
    const x1 = 50 + 40 * Math.cos(angleRad)
    const y1 = 50 + 40 * Math.sin(angleRad)
    const x2 = 50 + 44 * Math.cos(angleRad)
    const y2 = 50 + 44 * Math.sin(angleRad)
    const tx = 50 + 33 * Math.cos(angleRad)
    const ty = 50 + 33 * Math.sin(angleRad)
    const isQuarter = num % 3 === 0

    return {
      num,
      x1,
      y1,
      x2,
      y2,
      tx,
      ty,
      isQuarter,
    }
  })

  // Stundenzeiger (kurz und kräftig: 22px)
  const hourAngleDeg = normalizedHour * 30 - 90
  const hourAngleRad = (hourAngleDeg * Math.PI) / 180
  const hx = 50 + 22 * Math.cos(hourAngleRad)
  const hy = 50 + 22 * Math.sin(hourAngleRad)

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      className="overflow-visible inline-block select-none flex-shrink-0"
    >
      {/* Äußerer Kreis */}
      <circle
        cx="50"
        cy="50"
        r="45"
        fill="white"
        stroke={isBw ? '#000000' : '#1e293b'}
        strokeWidth="2.5"
      />

      {/* 12 Ticks und Zahlen 1 bis 12 */}
      {ticks.map(({ num, x1, y1, x2, y2, tx, ty, isQuarter }) => (
        <g key={num}>
          <line
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={isBw ? '#000000' : '#334155'}
            strokeWidth={isQuarter ? '2.5' : '1.2'}
            strokeLinecap="round"
          />
          <text
            x={tx}
            y={ty}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize="8.5"
            fontWeight="bold"
            fill={isBw ? '#000000' : '#1e293b'}
            className="font-sans font-bold"
          >
            {num}
          </text>
        </g>
      ))}

      {/* Langer Minutenzeiger (zeigt IMMER strikt auf die 12 / y=14) */}
      <line
        x1="50"
        y1="50"
        x2="50"
        y2="14"
        stroke={isBw ? '#000000' : '#334155'}
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Kurzer Stundenzeiger (falls sichtbar) */}
      {showHourHand && (
        <line
          x1="50"
          y1="50"
          x2={hx}
          y2={hy}
          stroke={
            isHourHandSolution
              ? isBw
                ? '#000000'
                : '#2563eb'
              : isBw
              ? '#000000'
              : '#0f172a'
          }
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeDasharray={isHourHandSolution && isBw ? '3 1.5' : undefined}
        />
      )}

      {/* Mittelpunkt */}
      <circle
        cx="50"
        cy="50"
        r="3.5"
        fill={
          isHourHandSolution
            ? isBw
              ? '#000000'
              : '#2563eb'
            : isBw
            ? '#000000'
            : '#0f172a'
        }
      />
    </svg>
  )
}


// ── Parser & Komponenten für Sektion 1: Uhrzeit ablesen ────────
export interface UhrzeitAblesenData {
  prefix?: string
  hour: number
}


export function parseUhrzeitAblesenData(item: unknown, index = 0): UhrzeitAblesenData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null

  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    const hour = Number(obj.hour ?? obj.stunde ?? 0)
    const prefix = typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix
    if (hour >= 1 && hour <= 12) {
      return { prefix, hour }
    }
  }

  if (typeof item === 'string') {
    const trimmed = item.trim()
    const prefixMatch = trimmed.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const cleanStr = prefixMatch ? trimmed.slice(prefixMatch[0].length).trim() : trimmed

    const m = cleanStr.match(/(\d+)\s*uhr/i) || cleanStr.match(/(\d+)/)
    if (m) {
      const hour = parseInt(m[1], 10)
      if (hour >= 1 && hour <= 12) {
        return { prefix, hour }
      }
    }
  }

  return null
}


export function UhrzeitAblesenItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: UhrzeitAblesenData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { prefix, hour } = data
  const isBw = colorMode === 'bw'

  return (
    <div className="flex flex-col items-center justify-between py-1 px-1 break-inside-avoid">
      <div className="w-full flex items-center justify-between mb-0.5">
        {prefix && (
          <span className="font-semibold text-gray-500 text-xs font-mono select-none">
            {prefix}
          </span>
        )}
      </div>
      <div className="my-0.5">
        <AnalogClockSVG hour={hour} colorMode={colorMode} />
      </div>
      <div className="flex items-center gap-1.5 mt-1 text-sm font-medium text-gray-900 whitespace-nowrap">
        <span>Es ist</span>
        {isSolution ? (
          <span
            className={`inline-flex w-10 h-7 border-2 rounded print:border-black items-center justify-center font-mono font-bold text-sm select-none ${
              isBw
                ? 'border-black text-black bg-white'
                : 'border-slate-600 text-blue-700 bg-blue-50/60'
            }`}
          >
            {hour}
          </span>
        ) : (
          <span
            className={`inline-flex w-10 h-7 border-2 border-dashed rounded print:border-black items-center justify-center font-mono text-sm bg-white select-none ${
              isBw ? 'border-slate-600' : 'border-slate-400'
            }`}
          />
        )}
        <span>Uhr.</span>
      </div>
    </div>
  )
}


// ── Parser & Komponenten für Sektion 2: Zeiger einzeichnen ─────
export interface UhrzeitZeichnenData {
  prefix?: string
  hour: number
}


export function parseUhrzeitZeichnenData(item: unknown, index = 0): UhrzeitZeichnenData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null

  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    const hour = Number(obj.hour ?? obj.stunde ?? 0)
    const prefix = typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix
    if (hour >= 1 && hour <= 12) {
      return { prefix, hour }
    }
  }

  if (typeof item === 'string') {
    const trimmed = item.trim()
    const prefixMatch = trimmed.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const cleanStr = prefixMatch ? trimmed.slice(prefixMatch[0].length).trim() : trimmed

    const m = cleanStr.match(/(\d+)\s*uhr/i) || cleanStr.match(/(\d+)/)
    if (m) {
      const hour = parseInt(m[1], 10)
      if (hour >= 1 && hour <= 12) {
        return { prefix, hour }
      }
    }
  }

  return null
}


export function UhrzeitZeichnenItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: UhrzeitZeichnenData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { prefix, hour } = data

  return (
    <div className="flex flex-col items-center justify-between py-1 px-1 break-inside-avoid">
      <div className="w-full flex items-center justify-between mb-0.5">
        {prefix && (
          <span className="font-semibold text-gray-500 text-xs font-mono select-none">
            {prefix}
          </span>
        )}
      </div>
      <div className="my-0.5">
        <AnalogClockSVG
          hour={hour}
          showHourHand={isSolution}
          isHourHandSolution={isSolution}
          colorMode={colorMode}
        />
      </div>
      <span className="font-bold text-sm font-mono text-gray-900 mt-1 select-none">
        {hour} Uhr
      </span>
    </div>
  )
}


// ── Parser & Komponenten für Sektion 3: Rechnen mit Stunden ────
export interface UhrzeitRechnenData {
  prefix?: string
  startHour: number
  op: '+' | '-'
  diffHours: number
  resultHour: number
}


export function parseUhrzeitRechnenData(item: unknown, index = 0): UhrzeitRechnenData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null

  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    const startHour = Number(obj.startHour ?? obj.num1 ?? 0)
    const diffHours = Number(obj.diffHours ?? obj.num2 ?? 0)
    const op: '+' | '-' = obj.op === '-' ? '-' : '+'
    const resultHour = Number(obj.resultHour ?? (op === '+' ? startHour + diffHours : startHour - diffHours))
    const prefix = typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix

    if (startHour > 0 && diffHours > 0) {
      return { prefix, startHour, op, diffHours, resultHour }
    }
  }

  if (typeof item === 'string') {
    const trimmed = item.trim()
    const prefixMatch = trimmed.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const cleanStr = prefixMatch ? trimmed.slice(prefixMatch[0].length).trim() : trimmed

    // z.B. "4 Uhr + 3 Stunden = 7 Uhr" oder "4 Uhr + 3 Stunden = ____ Uhr"
    const m = cleanStr.match(/(\d+)\s*uhr\s*([\+\-])\s*(\d+)\s*stunden?\s*=\s*(\d+|_+|\[\s*\])?\s*uhr?/i)
    if (m) {
      const startHour = parseInt(m[1], 10)
      const op = m[2] as '+' | '-'
      const diffHours = parseInt(m[3], 10)
      const resultHour = m[4] && !m[4].includes('_') && !m[4].includes('[') ? parseInt(m[4], 10) : (op === '+' ? startHour + diffHours : startHour - diffHours)
      return { prefix, startHour, op, diffHours, resultHour }
    }
  }

  return null
}


export function UhrzeitRechnenItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: UhrzeitRechnenData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { prefix, startHour, op, diffHours, resultHour } = data
  const isBw = colorMode === 'bw'
  const stundenWord = diffHours === 1 ? 'Stunde' : 'Stunden'

  return (
    <div className="flex items-center gap-2 whitespace-nowrap py-1">
      {prefix && (
        <span className="font-semibold text-gray-500 text-sm min-w-[20px] flex-shrink-0 font-mono">
          {prefix}
        </span>
      )}
      <span className="font-mono text-base font-medium text-gray-900">
        {startHour} Uhr {op} {diffHours} {stundenWord} =
      </span>
      <div className="flex items-center flex-shrink-0">
        {isSolution ? (
          <span
            className={`inline-flex w-11 h-8 border-2 rounded print:border-black items-center justify-center font-mono font-bold text-base select-none ${
              isBw
                ? 'border-black text-black bg-white'
                : 'border-slate-600 text-blue-700 bg-blue-50/60'
            }`}
          >
            {resultHour}
          </span>
        ) : (
          <span
            className={`inline-flex w-11 h-8 border-2 border-dashed rounded print:border-black items-center justify-center font-mono text-base bg-white select-none ${
              isBw ? 'border-slate-600' : 'border-slate-400'
            }`}
          />
        )}
        <span className="font-mono text-base font-medium text-gray-900 ml-1.5">Uhr</span>
      </div>
    </div>
  )
}


// ── Wochentage (WochentageCard) ────────────────────────────────
export function parseWochentagItemData(
  item: unknown,
  index = 0
): WochentagItemData | null {
  const letters = ['a', 'b', 'c', 'd']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (typeof obj.gestern === 'string' && typeof obj.heute === 'string' && typeof obj.morgen === 'string') {
      return {
        prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
        givenType: (obj.givenType || 'heute') as 'heute' | 'gestern' | 'morgen',
        givenDay: String(obj.givenDay || obj.heute),
        gestern: String(obj.gestern),
        heute: String(obj.heute),
        morgen: String(obj.morgen),
      }
    }
  }
  return null
}


export function WochentageCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: WochentagItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, givenType, givenDay, gestern, heute, morgen } = data

  const renderSlot = (label: string, value: string, isGiven: boolean) => {
    return (
      <div className="flex-1 min-w-0 w-full flex flex-col items-center">
        <span className="text-[10px] text-gray-500 font-mono uppercase mb-0.5 font-semibold">{label}</span>
        <div
          className={`w-full py-1 px-2 rounded border-2 text-center font-bold text-xs select-none min-h-[28px] flex items-center justify-center ${
            isGiven
              ? 'border-slate-300 bg-slate-50 text-slate-800'
              : isSolution
                ? isBw
                  ? 'border-black text-black bg-white'
                  : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white text-transparent'
          }`}
        >
          {isGiven || isSolution ? value : ' '}
        </div>
      </div>
    )
  }

  return (
    <div className="py-1 px-1 space-y-1.5 w-full min-w-0 break-inside-avoid">
      <div className="flex items-center gap-2">
        <span className="font-bold text-gray-500 font-mono text-xs select-none min-w-[18px]">
          {prefix}
        </span>
        <span className="text-xs text-slate-700">
          {givenType === 'heute' && (
            <>Heute ist <span className="font-bold text-slate-900">{givenDay}</span>.</>
          )}
          {givenType === 'gestern' && (
            <>Gestern war <span className="font-bold text-slate-900">{givenDay}</span>.</>
          )}
          {givenType === 'morgen' && (
            <>Morgen ist <span className="font-bold text-slate-900">{givenDay}</span>.</>
          )}
        </span>
      </div>

      <div className="flex flex-row items-center justify-between gap-2 pt-0.5 w-full min-w-0">
        {renderSlot('Gestern', gestern, givenType === 'gestern')}
        <span className="text-slate-400 font-bold select-none text-sm self-center">→</span>
        {renderSlot('Heute', heute, givenType === 'heute')}
        <span className="text-slate-400 font-bold select-none text-sm self-center">→</span>
        {renderSlot('Morgen', morgen, givenType === 'morgen')}
      </div>
    </div>
  )
}


// ── 17. AnalogClockGrade2SVG & AnalogClockGrade2Card ────────────────
export function AnalogClockGrade2SVG({
  hours12,
  minutes,
  colorMode = 'color',
  showHands = true,
  size = 110,
}: {
  hours12: number
  minutes: number
  colorMode?: 'color' | 'bw'
  showHands?: boolean
  size?: number
}) {
  const isBw = colorMode === 'bw'
  const cx = size / 2
  const cy = size / 2
  const r = size / 2 - 6

  const minuteAngle = minutes * 6
  const hourAngle = (hours12 % 12 + minutes / 60) * 30

  const mRad = ((minuteAngle - 90) * Math.PI) / 180
  const hRad = ((hourAngle - 90) * Math.PI) / 180

  const minuteHandLen = r * 0.78
  const hourHandLen = r * 0.52

  const mx = cx + minuteHandLen * Math.cos(mRad)
  const my = cy + minuteHandLen * Math.sin(mRad)
  const hx = cx + hourHandLen * Math.cos(hRad)
  const hy = cy + hourHandLen * Math.sin(hRad)

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="select-none overflow-visible">
      <circle cx={cx} cy={cy} r={r} fill="#ffffff" stroke="#1e293b" strokeWidth="2.5" />

      {Array.from({ length: 60 }).map((_, i) => {
        const isHour = i % 5 === 0
        const rad = ((i * 6 - 90) * Math.PI) / 180
        const tickLen = isHour ? 6 : 3
        const x1 = cx + (r - tickLen) * Math.cos(rad)
        const y1 = cy + (r - tickLen) * Math.sin(rad)
        const x2 = cx + (r - 1) * Math.cos(rad)
        const y2 = cy + (r - 1) * Math.sin(rad)
        return (
          <line
            key={`tick-${i}`}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={isHour ? '#1e293b' : '#94a3b8'}
            strokeWidth={isHour ? 1.5 : 0.8}
          />
        )
      })}

      {Array.from({ length: 12 }).map((_, i) => {
        const h = i + 1
        const rad = ((h * 30 - 90) * Math.PI) / 180
        const textR = r - 13
        const tx = cx + textR * Math.cos(rad)
        const ty = cy + textR * Math.sin(rad) + 3.5
        return (
          <text
            key={`num-${h}`}
            x={tx}
            y={ty}
            textAnchor="middle"
            fontSize="9"
            fontFamily="monospace"
            fontWeight="bold"
            fill="#0f172a"
          >
            {h}
          </text>
        )
      })}

      {showHands && (
        <>
          <line
            x1={cx}
            y1={cy}
            x2={hx}
            y2={hy}
            stroke={isBw ? '#000000' : '#dc2626'}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <line
            x1={cx}
            y1={cy}
            x2={mx}
            y2={my}
            stroke={isBw ? '#000000' : '#2563eb'}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </>
      )}

      <circle cx={cx} cy={cy} r={3} fill="#0f172a" />
    </svg>
  )
}


export function parseAnalogClockGrade2ItemData(item: unknown, index = 0): AnalogClockGrade2ItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)']
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : letters[index] || `${index + 1})`,
    hours12: Number(obj.hours12 ?? 8),
    minutes: Number(obj.minutes ?? 15),
    morningTime: String(obj.morningTime || '08:15 Uhr'),
    afternoonTime: String(obj.afternoonTime || '20:15 Uhr'),
    textDescription: String(obj.textDescription || 'Viertel nach 8'),
  }
}


export function AnalogClockGrade2Card({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: AnalogClockGrade2ItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, hours12, minutes, morningTime, afternoonTime } = data

  const renderSlot = (val: string, minW = 'min-w-[70px]') => (
    <div
      className={`inline-flex px-1.5 h-7 rounded border-2 items-center justify-center font-bold text-xs font-mono align-middle ${minW} ${
        isSolution
          ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
          : 'border-slate-400 border-dashed bg-white text-transparent'
      }`}
    >
      {isSolution ? val : ''}
    </div>
  )

  return (
    <div className="py-1.5 space-y-1.5 flex flex-col items-center break-inside-avoid">
      <div className="w-full flex items-center gap-2">
        <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
          {prefix}
        </span>
        <span className="text-xs text-slate-600 font-medium">Uhrzeit ablesen (digital):</span>
      </div>

      <div className="py-1">
        <AnalogClockGrade2SVG hours12={hours12} minutes={minutes} colorMode={colorMode} showHands={true} size={96} />
      </div>

      <div className="w-full flex flex-wrap items-center justify-around gap-2 pt-0.5 font-mono text-xs sm:text-sm">
        <div className="flex items-center gap-1">
          <span className="text-[11px] font-sans text-slate-600 font-semibold">0–11 Uhr:</span>
          {renderSlot(morningTime)}
        </div>
        <div className="flex items-center gap-1">
          <span className="text-[11px] font-sans text-slate-600 font-semibold">12–23 Uhr:</span>
          {renderSlot(afternoonTime)}
        </div>
      </div>
    </div>
  )
}


export function deriveVerbalTime(hours12: number, minutes: number): string {
  const nextH = (hours12 % 12) + 1
  if (minutes === 0) return `${hours12} Uhr`
  if (minutes === 15) return `Viertel nach ${hours12}`
  if (minutes === 30) return `halb ${nextH}`
  if (minutes === 45) return `Viertel vor ${nextH}`
  if (minutes < 30) return `${minutes} nach ${hours12}`
  return `${60 - minutes} vor ${nextH}`
}


// ── 18. ZeigerEinzeichnenGrade2Card ────────────────────────────────
export function parseZeigerEinzeichnenGrade2ItemData(item: unknown, index = 0): ZeigerEinzeichnenGrade2ItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)']
  const hours12 = Number(obj.hours12 ?? 2)
  const minutes = Number(obj.minutes ?? 30)
  const verbalTime = String(obj.verbalTime || obj.textDescription || deriveVerbalTime(hours12, minutes))
  const digitalTime = String(obj.digitalTime || `${String(hours12).padStart(2, '0')}:${String(minutes).padStart(2, '0')} Uhr`)
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : letters[index] || `${index + 1})`,
    digitalTime,
    verbalTime,
    hours12,
    minutes,
  }
}


export function ZeigerEinzeichnenGrade2Card({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: ZeigerEinzeichnenGrade2ItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { prefix, digitalTime, verbalTime, hours12, minutes } = data

  return (
    <div className="py-1.5 space-y-1.5 flex flex-col items-center break-inside-avoid">
      <div className="w-full flex items-center gap-2">
        <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
          {prefix}
        </span>
        <span className="text-xs text-slate-600 font-medium">Zeichne die Zeiger ein:</span>
      </div>

      <div className="font-mono text-sm font-bold text-slate-800 px-2 py-0.5">
        {digitalTime} <span className="font-sans text-xs text-slate-500 font-normal">({verbalTime})</span>
      </div>

      <div className="py-1">
        <AnalogClockGrade2SVG
          hours12={hours12}
          minutes={minutes}
          colorMode={colorMode}
          showHands={isSolution}
          size={96}
        />
      </div>
    </div>
  )
}


// ── 19. ZeitspannenGrade2Card ───────────────────────────────────────
export function parseZeitspannenGrade2ItemData(item: unknown, index = 0): ZeitspannenGrade2ItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)']
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : letters[index] || `${index + 1})`,
    startTime: String(obj.startTime || '14:15 Uhr'),
    endTime: String(obj.endTime || '15:00 Uhr'),
    durationMinutes: Number(obj.durationMinutes ?? 45),
  }
}


export function ZeitspannenGrade2Card({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: ZeitspannenGrade2ItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, startTime, endTime, durationMinutes } = data

  return (
    <div className="py-1.5 space-y-1.5 font-mono text-xs sm:text-sm break-inside-avoid">
      <div className="flex items-center gap-2 font-sans text-xs text-slate-600">
        <span className="font-bold text-gray-500 font-mono text-sm min-w-[20px]">{prefix}</span>
        <span>Wie viel Zeit vergeht?</span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1.5 py-1">
        <span>Von <strong className="text-slate-900">{startTime}</strong> bis <strong className="text-slate-900">{endTime}</strong>:</span>
        <div className="inline-flex items-center gap-1.5 shrink-0">
          <div
            className={`inline-flex px-2 h-7 min-w-[60px] shrink-0 rounded border-2 items-center justify-center font-bold text-xs sm:text-sm ${
              isSolution
                ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white text-transparent'
            }`}
          >
            {isSolution ? durationMinutes : ''}
          </div>
          <span className="font-bold text-slate-800 shrink-0">min</span>
        </div>
      </div>
    </div>
  )
}
