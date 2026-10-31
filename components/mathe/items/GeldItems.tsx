'use client'
import { decomposeGeldAmount } from '@/lib/generators/mathe/geldGenerator'
import { GeldKlasse2ItemData, GeldRueckgeldItemData } from '@/lib/generators/mathe/klasse2Generator'


// ── Größen: Euro und Cent (Klasse 1) Komponenten ──
export interface GeldZaehlenData {
  prefix?: string
  unit: '€' | 'ct'
  total: number
  denominations: number[]
}


export function parseGeldZaehlenData(item: unknown, index = 0): GeldZaehlenData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null

  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    const total = Number(obj.total ?? obj.betrag ?? obj.ziel ?? obj.summe ?? 0)
    const unit: '€' | 'ct' = obj.unit === 'ct' || obj.einheit === 'ct' ? 'ct' : '€'
    const prefix = typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix

    let denominations: number[] = []
    if (Array.isArray(obj.denominations)) {
      denominations = obj.denominations.map(Number).filter((n) => n > 0)
    } else if (Array.isArray(obj.muenzen)) {
      denominations = obj.muenzen.map(Number).filter((n) => n > 0)
    }

    if (total > 0 && denominations.length === 0) {
      denominations = decomposeGeldAmount(total, unit)
    }

    if (total > 0 && denominations.length > 0) {
      return { prefix, unit, total, denominations }
    }
  }

  if (typeof item === 'string') {
    const trimmed = item.trim()
    const prefixMatch = trimmed.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const cleanStr = prefixMatch ? trimmed.slice(prefixMatch[0].length).trim() : trimmed

    if (cleanStr.startsWith('{')) {
      try {
        const parsed = JSON.parse(cleanStr)
        const res = parseGeldZaehlenData(parsed, index)
        if (res) return { ...res, prefix }
      } catch {}
    }

    const unit: '€' | 'ct' = cleanStr.includes('ct') ? 'ct' : '€'
    const parts = cleanStr.split('=')
    if (parts.length >= 2) {
      const left = parts[0]
      const right = parts[1]
      const rightNumMatch = right.match(/(\d+)/)
      const rawNums = left.match(/\d+/g) || []
      const numMatches = rawNums.map((n) => parseInt(n, 10))
      const total = rightNumMatch ? parseInt(rightNumMatch[1], 10) : numMatches.reduce((a, b) => a + b, 0)
      const denominations = numMatches.length > 0 ? numMatches.sort((a, b) => b - a) : decomposeGeldAmount(total, unit)
      if (total > 0) {
        return { prefix, unit, total, denominations }
      }
    }
  }

  return null
}


