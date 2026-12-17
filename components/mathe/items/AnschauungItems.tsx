'use client'
import React from 'react'
import { ArithmeticRect, type TaskGraphicStyle } from '../ArithmeticStyleShapes'
import { IllustratedObjectSVG } from '../IllustratedObjectSVG'
import { ZwanzigerfeldItemData } from '@/lib/generators/mathe/zwanzigerfeldGenerator'
import { SchuettelboxItemData } from '@/lib/generators/mathe/schuettelboxGenerator'
import { ZehnerstoppItemData } from '@/lib/generators/mathe/zehnerstoppGenerator'
import { AufgabenfamilieItemData } from '@/lib/generators/mathe/aufgabenfamilienGenerator'
import { HundertertafelItemData, DienesBlockItemData, NachbarzahlenK2ItemData, HalbschriftlichItemData, MultiplicationArrayItemData, EinmaleinsItemData, DivisionItemData, EinmaleinsUmkehrItemData } from '@/lib/generators/mathe/klasse2Generator'


// ── Zehnerfeld / Zwanzigerfeld (TwentyFrameSVG) ─────────────────
export function TwentyFrameSVG({
  isTenFrame = false,
  num1 = 0,
  num2 = 0,
  graphicStyle = 'classic',
  colorMode = 'color',
}: {
  isTenFrame?: boolean
  num1?: number
  num2?: number
  graphicStyle?: TaskGraphicStyle
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const total = isTenFrame ? 10 : 20
  const height = isTenFrame ? 28 : 52
  const rectHeight = isTenFrame ? 24 : 48

  return (
    <IllustratedObjectSVG family="points" illustrated={graphicStyle === 'storybook'} colorMode={colorMode}
      viewBox={`0 0 196 ${height}`}
      className="w-full max-w-[210px] h-auto select-none flex-shrink-0"
    >
      {/* Outer frame */}
      <ArithmeticRect colorMode={colorMode} graphicStyle={graphicStyle}
        x="2"
        y="2"
        width="192"
        height={rectHeight}
        rx="5"
        fill="#ffffff"
        stroke="#334155"
        strokeWidth="1.5"
      />

      {/* Vertical 5er separator line ("Kraft der 5") */}
      <line
        x1="99"
        y1="2"
        x2="99"
        y2={rectHeight + 2}
        stroke={isBw ? '#475569' : '#64748b'}
        strokeWidth="1.5"
        strokeDasharray="2 2"
      />

      {/* Horizontal separator between row 1 and row 2 (only for 20er-Feld) */}
      {!isTenFrame && (
        <line
          x1="2"
          y1="26"
          x2="194"
          y2="26"
          stroke="#94a3b8"
          strokeWidth="1.5"
        />
      )}

      {/* Circles (Wendeplättchen) */}
      {Array.from({ length: total }).map((_, idx) => {
        const row = Math.floor(idx / 10)
        const col = idx % 10
        const cx = col < 5 ? 14 + col * 18 : 112 + (col - 5) * 18
        const cy = row === 0 ? 14 : 38

        const isRed = idx < num1
        const isBlue = !isRed && idx < num1 + num2

        let fill = '#ffffff'
        let stroke = '#94a3b8'
        let strokeWidth = '1.2'
        let strokeDasharray = '2 2'

        if (isRed) {
          fill = isBw ? '#334155' : '#ef4444'
          stroke = isBw ? '#000000' : '#b91c1c'
          strokeWidth = '1.5'
          strokeDasharray = 'none'
        } else if (isBlue) {
          fill = isBw ? '#cbd5e1' : '#3b82f6'
          stroke = isBw ? '#334155' : '#1d4ed8'
          strokeWidth = '1.5'
          strokeDasharray = 'none'
        }

        return (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r="7"
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeDasharray={strokeDasharray === 'none' ? undefined : strokeDasharray}
          />
        )
      })}
    </IllustratedObjectSVG>
  )
}


export function parseZwanzigerfeldItemData(
  item: unknown,
  index = 0
): ZwanzigerfeldItemData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (typeof obj.num1 === 'number' && typeof obj.num2 === 'number' && typeof obj.result === 'number') {
      return {
        prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
        isTenFrame: Boolean(obj.isTenFrame),
        num1: obj.num1,
        num2: obj.num2,
        result: obj.result,
        isVerliebteZahlen: Boolean(obj.isVerliebteZahlen),
      }
    }
  }
  return null
}


export function ZwanzigerfeldCard({
  data,
  graphicStyle = 'classic',
  isSolution = false,
  colorMode = 'color',
}: {
  graphicStyle?: TaskGraphicStyle
  data: ZwanzigerfeldItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, isTenFrame, num1, num2, result, isVerliebteZahlen } = data

  return (
    <div className="py-1 px-1 flex flex-col justify-between space-y-1.5 break-inside-avoid">
      {/* 1. Kopfzeile mit Prefix und Punktefeld */}
      <div className="flex items-center gap-1.5">
        <span className="font-bold text-gray-500 font-mono text-xs select-none min-w-[18px]">
          {prefix}
        </span>
        <div className="flex-1 flex justify-center py-0.5">
          <TwentyFrameSVG graphicStyle={graphicStyle}
            isTenFrame={isTenFrame}
            num1={num1}
            num2={isVerliebteZahlen ? 0 : num2}
            colorMode={colorMode}
          />
        </div>
      </div>

      {/* 2. Rechnungs-Kästchen */}
      <div className="flex items-center justify-center gap-1 pt-0.5 font-mono text-sm select-none">
        {isVerliebteZahlen ? (
          <>
            <span className="font-bold text-sm px-0.5 text-slate-800">{num1}</span>
            <span className="font-bold text-gray-400 text-sm">+</span>
            <div
              className={`w-7 h-7 border-2 rounded flex items-center justify-center font-bold text-xs ${
                isSolution
                  ? isBw
                    ? 'border-black text-black bg-white'
                    : 'border-slate-600 text-blue-700 bg-blue-50/60'
                  : isBw
                    ? 'border-slate-600 border-dashed bg-white'
                    : 'border-slate-400 border-dashed bg-white'
              }`}
            >
              {isSolution ? num2 : ''}
            </div>
            <span className="font-bold text-gray-400 text-sm">=</span>
            <span className="font-bold text-sm px-0.5 text-slate-800">10</span>
          </>
        ) : (
          <>
            <div
              className={`w-7 h-7 border-2 rounded flex items-center justify-center font-bold text-xs ${
                isSolution
                  ? isBw
                    ? 'border-black text-black bg-white'
                    : 'border-slate-600 text-blue-700 bg-blue-50/60'
                  : isBw
                    ? 'border-slate-600 border-dashed bg-white'
                    : 'border-slate-400 border-dashed bg-white'
              }`}
            >
              {isSolution ? num1 : ''}
            </div>
            <span className="font-bold text-gray-400 text-sm">+</span>
            <div
              className={`w-7 h-7 border-2 rounded flex items-center justify-center font-bold text-xs ${
                isSolution
                  ? isBw
                    ? 'border-black text-black bg-white'
                    : 'border-slate-600 text-blue-700 bg-blue-50/60'
                  : isBw
                    ? 'border-slate-600 border-dashed bg-white'
                    : 'border-slate-400 border-dashed bg-white'
              }`}
            >
              {isSolution ? num2 : ''}
            </div>
            <span className="font-bold text-gray-400 text-sm">=</span>
            <div
              className={`w-7 h-7 border-2 rounded flex items-center justify-center font-bold text-xs ${
                isSolution
                  ? isBw
                    ? 'border-black text-black bg-white'
                    : 'border-slate-600 text-blue-700 bg-blue-50/60'
                  : isBw
                    ? 'border-slate-600 border-dashed bg-white'
                    : 'border-slate-400 border-dashed bg-white'
              }`}
            >
              {isSolution ? result : ''}
            </div>
          </>
        )}
      </div>
    </div>
  )
}


