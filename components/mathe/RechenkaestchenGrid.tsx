'use client'

import React from 'react'

export interface GridCell {
  col: number
  row: number
  char: string
  isStruck?: boolean // Durchgestrichen (bayerisches Entbündeln)
  struckColor?: string
  isResult?: boolean
  isCarry?: boolean
  isUnbundled?: boolean // Entbündelte Zahl in der oberen Zeile
  textColor?: string
  bgColor?: string
  isDashed?: boolean
}

export interface GridHorizontalLine {
  row: number // Linie unterhalb dieser Zeile (0-basiert)
  strokeWidth?: number
  strokeColor?: string
  startCol?: number
  endCol?: number
}

interface RechenkaestchenGridProps {
  cols: number
  rows: number
  cellWidth?: number
  cellHeight?: number
  cells?: GridCell[]
  lines?: GridHorizontalLine[]
  colHeaders?: string[]
  isBwMode?: boolean
  className?: string
}

/**
 * 5mm Grundschul-Rechenkästchen-Raster (SVG)
 * Exakt 1 Ziffer / Operator pro Karokästchen.
 */
export function RechenkaestchenGrid({
  cols,
  rows,
  cellWidth = 24,
  cellHeight = 24,
  cells = [],
  lines = [],
  colHeaders,
  isBwMode = false,
  className = '',
}: RechenkaestchenGridProps) {
  const headerHeight = colHeaders && colHeaders.length > 0 ? 20 : 0
  const totalW = cols * cellWidth
  const totalH = headerHeight + rows * cellHeight

  const gridLineColor = isBwMode ? '#94a3b8' : '#cbd5e1'
  const defaultTextColor = isBwMode ? '#000000' : '#1e293b'

  return (
    <svg
      width={totalW}
      height={totalH}
      viewBox={`0 0 ${totalW} ${totalH}`}
      className={`block select-none font-mono ${className}`}
      aria-label="Rechenkästchen-Raster"
    >
      {/* Optionale Spaltenköpfe (z.B. H, Z, E) */}
      {colHeaders &&
        colHeaders.map((header, c) => {
          if (!header) return null
          const x = c * cellWidth
          return (
            <g key={`head-${c}`}>
              <rect
                x={x}
                y={0}
                width={cellWidth}
                height={headerHeight}
                fill={isBwMode ? '#f8fafc' : '#f1f5f9'}
                stroke={gridLineColor}
                strokeWidth={1}
              />
              <text
                x={x + cellWidth / 2}
                y={headerHeight / 2 + 1}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={11}
                fontWeight="bold"
                fill={isBwMode ? '#334155' : '#475569'}
              >
                {header}
              </text>
            </g>
          )
        })}

      {/* Das Karopapier-Gitter */}
      {Array.from({ length: rows }).map((_, r) => {
        const y = headerHeight + r * cellHeight
        return Array.from({ length: cols }).map((__, c) => {
          const x = c * cellWidth
          return (
            <rect
              key={`grid-${r}-${c}`}
              x={x}
              y={y}
              width={cellWidth}
              height={cellHeight}
              fill="#ffffff"
              stroke={gridLineColor}
              strokeWidth={0.8}
            />
          )
        })
      })}

      {/* Horizontale Rechenlinien */}
      {lines.map((ln, idx) => {
        const y = headerHeight + (ln.row + 1) * cellHeight
        const x1 = (ln.startCol ?? 0) * cellWidth
        const x2 = (ln.endCol !== undefined ? ln.endCol + 1 : cols) * cellWidth
        return (
          <line
            key={`line-${idx}`}
            x1={x1}
            y1={y}
            x2={x2}
            y2={y}
            stroke={ln.strokeColor || (isBwMode ? '#000000' : '#1e293b')}
            strokeWidth={ln.strokeWidth ?? 2}
            strokeLinecap="round"
          />
        )
      })}

      {/* Inhalt der Zellen */}
      {cells.map((cell, idx) => {
        if (cell.row < 0 || cell.row >= rows || cell.col < 0 || cell.col >= cols) return null
        const x = cell.col * cellWidth
        const y = headerHeight + cell.row * cellHeight

        const textColor =
          cell.textColor ||
          (cell.isResult
            ? isBwMode
              ? '#000000'
              : '#047857'
            : cell.isUnbundled
            ? isBwMode
              ? '#000000'
              : '#16a34a'
            : cell.isCarry
            ? isBwMode
              ? '#000000'
              : '#dc2626'
            : defaultTextColor)

        const fontSize = cell.isUnbundled ? 11 : cell.isCarry ? 10 : 15
        const fontWeight = cell.isResult || cell.isUnbundled ? 'bold' : '600'

        return (
          <g key={`cell-content-${idx}`}>
            {cell.bgColor && (
              <rect
                x={x + 1}
                y={y + 1}
                width={cellWidth - 2}
                height={cellHeight - 2}
                fill={cell.bgColor}
                stroke={cell.isDashed ? (isBwMode ? '#64748b' : '#10b981') : 'none'}
                strokeWidth={cell.isDashed ? 1.5 : 0}
                strokeDasharray={cell.isDashed ? '2 2' : undefined}
                rx={1}
              />
            )}
            {cell.char && (
              <text
                x={x + cellWidth / 2}
                y={y + cellHeight / 2 + 1}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={fontSize}
                fontWeight={fontWeight}
                fill={textColor}
              >
                {cell.char}
              </text>
            )}
            {/* Bayerisches Entbündeln: Diagonale Streichung der oberen Ziffer */}
            {cell.isStruck && (
              <line
                x1={x + 3}
                y1={y + cellHeight - 3}
                x2={x + cellWidth - 3}
                y2={y + 3}
                stroke={cell.struckColor || (isBwMode ? '#000000' : '#dc2626')}
                strokeWidth={1.8}
                strokeLinecap="round"
              />
            )}
          </g>
        )
      })}
    </svg>
  )
}