export function GeldscheinSVG({
  value,
  colorMode = 'color',
}: {
  value: number
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  return (
    <svg
      width="54"
      height="34"
      viewBox="0 0 54 34"
      className="overflow-visible inline-block flex-shrink-0 select-none"
    >
      <rect
        x="1"
        y="1"
        width="52"
        height="32"
        rx="3"
        fill={isBw ? '#ffffff' : '#f8fafc'}
        stroke={isBw ? '#000000' : '#1e293b'}
        strokeWidth={isBw ? 2 : 1.5}
      />
      <rect
        x="4"
        y="4"
        width="46"
        height="26"
        rx="2"
        fill="none"
        stroke={isBw ? '#000000' : '#94a3b8'}
        strokeWidth={1}
        strokeDasharray="2 2"
      />
      <text
        x="27"
        y="17"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="13"
        fontWeight="bold"
        fill={isBw ? '#000000' : '#111827'}
        className="font-mono"
      >
        {value} €
      </text>
    </svg>
  )
}


export function EuroMuenzeSVG({
  value,
  colorMode = 'color',
}: {
  value: number
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  return (
    <svg
      width="34"
      height="34"
      viewBox="0 0 34 34"
      className="overflow-visible inline-block flex-shrink-0 select-none"
    >
      <circle
        cx="17"
        cy="17"
        r="15"
        fill={isBw ? '#ffffff' : value === 2 ? '#f1f5f9' : '#fef3c7'}
        stroke={isBw ? '#000000' : '#1e293b'}
        strokeWidth={isBw ? 2 : 1.5}
      />
      <circle
        cx="17"
        cy="17"
        r="11"
        fill={isBw ? '#ffffff' : value === 2 ? '#fef3c7' : '#ffffff'}
        stroke={isBw ? '#000000' : '#64748b'}
        strokeWidth={1}
      />
      <text
        x="17"
        y="17.5"
        textAnchor="middle"
        dominantBaseline="central"
        fontSize="12"
        fontWeight="bold"
        fill={isBw ? '#000000' : '#111827'}
        className="font-mono"
      >
        {value} €
      </text>
    </svg>
  )
}


export function CentMuenzeSVG({
  value,
  colorMode = 'color',
}: {
  value: number
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const isTwoDigit = value >= 10
  const size = isTwoDigit ? 38 : 34
  const radius = isTwoDigit ? 17 : 15
  const center = size / 2

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      className="overflow-visible inline-block flex-shrink-0 select-none"
    >
      <circle
        cx={center}
        cy={center}
        r={radius}
        fill={isBw ? '#ffffff' : isTwoDigit ? '#fde68a' : '#fed7aa'}
        stroke={isBw ? '#000000' : isTwoDigit ? '#a16207' : '#c2410c'}
        strokeWidth={isBw ? 2 : 1.5}
      />
      <text
        x={center}
        y={center + 0.5}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={isTwoDigit ? '9.5' : '11'}
        fontWeight="bold"
        fill={isBw ? '#000000' : '#7c2d12'}
        className="font-mono"
      >
        {value} ct
      </text>
    </svg>
  )
}


export interface MoneyPieceProps {
  value: number
  unit: '€' | 'ct'
  colorMode?: 'color' | 'bw'
  imageUrl?: string | null
}


export function MoneyPiece({
  value,
  unit,
  colorMode = 'color',
  imageUrl = null,
}: MoneyPieceProps) {
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt={`${value} ${unit}`}
        className={`inline-block object-contain select-none ${
          unit === '€' && value >= 5 ? 'w-14 h-8.5 rounded-sm' : 'w-8.5 h-8.5 rounded-full'
        } ${
          colorMode === 'bw'
            ? 'grayscale contrast-[1.25] brightness-[1.10] border border-slate-300 rounded-sm'
            : ''
        }`}
      />
    )
  }

  if (unit === '€') {
    if (value >= 5) {
      return <GeldscheinSVG value={value} colorMode={colorMode} />
    }
    return <EuroMuenzeSVG value={value} colorMode={colorMode} />
  }
  return <CentMuenzeSVG value={value} colorMode={colorMode} />
}


export const GeldStueckSVG = MoneyPiece


export function GeldZaehlenItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: GeldZaehlenData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { prefix, unit, total, denominations } = data
  const isBw = colorMode === 'bw'
  return (
    <div className="flex items-center gap-2 py-1 flex-wrap sm:flex-nowrap">
      {prefix && (
        <span className="font-semibold text-gray-500 text-sm min-w-[20px] flex-shrink-0 font-mono">
          {prefix}
        </span>
      )}
      <div className="flex items-center gap-2 flex-wrap">
        {denominations.map((val, idx) => (
          <MoneyPiece key={idx} value={val} unit={unit} colorMode={colorMode} />
        ))}
      </div>
      <span className="font-bold text-gray-700 text-lg mx-1 select-none flex-shrink-0">=</span>
      <div className="flex items-center flex-shrink-0">
        {isSolution ? (
          <span
            className={`inline-flex w-12 h-8 border-2 rounded-md print:border-black items-center justify-center font-mono font-bold text-base select-none ${
              isBw
                ? 'border-black text-black bg-white'
                : 'border-slate-600 text-blue-700 bg-blue-50/60'
            }`}
          >
            {total}
          </span>
        ) : (
          <span
            className={`inline-flex w-12 h-8 border-2 border-dashed rounded-md print:border-black items-center justify-center font-mono text-base bg-white select-none ${
              isBw ? 'border-slate-600' : 'border-slate-400'
            }`}
          />
        )}
        <span className="font-bold text-gray-800 text-base ml-1.5 font-mono">{unit}</span>
      </div>
    </div>
  )
}


export interface GeldRechnenData {
  prefix?: string
  num1: number
  op: '+' | '-'
  num2: number
  result: number
  unit: '€' | 'ct'
}