// ── Schüttelboxen (ShakeBoxSVG & SchuettelboxCard) ─────────────
export function ShakeBoxSVG({
  total,
  leftCount,
  rightCount,
  graphicStyle = 'classic',
  isSolution = false,
  colorMode = 'color',
  showTotal = true,
  width = 98,
}: {
  total: number
  leftCount: number
  rightCount: number
  graphicStyle?: TaskGraphicStyle
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
  showTotal?: boolean
  width?: number
}) {
  const isBw = colorMode === 'bw'

  const getDotPositions = (count: number, offsetX = 0) => {
    const cx = 35 + offsetX
    const cy = 30
    if (count === 0) return []
    if (count === 10) return Array.from({ length: 10 }, (_, i) => ({
      x: cx - 24 + (i % 5) * 12, y: cy + (i < 5 ? -12 : 12),
    }))
    if (count === 1) return [{ x: cx, y: cy }]
    if (count === 2) return [{ x: cx - 14, y: cy - 12 }, { x: cx + 14, y: cy + 12 }]
    if (count === 3) return [{ x: cx - 14, y: cy - 14 }, { x: cx, y: cy }, { x: cx + 14, y: cy + 14 }]
    if (count === 4) return [
      { x: cx - 14, y: cy - 12 }, { x: cx + 14, y: cy - 12 },
      { x: cx - 14, y: cy + 12 }, { x: cx + 14, y: cy + 12 },
    ]
    if (count === 5) return [
      { x: cx - 15, y: cy - 14 }, { x: cx + 15, y: cy - 14 },
      { x: cx, y: cy },
      { x: cx - 15, y: cy + 14 }, { x: cx + 15, y: cy + 14 },
    ]
    if (count === 6) return [
      { x: cx - 14, y: cy - 16 }, { x: cx + 14, y: cy - 16 },
      { x: cx - 14, y: cy }, { x: cx + 14, y: cy },
      { x: cx - 14, y: cy + 16 }, { x: cx + 14, y: cy + 16 },
    ]
    if (count === 7) return [
      { x: cx - 15, y: cy - 16 }, { x: cx + 15, y: cy - 16 },
      { x: cx - 15, y: cy }, { x: cx, y: cy }, { x: cx + 15, y: cy },
      { x: cx - 15, y: cy + 16 }, { x: cx + 15, y: cy + 16 },
    ]
    if (count === 8) return [
      { x: cx - 16, y: cy - 16 }, { x: cx, y: cy - 16 }, { x: cx + 16, y: cy - 16 },
      { x: cx - 16, y: cy }, { x: cx + 16, y: cy },
      { x: cx - 16, y: cy + 16 }, { x: cx, y: cy + 16 }, { x: cx + 16, y: cy + 16 },
    ]
    return [
      { x: cx - 16, y: cy - 16 }, { x: cx, y: cy - 16 }, { x: cx + 16, y: cy - 16 },
      { x: cx - 16, y: cy }, { x: cx, y: cy }, { x: cx + 16, y: cy },
      { x: cx - 16, y: cy + 16 }, { x: cx, y: cy + 16 }, { x: cx + 16, y: cy + 16 },
    ]
  }

  const leftDots = getDotPositions(leftCount, 0)
  const rightDots = getDotPositions(rightCount, 70)

  return (
    <div className="flex flex-col items-center w-full">
      {showTotal && <div className="mb-0.5 text-center font-bold text-xs font-mono text-slate-900 px-2 py-0 rounded-full bg-slate-100 border border-slate-300 leading-tight">
        {total}
      </div>}

      <IllustratedObjectSVG family="shake" illustrated={graphicStyle === 'storybook'} colorMode={colorMode} width={width} height={width * 60 / 140} viewBox="0 0 140 60" className="select-none flex-shrink-0">
        <ArithmeticRect colorMode={colorMode} graphicStyle={graphicStyle}
          x="2"
          y="2"
          width="136"
          height="56"
          rx="8"
          fill="#ffffff"
          stroke="#334155"
          strokeWidth="2"
        />

        <path
          d="M 70 2 H 130 A 8 8 0 0 1 138 10 V 50 A 8 8 0 0 1 130 58 H 70 Z"
          fill={isBw ? '#f1f5f9' : '#f8fafc'}
        />

        <line
          x1="70"
          y1="2"
          x2="70"
          y2="58"
          stroke="#334155"
          strokeWidth="2"
        />

        {leftDots.map((pt, idx) => (
          <circle
            key={`l-${idx}`}
            cx={pt.x}
            cy={pt.y}
            r="4.2"
            fill={isBw ? '#000000' : '#1e293b'}
          />
        ))}

        {isSolution ? (
          rightDots.map((pt, idx) => (
            <circle
              key={`r-${idx}`}
              cx={pt.x}
              cy={pt.y}
              r="4.2"
              fill={isBw ? '#334155' : '#10b981'}
              stroke={isBw ? '#000000' : '#059669'}
              strokeWidth="1"
            />
          ))
        ) : (
          <text
            x="105"
            y="37"
            textAnchor="middle"
            fill={isBw ? '#475569' : '#94a3b8'}
            fontSize="22"
            fontWeight="bold"
            fontFamily="monospace"
          >
            ?
          </text>
        )}
      </IllustratedObjectSVG>
    </div>
  )
}


export function parseSchuettelboxItemData(
  item: unknown,
  index = 0
): SchuettelboxItemData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (typeof obj.total === 'number' && typeof obj.leftCount === 'number') {
      return {
        prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
        total: obj.total,
        leftCount: obj.leftCount,
        rightCount: typeof obj.rightCount === 'number' ? obj.rightCount : obj.total - obj.leftCount,
      }
    }
  }
  return null
}


export function SchuettelboxCard({
  data,
  graphicStyle = 'classic',
  isSolution = false,
  colorMode = 'color',
}: {
  graphicStyle?: TaskGraphicStyle
  data: SchuettelboxItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, total, leftCount, rightCount } = data

  return (
    <div className="flex flex-col items-center justify-between py-0.5 px-0.5 break-inside-avoid">
      <div className="w-full flex items-center justify-between mb-0.5">
        <span className="font-bold text-gray-600 font-mono text-xs select-none">
          {prefix}
        </span>
      </div>

      <ShakeBoxSVG graphicStyle={graphicStyle}
        total={total}
        leftCount={leftCount}
        rightCount={rightCount}
        isSolution={isSolution}
        colorMode={colorMode}
      />

      <div className="flex items-center justify-center gap-1 mt-1 font-mono text-sm select-none w-full">
        <span className="font-bold text-sm px-0.5 text-slate-800">{leftCount}</span>
        <span className="font-bold text-gray-400 text-sm">+</span>
        <div
          className={`w-6 h-6 border-2 rounded flex items-center justify-center font-bold text-xs ${
            isSolution
              ? isBw
                ? 'border-black text-black bg-white'
                : 'border-slate-600 text-blue-700 bg-blue-50/60'
              : isBw
                ? 'border-slate-600 border-dashed bg-white'
                : 'border-slate-400 border-dashed bg-white'
          }`}
        >
          {isSolution ? rightCount : ''}
        </div>
        <span className="font-bold text-gray-400 text-sm">=</span>
        <span className="font-bold text-sm px-0.5 text-slate-800">{total}</span>
      </div>
    </div>
  )
}


// ── Zehnerstopp (ZehnerstoppCard) ──────────────────────────────
export function parseZehnerstoppItemData(
  item: unknown,
  index = 0
): ZehnerstoppItemData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (typeof obj.num1 === 'number' && typeof obj.num2 === 'number' && typeof obj.result === 'number') {
      return {
        prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
        op: (obj.op === '-' ? '-' : '+') as '+' | '-',
        num1: obj.num1,
        num2: obj.num2,
        result: obj.result,
        step1Missing: typeof obj.step1Missing === 'number' ? obj.step1Missing : (obj.op === '+' ? 10 - obj.num1 : obj.num1 - 10),
        step2Missing: typeof obj.step2Missing === 'number' ? obj.step2Missing : (obj.num2 - (obj.op === '+' ? 10 - obj.num1 : obj.num1 - 10)),
      }
    }
  }
  return null
}


export function ZehnerstoppCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: ZehnerstoppItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, op, num1, num2, result, step1Missing, step2Missing } = data

  return (
    <div className="py-1 px-1 space-y-1.5 font-mono select-none break-inside-avoid">
      <div className="flex items-center gap-1.5">
        <span className="font-bold text-gray-500 text-xs min-w-[18px]">
          {prefix}
        </span>
        <div className="flex items-center gap-1 text-sm font-bold text-slate-900">
          <span>{num1}</span>
          <span className="text-gray-400">{op}</span>
          <span>{num2}</span>
          <span className="text-gray-400">=</span>
          <div
            className={`w-7 h-6 border-2 rounded flex items-center justify-center font-bold text-xs ${
              isSolution
                ? isBw
                  ? 'border-black text-black bg-white'
                  : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white'
            }`}
          >
            {isSolution ? result : ''}
          </div>
        </div>
      </div>

      <div className="pl-4 border-l-2 border-slate-200 space-y-1 text-xs text-slate-700">
        <div className="flex items-center gap-1">
          <span className="text-[10px] text-gray-500 font-sans min-w-[48px]">1. Schritt:</span>
          <span>{num1}</span>
          <span className="text-gray-400">{op}</span>
          <div
            className={`w-6 h-6 border-2 rounded flex items-center justify-center font-bold text-xs ${
              isSolution
                ? isBw
                  ? 'border-black text-black bg-white'
                  : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white'
            }`}
          >
            {isSolution ? step1Missing : ''}
          </div>
          <span className="text-gray-400">=</span>
          <span className="font-bold text-slate-900">10</span>
        </div>

        <div className="flex items-center gap-1">
          <span className="text-[10px] text-gray-500 font-sans min-w-[48px]">2. Schritt:</span>
          <span className="font-bold text-slate-900">10</span>
          <span className="text-gray-400">{op}</span>
          <div
            className={`w-6 h-6 border-2 rounded flex items-center justify-center font-bold text-xs ${
              isSolution
                ? isBw
                  ? 'border-black text-black bg-white'
                  : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white'
            }`}
          >
            {isSolution ? step2Missing : ''}
          </div>
          <span className="text-gray-400">=</span>
          <div
            className={`w-6 h-6 border-2 rounded flex items-center justify-center font-bold text-xs ${
              isSolution
                ? isBw
                  ? 'border-black text-black bg-white'
                  : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white'
            }`}
          >
            {isSolution ? result : ''}
          </div>
        </div>
      </div>
    </div>
  )
}


