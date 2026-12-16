'use client'
import React from 'react'
import { PlacedShape, ShapeCountItem, ShapeType } from '@/lib/generators/mathe/strichlistenGenerator'
import { EbeneFormType, PatternShapeType, PlacedGeoShape, GeoCountSummaryItem, GeometrieFormenZaehlenData, GeometrieMusterItemData, GeometriePunktgitterItemData } from '@/lib/generators/mathe/geometrieGenerator'
import { RaumSymbolType, ArrowDirectionType, PlacedGridSymbol, RaumGitterQuestion, RaumGitterOrientierungData, PlacedArrow, ArrowSummaryItem, RaumPfeileZaehlenData, RaumZeichnenPrompt, RaumGitterZeichnenData } from '@/lib/generators/mathe/raumorientierungGenerator'
import { GeometrieKoerperItemData, KoerperType, AchsensymmetrieItemData, KoerpernetzItemData, LaengenMessenItemData, LaengenUmrechnenItemData, LaengenVergleichItemData } from '@/lib/generators/mathe/klasse2Generator'


// ═════════════════════════════════════════════════════════════════
// STRICHLISTEN-KOMPONENTEN (KLASSE 1: 5er-BÜNDELUNG & HÄUFIGKEITEN)
// ═════════════════════════════════════════════════════════════════

export interface TallyMarksSVGProps {
  count: number // 1 .. 25
  colorMode?: 'color' | 'bw'
  isSolution?: boolean
}


export function TallyMarksSVG({
  count,
  colorMode = 'color',
  isSolution = false,
}: TallyMarksSVGProps) {
  const isBw = colorMode === 'bw'
  const stroke = isSolution
    ? isBw
      ? '#000000'
      : '#2563eb'
    : isBw
    ? '#000000'
    : '#1e293b'

  const safeCount = Math.max(0, Math.min(25, count))
  const bundles = Math.floor(safeCount / 5)
  const remainder = safeCount % 5

  // 5er-Bündel: 4 Striche (x=2, 8, 14, 20) -> Gesamtbreite 22px
  const bundleWidth = 22
  const gap = 14
  const remainderWidth = remainder > 0 ? (remainder - 1) * 6 + 4 : 0
  const totalWidth =
    bundles === 0
      ? Math.max(16, remainderWidth + 8)
      : bundles * bundleWidth +
        Math.max(0, bundles - 1) * gap +
        (remainder > 0 ? gap + remainderWidth : 0) +
        8

  const height = 28
  let currentX = 4
  const elements: React.ReactNode[] = []

  // 1. 5er-Bündel (4 senkrechte Striche + 1 Querstrich)
  for (let b = 0; b < bundles; b++) {
    const gx = currentX
    elements.push(
      <g key={`b-${b}`}>
        {/* 4 senkrechte Striche (Abstand 6px) */}
        <line x1={gx} y1={4} x2={gx} y2={24} stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        <line x1={gx + 6} y1={4} x2={gx + 6} y2={24} stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        <line x1={gx + 12} y1={4} x2={gx + 12} y2={24} stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        <line x1={gx + 18} y1={4} x2={gx + 18} y2={24} stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
        {/* Diagonale Durchstreichung von unten links nach oben rechts */}
        <line x1={gx - 2} y1={23} x2={gx + 20} y2={5} stroke={stroke} strokeWidth="2.5" strokeLinecap="round" />
      </g>
    )
    currentX += bundleWidth + gap
  }

  // 2. Einzelstriche
  if (remainder > 0) {
    for (let r = 0; r < remainder; r++) {
      const sx = currentX + r * 6
      elements.push(
        <line
          key={`r-${r}`}
          x1={sx}
          y1={4}
          x2={sx}
          y2={24}
          stroke={stroke}
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )
    }
  }

  return (
    <svg
      width={totalWidth}
      height={height}
      viewBox={`0 0 ${totalWidth} ${height}`}
      className="overflow-visible inline-block select-none flex-shrink-0"
    >
      {elements}
    </svg>
  )
}


// ── SVG-Symbole für Suchbild & Tabelle ──────────────────────────
export function ShapeIconSVG({
  shape,
  colorMode = 'color',
  size = 22,
}: {
  shape: ShapeType | string
  colorMode?: 'color' | 'bw'
  size?: number
}) {
  const isBw = colorMode === 'bw'
  const s = String(shape || '').toLowerCase().trim()

  if (s === 'star' || s === 'stern') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block select-none flex-shrink-0"
      >
        <polygon
          points="12,2 14.8,8.2 21.5,8.8 16.4,13.4 17.9,20 12,16.5 6.1,20 7.6,13.4 2.5,8.8 9.2,8.2"
          fill={isBw ? '#475569' : '#fef08a'}
          stroke={isBw ? '#000000' : '#ca8a04'}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (s === 'triangle' || s === 'dreieck') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block select-none flex-shrink-0"
      >
        <polygon
          points="12,3 22,21 2,21"
          fill={isBw ? '#cbd5e1' : '#bae6fd'}
          stroke={isBw ? '#000000' : '#0284c7'}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (s === 'square' || s === 'quadrat') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block select-none flex-shrink-0"
      >
        <rect
          x="4"
          y="4"
          width="16"
          height="16"
          rx="1.5"
          fill={isBw ? '#ffffff' : '#dcfce7'}
          stroke={isBw ? '#000000' : '#16a34a'}
          strokeWidth="1.8"
        />
      </svg>
    )
  }

  if (s === 'rectangle' || s === 'rechteck') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block select-none flex-shrink-0"
      >
        <rect
          x="2"
          y="6"
          width="20"
          height="12"
          rx="1.5"
          fill={isBw ? '#cbd5e1' : '#fef3c7'}
          stroke={isBw ? '#000000' : '#d97706'}
          strokeWidth="1.8"
        />
      </svg>
    )
  }

  // circle / kreis
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="inline-block select-none flex-shrink-0"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        fill={isBw ? '#ffffff' : '#fecdd3'}
        stroke={isBw ? '#000000' : '#e11d48'}
        strokeWidth={isBw ? 2 : 1.8}
      />
    </svg>
  )
}


// ── Suchbild-Kasten mit garantierten überlappungsfreien Formen ───
export function ShapeSearchBoxSVG({
  shapes,
  colorMode = 'color',
}: {
  shapes: PlacedShape[]
  colorMode?: 'color' | 'bw'
}) {
  return (
    <div className="w-full h-28 border-2 border-slate-300 rounded-xl bg-slate-50/50 relative overflow-hidden flex items-center justify-center p-2 print:border-gray-400 print:bg-white select-none">
      <svg
        viewBox="0 0 560 110"
        className="w-full h-full max-h-[105px] overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        {shapes.map((s) => {
          const cx = s.col * 70 + 35 + s.offsetX
          const cy = s.row * 36.6 + 18.3 + s.offsetY
          return (
            <g key={s.id} transform={`translate(${cx - 12}, ${cy - 12})`}>
              <ShapeIconSVG shape={s.shape} colorMode={colorMode} size={24} />
            </g>
          )
        })}
      </svg>
    </div>
  )
}


// ── Parser & Komponenten für Sektion 1: Strichlisten ablesen ────
export interface StrichlisteAblesenData {
  prefix?: string
  count: number
}


export function parseStrichlisteAblesenData(
  item: unknown,
  index = 0
): StrichlisteAblesenData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null

  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    const count = Number(obj.count ?? obj.anzahl ?? obj.number ?? 0)
    const prefix =
      typeof obj.prefix === 'string' && obj.prefix.trim()
        ? obj.prefix.trim()
        : defaultPrefix
    if (count > 0) {
      return { prefix, count }
    }
  }

  if (typeof item === 'string') {
    const trimmed = item.trim()
    const prefixMatch = trimmed.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const cleanStr = prefixMatch ? trimmed.slice(prefixMatch[0].length).trim() : trimmed

    const numMatch = cleanStr.match(/\d+/)
    if (numMatch) {
      const count = parseInt(numMatch[0], 10)
      if (count > 0) {
        return { prefix, count }
      }
    }
  }

  return null
}


export function StrichlisteAblesenItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: StrichlisteAblesenData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { prefix, count } = data
  const isBw = colorMode === 'bw'

  return (
    <div className="flex items-center gap-2 py-1.5 whitespace-nowrap">
      {prefix && (
        <span className="font-semibold text-gray-500 text-sm min-w-[20px] font-mono select-none">
          {prefix}
        </span>
      )}
      <div className="flex items-center min-w-[70px]">
        <TallyMarksSVG count={count} colorMode={colorMode} />
      </div>
      <span className="font-bold text-gray-600 text-base mx-1 select-none">=</span>
      <div className="flex items-center flex-shrink-0">
        {isSolution ? (
          <span
            className={`inline-flex w-11 h-8 border-2 rounded print:border-black items-center justify-center font-mono font-bold text-base select-none ${
              isBw
                ? 'border-black text-black bg-white'
                : 'border-slate-600 text-blue-700 bg-blue-50/60'
            }`}
          >
            {count}
          </span>
        ) : (
          <span
            className={`inline-flex w-11 h-8 border-2 border-dashed rounded print:border-black items-center justify-center font-mono text-base bg-white select-none ${
              isBw ? 'border-slate-600' : 'border-slate-400'
            }`}
          />
        )}
      </div>
    </div>
  )
}


// ── Parser & Komponenten für Sektion 2: Strichlisten zeichnen ───
export interface StrichlisteZeichnenData {
  prefix?: string
  count: number
}


export function parseStrichlisteZeichnenData(
  item: unknown,
  index = 0
): StrichlisteZeichnenData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null

  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    const count = Number(obj.count ?? obj.anzahl ?? obj.number ?? 0)
    const prefix =
      typeof obj.prefix === 'string' && obj.prefix.trim()
        ? obj.prefix.trim()
        : defaultPrefix
    if (count > 0) {
      return { prefix, count }
    }
  }

  if (typeof item === 'string') {
    const trimmed = item.trim()
    const prefixMatch = trimmed.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const cleanStr = prefixMatch ? trimmed.slice(prefixMatch[0].length).trim() : trimmed

    const numMatch = cleanStr.match(/\d+/)
    if (numMatch) {
      const count = parseInt(numMatch[0], 10)
      if (count > 0) {
        return { prefix, count }
      }
    }
  }

  return null
}