export function parseGeldRechnenData(item: unknown, index = 0): GeldRechnenData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null

  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    const num1 = Number(obj.num1 ?? obj.a ?? 0)
    const num2 = Number(obj.num2 ?? obj.b ?? 0)
    const op: '+' | '-' = obj.op === '-' ? '-' : '+'
    const unit: '€' | 'ct' = obj.unit === 'ct' ? 'ct' : '€'
    const result = Number(obj.result ?? (op === '+' ? num1 + num2 : num1 - num2))
    const prefix = typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix

    if (num1 > 0 && num2 > 0) {
      return { prefix, num1, op, num2, result, unit }
    }
  }

  if (typeof item === 'string') {
    const trimmed = item.trim()
    const prefixMatch = trimmed.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const cleanStr = prefixMatch ? trimmed.slice(prefixMatch[0].length).trim() : trimmed

    const m = cleanStr.match(/(\d+)\s*(€|ct)\s*([\+\-])\s*(\d+)\s*(?:€|ct)?\s*=\s*(\d+|_+|\[\s*\])?\s*(?:€|ct)?/i)
    if (m) {
      const num1 = parseInt(m[1], 10)
      const unit = m[2] === 'ct' ? 'ct' : '€'
      const op = m[3] as '+' | '-'
      const num2 = parseInt(m[4], 10)
      const result = m[5] && !m[5].includes('_') && !m[5].includes('[') ? parseInt(m[5], 10) : (op === '+' ? num1 + num2 : num1 - num2)
      return { prefix, num1, op, num2, result, unit }
    }
  }

  return null
}


export function GeldRechnenItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: GeldRechnenData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { prefix, num1, op, num2, result, unit } = data
  const isBw = colorMode === 'bw'
  return (
    <div className="flex items-center gap-2 whitespace-nowrap py-1">
      {prefix && (
        <span className="font-semibold text-gray-500 text-sm min-w-[20px] flex-shrink-0 font-mono">
          {prefix}
        </span>
      )}
      <span className="font-mono text-base font-medium text-gray-900">
        {num1} {unit} {op} {num2} {unit} =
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
            {result}
          </span>
        ) : (
          <span
            className={`inline-flex w-11 h-8 border-2 border-dashed rounded print:border-black items-center justify-center font-mono text-base bg-white select-none ${
              isBw ? 'border-slate-600' : 'border-slate-400'
            }`}
          />
        )}
        <span className="font-mono text-base font-medium text-gray-900 ml-1.5">{unit}</span>
      </div>
    </div>
  )
}


export interface GeldVergleichData {
  prefix?: string
  leftTerm: string
  operator: '<' | '>' | '='
  rightTerm: string
}


export function parseGeldVergleichData(item: unknown, index = 0): GeldVergleichData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null

  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    const prefix = typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix
    const leftTerm = String(obj.leftTerm ?? obj.links ?? '')
    const rightTerm = String(obj.rightTerm ?? obj.rechts ?? '')
    const operator = (obj.operator ?? obj.op ?? '=') as '<' | '>' | '='

    if (leftTerm && rightTerm) {
      return { prefix, leftTerm, operator, rightTerm }
    }
  }

  if (typeof item === 'string') {
    const trimmed = item.trim()
    const prefixMatch = trimmed.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const cleanStr = prefixMatch ? trimmed.slice(prefixMatch[0].length).trim() : trimmed

    const compMatch = cleanStr.match(/(.*?)\s*(\[\s*[\?\_]?\s*\]|\(\s*\)|[<>=])\s*(.*)/)
    if (compMatch) {
      const leftTerm = compMatch[1].trim()
      const middle = compMatch[2].trim()
      const rightTerm = compMatch[3].trim()

      const op: '<' | '>' | '=' = middle === '<' || middle === '>' || middle === '=' ? middle : '='
      return { prefix, leftTerm, operator: op, rightTerm }
    }
  }

  return null
}