// ── Aufgabenfamilien (AufgabenfamilieDachSVG & AufgabenfamilieCard) ─
export function AufgabenfamilieDachSVG({
  a,
  b,
  sum,
  colorMode = 'color',
}: {
  a: number
  b: number
  sum: number
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'

  return (
    <svg width="102" height="44" viewBox="0 0 120 52" className="select-none flex-shrink-0">
      <polygon
        points="60,4 116,48 4,48"
        fill={isBw ? '#ffffff' : '#f8fafc'}
        stroke="#334155"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="60" cy="22" r="11" fill={isBw ? '#ffffff' : '#e0e7ff'} stroke="#4338ca" strokeWidth="1" />
      <text
        x="60"
        y="26"
        textAnchor="middle"
        fontSize="12"
        fontWeight="bold"
        fill="#1e1b4b"
        fontFamily="monospace"
      >
        {sum}
      </text>

      <text
        x="32"
        y="42"
        textAnchor="middle"
        fontSize="12"
        fontWeight="bold"
        fill="#334155"
        fontFamily="monospace"
      >
        {a}
      </text>

      <text
        x="88"
        y="42"
        textAnchor="middle"
        fontSize="12"
        fontWeight="bold"
        fill="#334155"
        fontFamily="monospace"
      >
        {b}
      </text>
    </svg>
  )
}


export function parseAufgabenfamilieItemData(
  item: unknown,
  index = 0
): AufgabenfamilieItemData | null {
  const letters = ['a', 'b', 'c', 'd']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (typeof obj.a === 'number' && typeof obj.b === 'number' && typeof obj.sum === 'number') {
      return {
        prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
        a: obj.a,
        b: obj.b,
        sum: obj.sum,
        variant: (obj.variant as 'standard' | 'entdecker') || 'standard',
      }
    }
  }
  return null
}


export function AufgabenfamilieCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: AufgabenfamilieItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, a, b, sum } = data

  const renderEquationRow = (
    n1: number,
    op: '+' | '-',
    n2: number,
    res: number,
    isFirst = false
  ) => {
    return (
      <div className="flex items-center justify-center gap-1 font-mono text-xs select-none">
        <div
          className={`w-6 h-6 border-2 rounded flex items-center justify-center font-bold text-xs ${
            isSolution || isFirst
              ? isBw
                ? 'border-black text-black bg-white'
                : 'border-slate-600 text-blue-700 bg-blue-50/60'
              : 'border-slate-400 border-dashed bg-white'
          }`}
        >
          {isSolution || isFirst ? n1 : ''}
        </div>
        <span className="font-bold text-slate-800 text-sm">{op}</span>
        <div
          className={`w-6 h-6 border-2 rounded flex items-center justify-center font-bold text-xs ${
            isSolution || isFirst
              ? isBw
                ? 'border-black text-black bg-white'
                : 'border-slate-600 text-blue-700 bg-blue-50/60'
              : 'border-slate-400 border-dashed bg-white'
          }`}
        >
          {isSolution || isFirst ? n2 : ''}
        </div>
        <span className="font-bold text-slate-800 text-sm">=</span>
        <div
          className={`w-6 h-6 border-2 rounded flex items-center justify-center font-bold text-xs ${
            isSolution
              ? isBw
                ? 'border-black text-black bg-white'
                : 'border-slate-600 text-blue-700 bg-blue-50/60'
              : 'border-slate-400 border-dashed bg-white'
          }`}
        >
          {isSolution ? res : ''}
        </div>
      </div>
    )
  }

  return (
    <div className="py-1 px-1 flex flex-col items-center justify-between space-y-1.5 break-inside-avoid">
      <div className="w-full flex items-center justify-between">
        <span className="font-bold text-gray-500 font-mono text-xs select-none">
          {prefix}
        </span>
      </div>

      <AufgabenfamilieDachSVG a={a} b={b} sum={sum} colorMode={colorMode} />

      <div className="w-full pt-0.5 space-y-1">
        {a === b && data.variant !== 'entdecker' ? (
          <>
            {renderEquationRow(a, '+', b, sum, true)}
            {renderEquationRow(sum, '-', a, b, false)}
          </>
        ) : (
          <>
            {renderEquationRow(a, '+', b, sum, true)}
            {renderEquationRow(b, '+', a, sum, false)}
            {renderEquationRow(sum, '-', b, a, false)}
            {renderEquationRow(sum, '-', a, b, false)}
          </>
        )}
      </div>
    </div>
  )
}


// ── Analogieaufgaben (Zwerg / Riese) ──────────────────────────
export interface AnalogieItemData {
  prefix: string
  isPlus: boolean
  a: number
  b: number
  zwergText: string
  rieseText: string
  zwergSolText: string
  rieseSolText: string
}


export function parseAnalogieItemData(item: unknown, index = 0): AnalogieItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (!item) return null
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (obj.zwergText && obj.rieseText) {
      return {
        prefix: String(obj.prefix || defaultPrefix),
        isPlus: Boolean(obj.isPlus),
        a: Number(obj.a || 0),
        b: Number(obj.b || 0),
        zwergText: String(obj.zwergText),
        rieseText: String(obj.rieseText),
        zwergSolText: String(obj.zwergSolText || obj.zwergText),
        rieseSolText: String(obj.rieseSolText || obj.rieseText),
      }
    }
  }
  return null
}


export function AnalogieCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: AnalogieItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, isPlus, a, b } = data
  const op = isPlus ? '+' : '-'
  const zwergRes = isPlus ? a + b : a - b
  const rieseRes = isPlus ? a + 10 + b : a + 10 - b

  return (
    <div className="py-1 px-1 space-y-1 w-full break-inside-avoid">
      <div className="flex items-center justify-between">
        <span className="font-bold text-gray-500 font-mono text-xs select-none">
          {prefix}
        </span>
      </div>

      <div className="space-y-1">
        {/* Zwerg-Aufgabe */}
        <div className="flex items-center gap-1.5 text-xs whitespace-nowrap">
          <span className="inline-block w-20 text-slate-500 font-medium select-none">
            Zwerg:
          </span>
          <span className="font-mono font-bold text-slate-800">
            {a} {op} {b} =
          </span>
          <div
            className={`w-7 h-6 border-2 rounded flex items-center justify-center font-bold text-xs select-none ${
              isSolution
                ? isBw
                  ? 'border-black text-black bg-white'
                  : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white'
            }`}
          >
            {isSolution ? zwergRes : ''}
          </div>
        </div>

        {/* Riese-Aufgabe */}
        <div className="flex items-center gap-1.5 text-xs whitespace-nowrap">
          <span className="inline-block w-20 text-slate-700 font-semibold select-none">
            Riese:
          </span>
          <span className="font-mono font-bold text-slate-900">
            {a + 10} {op} {b} =
          </span>
          <div
            className={`w-7 h-6 border-2 rounded flex items-center justify-center font-bold text-xs select-none ${
              isSolution
                ? isBw
                  ? 'border-black text-black bg-white'
                  : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white'
            }`}
          >
            {isSolution ? rieseRes : ''}
          </div>
        </div>
      </div>
    </div>
  )
}


// ── Verdoppeln und Halbieren ──────────────────────────────────
export interface VerdoppelnHalbierenItemData {
  prefix: string
  mode: 'verdoppeln' | 'halbieren'
  n: number
  statementText: string
  equationText: string
  statementSolText: string
  equationSolText: string
}


export function parseVerdoppelnHalbierenItemData(item: unknown, index = 0): VerdoppelnHalbierenItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (!item) return null
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (obj.statementText && obj.equationText) {
      return {
        prefix: String(obj.prefix || defaultPrefix),
        mode: (obj.mode as 'verdoppeln' | 'halbieren') || 'verdoppeln',
        n: Number(obj.n || 0),
        statementText: String(obj.statementText),
        equationText: String(obj.equationText),
        statementSolText: String(obj.statementSolText || obj.statementText),
        equationSolText: String(obj.equationSolText || obj.equationText),
      }
    }
  }
  return null
}


export function VerdoppelnHalbierenCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: VerdoppelnHalbierenItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, mode, n } = data
  const isDouble = mode === 'verdoppeln'
  const result = isDouble ? 2 * n : Math.floor(n / 2)

  return (
    <div className="py-1 px-1 space-y-1.5 w-full break-inside-avoid">
      <div className="flex items-center justify-between">
        <span className="font-bold text-gray-500 font-mono text-xs select-none">
          {prefix}
        </span>
      </div>

      <div className="space-y-1.5">
        {/* Zeile 1: Satzaufgabe */}
        <div className="flex items-center gap-1.5 text-xs sm:text-sm flex-wrap whitespace-nowrap">
          <span className="text-slate-700 font-medium">
            {isDouble ? `Das Doppelte von ${n} ist` : `Die Hälfte von ${n} ist`}
          </span>
          <div
            className={`min-w-[40px] px-2 h-7 border-2 rounded-md flex items-center justify-center font-bold text-xs sm:text-sm select-none ${
              isSolution
                ? isBw
                  ? 'border-black text-black bg-white'
                  : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white'
            }`}
          >
            {isSolution ? result : ''}
          </div>
          <span className="text-slate-700">.</span>
        </div>

        {/* Zeile 2: Rechnung */}
        <div className="flex items-center gap-1.5 text-xs sm:text-sm font-mono whitespace-nowrap">
          {isDouble ? (
            <>
              <span className="font-bold text-slate-800">{n} + {n} =</span>
              <div
                className={`min-w-[40px] px-2 h-7 border-2 rounded-md flex items-center justify-center font-bold text-xs sm:text-sm select-none ${
                  isSolution
                    ? isBw
                      ? 'border-black text-black bg-white'
                      : 'border-slate-600 text-blue-700 bg-blue-50/60'
                    : 'border-slate-400 border-dashed bg-white'
                }`}
              >
                {isSolution ? result : ''}
              </div>
            </>
          ) : (
            <>
              <div
                className={`min-w-[40px] px-2 h-7 border-2 rounded-md flex items-center justify-center font-bold text-xs sm:text-sm select-none ${
                  isSolution
                    ? isBw
                      ? 'border-black text-black bg-white'
                      : 'border-slate-600 text-blue-700 bg-blue-50/60'
                    : 'border-slate-400 border-dashed bg-white'
                }`}
              >
                {isSolution ? result : ''}
              </div>
              <span className="font-bold text-slate-800">+</span>
              <div
                className={`min-w-[40px] px-2 h-7 border-2 rounded-md flex items-center justify-center font-bold text-xs sm:text-sm select-none ${
                  isSolution
                    ? isBw
                      ? 'border-black text-black bg-white'
                      : 'border-slate-600 text-blue-700 bg-blue-50/60'
                    : 'border-slate-400 border-dashed bg-white'
                }`}
              >
                {isSolution ? result : ''}
              </div>
              <span className="font-bold text-slate-800">= {n}</span>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
// ── 1. HundertertafelCard ──────────────────────────────────────────
export function parseHundertertafelItemData(
  item: unknown,
  index = 0
): HundertertafelItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (!item) return null

  let rawItem = item
  if (typeof rawItem === 'string') {
    try {
      rawItem = JSON.parse(rawItem)
    } catch {
      const match = (rawItem as string).match(/(\d+)/)
      if (match) {
        const c = parseInt(match[1], 10)
        return {
          type: 'punktefeld',
          prefix: defaultPrefix,
          count: c,
          zehner: Math.floor(c / 10),
          einer: c % 10,
          ergaenzung100: 100 - c,
        }
      }
      return null
    }
  }

  if (typeof rawItem !== 'object' || rawItem === null) return null
  const obj = rawItem as Record<string, unknown>
  const type = (obj.type as string) || (obj.center !== undefined ? 'kreuz' : obj.solution !== undefined ? 'raetsel' : 'nachbarzehner')
  
  if (type === 'kreuz' || obj.center !== undefined) {
    const center = Number(obj.center || 0)
    return {
      type: 'kreuz',
      prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
      center,
      top: Number(obj.top ?? center - 10),
      bottom: Number(obj.bottom ?? center + 10),
      left: Number(obj.left ?? center - 1),
      right: Number(obj.right ?? center + 1),
      zehner: Number(obj.zehner ?? Math.floor(center / 10)),
      einer: Number(obj.einer ?? (center % 10)),
    }
  }

  if (type === 'raetsel' || obj.text !== undefined) {
    return {
      type: 'raetsel',
      prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
      text: String(obj.text || ''),
      zehner: Number(obj.zehner || 0),
      einer: Number(obj.einer || 0),
      solution: Number(obj.solution ?? (Number(obj.zehner || 0) * 10 + Number(obj.einer || 0))),
    }
  }

  if (type === 'nachbarzehner' || obj.lowerZehner !== undefined) {
    const num = Number(obj.num || 0)
    return {
      type: 'nachbarzehner',
      prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
      num,
      lowerZehner: Number(obj.lowerZehner ?? Math.floor(num / 10) * 10),
      upperZehner: Number(obj.upperZehner ?? (Math.floor(num / 10) * 10 + 10)),
    }
  }

  if (
    type === 'punktefeld' ||
    obj.highlightCount !== undefined ||
    obj.count !== undefined ||
    (obj.zehner !== undefined && obj.einer !== undefined)
  ) {
    const count = Number(obj.count ?? obj.highlightCount ?? ((Number(obj.zehner || 0) * 10) + Number(obj.einer || 0)))
    const zehner = Number(obj.zehner ?? Math.floor(count / 10))
    const einer = Number(obj.einer ?? (count % 10))
    const ergaenzung100 = Number(obj.ergaenzung100 ?? (100 - count))
    return {
      type: 'punktefeld',
      prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
      count,
      zehner,
      einer,
      ergaenzung100,
    }
  }

  if (type === 'stellenwert' || (obj.num !== undefined && obj.ergaenzung100 !== undefined)) {
    const num = Number(obj.num || 0)
    const zehner = Number(obj.zehner ?? Math.floor(num / 10))
    const einer = Number(obj.einer ?? (num % 10))
    const ergaenzung100 = Number(obj.ergaenzung100 ?? (100 - num))
    return {
      type: 'stellenwert',
      prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
      num,
      zehner,
      einer,
      ergaenzung100,
    }
  }

  return null
}


export function HundredDotFieldSVG({
  count,
  colorMode = 'color',
}: {
  count: number
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  return (
    <svg width="145" height="145" viewBox="0 0 145 145" className="select-none overflow-visible">
      <line x1="72.5" y1="2" x2="72.5" y2="143" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 2" />
      <line x1="2" y1="72.5" x2="143" y2="72.5" stroke="#cbd5e1" strokeWidth="1.5" strokeDasharray="3 2" />
      {Array.from({ length: 100 }, (_, idx) => {
        const row = Math.floor(idx / 10)
        const col = idx % 10
        const cx = 9 + col * 12.5 + (col >= 5 ? 5 : 0)
        const cy = 9 + row * 12.5 + (row >= 5 ? 5 : 0)
        const isFilled = idx < count
        return (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={4.5}
            fill={isFilled ? (isBw ? '#111827' : '#2563eb') : 'white'}
            stroke={isFilled ? (isBw ? '#000000' : '#1d4ed8') : '#94a3b8'}
            strokeWidth="1.2"
          />
        )
      })}
    </svg>
  )
}


export function HundertertafelCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: HundertertafelItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix } = data

  if (data.type === 'kreuz') {
    const { center, top, bottom, left, right, zehner, einer } = data
    return (
      <div className="py-1.5 space-y-1.5 flex flex-col justify-between break-inside-avoid">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
            {prefix}
          </span>
          <span className="text-xs text-slate-600 font-medium">Hundertertafel-Ausschnitt:</span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-around gap-4 py-1">
          {/* 3x3 Kreuz */}
          <div className="w-[108px] h-[108px] grid grid-cols-3 grid-rows-3 gap-1 select-none">
            {/* Row 0 */}
            <div />
            <div
              className={`w-8 h-8 rounded border-2 flex items-center justify-center font-mono font-bold text-sm ${
                isSolution
                  ? isBw
                    ? 'border-black text-black bg-white'
                    : 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                  : 'border-slate-400 border-dashed bg-white text-transparent'
              }`}
            >
              {isSolution ? top : ''}
            </div>
            <div />

            {/* Row 1 */}
            <div
              className={`w-8 h-8 rounded border-2 flex items-center justify-center font-mono font-bold text-sm ${
                isSolution
                  ? isBw
                    ? 'border-black text-black bg-white'
                    : 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                  : 'border-slate-400 border-dashed bg-white text-transparent'
              }`}
            >
              {isSolution ? left : ''}
            </div>
            <div
              className={`w-8 h-8 rounded border-2 flex items-center justify-center font-mono font-bold text-sm ${
                isBw ? 'border-black bg-slate-100 text-black' : 'border-slate-800 bg-amber-100 text-amber-950'
              }`}
            >
              {center}
            </div>
            <div
              className={`w-8 h-8 rounded border-2 flex items-center justify-center font-mono font-bold text-sm ${
                isSolution
                  ? isBw
                    ? 'border-black text-black bg-white'
                    : 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                  : 'border-slate-400 border-dashed bg-white text-transparent'
              }`}
            >
              {isSolution ? right : ''}
            </div>

            {/* Row 2 */}
            <div />
            <div
              className={`w-8 h-8 rounded border-2 flex items-center justify-center font-mono font-bold text-sm ${
                isSolution
                  ? isBw
                    ? 'border-black text-black bg-white'
                    : 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                  : 'border-slate-400 border-dashed bg-white text-transparent'
              }`}
            >
              {isSolution ? bottom : ''}
            </div>
            <div />
          </div>

          {/* Stellenwert-Zerlegung */}
          <div className="flex flex-col gap-1.5 font-mono text-xs sm:text-sm">
            <div className="flex items-center gap-1.5 whitespace-nowrap">
              <span className="font-bold text-slate-900">{center}</span>
              <span className="font-bold text-gray-400">=</span>
              <div
                className={`w-8 h-7 rounded border-2 flex items-center justify-center font-bold text-xs ${
                  isSolution
                    ? isBw ? 'border-black text-black bg-white' : 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                    : 'border-slate-400 border-dashed bg-white text-transparent'
                }`}
              >
                {isSolution ? zehner : ''}
              </div>
              <span className="font-bold text-slate-800">Z</span>
              <span className="font-bold text-gray-400">+</span>
              <div
                className={`w-8 h-7 rounded border-2 flex items-center justify-center font-bold text-xs ${
                  isSolution
                    ? isBw ? 'border-black text-black bg-white' : 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                    : 'border-slate-400 border-dashed bg-white text-transparent'
                }`}
              >
                {isSolution ? einer : ''}
              </div>
              <span className="font-bold text-slate-800">E</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (data.type === 'raetsel') {
    return (
      <div className="py-1.5 space-y-1.5 break-inside-avoid">
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
            {prefix}
          </span>
          <span className="text-xs sm:text-sm text-slate-800 font-medium leading-relaxed">
            {data.text}
          </span>
        </div>
        <div className="flex items-center gap-2 pt-1 font-mono text-xs sm:text-sm">
          <span className="text-slate-600 font-sans text-xs">Gesuchte Zahl:</span>
          <div
            className={`min-w-[50px] px-2 h-7 rounded border-2 flex items-center justify-center font-bold ${
              isSolution
                ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white text-transparent'
            }`}
          >
            {isSolution ? `${data.solution}` : ''}
          </div>
          {isSolution && (
            <span className="text-gray-400 text-xs font-normal">
              ({data.zehner} Z + {data.einer} E)
            </span>
          )}
        </div>
      </div>
    )
  }

  if (data.type === 'punktefeld') {
    const { count, zehner, einer, ergaenzung100 } = data
    return (
      <div className="py-1.5 print:py-1 space-y-2 print:space-y-1 flex flex-col items-center break-inside-avoid">
        <div className="w-full flex items-center gap-2">
          <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
            {prefix}
          </span>
          <span className="text-xs text-slate-600 font-medium">Hunderterfeld (10x10 Punktefeld):</span>
        </div>

        {/* 10x10 SVG Punktefeld mit 5er-Struktur */}
        <div className="flex justify-center py-1 print:py-0.5">
          <HundredDotFieldSVG count={count} colorMode={colorMode} />
        </div>

        {/* Rechnungen sauber unter dem Punktefeld angeordnet - kein horizontaler Überlauf */}
        <div className="w-full flex flex-col items-center gap-2 print:gap-1 font-mono text-xs sm:text-sm pt-1 print:pt-0.5">
          <div className="flex items-center justify-center gap-1.5 whitespace-nowrap">
            <span className="text-slate-600 font-sans text-xs">Punkte:</span>
            <div
              className={`w-11 h-7 rounded border-2 flex items-center justify-center font-bold text-xs ${
                isSolution
                  ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                  : 'border-slate-400 border-dashed bg-white text-transparent'
              }`}
            >
              {isSolution ? count : ''}
            </div>
            <span className="text-slate-700 font-sans text-xs flex items-center gap-1.5">
              <span>=</span>
              <span
                className={`inline-flex w-7 h-7 min-w-[28px] min-h-[28px] rounded border-2 items-center justify-center font-mono font-bold text-xs ${
                  isSolution
                    ? isBw ? 'border-black text-black' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                    : 'border-slate-400 border-dashed bg-white text-transparent'
                }`}
              >
                {isSolution ? zehner : ''}
              </span>
              <span>Z +</span>
              <span
                className={`inline-flex w-7 h-7 min-w-[28px] min-h-[28px] rounded border-2 items-center justify-center font-mono font-bold text-xs ${
                  isSolution
                    ? isBw ? 'border-black text-black' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                    : 'border-slate-400 border-dashed bg-white text-transparent'
                }`}
              >
                {isSolution ? einer : ''}
              </span>
              <span>E</span>
            </span>
          </div>

          <div className="flex items-center justify-center gap-1.5 whitespace-nowrap text-xs">
            <span className="text-slate-600 font-sans">Ergänzen:</span>
            <div
              className={`w-11 h-7 rounded border-2 flex items-center justify-center font-bold text-xs ${
                isSolution
                  ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                  : 'border-slate-400 border-dashed bg-white text-transparent'
              }`}
            >
              {isSolution ? count : ''}
            </div>
            <span className="font-bold">+</span>
            <div
              className={`w-11 h-7 rounded border-2 flex items-center justify-center font-bold text-xs ${
                isSolution
                  ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                  : 'border-slate-400 border-dashed bg-white text-transparent'
              }`}
            >
              {isSolution ? ergaenzung100 : ''}
            </div>
            <span className="font-bold">= 100</span>
          </div>
        </div>
      </div>
    )
  }

  if (data.type === 'stellenwert') {
    const { num, zehner, einer, ergaenzung100 } = data
    return (
      <div className="py-1.5 print:py-1 space-y-1.5 print:space-y-1 flex flex-col justify-between break-inside-avoid">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
            {prefix}
          </span>
          <span className="text-xs text-slate-600 font-medium">Stellenwerttafel & Ergänzen:</span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-around gap-4 print:gap-2 py-1 print:py-0.5">
          {/* Stellenwerttafel Tabelle */}
          <div className="border-2 border-slate-700 rounded-lg overflow-hidden select-none">
            <div className="grid grid-cols-2 text-center text-xs font-bold bg-slate-100 border-b border-slate-300">
              <div className="px-3 py-1 bg-blue-100 text-blue-800 border-r border-slate-300">Z</div>
              <div className="px-3 py-1 bg-emerald-100 text-emerald-800">E</div>
            </div>
            <div className="grid grid-cols-2 text-center font-mono font-bold text-base py-1.5 bg-white">
              <div className="border-r border-slate-300 text-blue-900">{zehner}</div>
              <div className="text-emerald-900">{einer}</div>
            </div>
          </div>

          {/* Aufgaben */}
          <div className="flex flex-col gap-1.5 font-mono text-xs sm:text-sm">
            <div className="flex items-center gap-1.5">
              <span>{zehner * 10} + {einer} =</span>
              <div
                className={`w-10 h-7 rounded border-2 flex items-center justify-center font-bold ${
                  isSolution
                    ? isBw ? 'border-black text-black bg-white' : 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                    : 'border-slate-400 border-dashed bg-white text-transparent'
                }`}
              >
                {isSolution ? num : ''}
              </div>
            </div>
            <div className="flex items-center gap-1.5 text-xs">
              <span className="font-bold">{num}</span>
              <span>+</span>
              <div
                className={`w-9 h-6 rounded border-2 flex items-center justify-center font-bold ${
                  isSolution
                    ? isBw ? 'border-black text-black bg-white' : 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                    : 'border-slate-400 border-dashed bg-white text-transparent'
                }`}
              >
                {isSolution ? ergaenzung100 : ''}
              </div>
              <span>= 100</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // data.type === 'nachbarzehner'
  return (
    <div className="py-1.5 space-y-1.5 break-inside-avoid">
      <div className="flex items-center gap-2">
        <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
          {prefix}
        </span>
        <span className="text-xs text-slate-600 font-medium">Trage die Nachbarzehner ein:</span>
      </div>
      <div className="flex items-center justify-center gap-2 pt-1 font-mono text-xs sm:text-sm">
        <div
          className={`w-12 h-7 rounded border-2 flex items-center justify-center font-bold ${
            isSolution
              ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
              : 'border-slate-400 border-dashed bg-white text-transparent'
          }`}
        >
          {isSolution ? data.lowerZehner : ''}
        </div>
        <span className="font-bold text-gray-400">&lt;</span>
        <span className="font-bold text-slate-900 px-1">{data.num}</span>
        <span className="font-bold text-gray-400">&lt;</span>
        <div
          className={`w-12 h-7 rounded border-2 flex items-center justify-center font-bold ${
            isSolution
              ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
              : 'border-slate-400 border-dashed bg-white text-transparent'
          }`}
        >
          {isSolution ? data.upperZehner : ''}
        </div>
      </div>
    </div>
  )
}


// ── 2. HalbschriftlichCard ──────────────────────────────────────────
export function parseHalbschriftlichItemData(
  item: unknown,
  index = 0
): HalbschriftlichItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  if (obj.num1 !== undefined && obj.num2 !== undefined) {
    const num1 = Number(obj.num1)
    const num2 = Number(obj.num2)
    const op = (obj.op === '-' ? '-' : '+') as '+' | '-'
    const ten = Math.floor(num2 / 10) * 10
    const one = num2 % 10
    const step1Ten = Number(obj.step1Ten ?? ten)
    const step1Res = Number(obj.step1Res ?? (op === '+' ? num1 + ten : num1 - ten))
    const step2One = Number(obj.step2One ?? one)
    const result = Number(obj.result ?? (op === '+' ? step1Res + one : step1Res - one))

    return {
      prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
      num1,
      num2,
      op,
      step1Ten,
      step1Res,
      step2One,
      result,
    }
  }
  return null
}


export function HalbschriftlichCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: HalbschriftlichItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, num1, num2, op, step1Ten, step1Res, step2One, result } = data

  return (
    <div className="py-1.5 space-y-1.5 break-inside-avoid">
      {/* Hauptaufgabe */}
      <div className="flex items-center gap-2 font-mono text-sm sm:text-base border-b-2 border-slate-400 pb-1">
        <span className="font-bold text-gray-500 text-sm select-none min-w-[20px]">
          {prefix}
        </span>
        <span className="font-bold text-slate-900">
          {num1} {op} {num2}
        </span>
        <span className="font-bold text-gray-400">=</span>
        <div
          className={`w-11 h-7 rounded border-2 flex items-center justify-center font-bold text-sm ${
            isSolution
              ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
              : 'border-slate-400 border-dashed bg-white text-transparent'
          }`}
        >
          {isSolution ? result : ''}
        </div>
      </div>

      {/* Rechenweg in 2 Schritten */}
      <div className="pl-6 space-y-1 pt-0.5 font-mono text-xs sm:text-sm text-slate-700">
        {/* Schritt 1: Zehner */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-gray-400 font-sans w-16">1. Schritt:</span>
          <span>{num1} {op} {step1Ten} =</span>
          <div
            className={`w-9 h-6 rounded border-2 flex items-center justify-center font-bold text-xs ${
              isSolution
                ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white text-transparent'
            }`}
          >
            {isSolution ? step1Res : ''}
          </div>
        </div>

        {/* Schritt 2: Einer */}
        <div className="flex items-center gap-1.5">
          <span className="text-[11px] text-gray-400 font-sans w-16">2. Schritt:</span>
          <div
            className={`w-9 h-6 rounded border-2 flex items-center justify-center font-bold text-xs ${
              isSolution
                ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white text-transparent'
            }`}
          >
            {isSolution ? step1Res : ''}
          </div>
          <span>{op} {step2One} =</span>
          <div
            className={`w-9 h-6 rounded border-2 flex items-center justify-center font-bold text-xs ${
              isSolution
                ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white text-transparent'
            }`}
          >
            {isSolution ? result : ''}
          </div>
        </div>
      </div>
    </div>
  )
}


// ── 3. EinmaleinsCard ──────────────────────────────────────────────
export function parseEinmaleinsItemData(
  item: unknown,
  index = 0
): EinmaleinsItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  if (obj.rows !== undefined && obj.cols !== undefined) {
    const rows = Number(obj.rows)
    const cols = Number(obj.cols)
    return {
      prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
      rows,
      cols,
      product: Number(obj.product ?? rows * cols),
    }
  }
  return null
}


export function EinmaleinsCard({
  data,
  isSolution = false,
  colorMode = 'color',
  frameless = false,
  productOnly = false,
  showTausch = false,
}: {
  data: EinmaleinsItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
  frameless?: boolean
  productOnly?: boolean
  showTausch?: boolean
}) {
  const isBw = colorMode === 'bw'
  const { prefix, rows, cols, product } = data

  const renderSlot = (val: number | string, minW = 'min-w-[34px] w-9') => (
    <div
      className={`inline-flex ${minW} px-1.5 h-7 shrink-0 border items-center justify-center font-bold text-sm font-mono align-middle ${
        isSolution
          ? isBw ? 'border-black text-black bg-white' : 'border-emerald-600 text-emerald-700 bg-white'
          : 'border-slate-400 border-dashed bg-white text-transparent'
      }`}
    >
      {isSolution ? val : ''}
    </div>
  )

  if (showTausch) {
    return (
      <div className="py-1.5 px-2 rounded border border-slate-200/80 bg-white space-y-1.5 break-inside-avoid min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="font-bold text-gray-500 font-mono text-xs select-none min-w-[18px]">
            {prefix}
          </span>
          <span className="text-[11px] text-slate-600 font-medium">
            Malaufgabe &amp; Tauschaufgabe
          </span>
        </div>
        <div className="grid grid-cols-1 gap-y-1.5 font-mono text-sm text-slate-800">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="text-gray-400 text-[10px] uppercase font-sans w-12 shrink-0">Mal:</span>
            <span className="font-bold">{rows}</span>
            <span>·</span>
            <span className="font-bold">{cols}</span>
            <span>=</span>
            {renderSlot(product)}
          </div>
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="text-gray-400 text-[10px] uppercase font-sans w-12 shrink-0">Tausch:</span>
            {renderSlot(cols, 'min-w-[28px] w-7')}
            <span>·</span>
            {renderSlot(rows, 'min-w-[28px] w-7')}
            <span>=</span>
            {renderSlot(product)}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div
      className={`py-1 px-1.5 flex items-center gap-2 break-inside-avoid min-w-0 font-mono text-sm text-slate-800 ${
        frameless ? '' : 'rounded border border-slate-200/70 bg-white'
      }`}
    >
      <span className="font-bold text-gray-500 font-mono text-xs select-none min-w-[18px] shrink-0">
        {prefix}
      </span>
      <div className="flex items-center gap-1.5 flex-wrap min-w-0">
        <span className="font-bold">{rows}</span>
        <span>·</span>
        <span className="font-bold">{cols}</span>
        <span>=</span>
        {renderSlot(product)}
      </div>
    </div>
  )
}


// ── 7. DienesBlocksSVG & DienesBlocksCard (Zehnerstangen & Einerwürfel) ──
export function DienesBlocksSVG({
  zehner,
  einer,
  colorMode = 'color',
}: {
  zehner: number
  einer: number
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const rodWidth = 8
  const rodHeight = 50
  const rodGap = 4
  const cubeSize = 8
  const cubeGap = 3

  const totalRodWidth = zehner * (rodWidth + rodGap)
  const einerCols = Math.ceil(einer / 5)
  const totalCubeWidth = einerCols * (cubeSize + cubeGap)
  const totalWidth = Math.max(90, totalRodWidth + 14 + totalCubeWidth + 10)
  const totalHeight = 56

  return (
    <svg
      width={totalWidth}
      height={totalHeight}
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      className="overflow-visible select-none inline-block"
    >
      {/* Zehnerstangen */}
      {Array.from({ length: zehner }).map((_, zIdx) => {
        const x = 4 + zIdx * (rodWidth + rodGap)
        const y = 3
        return (
          <g key={`rod-${zIdx}`}>
            <rect
              x={x}
              y={y}
              width={rodWidth}
              height={rodHeight}
              rx={1}
              fill={isBw ? '#e2e8f0' : '#bfdbfe'}
              stroke="#1e293b"
              strokeWidth="1.2"
            />
            {Array.from({ length: 9 }).map((_, divIdx) => {
              const divY = y + (divIdx + 1) * (rodHeight / 10)
              return (
                <line
                  key={`div-${divIdx}`}
                  x1={x}
                  y1={divY}
                  x2={x + rodWidth}
                  y2={divY}
                  stroke="#475569"
                  strokeWidth="0.8"
                />
              )
            })}
          </g>
        )
      })}

      {/* Trennung zwischen Z und E */}
      {zehner > 0 && einer > 0 && (
        <line
          x1={totalRodWidth + 8}
          y1={6}
          x2={totalRodWidth + 8}
          y2={50}
          stroke="#cbd5e1"
          strokeWidth="1"
          strokeDasharray="2,2"
        />
      )}

      {/* Einerwürfel */}
      {Array.from({ length: einer }).map((_, eIdx) => {
        const col = Math.floor(eIdx / 5)
        const row = eIdx % 5
        const x = totalRodWidth + 14 + col * (cubeSize + cubeGap)
        const y = 3 + row * (cubeSize + 2)
        return (
          <rect
            key={`cube-${eIdx}`}
            x={x}
            y={y}
            width={cubeSize}
            height={cubeSize}
            rx={1}
            fill={isBw ? '#f8fafc' : '#fef08a'}
            stroke="#1e293b"
            strokeWidth="1"
          />
        )
      })}
    </svg>
  )
}


export function parseDienesBlockItemData(item: unknown, index = 0): DienesBlockItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const num = Number(obj.number ?? 0)
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : letters[index] || `${index + 1})`,
    number: num,
    zehner: Number(obj.zehner ?? Math.floor(num / 10)),
    einer: Number(obj.einer ?? (num % 10)),
  }
}


export function DienesBlocksCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: DienesBlockItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, number, zehner, einer } = data

  const renderSlot = (val: number | string, minW = 'min-w-[32px]') => (
    <div
      className={`inline-flex px-1.5 h-7 rounded border-2 items-center justify-center font-bold text-xs font-mono align-middle ${minW} ${
        isSolution
          ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
          : 'border-slate-400 border-dashed bg-white text-transparent'
      }`}
    >
      {isSolution ? String(val) : ''}
    </div>
  )

  return (
    <div className="py-1.5 space-y-1.5 flex flex-col justify-between break-inside-avoid">
      <div className="flex items-center gap-2">
        <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
          {prefix}
        </span>
        <span className="text-xs text-slate-600 font-medium">Bündeln (Zehner und Einer):</span>
      </div>

      <div className="flex justify-center py-1">
        <DienesBlocksSVG zehner={zehner} einer={einer} colorMode={colorMode} />
      </div>

      <div className="flex items-center justify-center gap-1.5 pt-0.5 font-mono text-xs sm:text-sm">
        {renderSlot(zehner)}
        <span className="font-bold text-blue-800">Z</span>
        <span className="text-gray-400 font-bold">+</span>
        {renderSlot(einer)}
        <span className="font-bold text-amber-700">E</span>
        <span className="text-gray-400 font-bold">=</span>
        {renderSlot(number, 'min-w-[42px]')}
      </div>
    </div>
  )
}