export function StrichlisteZeichnenItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: StrichlisteZeichnenData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { prefix, count } = data
  const isBw = colorMode === 'bw'

  return (
    <div className="flex items-center gap-2 py-1.5 whitespace-nowrap">
      {prefix && (
        <span className="font-semibold text-gray-500 text-sm min-w-[20px] font-mono select-none">
          {prefix}
        </span>
      )}
      <span className="font-mono text-base font-bold text-gray-900 min-w-[34px] select-none">
        {count} =
      </span>
      <div
        className={`w-44 h-11 border-2 border-dashed rounded-md flex items-center px-3 bg-white select-none ${
          isBw ? 'border-slate-600' : 'border-slate-400'
        }`}
      >
        {isSolution && (
          <TallyMarksSVG count={count} colorMode={colorMode} isSolution={true} />
        )}
      </div>
    </div>
  )
}


// ── Parser & Komponenten für Sektion 3: Zählen & Häufigkeiten ──
export interface StrichlisteZaehlenDataParsed {
  shapes: PlacedShape[]
  summary: ShapeCountItem[]
}


export function parseStrichlisteZaehlenData(
  item: unknown
): StrichlisteZaehlenDataParsed | null {
  if (!item) return null

  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (Array.isArray(obj.shapes) && Array.isArray(obj.summary)) {
      return {
        shapes: obj.shapes as PlacedShape[],
        summary: obj.summary as ShapeCountItem[],
      }
    }
  }

  return null
}


export function StrichlisteZaehlenItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: StrichlisteZaehlenDataParsed
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { shapes, summary } = data
  const isBw = colorMode === 'bw'

  return (
    <div className="space-y-3 my-2 w-full">
      {/* 1. Suchbild Box mit Formen */}
      <ShapeSearchBoxSVG shapes={shapes} colorMode={colorMode} />

      {/* 2. Auswertungs-Tabelle */}
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-sm sm:text-base">
          <thead>
            <tr className="border-b border-slate-300 text-xs font-semibold text-slate-500 uppercase tracking-wider">
              <th className="py-1 px-3 text-left w-32">Form</th>
              <th className="py-1 px-3 text-left">Strichliste</th>
              <th className="py-1 px-3 text-center w-28">Anzahl</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-200">
            {summary.map((row) => (
              <tr key={row.shape} className="h-10">
                <td className="py-1 px-3 flex items-center gap-2">
                  <ShapeIconSVG shape={row.shape} colorMode={colorMode} size={22} />
                  <span className="font-medium text-gray-800 text-sm">{row.label}</span>
                </td>
                <td className="py-1 px-3">
                  <div
                    className={`w-40 h-8 border-2 border-dashed rounded flex items-center px-2 bg-white select-none ${
                      isBw ? 'border-slate-600' : 'border-slate-400'
                    }`}
                  >
                    {isSolution && (
                      <TallyMarksSVG
                        count={row.count}
                        colorMode={colorMode}
                        isSolution={true}
                      />
                    )}
                  </div>
                </td>
                <td className="py-1 px-3 text-center">
                  {isSolution ? (
                    <span
                      className={`inline-flex w-10 h-7 border-2 rounded print:border-black items-center justify-center font-mono font-bold text-sm ${
                        isBw
                          ? 'border-black text-black bg-white'
                          : 'border-slate-600 text-blue-700 bg-blue-50/60'
                      }`}
                    >
                      {row.count}
                    </span>
                  ) : (
                    <span
                      className={`inline-flex w-10 h-7 border-2 border-dashed rounded print:border-black items-center justify-center font-mono text-sm bg-white ${
                        isBw ? 'border-slate-600' : 'border-slate-400'
                      }`}
                    />
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}


// ═════════════════════════════════════════════════════════════════
// GEOMETRIE-KOMPONENTEN (KLASSE 1: EBENE FORMEN & MUSTER)
// ═════════════════════════════════════════════════════════════════

export function EbeneFormSVG({
  shape,
  colorMode = 'color',
  size = 24,
  rotation = 0,
}: {
  shape: EbeneFormType | string
  colorMode?: 'color' | 'bw'
  size?: number
  rotation?: number
}) {
  const isBw = colorMode === 'bw'
  const s = String(shape || '').toLowerCase().trim()

  let content: React.ReactNode = null

  if (s === 'circle' || s === 'kreis') {
    content = (
      <circle
        cx="12"
        cy="12"
        r="9"
        fill={isBw ? '#ffffff' : '#fecdd3'}
        stroke={isBw ? '#000000' : '#e11d48'}
        strokeWidth="1.8"
      />
    )
  } else if (s === 'triangle' || s === 'dreieck') {
    content = (
      <polygon
        points="12,3 22,21 2,21"
        fill={isBw ? '#e2e8f0' : '#bae6fd'}
        stroke={isBw ? '#000000' : '#0284c7'}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    )
  } else if (s === 'square' || s === 'quadrat') {
    content = (
      <rect
        x="4"
        y="4"
        width="16"
        height="16"
        rx="1.5"
        fill={isBw ? '#ffffff' : '#dcfce7'}
        stroke={isBw ? '#000000' : '#16a34a'}
        strokeWidth="1.8"
      />
    )
  } else if (s === 'rectangle' || s === 'rechteck') {
    // Deutlich länglich: 20x12px
    content = (
      <rect
        x="2"
        y="6"
        width="20"
        height="12"
        rx="1.5"
        fill={isBw ? '#cbd5e1' : '#fef3c7'}
        stroke={isBw ? '#000000' : '#d97706'}
        strokeWidth="1.8"
      />
    )
  }

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="inline-block select-none flex-shrink-0 overflow-visible"
    >
      {rotation !== 0 ? (
        <g transform={`rotate(${rotation} 12 12)`}>{content}</g>
      ) : (
        content
      )}
    </svg>
  )
}


export function GeoShapesSearchBoxSVG({
  shapes,
  colorMode = 'color',
}: {
  shapes: PlacedGeoShape[]
  colorMode?: 'color' | 'bw'
}) {
  return (
    <div className="w-full h-32 border-2 border-slate-300 rounded-xl bg-slate-50/40 relative overflow-hidden flex items-center justify-center p-2 print:border-gray-400 print:bg-white select-none">
      <svg
        viewBox="0 0 560 115"
        className="w-full h-full max-h-[120px] overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        {shapes.map((s) => {
          const cx = s.col * 70 + 35 + s.offsetX
          const cy = s.row * 38.3 + 19.1 + s.offsetY
          return (
            <g key={s.id} transform={`translate(${cx - 14}, ${cy - 14})`}>
              <EbeneFormSVG
                shape={s.shape}
                colorMode={colorMode}
                size={28}
                rotation={s.rotation}
              />
            </g>
          )
        })}
      </svg>
    </div>
  )
}


export function parseGeometrieFormenZaehlenData(
  item: unknown
): GeometrieFormenZaehlenData | null {
  if (!item) return null
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (Array.isArray(obj.shapes) && Array.isArray(obj.summary)) {
      return {
        shapes: obj.shapes as PlacedGeoShape[],
        summary: obj.summary as GeoCountSummaryItem[],
      }
    }
  }
  return null
}


export function GeometrieFormenZaehlenItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: GeometrieFormenZaehlenData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { shapes, summary } = data
  const isBw = colorMode === 'bw'

  return (
    <div className="space-y-3 my-2 w-full">
      {/* 1. Kasten mit Formen */}
      <GeoShapesSearchBoxSVG shapes={shapes} colorMode={colorMode} />

      {/* 2. 4 Auswertungs-Felder in einer Reihe */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-2">
        {summary.map((item) => (
          <div
            key={item.shape}
            className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-white shadow-xs print:border-gray-400"
          >
            <div className="flex items-center gap-1.5">
              <EbeneFormSVG shape={item.shape} colorMode={colorMode} size={22} />
              <span className="font-semibold text-xs text-gray-800">{item.label}</span>
            </div>
            <span className="font-bold text-gray-400 text-sm mx-1">=</span>
            {isSolution ? (
              <span
                className={`inline-flex w-9 h-7 border-2 rounded print:border-black items-center justify-center font-mono font-bold text-sm select-none ${
                  isBw
                    ? 'border-black text-black bg-white'
                    : 'border-slate-600 text-blue-700 bg-blue-50/60'
                }`}
              >
                {item.count}
              </span>
            ) : (
              <span
                className={`inline-flex w-9 h-7 border-2 border-dashed rounded print:border-black items-center justify-center font-mono text-sm bg-white select-none ${
                  isBw ? 'border-slate-600' : 'border-slate-400'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}


// ── Muster fortsetzen ──────────────────────────────────────────
export function PatternShapeSVG({
  shape,
  colorMode = 'color',
  size = 24,
}: {
  shape: PatternShapeType
  colorMode?: 'color' | 'bw'
  size?: number
}) {
  const isBw = colorMode === 'bw'

  if (shape === 'circle') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <circle
          cx="12"
          cy="12"
          r="8.5"
          fill={isBw ? '#ffffff' : '#fecdd3'}
          stroke={isBw ? '#000000' : '#e11d48'}
          strokeWidth="2"
        />
      </svg>
    )
  }
  if (shape === 'triangle') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <polygon
          points="12,3 21,19 3,19"
          fill={isBw ? '#e2e8f0' : '#bae6fd'}
          stroke={isBw ? '#000000' : '#0284c7'}
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  if (shape === 'square') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <rect
          x="4"
          y="4"
          width="16"
          height="16"
          rx="2"
          fill={isBw ? '#ffffff' : '#bbf7d0'}
          stroke={isBw ? '#000000' : '#16a34a'}
          strokeWidth="2"
        />
      </svg>
    )
  }
  if (shape === 'star') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <polygon
          points="12,2 14.8,8.2 21.5,8.8 16.4,13.4 17.9,20 12,16.5 6.1,20 7.6,13.4 2.5,8.8 9.2,8.2"
          fill={isBw ? '#cbd5e1' : '#fef08a'}
          stroke={isBw ? '#000000' : '#ca8a04'}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
  // diamond (Raute)
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
      <polygon
        points="12,2 21,12 12,22 3,12"
        fill={isBw ? '#e2e8f0' : '#e9d5ff'}
        stroke={isBw ? '#000000' : '#9333ea'}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}


export function parseGeometrieMusterData(
  item: unknown,
  index = 0
): GeometrieMusterItemData | null {
  const letters = ['a', 'b', 'c', 'd', 'e', 'f']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null

  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (Array.isArray(obj.sequence) && Array.isArray(obj.solution)) {
      const prefix =
        typeof obj.prefix === 'string' && obj.prefix.trim()
          ? obj.prefix.trim()
          : defaultPrefix
      const patternType = (obj.patternType || 'ABAB') as 'ABAB' | 'AABB' | 'ABC' | 'ABB'
      return {
        prefix,
        patternType,
        sequence: obj.sequence as PatternShapeType[],
        solution: [obj.solution[0], obj.solution[1]] as [PatternShapeType, PatternShapeType],
      }
    }
  }

  return null
}


export function GeometrieMusterItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: GeometrieMusterItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { prefix, sequence, solution } = data
  const isBw = colorMode === 'bw'

  return (
    <div className="flex items-center gap-2 py-1.5 flex-wrap sm:flex-nowrap overflow-visible min-w-0 w-full">
      {prefix && (
        <span className="font-semibold text-gray-500 text-sm min-w-[22px] font-mono select-none">
          {prefix}
        </span>
      )}
      <div className="flex items-center gap-2 bg-slate-50/80 border border-slate-200 rounded-lg px-2.5 py-1.5 select-none print:border-gray-400 print:bg-white flex-shrink-0">
        {sequence.map((shape, sIdx) => (
          <div key={sIdx} className="w-7 h-7 flex items-center justify-center">
            <PatternShapeSVG shape={shape} colorMode={colorMode} size={22} />
          </div>
        ))}
      </div>
      <span className="font-bold text-gray-500 text-base mx-1 select-none flex-shrink-0">→</span>
      <div className="flex items-center gap-2 flex-shrink-0">
        <div
          className={`w-9 h-9 border-2 border-dashed rounded flex items-center justify-center bg-white select-none ${
            isBw ? 'border-slate-600' : 'border-slate-400'
          }`}
        >
          {isSolution && (
            <PatternShapeSVG shape={solution[0]} colorMode={colorMode} size={22} />
          )}
        </div>
        <div
          className={`w-9 h-9 border-2 border-dashed rounded flex items-center justify-center bg-white select-none ${
            isBw ? 'border-slate-600' : 'border-slate-400'
          }`}
        >
          {isSolution && (
            <PatternShapeSVG shape={solution[1]} colorMode={colorMode} size={22} />
          )}
        </div>
      </div>
    </div>
  )
}


// ── Formen im Punktgitter (Geobrett) ───────────────────────────
export function GeobrettSVG({
  targetShape,
  solutionGridPoints = [],
  givenGridPoints = [],
  proposedGridPoints = [],
  leftSolutionGridPoints = [],
  isSymmetry = false,
  cols = 5,
  rows = 5,
  isSolution = false,
  colorMode = 'color',
}: {
  targetShape: 'Quadrat' | 'Rechteck' | 'Dreieck' | 'Spiegelbild'
  solutionGridPoints?: Array<{ x: number; y: number }>
  givenGridPoints?: Array<{ x: number; y: number }>
  proposedGridPoints?: Array<{ x: number; y: number }>
  leftSolutionGridPoints?: Array<{ x: number; y: number }>
  isSymmetry?: boolean
  cols?: number
  rows?: number
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const is6x5 = cols === 6 || isSymmetry
  const width = is6x5 ? 142 : 120
  const height = 120
  const rectWidth = is6x5 ? 134 : 112
  const rectHeight = 112

  const xCoords = is6x5
    ? [16, 38, 60, 82, 104, 126]
    : [16, 38, 60, 82, 104]
  const yCoords = [16, 38, 60, 82, 104]

  const polyPoints = solutionGridPoints
    .map((pt) => `${16 + pt.x * 22},${16 + pt.y * 22}`)
    .join(' ')

  const givenPoints = givenGridPoints
    .map((pt) => `${16 + pt.x * 22},${16 + pt.y * 22}`)
    .join(' ')

  const proposedPoints = proposedGridPoints
    .map((pt) => `${16 + pt.x * 22},${16 + pt.y * 22}`)
    .join(' ')

  const leftSolPoints = leftSolutionGridPoints
    .map((pt) => `${16 + pt.x * 22},${16 + pt.y * 22}`)
    .join(' ')

  // Spiegelachse genau zwischen Spalte 2 (x=60) und Spalte 3 (x=82) => x=71
  const mirrorAxisX = 71

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="overflow-visible select-none inline-block flex-shrink-0"
    >
      {/* Hintergrund-Fläche */}
      <rect
        x="4"
        y="4"
        width={rectWidth}
        height={rectHeight}
        rx="6"
        fill={isBw ? '#ffffff' : '#f8fafc'}
        stroke={isBw ? '#000000' : '#e2e8f0'}
        strokeWidth="1.5"
      />

      {/* Rote vertikale Spiegelachse bei Symmetrie */}
      {isSymmetry && (
        <line
          x1={mirrorAxisX}
          y1="4"
          x2={mirrorAxisX}
          y2={116}
          stroke={isBw ? '#000000' : '#ef4444'}
          strokeWidth="2.5"
          strokeDasharray="4 2"
        />
      )}

      {/* Vorgegebene Figur oder Anfangsseiten */}
      {givenPoints && (
        <polyline
          points={givenPoints}
          fill="none"
          stroke={isBw ? '#000000' : '#2563eb'}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {/* Zu prüfender Vorschlag (z. B. fehlerhaftes Spiegelbild in AB II) */}
      {!isSolution && proposedPoints && (
        <polyline
          points={proposedPoints}
          fill="none"
          stroke={isBw ? '#475569' : '#64748b'}
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="2 3"
        />
      )}

      {/* Beispielhafte linke Figur in AB III Lösungsansicht */}
      {isSolution && leftSolPoints && (
        <polyline
          points={leftSolPoints}
          fill="none"
          stroke={isBw ? '#000000' : '#2563eb'}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      )}

      {/* Lösungs-Form */}
      {isSolution && polyPoints && (
        isSymmetry ? (
          <polyline
            points={polyPoints}
            fill="none"
            stroke={isBw ? '#000000' : '#10b981'}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="3 3"
          />
        ) : (
          <polygon
            points={polyPoints}
            fill={isBw ? 'none' : '#2563eb18'}
            stroke={isBw ? '#000000' : '#2563eb'}
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray={isBw ? '4 2' : undefined}
          />
        )
      )}

      {/* Raster aus Punkten */}
      {yCoords.map((cy, rowIdx) =>
        xCoords.map((cx, colIdx) => (
          <circle
            key={`${rowIdx}-${colIdx}`}
            cx={cx}
            cy={cy}
            r="2.5"
            fill={isBw ? '#000000' : '#475569'}
          />
        ))
      )}
    </svg>
  )
}


export function parseGeometriePunktgitterData(
  item: unknown,
  index = 0
): GeometriePunktgitterItemData | null {
  const letters = ['a', 'b', 'c', 'd']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null

  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    const prefix =
      typeof obj.prefix === 'string' && obj.prefix.trim()
        ? obj.prefix.trim()
        : defaultPrefix
    const targetShape = (obj.targetShape || 'Quadrat') as 'Quadrat' | 'Rechteck' | 'Dreieck' | 'Spiegelbild'
    const label = String(obj.label || `Zeichne ein ${targetShape}`)
    const solutionGridPoints = Array.isArray(obj.solutionGridPoints)
      ? (obj.solutionGridPoints as Array<{ x: number; y: number }>)
      : []
    const givenGridPoints = Array.isArray(obj.givenGridPoints)
      ? (obj.givenGridPoints as Array<{ x: number; y: number }>)
      : undefined
    const isSymmetry = Boolean(obj.isSymmetry)
    const cols = typeof obj.cols === 'number' ? obj.cols : 5
    const rows = typeof obj.rows === 'number' ? obj.rows : 5

    return {
      prefix,
      targetShape,
      label,
      solutionGridPoints,
      givenGridPoints,
      isSymmetry,
      cols,
      rows,
    }
  }

  return null
}


export function GeometriePunktgitterItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: GeometriePunktgitterItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { prefix, targetShape, label, solutionGridPoints, givenGridPoints, isSymmetry, cols, rows } = data

  return (
    <div className="flex flex-col items-center justify-between py-1 px-1 break-inside-avoid">
      <span className="font-semibold text-xs text-gray-800 mb-1 font-mono text-center">
        {prefix} {label}
      </span>
      <GeobrettSVG
        targetShape={targetShape}
        solutionGridPoints={solutionGridPoints}
        givenGridPoints={givenGridPoints}
        isSymmetry={isSymmetry}
        cols={cols}
        rows={rows}
        isSolution={isSolution}
        colorMode={colorMode}
      />
    </div>
  )
}


// ═════════════════════════════════════════════════════════════════
// GEOMETRIE-KOMPONENTEN (KLASSE 1: RAUMORIENTIERUNG & LAGEBEZIEHUNGEN)
// ═════════════════════════════════════════════════════════════════

export function RaumSymbolSVG({
  symbol,
  colorMode = 'color',
  size = 24,
}: {
  symbol: RaumSymbolType | string
  colorMode?: 'color' | 'bw'
  size?: number
}) {
  const isBw = colorMode === 'bw'
  const s = String(symbol || '').toLowerCase().trim()

  if (s === 'star' || s === 'stern') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block select-none flex-shrink-0"
      >
        <polygon
          points="12,2 14.8,8.2 21.5,8.8 16.4,13.4 17.9,20 12,16.5 6.1,20 7.6,13.4 2.5,8.8 9.2,8.2"
          fill={isBw ? '#ffffff' : '#fef08a'}
          stroke={isBw ? '#000000' : '#ca8a04'}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (s === 'heart' || s === 'herz') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block select-none flex-shrink-0"
      >
        <path
          d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"
          fill={isBw ? '#ffffff' : '#fecdd3'}
          stroke={isBw ? '#000000' : '#e11d48'}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (s === 'triangle' || s === 'dreieck') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block select-none flex-shrink-0"
      >
        <polygon
          points="12,3 22,21 2,21"
          fill={isBw ? '#e2e8f0' : '#bae6fd'}
          stroke={isBw ? '#000000' : '#0284c7'}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (s === 'square' || s === 'quadrat') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block select-none flex-shrink-0"
      >
        <rect
          x="4"
          y="4"
          width="16"
          height="16"
          rx="2"
          fill={isBw ? '#ffffff' : '#dcfce7'}
          stroke={isBw ? '#000000' : '#16a34a'}
          strokeWidth="1.8"
        />
      </svg>
    )
  }

  if (s === 'diamond' || s === 'raute') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block select-none flex-shrink-0"
      >
        <polygon
          points="12,2 21,12 12,22 3,12"
          fill={isBw ? '#ffffff' : '#f3e8ff'}
          stroke={isBw ? '#000000' : '#9333ea'}
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  // circle / kreis (z.B. Referenzpunkt in Sektion 3)
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="inline-block select-none flex-shrink-0"
    >
      <circle
        cx="12"
        cy="12"
        r="9"
        fill={isBw ? '#000000' : '#334155'}
        stroke={isBw ? '#000000' : '#0f172a'}
        strokeWidth="1.5"
      />
    </svg>
  )
}


export function ArrowDirectionSVG({
  direction,
  colorMode = 'color',
  size = 24,
  useDirectionColors = false,
}: {
  direction: ArrowDirectionType | string
  colorMode?: 'color' | 'bw'
  size?: number
  useDirectionColors?: boolean
}) {
  const isBw = colorMode === 'bw'
  const d = String(direction || '').toLowerCase().trim()

  // Didaktische Vorgabe: Pfeile standardmäßig einheitlich dunkel (#1e293b) färben,
  // damit die Aufgabe durch Richtungserkennung und nicht durch Farbenzählen gelöst wird.
  let strokeColor = '#1e293b'
  if (!isBw && useDirectionColors) {
    if (d === 'left' || d === 'links') strokeColor = '#0284c7' // Blue
    else if (d === 'right' || d === 'rechts') strokeColor = '#16a34a' // Green
    else if (d === 'up' || d === 'oben') strokeColor = '#d97706' // Amber
    else if (d === 'down' || d === 'unten') strokeColor = '#9333ea' // Purple
  }

  if (d === 'left' || d === 'links') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block select-none flex-shrink-0 overflow-visible"
      >
        <path
          d="M11 5l-7 7 7 7"
          fill="none"
          stroke={strokeColor}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="5"
          y1="12"
          x2="20"
          y2="12"
          stroke={strokeColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (d === 'right' || d === 'rechts') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block select-none flex-shrink-0 overflow-visible"
      >
        <path
          d="M13 5l7 7-7 7"
          fill="none"
          stroke={strokeColor}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="4"
          y1="12"
          x2="19"
          y2="12"
          stroke={strokeColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  if (d === 'up' || d === 'oben') {
    return (
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        className="inline-block select-none flex-shrink-0 overflow-visible"
      >
        <path
          d="M5 11l7-7 7 7"
          fill="none"
          stroke={strokeColor}
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <line
          x1="12"
          y1="5"
          x2="12"
          y2="20"
          stroke={strokeColor}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    )
  }

  // down / unten
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      className="inline-block select-none flex-shrink-0 overflow-visible"
    >
      <path
        d="M5 13l7 7 7-7"
        fill="none"
        stroke={strokeColor}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <line
        x1="12"
        y1="4"
        x2="12"
        y2="19"
        stroke={strokeColor}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
    </svg>
  )
}


export function OrientierungGitter3x3SVG({
  gridSymbols,
  colorMode = 'color',
  size = 180,
}: {
  gridSymbols: PlacedGridSymbol[]
  colorMode?: 'color' | 'bw'
  size?: number
}) {
  const isBw = colorMode === 'bw'
  const strokeColor = isBw ? '#000000' : '#334155'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 180 180"
      className="overflow-visible select-none inline-block flex-shrink-0"
    >
      {/* 9 Zellen-Hintergründe */}
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => {
          const isCenter = r === 1 && c === 1
          return (
            <rect
              key={`${r}-${c}`}
              x={c * 60}
              y={r * 60}
              width="60"
              height="60"
              fill={isCenter ? (isBw ? '#f8fafc' : '#fef9c3') : '#ffffff'}
            />
          )
        })
      )}

      {/* Kräftige Gitterlinien */}
      <line x1="60" y1="0" x2="60" y2="180" stroke={strokeColor} strokeWidth="2.5" />
      <line x1="120" y1="0" x2="120" y2="180" stroke={strokeColor} strokeWidth="2.5" />
      <line x1="0" y1="60" x2="180" y2="60" stroke={strokeColor} strokeWidth="2.5" />
      <line x1="0" y1="120" x2="180" y2="120" stroke={strokeColor} strokeWidth="2.5" />

      {/* Äußerer Rahmen */}
      <rect
        x="1.5"
        y="1.5"
        width="177"
        height="177"
        rx="8"
        fill="none"
        stroke={strokeColor}
        strokeWidth="3"
      />

      {/* Symbole in den Feldern */}
      {gridSymbols.map((item) => {
        const cx = item.col * 60 + 30
        const cy = item.row * 60 + 30
        const isCenter = item.row === 1 && item.col === 1
        const symSize = isCenter ? 36 : 32
        return (
          <g key={`${item.row}-${item.col}`} transform={`translate(${cx - symSize / 2}, ${cy - symSize / 2})`}>
            <RaumSymbolSVG symbol={item.symbol} colorMode={colorMode} size={symSize} />
          </g>
        )
      })}
    </svg>
  )
}


export function parseRaumGitterOrientierungData(item: unknown): RaumGitterOrientierungData | null {
  if (!item) return null
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (Array.isArray(obj.gridSymbols) && Array.isArray(obj.questions)) {
      return {
        centerSymbol: (obj.centerSymbol || 'star') as RaumSymbolType,
        gridSymbols: obj.gridSymbols as PlacedGridSymbol[],
        questions: obj.questions as RaumGitterQuestion[],
      }
    }
  }
  return null
}


export function RaumGitterOrientierungItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: RaumGitterOrientierungData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { gridSymbols, questions } = data
  const isBw = colorMode === 'bw'

  return (
    <div className="flex flex-col md:flex-row items-center gap-6 my-2 py-1 w-full justify-between">
      {/* 3x3 Gitter */}
      <div className="flex-shrink-0 flex items-center justify-center p-1">
        <OrientierungGitter3x3SVG gridSymbols={gridSymbols} colorMode={colorMode} size={180} />
      </div>

      {/* 4 kindgerechte Lückenaufgaben */}
      <div className="flex-1 w-full max-w-lg space-y-2.5">
        {questions.map((q, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 text-sm sm:text-base font-medium text-slate-800 flex-wrap bg-white/70 p-2 rounded-lg border border-slate-200 shadow-xs print:border-gray-400"
          >
            <span className="font-semibold text-gray-500 min-w-[20px] font-mono select-none">
              {q.prefix}
            </span>
            <span className="select-none">Vom</span>
            <RaumSymbolSVG symbol={q.refSymbol} colorMode={colorMode} size={22} />
            <span className="select-none">aus gesehen ist {q.article.toLowerCase()}</span>
            <RaumSymbolSVG symbol={q.symbol} colorMode={colorMode} size={22} />
            {isSolution ? (
              <span
                className={`inline-flex w-24 h-8 border-2 rounded items-center justify-center font-bold text-sm select-none ${
                  isBw
                    ? 'border-black text-black bg-white'
                    : 'border-slate-600 text-blue-700 bg-blue-50/70'
                }`}
              >
                {q.solutionDirection}
              </span>
            ) : (
              <span
                className={`inline-flex w-24 h-8 border-2 border-dashed rounded items-center justify-center font-mono text-sm bg-white select-none ${
                  isBw ? 'border-slate-600' : 'border-slate-400'
                }`}
              />
            )}
            <span>.</span>
          </div>
        ))}
      </div>
    </div>
  )
}


export function ArrowSearchBoxSVG({
  arrows,
  colorMode = 'color',
}: {
  arrows: PlacedArrow[]
  colorMode?: 'color' | 'bw'
}) {
  return (
    <div className="w-full h-24 border-2 border-slate-300 rounded-xl bg-slate-50/40 relative overflow-hidden flex items-center justify-center p-2 print:border-gray-400 print:bg-white select-none">
      <svg
        viewBox="0 0 560 84"
        className="w-full h-full max-h-[80px] overflow-visible"
        preserveAspectRatio="xMidYMid meet"
      >
        {arrows.map((a) => {
          const cx = a.col * 70 + 35 + a.offsetX
          const cy = a.row * 42 + 21 + a.offsetY
          return (
            <g key={a.id} transform={`translate(${cx - 14}, ${cy - 14})`}>
              <ArrowDirectionSVG direction={a.direction} colorMode={colorMode} size={28} />
            </g>
          )
        })}
      </svg>
    </div>
  )
}


export function parseRaumPfeileZaehlenData(item: unknown): RaumPfeileZaehlenData | null {
  if (!item) return null
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (Array.isArray(obj.arrows) && Array.isArray(obj.summary)) {
      return {
        arrows: obj.arrows as PlacedArrow[],
        summary: obj.summary as ArrowSummaryItem[],
      }
    }
  }
  return null
}


export function RaumPfeileZaehlenItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: RaumPfeileZaehlenData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { arrows, summary } = data
  const isBw = colorMode === 'bw'

  return (
    <div className="space-y-3 my-2 w-full">
      {/* Pfeile-Box */}
      <ArrowSearchBoxSVG arrows={arrows} colorMode={colorMode} />

      {/* 4 Zähl-Felder */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-2">
        {summary.map((item) => (
          <div
            key={item.direction}
            className="flex items-center justify-between p-2 rounded-lg border border-slate-200 bg-white shadow-xs print:border-gray-400"
          >
            <div className="flex items-center gap-1.5">
              <ArrowDirectionSVG direction={item.direction} colorMode={colorMode} size={22} />
              <span className="font-semibold text-xs text-gray-800">{item.label}:</span>
            </div>
            {isSolution ? (
              <span
                className={`inline-flex w-9 h-7 border-2 rounded print:border-black items-center justify-center font-mono font-bold text-sm select-none ${
                  isBw
                    ? 'border-black text-black bg-white'
                    : 'border-slate-600 text-blue-700 bg-blue-50/60'
                }`}
              >
                {item.count}
              </span>
            ) : (
              <span
                className={`inline-flex w-9 h-7 border-2 border-dashed rounded print:border-black items-center justify-center font-mono text-sm bg-white select-none ${
                  isBw ? 'border-slate-600' : 'border-slate-400'
                }`}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}


export function ZeichneGitter3x3SVG({
  tasks,
  isSolution = false,
  colorMode = 'color',
  size = 150,
}: {
  tasks: RaumZeichnenPrompt[]
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
  size?: number
}) {
  const isBw = colorMode === 'bw'
  const strokeColor = isBw ? '#000000' : '#334155'

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 150 150"
      className="overflow-visible select-none inline-block flex-shrink-0"
    >
      {/* 9 weiße Zellen */}
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <rect
            key={`${r}-${c}`}
            x={c * 50}
            y={r * 50}
            width="50"
            height="50"
            fill={r === 1 && c === 1 ? (isBw ? '#f8fafc' : '#f1f5f9') : '#ffffff'}
          />
        ))
      )}

      {/* Kräftige Gitterlinien */}
      <line x1="50" y1="0" x2="50" y2="150" stroke={strokeColor} strokeWidth="2" />
      <line x1="100" y1="0" x2="100" y2="150" stroke={strokeColor} strokeWidth="2" />
      <line x1="0" y1="50" x2="150" y2="50" stroke={strokeColor} strokeWidth="2" />
      <line x1="0" y1="100" x2="150" y2="100" stroke={strokeColor} strokeWidth="2" />

      {/* Äußerer Rahmen */}
      <rect
        x="1.5"
        y="1.5"
        width="147"
        height="147"
        rx="8"
        fill="none"
        stroke={strokeColor}
        strokeWidth="2.5"
      />

      {/* Kreis in der Mitte [1,1] */}
      <circle
        cx="75"
        cy="75"
        r="14"
        fill={isBw ? '#000000' : '#334155'}
      />

      {/* Im Lösungsmodus: Die 4 Formen in den Ziel-Zellen einzeichnen */}
      {isSolution &&
        tasks.map((t, idx) => {
          const cx = t.targetCell.col * 50 + 25
          const cy = t.targetCell.row * 50 + 25
          return (
            <g key={idx} transform={`translate(${cx - 14}, ${cy - 14})`}>
              <RaumSymbolSVG symbol={t.symbol} colorMode={colorMode} size={28} />
            </g>
          )
        })}
    </svg>
  )
}


export function parseRaumGitterZeichnenData(item: unknown): RaumGitterZeichnenData | null {
  if (!item) return null
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (Array.isArray(obj.tasks)) {
      return {
        centerShape: 'circle',
        tasks: obj.tasks as RaumZeichnenPrompt[],
      }
    }
  }
  return null
}


export function RaumGitterZeichnenItem({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: RaumGitterZeichnenData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { tasks } = data

  return (
    <div className="flex flex-col md:flex-row items-center gap-6 my-2 py-1 w-full justify-between">
      {/* 3x3 Gitter zum Zeichnen */}
      <div className="flex-shrink-0 flex items-center justify-center p-1">
        <ZeichneGitter3x3SVG tasks={tasks} isSolution={isSolution} colorMode={colorMode} size={150} />
      </div>

      {/* 4 klare Zeichen-Aufträge */}
      <div className="flex-1 w-full max-w-lg space-y-2">
        {tasks.map((t, idx) => (
          <div
            key={idx}
            className="flex items-center gap-2 text-sm sm:text-base font-medium text-slate-800 bg-white/70 p-2 rounded-lg border border-slate-200 shadow-xs print:border-gray-400"
          >
            <span className="font-semibold text-gray-500 min-w-[20px] font-mono select-none">
              {t.prefix}
            </span>
            <span className="select-none">Zeichne {t.article}</span>
            <RaumSymbolSVG symbol={t.symbol} colorMode={colorMode} size={22} />
            <span className="select-none">nach</span>
            <span className="font-bold text-slate-900 font-mono underline decoration-slate-400 underline-offset-2">
              {t.direction}
            </span>
            <span className="text-xs text-gray-500 select-none">{t.hint}.</span>
          </div>
        ))}
      </div>
    </div>
  )
}


// ── 5. LinealSVG & LaengenMessenCard ───────────────────────────────
export function LinealSVG({
  lengthCm = 7,
  colorMode = 'color',
}: {
  lengthCm: number
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const startX = 14
  const cmPx = 96 / 2.54
  const maxCm = 10
  const width = startX + maxCm * cmPx + 16
  const height = 48
  const barY = 10
  const rulerY = 22
  const barEndX = startX + lengthCm * cmPx

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="select-none overflow-visible"
    >
      {/* Gemessene Strecke oberhalb des Lineals */}
      <line
        data-measured-length-cm={lengthCm}
        x1={startX}
        y1={barY}
        x2={barEndX}
        y2={barY}
        stroke={isBw ? '#000000' : '#dc2626'}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      {/* Endmarkierungen der Strecke */}
      <line
        x1={startX}
        y1={barY - 4}
        x2={startX}
        y2={barY + 4}
        stroke={isBw ? '#000000' : '#dc2626'}
        strokeWidth="2"
      />
      <line
        x1={barEndX}
        y1={barY - 4}
        x2={barEndX}
        y2={barY + 4}
        stroke={isBw ? '#000000' : '#dc2626'}
        strokeWidth="2"
      />

      {/* Linealkörper */}
      <rect
        x="6"
        y={rulerY}
        width={maxCm * cmPx + 16}
        height="22"
        rx="2"
        fill={isBw ? '#ffffff' : '#fef9c3'}
        stroke="#475569"
        strokeWidth="1.2"
      />

      {/* Skala-Striche und Zahlen */}
      {Array.from({ length: maxCm + 1 }).map((_, cm) => {
        const x = startX + cm * cmPx
        return (
          <g key={cm}>
            {/* Großer Zentimeter-Strich */}
            <line x1={x} y1={rulerY} x2={x} y2={rulerY + 8} stroke="#1e293b" strokeWidth="1.2" />
            {/* Halbzentimeter-Strich */}
            {cm < maxCm && (
              <line x1={x + cmPx / 2} y1={rulerY} x2={x + cmPx / 2} y2={rulerY + 5} stroke="#64748b" strokeWidth="0.8" />
            )}
            {/* Zahl */}
            <text
              x={x}
              y={rulerY + 17}
              textAnchor="middle"
              fontSize="8.5"
              fontFamily="monospace"
              fontWeight="bold"
              fill="#0f172a"
            >
              {cm}
            </text>
          </g>
        )
      })}
    </svg>
  )
}


export function parseLaengenMessenItemData(
  item: unknown,
  index = 0
): LaengenMessenItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const lineLengthCm =
    obj.lineLengthCm !== undefined
      ? Number(obj.lineLengthCm)
      : obj.lengthCm !== undefined
      ? Number(obj.lengthCm)
      : obj.laengeCm !== undefined
      ? Number(obj.laengeCm)
      : undefined

  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
    type: (obj.type || 'lineal') as 'lineal' | 'complement_1m' | 'mixed_convert',
    lineLengthCm,
    givenCm: obj.givenCm !== undefined ? Number(obj.givenCm) : undefined,
    missingCm: obj.missingCm !== undefined ? Number(obj.missingCm) : undefined,
    meters: obj.meters !== undefined ? Number(obj.meters) : undefined,
    centimeters: obj.centimeters !== undefined ? Number(obj.centimeters) : undefined,
    totalCm: obj.totalCm !== undefined ? Number(obj.totalCm) : undefined,
  }
}


export function LaengenMessenCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: LaengenMessenItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, type } = data

  const renderSlot = (val: string, minW = 'min-w-[45px]') => (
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

  if (type === 'lineal') {
    const len = data.lineLengthCm ?? 6
    return (
      <div className="py-1.5 space-y-1.5 break-inside-avoid">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
            {prefix}
          </span>
          <span className="text-xs text-slate-600 font-medium">Lies die Länge der markierten Strecke am Lineal ab:</span>
        </div>

        <div className="flex justify-center py-1">
          <LinealSVG lengthCm={len} colorMode={colorMode} />
        </div>

        <div className="flex items-center justify-end gap-2 pt-1 font-mono text-xs sm:text-sm">
          <span>Länge:</span>
          {renderSlot(`${len} cm`)}
        </div>
      </div>
    )
  }

  if (type === 'complement_1m') {
    const given = data.givenCm ?? 70
    const missing = data.missingCm ?? 30
    return (
      <div className="py-1.5 space-y-1 font-mono text-xs sm:text-sm break-inside-avoid">
        <div className="flex items-center gap-2 font-sans text-xs text-slate-600">
          <span className="font-bold text-gray-500 font-mono text-sm min-w-[20px]">{prefix}</span>
          <span>Ergänze zu 1 Meter (100 cm):</span>
        </div>
        <div className="flex items-center gap-2 pl-6">
          <span className="font-bold text-slate-800">{given} cm</span>
          <span className="text-gray-400 font-bold">+</span>
          {renderSlot(`${missing} cm`)}
          <span className="text-gray-400 font-bold">=</span>
          <span className="font-bold text-slate-900">1 m (100 cm)</span>
        </div>
      </div>
    )
  }

  // type === 'mixed_convert'
  const m = data.meters ?? 1
  const cm = data.centimeters ?? 35
  const total = data.totalCm ?? (m * 100 + cm)
  return (
    <div className="py-1.5 space-y-1 font-mono text-xs sm:text-sm break-inside-avoid">
      <div className="flex items-center gap-2 font-sans text-xs text-slate-600">
        <span className="font-bold text-gray-500 font-mono text-sm min-w-[20px]">{prefix}</span>
        <span>Rechne in Zentimeter um (1 m = 100 cm):</span>
      </div>
      <div className="flex items-center gap-2 pl-6">
        <span className="font-bold text-slate-800">{m} m {cm} cm</span>
        <span className="text-gray-400 font-bold">=</span>
        {renderSlot(`${total} cm`)}
      </div>
    </div>
  )
}


// ── 6. KoerperSVG & KoerperCard ────────────────────────────────────
export function KoerperSVG({
  shape = 'Wuerfel',
  colorMode = 'color',
  size = 54,
}: {
  shape: KoerperType | string
  colorMode?: 'color' | 'bw'
  size?: number
}) {
  const isBw = colorMode === 'bw'
  const s = String(shape || '').toLowerCase()

  if (s.includes('wuerfel') || s.includes('würfel')) {
    return (
      <svg width={size} height={size} viewBox="0 0 60 60" className="inline-block overflow-visible select-none">
        <polygon points="12,18 30,8 48,18 30,28" fill={isBw ? '#ffffff' : '#bfdbfe'} stroke="#1e293b" strokeWidth="1.6" />
        <polygon points="12,18 30,28 30,50 12,40" fill={isBw ? '#f1f5f9' : '#60a5fa'} stroke="#1e293b" strokeWidth="1.6" />
        <polygon points="30,28 48,18 48,40 30,50" fill={isBw ? '#cbd5e1' : '#3b82f6'} stroke="#1e293b" strokeWidth="1.6" />
      </svg>
    )
  }

  if (s.includes('quader')) {
    return (
      <svg width={size * 1.2} height={size} viewBox="0 0 72 60" className="inline-block overflow-visible select-none">
        <polygon points="8,22 28,10 64,10 44,22" fill={isBw ? '#ffffff' : '#fed7aa'} stroke="#1e293b" strokeWidth="1.6" />
        <polygon points="8,22 44,22 44,48 8,48" fill={isBw ? '#f1f5f9' : '#f97316'} stroke="#1e293b" strokeWidth="1.6" />
        <polygon points="44,22 64,10 64,36 44,48" fill={isBw ? '#cbd5e1' : '#ea580c'} stroke="#1e293b" strokeWidth="1.6" />
      </svg>
    )
  }

  if (s.includes('kugel')) {
    return (
      <svg width={size} height={size} viewBox="0 0 60 60" className="inline-block overflow-visible select-none">
        <defs>
          <radialGradient id="kugelGrad" cx="35%" cy="35%" r="65%">
            <stop offset="0%" stopColor={isBw ? '#ffffff' : '#fef08a'} />
            <stop offset="70%" stopColor={isBw ? '#cbd5e1' : '#eab308'} />
            <stop offset="100%" stopColor={isBw ? '#64748b' : '#ca8a04'} />
          </radialGradient>
        </defs>
        <circle cx="30" cy="30" r="22" fill="url(#kugelGrad)" stroke="#1e293b" strokeWidth="1.6" />
        <ellipse cx="30" cy="30" rx="22" ry="7" fill="none" stroke="#1e293b" strokeWidth="1.2" strokeDasharray="3,3" />
      </svg>
    )
  }

  if (s.includes('zylinder')) {
    return (
      <svg width={size} height={size} viewBox="0 0 60 60" className="inline-block overflow-visible select-none">
        <path d="M16,18 L16,42 A14,6 0 0,0 44,42 L44,18 Z" fill={isBw ? '#f1f5f9' : '#a7f3d0'} stroke="#1e293b" strokeWidth="1.6" />
        <ellipse cx="30" cy="18" rx="14" ry="6" fill={isBw ? '#ffffff' : '#6ee7b7'} stroke="#1e293b" strokeWidth="1.6" />
        <ellipse cx="30" cy="42" rx="14" ry="6" fill="none" stroke="#1e293b" strokeWidth="1" strokeDasharray="2,2" />
      </svg>
    )
  }

  // Pyramide
  return (
    <svg width={size} height={size} viewBox="0 0 60 60" className="inline-block overflow-visible select-none">
      <polygon points="30,8 10,44 32,48" fill={isBw ? '#f1f5f9' : '#fbcfe8'} stroke="#1e293b" strokeWidth="1.6" />
      <polygon points="30,8 32,48 50,40" fill={isBw ? '#cbd5e1' : '#f472b6'} stroke="#1e293b" strokeWidth="1.6" />
      <line x1="10" y1="44" x2="28" y2="36" stroke="#64748b" strokeWidth="1" strokeDasharray="2,2" />
      <line x1="50" y1="40" x2="28" y2="36" stroke="#64748b" strokeWidth="1" strokeDasharray="2,2" />
      <line x1="30" y1="8" x2="28" y2="36" stroke="#64748b" strokeWidth="1" strokeDasharray="2,2" />
    </svg>
  )
}


export function parseGeometrieKoerperItemData(
  item: unknown,
  index = 0
): GeometrieKoerperItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const rawShape = String(obj.shape || obj.name || obj.germanName || 'Wuerfel').trim()
  const lower = rawShape.toLowerCase()

  let shape: KoerperType = 'Wuerfel'
  let germanName = 'Würfel'
  let standardEcken = 8
  let standardKanten = 12
  let standardFlaechen = 6

  if (lower.includes('quader')) {
    shape = 'Quader'
    germanName = 'Quader'
    standardEcken = 8
    standardKanten = 12
    standardFlaechen = 6
  } else if (lower.includes('kugel')) {
    shape = 'Kugel'
    germanName = 'Kugel'
    standardEcken = 0
    standardKanten = 0
    standardFlaechen = 1
  } else if (lower.includes('zylinder')) {
    shape = 'Zylinder'
    germanName = 'Zylinder'
    standardEcken = 0
    standardKanten = 2
    standardFlaechen = 3
  } else if (lower.includes('pyramide')) {
    shape = 'Pyramide'
    germanName = 'Pyramide'
    standardEcken = 5
    standardKanten = 8
    standardFlaechen = 5
  } else if (lower.includes('kegel')) {
    shape = 'Kegel'
    germanName = 'Kegel'
    standardEcken = 1
    standardKanten = 1
    standardFlaechen = 2
  }

  const prefix = typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix
  const ecken = obj.ecken !== undefined ? Number(obj.ecken) : standardEcken
  const kanten = obj.kanten !== undefined ? Number(obj.kanten) : standardKanten
  const flaechen = obj.flaechen !== undefined ? Number(obj.flaechen) : standardFlaechen

  return {
    type: 'properties',
    prefix,
    shape,
    germanName: String(obj.germanName || obj.name || germanName),
    ecken,
    kanten,
    flaechen,
  }
}


export function KoerperCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: GeometrieKoerperItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix } = data

  const renderSlot = (val: string | number, minW = 'min-w-[36px]') => {
    if (isSolution) {
      return (
        <span
          className={`inline-flex items-center font-bold font-mono text-sm min-h-[28px] ${
            isBw ? 'text-black' : 'text-emerald-700'
          }`}
        >
          {String(val)}
        </span>
      )
    }
    return (
      <div
        className={`inline-flex px-2 h-7 rounded border-2 border-dashed border-slate-400 bg-white items-center justify-center align-middle ${minW}`}
      />
    )
  }

  return (
    <div className="py-2.5 border-b border-gray-200 last:border-b-0 space-y-2">
      <div className="w-full flex items-center gap-2">
        <span className="font-bold text-gray-900 font-mono text-sm select-none min-w-[20px]">{prefix}</span>
        <span className="text-xs text-slate-700 font-medium">Welcher Körper ist abgebildet? Bestimme Name und Eigenschaften:</span>
      </div>
      <div className="flex flex-col sm:flex-row items-center justify-start gap-6 py-1">
        <div className="flex-shrink-0 flex items-center justify-center">
          <KoerperSVG shape={data.shape} colorMode={colorMode} size={54} />
        </div>
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 font-mono text-xs sm:text-sm">
          <div className="flex items-center gap-2">
            <span className="font-sans text-xs text-slate-700 font-semibold">Name:</span>
            {renderSlot(data.germanName, 'min-w-[130px]')}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-sans text-xs text-slate-700">Ecken:</span>
            {renderSlot(data.ecken, 'min-w-[36px]')}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-sans text-xs text-slate-700">Kanten:</span>
            {renderSlot(data.kanten, 'min-w-[36px]')}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-sans text-xs text-slate-700">Flächen:</span>
            {renderSlot(data.flaechen, 'min-w-[36px]')}
          </div>
        </div>
      </div>
    </div>
  )
}


// ── 12. AchsensymmetrieCard (Spiegelbilder am 8x6 Gitter) ──────────────
export function parseAchsensymmetrieItemData(item: unknown, index = 0): AchsensymmetrieItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)']
  const cols = Number(obj.cols ?? obj.gridSize ?? 8)
  const rows = Number(obj.rows ?? obj.gridSize ?? 6)
  const axisCol = Number(obj.axisCol ?? Math.floor(cols / 2))
  const axisRow = Number(obj.axisRow ?? Math.floor(rows / 2))
  const axisDirection = obj.axisDirection === 'horizontal' ? 'horizontal' : 'vertical'

  let leftPoints: { x: number; y: number }[] = []
  if (Array.isArray(obj.leftPoints)) {
    leftPoints = (obj.leftPoints as any[]).map((p) => ({ x: Number(p.x), y: Number(p.y) }))
  } else if (Array.isArray(obj.pointsLeft)) {
    leftPoints = (obj.pointsLeft as any[]).map((p) =>
      Array.isArray(p) ? { x: Number(p[0]), y: Number(p[1]) } : { x: Number(p.x), y: Number(p.y) }
    )
  } else if (Array.isArray(obj.points)) {
    // Klasse 3 uses `points` for the source polyline.
    leftPoints = (obj.points as any[]).map((p) =>
      Array.isArray(p) ? { x: Number(p[0]), y: Number(p[1]) } : { x: Number(p.x), y: Number(p.y) }
    )
  }

  let reflectedPoints: { x: number; y: number }[] = []
  if (Array.isArray(obj.reflectedPoints)) {
    reflectedPoints = (obj.reflectedPoints as any[]).map((p) => ({ x: Number(p.x), y: Number(p.y) }))
  } else if (Array.isArray(obj.pointsReflected)) {
    reflectedPoints = (obj.pointsReflected as any[]).map((p) =>
      Array.isArray(p) ? { x: Number(p[0]), y: Number(p[1]) } : { x: Number(p.x), y: Number(p.y) }
    )
  } else if (leftPoints.length > 0) {
    reflectedPoints = leftPoints.map((p) => axisDirection === 'horizontal'
      ? { x: p.x, y: 2 * axisRow - p.y }
      : { x: 2 * axisCol - p.x, y: p.y })
  }

  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : letters[index] || `${index + 1})`,
    cols,
    rows,
    axisCol,
    axisRow,
    axisDirection,
    closed: obj.closed === true,
    figureName: typeof obj.figureName === 'string' ? obj.figureName : undefined,
    shapeKey: typeof obj.shapeKey === 'string' ? obj.shapeKey : undefined,
    leftPoints,
    reflectedPoints,
  }
}


export function AchsensymmetrieCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: AchsensymmetrieItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, cols, rows, axisCol, leftPoints, reflectedPoints, closed, figureName, shapeKey } = data
  const horizontal = data.axisDirection === 'horizontal'
  const cellSize = 18
  const width = cols * cellSize
  const height = rows * cellSize
  const axisX = axisCol * cellSize
  const axisY = (data.axisRow ?? Math.floor(rows / 2)) * cellSize

  const leftPath = leftPoints.length > 0
    ? leftPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x * cellSize} ${p.y * cellSize}`).join(' ') + (closed ? ' Z' : '')
    : ''

  const reflectedPath = reflectedPoints.length > 0
    ? reflectedPoints.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x * cellSize} ${p.y * cellSize}`).join(' ') + (closed ? ' Z' : '')
    : ''

  return (
    <div className="p-1 space-y-1.5">
      <div className="flex items-center gap-2">
        <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
          {prefix}
        </span>
        <span className="text-xs text-slate-600 font-medium">
          {figureName ? `${figureName} · ${horizontal ? 'waagerechte' : 'senkrechte'} Spiegelachse` : 'Spiegle die Figur exakt an der roten Spiegelachse:'}
        </span>
      </div>

      <div className="flex justify-center py-1">
        <svg
          width={width + 10}
          height={height + 10}
          viewBox={`-5 -5 ${width + 10} ${height + 10}`}
          className="select-none overflow-visible"
          role="img"
          aria-label={`${prefix} ${figureName || 'Figur'} an ${horizontal ? 'waagerechter' : 'senkrechter'} Spiegelachse${isSolution ? ' mit Spiegelbild' : ''}`}
          data-symmetry-shape={shapeKey}
          data-symmetry-direction={horizontal ? 'horizontal' : 'vertical'}
        >
          {/* Karo-Gitterlinien */}
          {Array.from({ length: cols + 1 }).map((_, c) => (
            <line
              key={`c-${c}`}
              x1={c * cellSize}
              y1={0}
              x2={c * cellSize}
              y2={height}
              stroke="#e2e8f0"
              strokeWidth="0.8"
            />
          ))}
          {Array.from({ length: rows + 1 }).map((_, r) => (
            <line
              key={`r-${r}`}
              x1={0}
              y1={r * cellSize}
              x2={width}
              y2={r * cellSize}
              stroke="#e2e8f0"
              strokeWidth="0.8"
            />
          ))}

          {/* Vorgezeichnete linke Figur */}
          {leftPath && (
            <path
              d={leftPath}
              data-symmetry-source="true"
              fill="none"
              stroke={isBw ? '#000000' : '#1e293b'}
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {leftPoints.map((p, idx) => (
            <circle
              key={`lp-${idx}`}
              cx={p.x * cellSize}
              cy={p.y * cellSize}
              r={3.2}
              fill={isBw ? '#000000' : '#2563eb'}
            />
          ))}

          {/* Spiegelachse: Klasse 2 bleibt standardmäßig senkrecht. */}
          <line
            data-symmetry-axis="true"
            x1={horizontal ? -3 : axisX}
            y1={horizontal ? axisY : -3}
            x2={horizontal ? width + 3 : axisX}
            y2={horizontal ? axisY : height + 3}
            stroke={isBw ? '#000000' : '#dc2626'}
            strokeWidth="2.8"
            strokeDasharray="4,2"
          />

          {/* Gespiegelte rechte Figur (nur im Lösungsmodus) */}
          {isSolution && reflectedPath && (
            <path
              d={reflectedPath}
              data-symmetry-reflection="true"
              fill="none"
              stroke={isBw ? '#000000' : '#16a34a'}
              strokeWidth="2.5"
              strokeDasharray="3,3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          )}
          {isSolution &&
            reflectedPoints.map((p, idx) => (
              <circle
                key={`rp-${idx}`}
                cx={p.x * cellSize}
                cy={p.y * cellSize}
                r={3.2}
                fill={isBw ? '#000000' : '#16a34a'}
              />
            ))}
        </svg>
      </div>
    </div>
  )
}


// ── 13. KoerpernetzeCard & WuerfelnetzSVG (Körpernetze & Ansichten) ───
export interface WuerfelnetzSquare {
  r: number
  c: number
}


export function checkIsFoldableCubeNet(squares: WuerfelnetzSquare[]): { isFoldable: boolean; reason: string } {
  if (!squares || squares.length !== 6) {
    return { isFoldable: false, reason: 'Ein Würfelnetz muss aus genau 6 quadratischen Flächen bestehen.' }
  }

  const set = new Set(squares.map((s) => `${s.r},${s.c}`))
  const visited = new Set<string>()
  const queue = [squares[0]]
  visited.add(`${squares[0].r},${squares[0].c}`)

  while (queue.length > 0) {
    const cur = queue.shift()!
    const deltas = [
      [0, 1],
      [0, -1],
      [1, 0],
      [-1, 0],
    ]
    for (const [dr, dc] of deltas) {
      const nr = cur.r + dr
      const nc = cur.c + dc
      const key = `${nr},${nc}`
      if (set.has(key) && !visited.has(key)) {
        visited.add(key)
        queue.push({ r: nr, c: nc })
      }
    }
  }

  if (visited.size !== 6) {
    return { isFoldable: false, reason: 'Die Flächen hängen nicht alle zusammen.' }
  }

  function vRound(v: number[]): [number, number, number] {
    return [Math.round(v[0]), Math.round(v[1]), Math.round(v[2])]
  }

  function cross(a: number[], b: number[]): number[] {
    return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
  }

  function dot(a: number[], b: number[]): number {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
  }

  function rot90(v: number[], axis: number[], sign: number): number[] {
    const c = cross(axis, v)
    const d = dot(axis, v)
    if (sign > 0) {
      return [c[0] + axis[0] * d, c[1] + axis[1] * d, c[2] + axis[2] * d]
    } else {
      return [-c[0] + axis[0] * d, -c[1] + axis[1] * d, -c[2] + axis[2] * d]
    }
  }

  const faceOccupied = new Map<string, string>()
  const squareStates = new Map<string, { normal: number[]; up: number[]; right: number[] }>()

  const start = squares[0]
  const startState = {
    normal: [0, 0, -1],
    up: [0, 1, 0],
    right: [1, 0, 0],
  }

  squareStates.set(`${start.r},${start.c}`, startState)
  faceOccupied.set('0,0,-1', `${start.r},${start.c}`)

  const foldQueue = [start]
  while (foldQueue.length > 0) {
    const cur = foldQueue.shift()!
    const curState = squareStates.get(`${cur.r},${cur.c}`)!

    const neighbors = [
      { dr: -1, dc: 0, dir: 'UP' },
      { dr: 1, dc: 0, dir: 'DOWN' },
      { dr: 0, dc: -1, dir: 'LEFT' },
      { dr: 0, dc: 1, dir: 'RIGHT' },
    ]

    for (const nb of neighbors) {
      const nr = cur.r + nb.dr
      const nc = cur.c + nb.dc
      const key = `${nr},${nc}`
      if (set.has(key) && !squareStates.has(key)) {
        let newNormal: number[]
        let newUp: number[]
        let newRight: number[]
        if (nb.dir === 'UP') {
          newNormal = vRound(rot90(curState.normal, curState.right, 1))
          newUp = vRound(rot90(curState.up, curState.right, 1))
          newRight = curState.right
        } else if (nb.dir === 'DOWN') {
          newNormal = vRound(rot90(curState.normal, curState.right, -1))
          newUp = vRound(rot90(curState.up, curState.right, -1))
          newRight = curState.right
        } else if (nb.dir === 'RIGHT') {
          newNormal = vRound(rot90(curState.normal, curState.up, -1))
          newRight = vRound(rot90(curState.right, curState.up, -1))
          newUp = curState.up
        } else {
          newNormal = vRound(rot90(curState.normal, curState.up, 1))
          newRight = vRound(rot90(curState.right, curState.up, 1))
          newUp = curState.up
        }

        const normKey = `${newNormal[0]},${newNormal[1]},${newNormal[2]}`
        if (faceOccupied.has(normKey)) {
          return {
            isFoldable: false,
            reason: 'Zwei Flächen überlappen sich beim Falten auf derselben Würfelseite.',
          }
        }

        faceOccupied.set(normKey, key)
        squareStates.set(key, { normal: newNormal, up: newUp, right: newRight })
        foldQueue.push({ r: nr, c: nc })
      }
    }
  }

  if (faceOccupied.size === 6) {
    return {
      isFoldable: true,
      reason: 'Gültiges Würfelnetz: Alle 6 Flächen schließen sich zu einem Würfel.',
    }
  }

  return { isFoldable: false, reason: 'Netz schließt sich nicht vollständig zu einem Würfel.' }
}


export function WuerfelnetzSVG({
  squares,
  colorMode = 'color',
  cellSize = 22,
}: {
  squares: WuerfelnetzSquare[]
  colorMode?: 'color' | 'bw'
  cellSize?: number
}) {
  const isBw = colorMode === 'bw'
  if (!squares || squares.length === 0) return null

  const minR = Math.min(...squares.map((s) => s.r))
  const maxR = Math.max(...squares.map((s) => s.r))
  const minC = Math.min(...squares.map((s) => s.c))
  const maxC = Math.max(...squares.map((s) => s.c))

  const rows = maxR - minR + 1
  const cols = maxC - minC + 1
  const pad = 4
  const width = cols * cellSize + pad * 2
  const height = rows * cellSize + pad * 2

  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} className="select-none overflow-visible">
      {squares.map((sq, idx) => {
        const x = (sq.c - minC) * cellSize + pad
        const y = (sq.r - minR) * cellSize + pad
        return (
          <g key={idx}>
            <rect
              x={x}
              y={y}
              width={cellSize}
              height={cellSize}
              fill={isBw ? '#ffffff' : '#e0f2fe'}
              stroke="#1e293b"
              strokeWidth="1.8"
              rx={1}
            />
          </g>
        )
      })}
    </svg>
  )
}


export function parseKoerpernetzItemData(item: unknown, index = 0): KoerpernetzItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)']
  const prefix = typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : letters[index] || `${index + 1})`
  const shapeName = String(obj.shapeName || 'Würfel')

  // Check if explicit squares are passed
  let squares: WuerfelnetzSquare[] | undefined = undefined
  if (Array.isArray(obj.squares)) {
    squares = (obj.squares as any[]).map((s) => ({ r: Number(s.r ?? s[0]), c: Number(s.c ?? s[1]) }))
  } else if (typeof obj.layoutType === 'string') {
    const lt = obj.layoutType.toLowerCase()
    if (lt.includes('t_shape') || lt.includes('cross') || lt.includes('kreuz')) {
      squares = [
        { r: 0, c: 1 },
        { r: 1, c: 0 },
        { r: 1, c: 1 },
        { r: 1, c: 2 },
        { r: 1, c: 3 },
        { r: 2, c: 1 },
      ]
    } else if (lt.includes('staircase') || lt.includes('treppe')) {
      squares = [
        { r: 0, c: 0 },
        { r: 0, c: 1 },
        { r: 1, c: 1 },
        { r: 1, c: 2 },
        { r: 2, c: 2 },
        { r: 2, c: 3 },
      ]
    } else if (lt.includes('five') || lt.includes('5')) {
      squares = [
        { r: 0, c: 0 },
        { r: 0, c: 1 },
        { r: 0, c: 2 },
        { r: 0, c: 3 },
        { r: 0, c: 4 },
        { r: 1, c: 2 },
      ]
    } else {
      // overlap error (U-shape / 4 with two tabs on same side)
      squares = [
        { r: 0, c: 0 },
        { r: 0, c: 2 },
        { r: 1, c: 0 },
        { r: 1, c: 1 },
        { r: 1, c: 2 },
        { r: 1, c: 3 },
      ]
    }
  }

  if (squares && squares.length > 0) {
    const foldRes = checkIsFoldableCubeNet(squares)
    return {
      prefix,
      shapeName,
      question: 'Lässt sich aus diesem Netz ein Würfel falten?',
      options: ['Ja', 'Nein'],
      solution: foldRes.isFoldable ? 'Ja' : 'Nein',
      squares,
      isFoldable: foldRes.isFoldable,
      reason: foldRes.reason,
    }
  }

  return {
    prefix,
    shapeName,
    question: String(obj.question || 'Welche Eigenschaft hat das Netz?'),
    options: Array.isArray(obj.options) ? (obj.options as string[]) : ['Ja', 'Nein'],
    solution: String(obj.solution || 'Ja'),
  }
}


export function KoerpernetzeCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: KoerpernetzItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, question, options, solution, squares, isFoldable, reason } = data

  return (
    <div className="p-1 space-y-1.5">
      <div className="flex items-center gap-2">
        <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">{prefix}</span>
        <span className="text-xs text-slate-800 font-medium">{question}</span>
      </div>

      {squares && squares.length > 0 && (
        <div className="flex justify-center py-1">
          <div className="p-1 inline-block">
            <WuerfelnetzSVG squares={squares} colorMode={colorMode} />
          </div>
        </div>
      )}

      {/* Ankreuzfelder Ja / Nein */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1 border-t border-slate-100">
        <div className="flex items-center gap-4 text-xs">
          {options.map((opt, oIdx) => {
            const isCorrect = opt === solution
            return (
              <div key={oIdx} className="flex items-center gap-1.5 cursor-default select-none">
                <div
                  className={`w-4 h-4 rounded border flex items-center justify-center font-bold text-[11px] ${
                    isSolution && isCorrect
                      ? isBw
                        ? 'border-black bg-black text-white'
                        : 'border-emerald-600 bg-emerald-600 text-white'
                      : 'border-slate-400 bg-white'
                  }`}
                >
                  {isSolution && isCorrect ? '✓' : ''}
                </div>
                <span className={isSolution && isCorrect ? 'font-bold text-emerald-800' : 'text-slate-700'}>
                  {opt}
                </span>
              </div>
            )
          })}
        </div>

        {isSolution && reason && (
          <div className="text-[11px] text-slate-600 font-sans italic text-right">
            {isFoldable ? 'Gültiges Netz (alle 6 Flächen schließen sich)' : `Kein Würfelnetz (${reason})`}
          </div>
        )}
      </div>
    </div>
  )
}


// ── 14. LaengenUmrechnenCard (Längen m & cm) ─────────────────────────
export function parseLaengenUmrechnenItemData(item: unknown, index = 0): LaengenUmrechnenItemData | null {
  if (!item) return null
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`

  if (typeof item === 'string') {
    const trimmed = item.trim()
    const prefixMatch = trimmed.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const cleanStr = prefixMatch ? trimmed.slice(prefixMatch[0].length).trim() : trimmed
    return {
      prefix,
      taskType: 'm_to_cm',
      givenText: cleanStr,
      solutionText: cleanStr,
    }
  }

  if (typeof item === 'object') {
    const obj = item as Record<string, unknown>
    const prefix = typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix

    if (obj.type === 'complement_1m' || (obj.givenCm !== undefined && obj.missingCm !== undefined)) {
      const given = Number(obj.givenCm ?? 70)
      const missing = Number(obj.missingCm ?? 100 - given)
      return {
        prefix,
        taskType: 'm_to_cm',
        givenText: `${given} cm + [      ] cm = 1 m`,
        solutionText: `${given} cm + ${missing} cm = 1 m (100 cm)`,
      }
    }

    if (obj.meters !== undefined || obj.totalCm !== undefined) {
      const m = Number(obj.meters ?? 1)
      const cm = Number(obj.centimeters ?? 0)
      const total = Number(obj.totalCm ?? (m * 100 + cm))
      if (cm === 0 && m === 1) {
        return {
          prefix,
          taskType: 'm_to_cm',
          givenText: `${m} m = [      ] cm`,
          solutionText: `${m} m = ${total} cm`,
        }
      }
      if (index % 2 === 1) {
        return {
          prefix,
          taskType: 'm_to_cm',
          givenText: `${m} m ${cm} cm = [      ] cm`,
          solutionText: `${m} m ${cm} cm = ${total} cm`,
        }
      } else {
        return {
          prefix,
          taskType: 'm_to_cm',
          givenText: `${total} cm = [      ] m [      ] cm`,
          solutionText: `${total} cm = ${m} m ${cm} cm`,
        }
      }
    }

    return {
      prefix,
      taskType: (obj.taskType || 'm_to_cm') as any,
      givenText: String(obj.givenText || ''),
      solutionText: String(obj.solutionText || ''),
    }
  }

  return null
}


export function LaengenUmrechnenCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: LaengenUmrechnenItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, givenText, solutionText } = data

  const renderContent = () => {
    const text = isSolution ? solutionText : givenText
    // If text contains brackets [  ], format them as neat interactive slots
    const parts = text.split(/(\[[^\]]*\])/g)
    return (
      <div className="flex flex-wrap items-center justify-center gap-1.5 font-mono text-sm sm:text-base">
        {parts.map((p, pIdx) => {
          if (p.startsWith('[') && p.endsWith(']')) {
            const inner = p.slice(1, -1).trim()
            return (
              <div
                key={pIdx}
                className={`inline-flex px-2 h-7 rounded border-2 items-center justify-center font-bold text-xs align-middle min-w-[50px] ${
                  isSolution
                    ? isBw ? 'border-black text-black bg-white' : 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                    : 'border-slate-400 border-dashed bg-white text-transparent'
                }`}
              >
                {isSolution ? inner || '100' : ''}
              </div>
            )
          }
          return <span key={pIdx} className="font-bold text-slate-800">{p}</span>
        })}
      </div>
    )
  }

  return (
    <div className="p-1 space-y-1.5">
      <div className="flex items-center gap-2">
        <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">
          {prefix}
        </span>
        <span className="text-xs text-slate-600 font-medium">Längen umrechnen (1 m = 100 cm):</span>
      </div>

      <div className="py-1">
        {renderContent()}
      </div>
    </div>
  )
}