export function GeldVergleichItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: GeldVergleichData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { prefix, leftTerm, operator, rightTerm } = data
  const isBw = colorMode === 'bw'
  return (
    <div className="flex items-center whitespace-nowrap py-1">
      {prefix && (
        <span className="font-semibold text-gray-500 text-sm mr-2 min-w-[20px] flex-shrink-0 font-mono">
          {prefix}
        </span>
      )}
      <span className="font-mono text-base font-medium text-gray-900">{leftTerm}</span>
      {isSolution ? (
        <span
          className={`inline-flex items-center justify-center w-7 h-7 rounded-full border-2 mx-2.5 font-bold text-base print:border-black flex-shrink-0 select-none font-mono ${
            isBw
              ? 'border-black text-black bg-white'
              : 'border-slate-600 text-blue-700 bg-blue-50/60'
          }`}
        >
          {operator}
        </span>
      ) : (
        <span className="inline-flex items-center justify-center w-7 h-7 rounded-full border-2 border-slate-600 mx-2.5 text-transparent select-none print:border-black flex-shrink-0" />
      )}
      <span className="font-mono text-base font-medium text-gray-900">{rightTerm}</span>
    </div>
  )
}


// ── 4. GeldKlasse2Card ─────────────────────────────────────────────
export function parseGeldKlasse2ItemData(
  item: unknown,
  index = 0
): GeldKlasse2ItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
    type: (obj.type || (obj.euro !== undefined && obj.cent !== undefined && !Array.isArray(obj.bills) && !Array.isArray(obj.coins) ? 'convert_to_comma' : 'count')) as 'count' | 'convert_to_comma' | 'convert_from_comma' | 'compare',
    bills: Array.isArray(obj.bills) ? (obj.bills as number[]) : undefined,
    coins: Array.isArray(obj.coins) ? (obj.coins as number[]) : undefined,
    euro: obj.euro !== undefined ? Number(obj.euro) : undefined,
    cent: obj.cent !== undefined ? Number(obj.cent) : undefined,
    commaStr: typeof obj.commaStr === 'string' ? obj.commaStr : undefined,
    leftCompare: typeof obj.leftCompare === 'string' ? obj.leftCompare : undefined,
    rightCompare: typeof obj.rightCompare === 'string' ? obj.rightCompare : undefined,
    compareOp: (obj.compareOp || '=') as '<' | '>' | '=',
  }
}


