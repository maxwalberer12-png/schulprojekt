'use client'

import React from 'react'
import { RechenkaestchenGrid, GridCell, GridHorizontalLine } from './RechenkaestchenGrid'
import { SchriftlichItemData } from '@/lib/generators/mathe/grade34Generator'

interface SchriftlicheMultiplikationProps {
  data: SchriftlichItemData
  isSolution?: boolean
  isBwMode?: boolean
  className?: string
}

/**
 * Schriftliche Multiplikation im 5mm-Rechenkästchen-Raster (1- und 2-stelliger Multiplikator).
 * Jeder Buchstabe/Operator steht in einem eigenen Karokästchen.
 */
export function SchriftlicheMultiplikation({
  data,
  isSolution = false,
  isBwMode = false,
  className = '',
}: SchriftlicheMultiplikationProps) {
  const { num1, num2, result, multSteps, isTwoDigitMultiplier } = data
  const isTwoDigit = Boolean(isTwoDigitMultiplier || num2 >= 10)

  // Problem String: z. B. "428 · 6" oder "345 · 24"
  const problemStr = `${num1} · ${num2}`
  const resultStr = String(result)
  const maxLen = Math.max(problemStr.length, resultStr.length + 1)
  const cols = Math.max(maxLen + 1, 8)
  const rows = isTwoDigit ? 5 : 3

  const cells: GridCell[] = []
  const lines: GridHorizontalLine[] = []

  // Zeile 0: Aufgabenstellung (z. B. "4 2 8 · 2 4")
  const problemChars = problemStr.split('')
  problemChars.forEach((ch, idx) => {
    cells.push({
      col: idx,
      row: 0,
      char: ch,
      textColor: isBwMode ? '#000000' : ch === '·' ? '#2563eb' : '#1e293b',
    })
  })

  // Rechenstrich unter Zeile 0
  lines.push({ row: 0, strokeWidth: 2, startCol: 0, endCol: cols - 1 })

  if (!isTwoDigit) {
    // 1-stelliger Multiplikator: Direktes Ergebnis in Zeile 1
    if (isSolution) {
      // Rechtsbündig unter der Aufgabe
      const startCol = cols - resultStr.length
      resultStr.split('').forEach((ch, idx) => {
        cells.push({
          col: startCol + idx,
          row: 1,
          char: ch,
          isResult: true,
          bgColor: isBwMode ? '#f8fafc' : '#ecfdf5',
        })
      })
    } else {
      // Leere gestrichelte Kästchen für Schüler
      const startCol = Math.max(0, cols - resultStr.length - 1)
      for (let c = startCol; c < cols; c++) {
        cells.push({ col: c, row: 1, char: '', isDashed: true })
      }
    }
  } else {
    // 2-stelliger Multiplikator: Zeile 1 (Zehner-Teilprodukt), Zeile 2 (Einer-Teilprodukt), Strich, Zeile 3 (Summe)
    if (isSolution && multSteps && multSteps.length >= 2) {
      // Zeile 1: Erstes Teilprodukt (Zehner)
      const p1Str = String(multSteps[0].product)
      const startCol1 = cols - p1Str.length
      p1Str.split('').forEach((ch, idx) => {
        cells.push({
          col: startCol1 + idx,
          row: 1,
          char: ch,
          bgColor: isBwMode ? '#f8fafc' : '#f8fafc',
        })
      })

      // Zeile 2: Zweites Teilprodukt (Einer mit Plus)
      const p2Str = String(multSteps[1].product)
      const startCol2 = cols - p2Str.length
      cells.push({
        col: Math.max(0, startCol2 - 1),
        row: 2,
        char: '+',
        textColor: isBwMode ? '#000000' : '#2563eb',
      })
      p2Str.split('').forEach((ch, idx) => {
        cells.push({
          col: startCol2 + idx,
          row: 2,
          char: ch,
          bgColor: isBwMode ? '#f8fafc' : '#f8fafc',
        })
      })

      // Rechenstrich unter Zeile 2
      lines.push({ row: 2, strokeWidth: 1.5, startCol: 0, endCol: cols - 1 })

      // Zeile 3: Gesamtsumme
      const startColRes = cols - resultStr.length
      resultStr.split('').forEach((ch, idx) => {
        cells.push({
          col: startColRes + idx,
          row: 3,
          char: ch,
          isResult: true,
          bgColor: isBwMode ? '#f8fafc' : '#ecfdf5',
        })
      })
    } else {
      // Schüler-Modus: 3 leere Zeilen mit Karokästchen für handschriftliche Schritte
      lines.push({ row: 2, strokeWidth: 1.5, startCol: 0, endCol: cols - 1 })
      for (let r = 1; r <= 3; r++) {
        for (let c = 2; c < cols; c++) {
          cells.push({ col: c, row: r, char: '', isDashed: r === 3 })
        }
      }
    }
  }

  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <RechenkaestchenGrid
        cols={cols}
        rows={rows}
        cells={cells}
        lines={lines}
        isBwMode={isBwMode}
        cellWidth={24}
        cellHeight={24}
      />
    </div>
  )
}