// ── 15. LaengenVergleichCard (< > =) ────────────────────────────────
export function parseLaengenVergleichItemData(item: unknown, index = 0): LaengenVergleichItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)']
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : letters[index] || `${index + 1})`,
    left: String(obj.left || ''),
    right: String(obj.right || ''),
    op: (obj.op || '=') as '<' | '>' | '=',
  }
}


export function LaengenVergleichCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: LaengenVergleichItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, left, right, op } = data

  return (
    <div className="py-1.5 space-y-1 font-mono text-xs sm:text-sm break-inside-avoid">
      <div className="flex items-center gap-2 font-sans text-xs text-slate-600">
        <span className="font-bold text-gray-500 font-mono text-sm min-w-[20px]">{prefix}</span>
        <span>Setze &lt;, &gt; oder = ein:</span>
      </div>

      <div className="flex items-center justify-center gap-3 py-1">
        <span className="font-bold text-slate-800">{left}</span>
        <div
          className={`w-8 h-8 rounded-full border-2 flex items-center justify-center font-bold text-base ${
            isSolution
              ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
              : 'border-slate-400 border-dashed bg-white text-transparent'
          }`}
        >
          {isSolution ? op : ''}
        </div>
        <span className="font-bold text-slate-800">{right}</span>
      </div>
    </div>
  )
}