export function GeldKlasse2Card({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: GeldKlasse2ItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, type } = data

  const renderSlot = (val: string, minW = 'min-w-[40px]') => (
    <div
      className={`inline-flex px-2 h-7 rounded border-2 items-center justify-center font-bold text-xs font-mono align-middle ${minW} ${
        isSolution
          ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
          : 'border-slate-400 border-dashed bg-white text-transparent'
      }`}
    >
      {isSolution ? val : ''}
    </div>
  )

  if (type === 'count') {
    const bills = data.bills || []
    const coins = data.coins || []
    return (
      <div className="py-1.5 space-y-1.5 break-inside-avoid">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
            {prefix}
          </span>
          <span className="text-xs text-slate-600 font-medium">Zähle das Geld zusammen:</span>
        </div>

        <div className="flex flex-wrap items-center gap-2 py-1">
          {bills.map((b: number, bIdx: number) => (
            <GeldscheinSVG key={`b-${bIdx}`} value={b} colorMode={colorMode} />
          ))}
          {coins.map((c: number, cIdx: number) => (
            c >= 1 ? (
              <EuroMuenzeSVG key={`c-${cIdx}`} value={c} colorMode={colorMode} />
            ) : (
              <CentMuenzeSVG key={`c-${cIdx}`} value={Math.round(c * 100)} colorMode={colorMode} />
            )
          ))}
        </div>

        <div className="flex items-center gap-2 pt-1 font-mono text-xs sm:text-sm">
          <span>Betrag:</span>
          {renderSlot(`${data.euro ?? 0} € ${data.cent ?? 0} ct`, 'min-w-[80px]')}
          <span>=</span>
          {renderSlot(data.commaStr ?? `${data.euro},${data.cent} €`, 'min-w-[65px]')}
        </div>
      </div>
    )
  }

  if (type === 'convert_to_comma') {
    return (
      <div className="py-1.5 space-y-1 font-mono text-xs sm:text-sm break-inside-avoid">
        <div className="flex items-center gap-2 font-sans text-xs text-slate-600">
          <span className="font-bold text-gray-500 font-mono text-sm min-w-[20px]">{prefix}</span>
          <span>In Kommaschreibweise:</span>
        </div>
        <div className="flex items-center gap-2 pl-6">
          <span className="font-bold text-slate-800">{data.euro} € {data.cent} ct</span>
          <span className="text-gray-400 font-bold">=</span>
          {renderSlot(data.commaStr ?? `${data.euro},${data.cent} €`, 'min-w-[70px]')}
        </div>
      </div>
    )
  }

  if (type === 'convert_from_comma') {
    return (
      <div className="py-1.5 space-y-1 font-mono text-xs sm:text-sm break-inside-avoid">
        <div className="flex items-center gap-2 font-sans text-xs text-slate-600">
          <span className="font-bold text-gray-500 font-mono text-sm min-w-[20px]">{prefix}</span>
          <span>In Euro und Cent zerlegen:</span>
        </div>
        <div className="flex items-center gap-2 pl-6">
          <span className="font-bold text-slate-800">{data.commaStr}</span>
          <span className="text-gray-400 font-bold">=</span>
          {renderSlot(`${data.euro ?? 0}`, 'min-w-[32px]')}
          <span className="font-bold text-slate-800">€ und</span>
          {renderSlot(`${data.cent ?? 0}`, 'min-w-[32px]')}
          <span className="font-bold text-slate-800">ct</span>
        </div>
      </div>
    )
  }

  // type === 'compare'
  return (
    <div className="py-1.5 space-y-1 font-mono text-xs sm:text-sm break-inside-avoid">
      <div className="flex items-center gap-2 font-sans text-xs text-slate-600">
        <span className="font-bold text-gray-500 font-mono text-sm min-w-[20px]">{prefix}</span>
        <span>Setze &lt;, &gt; oder = ein:</span>
      </div>
      <div className="flex items-center justify-center gap-3 py-1">
        <span className="font-bold text-slate-800">{data.leftCompare}</span>
        <div
          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-base ${
            isSolution
              ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
              : 'border-slate-400 border-dashed bg-white text-transparent'
          }`}
        >
          {isSolution ? data.compareOp : ''}
        </div>
        <span className="font-bold text-slate-800">{data.rightCompare}</span>
      </div>
    </div>
  )
}


// ── 16. GeldRueckgeldCard (Kassenbon & Rückgeld bis 100 €) ───────────
export function parseGeldRueckgeldItemData(item: unknown, index = 0): GeldRueckgeldItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)']
  const price = Number(obj.price ?? 34)
  const paidWith = Number(obj.paidWith ?? 50)
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : letters[index] || `${index + 1})`,
    itemDesc: String(obj.itemDesc || 'Artikel'),
    price,
    paidWith,
    change: Number(obj.change ?? (paidWith - price)),
  }
}


export function GeldRueckgeldCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: GeldRueckgeldItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, itemDesc, price, paidWith, change } = data

  const renderSlot = (val: number | string) => (
    <div
      className={`inline-flex px-2 h-7 rounded border-2 items-center justify-center font-bold text-xs font-mono align-middle min-w-[50px] ${
        isSolution
          ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
          : 'border-slate-400 border-dashed bg-white text-transparent'
      }`}
    >
      {isSolution ? `${val} €` : ''}
    </div>
  )

  return (
    <div className="p-1 space-y-1.5">
      <div className="flex items-center gap-2">
        <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
          {prefix}
        </span>
        <span className="text-xs text-slate-600 font-medium">Kassenbon &amp; Rückgeld berechnen:</span>
      </div>

      <div className="grid grid-cols-4 gap-2 items-center py-1 text-center font-mono text-xs sm:text-sm border-t border-slate-100 pt-2">
        <div>
          <span className="block text-[10px] text-gray-400 font-sans">Artikel</span>
          <span className="font-bold text-slate-800">{itemDesc}</span>
        </div>
        <div>
          <span className="block text-[10px] text-gray-400 font-sans">Preis</span>
          <span className="font-bold text-slate-800">{price} €</span>
        </div>
        <div>
          <span className="block text-[10px] text-gray-400 font-sans">Bezahlt mit</span>
          <span className="font-bold text-slate-800">{paidWith} €-Schein</span>
        </div>
        <div>
          <span className="block text-[10px] text-gray-400 font-sans">Rückgeld</span>
          {renderSlot(change)}
        </div>
      </div>
    </div>
  )
}