// ── 8. NachbarzahlenK2Card (ZR 100 mit Nachbarzehnern) ────────────────
export function parseNachbarzahlenK2ItemData(item: unknown, index = 0): NachbarzahlenK2ItemData | null {
  if (!item) return null
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`

  let rawItem = item
  if (typeof rawItem === 'string') {
    try {
      rawItem = JSON.parse(rawItem)
    } catch {
      const match = (rawItem as string).match(/(\d+)/)
      if (match) {
        const num = parseInt(match[1], 10)
        const prevTen = Math.floor(num / 10) * 10
        return {
          prefix: defaultPrefix,
          num,
          prevTen,
          prev: num - 1,
          next: num + 1,
          nextTen: prevTen + 10,
        }
      }
      return null
    }
  }

  if (typeof rawItem !== 'object' || rawItem === null) return null
  const obj = rawItem as Record<string, unknown>
  const num = Number(obj.num ?? 0)
  const prevTen = Number(obj.prevTen ?? Math.floor(num / 10) * 10)
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
    num,
    prevTen,
    prev: Number(obj.prev ?? num - 1),
    next: Number(obj.next ?? num + 1),
    nextTen: Number(obj.nextTen ?? prevTen + 10),
  }
}


export function NachbarzahlenK2Card({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: NachbarzahlenK2ItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, num, prevTen, prev, next, nextTen } = data

  const renderSlot = (val: number | string, highlight = false) => (
    <div
      className={`w-10 sm:w-11 h-8 sm:h-8.5 rounded border-2 flex items-center justify-center font-bold text-xs sm:text-sm font-mono ${
        highlight
          ? 'border-blue-600 bg-blue-100/70 text-blue-900 shadow-2xs'
          : isSolution
          ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
          : 'border-slate-400 border-dashed bg-white text-transparent'
      }`}
    >
      {highlight || isSolution ? String(val) : ''}
    </div>
  )

  return (
    <div className="py-1.5 print:py-1 space-y-1.5 print:space-y-1 w-full min-w-0 break-inside-avoid">
      <div className="flex items-center gap-2">
        <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
          {prefix}
        </span>
        <span className="text-xs text-slate-600 font-medium">Nachbarzehner, Vorgänger und Nachfolger:</span>
      </div>

      <div className="w-full py-1 print:py-0.5">
        <div className="grid grid-cols-5 gap-1.5 sm:gap-3 text-center items-end w-full">
          {/* Spalte 1: Nachbarzehner */}
          <div className="flex flex-col items-center gap-1.5 min-w-0">
            <span className="text-[10px] sm:text-xs font-medium text-slate-600 leading-tight text-center">
              Nachbarzehner
            </span>
            {renderSlot(prevTen)}
          </div>

          {/* Spalte 2: Vorgänger */}
          <div className="flex flex-col items-center gap-1.5 min-w-0">
            <span className="text-[10px] sm:text-xs font-medium text-slate-600 leading-tight text-center">
              Vorgänger
            </span>
            {renderSlot(prev)}
          </div>

          {/* Spalte 3: Zahl */}
          <div className="flex flex-col items-center gap-1.5 min-w-0">
            <span className="text-[10.5px] sm:text-xs font-bold text-blue-700 leading-tight text-center">
              Zahl
            </span>
            {renderSlot(num, true)}
          </div>

          {/* Spalte 4: Nachfolger */}
          <div className="flex flex-col items-center gap-1.5 min-w-0">
            <span className="text-[10px] sm:text-xs font-medium text-slate-600 leading-tight text-center">
              Nachfolger
            </span>
            {renderSlot(next)}
          </div>

          {/* Spalte 5: Nachbarzehner */}
          <div className="flex flex-col items-center gap-1.5 min-w-0">
            <span className="text-[10px] sm:text-xs font-medium text-slate-600 leading-tight text-center">
              Nachbarzehner
            </span>
            {renderSlot(nextTen)}
          </div>
        </div>
      </div>
    </div>
  )
}


// ── 9. MultiplicationArrayCard (1x1 Punktefeld mit Plus- & Malaufgabe) ──
export function parseMultiplicationArrayItemData(item: unknown, index = 0): MultiplicationArrayItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)', 'g)', 'h)']
  const rows = Number(obj.rows ?? 3)
  const cols = Number(obj.cols ?? 4)
  const product = Number(obj.product ?? rows * cols)
  const plusTerms = Array.isArray(obj.plusTerms) ? (obj.plusTerms as number[]) : Array.from({ length: rows }, () => cols)
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : letters[index] || `${index + 1})`,
    rows,
    cols,
    product,
    plusTerms,
  }
}


export function MultiplicationArrayCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: MultiplicationArrayItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, rows, cols, product, plusTerms } = data

  const renderSlot = (val: number | string, minW = 'min-w-[30px]') => (
    <div
      className={`inline-flex px-1 h-7 shrink-0 rounded border items-center justify-center font-bold text-xs font-mono align-middle ${minW} ${
        isSolution
          ? isBw ? 'border-black text-black bg-white' : 'border-emerald-600 text-emerald-700 bg-white'
          : 'border-slate-400 border-dashed bg-white text-transparent'
      }`}
    >
      {isSolution ? String(val) : ''}
    </div>
  )

  const dotSpacing = 14
  const svgWidth = cols * dotSpacing + 12
  const svgHeight = rows * dotSpacing + 12

  return (
    <div className="py-1.5 px-2 rounded border border-slate-200/80 bg-white space-y-1.5 break-inside-avoid min-w-0">
      <div className="flex items-center gap-1.5 min-w-0">
        <span className="font-bold text-gray-500 font-mono text-xs select-none min-w-[18px] shrink-0">
          {prefix}
        </span>
        <span className="text-[11px] text-slate-600 font-medium leading-tight">
          Punktefeld ({rows} Reihen mit je {cols} Punkten)
        </span>
      </div>

      <div className="flex flex-col items-start gap-2 py-0.5 min-w-0">
        {/* SVG Punktefeld */}
        <div className="p-0.5 flex items-center justify-center flex-shrink-0">
          <svg
            width={svgWidth}
            height={svgHeight}
            viewBox={`0 0 ${svgWidth} ${svgHeight}`}
            className="overflow-visible select-none"
          >
            {Array.from({ length: rows }).map((_, rIdx) =>
              Array.from({ length: cols }).map((_, cIdx) => (
                <circle
                  key={`${rIdx}-${cIdx}`}
                  cx={8 + cIdx * dotSpacing}
                  cy={8 + rIdx * dotSpacing}
                  r={4.2}
                  fill={isBw ? '#000000' : '#2563eb'}
                />
              ))
            )}
          </svg>
        </div>

        {/* Plus- & Malaufgabe */}
        <div className="w-full min-w-0 space-y-1.5 font-mono text-xs">
          {/* Plusaufgabe */}
          <div className="flex flex-wrap items-center gap-1 min-w-0">
            <span className="font-sans text-[11px] text-slate-600 font-semibold mr-0.5 shrink-0">Plusaufgabe:</span>
            {plusTerms.map((term, tIdx) => (
              <React.Fragment key={tIdx}>
                {tIdx > 0 && <span className="text-gray-400 font-bold">+</span>}
                {renderSlot(term, 'min-w-[26px]')}
              </React.Fragment>
            ))}
            <span className="text-gray-400 font-bold">=</span>
            {renderSlot(product, 'min-w-[32px]')}
          </div>

          {/* Malaufgabe */}
          <div className="flex flex-wrap items-center gap-1.5 min-w-0">
            <span className="font-sans text-[11px] text-slate-600 font-semibold mr-0.5 shrink-0">Malaufgabe:</span>
            <span className="font-bold text-slate-800">{rows}</span>
            <span className="text-gray-600 font-bold">·</span>
            <span className="font-bold text-slate-800">{cols}</span>
            <span className="text-gray-400 font-bold">=</span>
            {renderSlot(product, 'min-w-[32px]')}
          </div>
        </div>
      </div>
    </div>
  )
}


// ── 10. DivisionCard (Geteilt-Aufgaben) ─────────────────────────────
export function parseDivisionItemData(item: unknown, index = 0): DivisionItemData | null {
  if (!item) return null
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`

  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    const dividend = Number(obj.dividend ?? 24)
    const divisor = Number(obj.divisor ?? 6)
    const rawRest = obj.remainder ?? obj.rest
    const remainder = rawRest !== undefined ? Number(rawRest) : (dividend % divisor > 0 ? dividend % divisor : undefined)
    const quotient = Number(obj.quotient ?? Math.floor(dividend / divisor))
    return {
      prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
      dividend,
      divisor,
      quotient,
      remainder: remainder !== undefined && remainder > 0 ? remainder : undefined,
    }
  }

  if (typeof item === 'string') {
    const s = item.trim()
    const prefixMatch = s.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const clean = prefixMatch ? s.slice(prefixMatch[0].length).trim() : s

    const m = clean.match(/^(\d+)\s*[:/]\s*(\d+)/)
    if (m) {
      const dividend = parseInt(m[1], 10)
      const divisor = parseInt(m[2], 10)
      const quotient = Math.floor(dividend / divisor)
      const remainder = dividend % divisor
      return {
        prefix,
        dividend,
        divisor,
        quotient,
        remainder: remainder > 0 ? remainder : undefined,
      }
    }
  }

  return null
}


export function DivisionCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: DivisionItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, dividend, divisor, quotient, remainder } = data
  const hasRemainder = remainder !== undefined && remainder > 0

  return (
    <div className="py-1.5 space-y-1 break-inside-avoid">
      <div className="flex items-center gap-2">
        <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
          {prefix}
        </span>
        <span className="text-xs text-slate-600 font-medium">
          {hasRemainder ? 'Division mit Rest:' : 'Geteilt-Aufgabe:'}
        </span>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 py-0.5 font-mono text-sm sm:text-base">
        <span className="font-bold text-slate-900">{dividend}</span>
        <span className="font-bold text-slate-700">:</span>
        <span className="font-bold text-slate-900">{divisor}</span>
        <span className="font-bold text-gray-400">=</span>
        <div
          className={`w-11 h-8 rounded border-2 flex items-center justify-center font-bold text-sm ${
            isSolution
              ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
              : 'border-slate-400 border-dashed bg-white text-transparent'
          }`}
        >
          {isSolution ? quotient : ''}
        </div>

        {hasRemainder && (
          <div className="flex items-center gap-1.5 ml-1">
            <span className="font-bold text-slate-600 text-sm">R</span>
            <div
              className={`w-10 h-8 rounded border-2 flex items-center justify-center font-bold text-sm ${
                isSolution
                  ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-emerald-700 bg-emerald-50/60'
                  : 'border-slate-400 border-dashed bg-white text-transparent'
              }`}
            >
              {isSolution ? remainder : ''}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}


// ── 11. EinmaleinsUmkehrCard (1x1 Aufgabenfamilien) ──────────────────
export function parseEinmaleinsUmkehrItemData(item: unknown, index = 0): EinmaleinsUmkehrItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)']
  const a = Number(obj.a ?? 4)
  const b = Number(obj.b ?? 7)
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : letters[index] || `${index + 1})`,
    a,
    b,
    product: Number(obj.product ?? a * b),
  }
}


export function EinmaleinsUmkehrCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: EinmaleinsUmkehrItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, a, b, product } = data

  const renderSlot = (val: number | string, minW = 'min-w-[36px]') => (
    <div
      className={`inline-flex px-1.5 h-7 rounded border-2 items-center justify-center font-bold text-xs font-mono align-middle ${minW} ${
        isSolution
          ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
          : 'border-slate-400 border-dashed bg-white text-transparent'
      }`}
    >
      {isSolution ? String(val) : ''}
    </div>
  )

  return (
    <div className="py-1.5 space-y-1.5 break-inside-avoid">
      <div className="flex items-center gap-2">
        <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
          {prefix}
        </span>
        <span className="text-xs text-slate-600 font-medium">Aufgabenfamilie (1x1):</span>
      </div>

      <div className="flex flex-row items-center justify-start gap-4 py-1">
        {/* Zahlendreieck links */}
        <div className="relative w-24 h-24 flex items-center justify-center flex-shrink-0 select-none">
          <svg width="90" height="80" viewBox="0 0 100 88" className="overflow-visible">
            <polygon
              points="50,8 8,80 92,80"
              fill={isBw ? '#ffffff' : '#f1f5f9'}
              stroke="#334155"
              strokeWidth="1.8"
            />
            {/* Produkt oben */}
            <circle cx="50" cy="18" r="14" fill={isBw ? '#e2e8f0' : '#bfdbfe'} stroke="#1e293b" strokeWidth="1.4" />
            <text x="50" y="22" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#0f172a">
              {product}
            </text>

            {/* a unten links */}
            <circle cx="22" cy="70" r="12" fill={isBw ? '#f8fafc' : '#fef08a'} stroke="#1e293b" strokeWidth="1.4" />
            <text x="22" y="74" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#0f172a">
              {a}
            </text>

            {/* b unten rechts */}
            <circle cx="78" cy="70" r="12" fill={isBw ? '#f8fafc' : '#fef08a'} stroke="#1e293b" strokeWidth="1.4" />
            <text x="78" y="74" textAnchor="middle" fontSize="11" fontFamily="monospace" fontWeight="bold" fill="#0f172a">
              {b}
            </text>

            {/* Rechenzeichen */}
            <text x="50" y="75" textAnchor="middle" fontSize="14" fontWeight="bold" fill="#64748b">·</text>
          </svg>
        </div>

        {/* 4 Aufgaben strikt untereinander dargestellt */}
        <div className="flex flex-col gap-1.5 font-mono text-xs sm:text-sm text-slate-800 flex-1">
          <div className="flex items-center justify-between gap-1.5 whitespace-nowrap">
            <span>{a} · {b} =</span>
            {renderSlot(product)}
          </div>
          <div className="flex items-center justify-between gap-1.5 whitespace-nowrap">
            <span>{b} · {a} =</span>
            {renderSlot(product)}
          </div>
          <div className="flex items-center justify-between gap-1.5 whitespace-nowrap">
            <span>{product} : {b} =</span>
            {renderSlot(a)}
          </div>
          <div className="flex items-center justify-between gap-1.5 whitespace-nowrap">
            <span>{product} : {a} =</span>
            {renderSlot(b)}
          </div>
        </div>
      </div>
    </div>
  )
}
