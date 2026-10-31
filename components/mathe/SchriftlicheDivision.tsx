'use client'

import React from 'react'
import { RechenkaestchenGrid, GridCell, GridHorizontalLine } from './RechenkaestchenGrid'
import { SchriftlichItemData } from '@/lib/generators/mathe/grade34Generator'

interface SchriftlicheDivisionProps {
  data: SchriftlichItemData
  isSolution?: boolean
  isBwMode?: boolean
  className?: string
}

/**
 * Schriftliche Division im 5mm-Rechenkästchen-Raster mit Zwischenschritten nach unten.
 * 1 Ziffer/Zeichen pro Kästchen.
 */
export function SchriftlicheDivision({
  data,
  isSolution = false,
  isBwMode = false,
  className = '',
}: SchriftlicheDivisionProps) {
  const { num1, num2, result, rest, divSteps } = data

  const num1Str = String(num1)
  const resultStr = String(result)
  const restStr = rest && rest > 0 ? ` R ${rest}` : ''

  // Format der Kopfzeile: e.g. "8 4 6 : 3 = 2 8 2"
  const headPrefix = `${num1} : ${num2} = `
  const totalHeadStr = `${headPrefix}${resultStr}${restStr}`
  const cols = Math.max(totalHeadStr.length + 1, 12)

  const cells: GridCell[] = []
  const lines: GridHorizontalLine[] = []

  // Zeile 0: Kopfzeile (Aufgabe)
  const headChars = headPrefix.split('')
  headChars.forEach((ch, idx) => {
    cells.push({
      col: idx,
      row: 0,
      char: ch,
      textColor: isBwMode ? '#000000' : ch === ':' ? '#2563eb' : '#1e293b',
    })
  })

  // Ergebnis in Zeile 0
  const resultStartCol = headPrefix.length
  if (isSolution) {
    const fullRes = `${resultStr}${restStr}`
    fullRes.split('').forEach((ch, idx) => {
      cells.push({
        col: resultStartCol + idx,
        row: 0,
        char: ch,
        isResult: true,
        bgColor: isBwMode ? '#f8fafc' : '#ecfdf5',
      })
    })
  } else {
    // Gestrichelte Kästchen für das Ergebnis
    for (let c = 0; c < resultStr.length + (rest && rest > 0 ? 4 : 0); c++) {
      cells.push({
        col: resultStartCol + c,
        row: 0,
        char: '',
        isDashed: true,
      })
    }
  }

  // Zwischenschritte nach unten
  const stepCount = divSteps && divSteps.length > 0 ? divSteps.length : num1Str.length
  const totalRows = Math.max(1 + stepCount * 2 + 1, 8)

  if (isSolution && divSteps && divSteps.length > 0) {
    let currentRow = 1
    let dividendDigitsProcessed = 0

    divSteps.forEach((st, sIdx) => {
      // Subtrahend mit Minuszeichen
      const subStr = String(st.subtrahend)
      dividendDigitsProcessed += (String(st.partialDividend).length - (sIdx > 0 ? 1 : 0))
      const endCol = Math.min(dividendDigitsProcessed - 1, num1Str.length - 1)
      const startCol = endCol - subStr.length + 1

      // Minus-Zeichen vor dem Subtrahend
      if (startCol > 0) {
        cells.push({
          col: startCol - 1,
          row: currentRow,
          char: '-',
          textColor: isBwMode ? '#000000' : '#dc2626',
        })
      }

      subStr.split('').forEach((ch, idx) => {
        cells.push({
          col: startCol + idx,
          row: currentRow,
          char: ch,
          textColor: isBwMode ? '#000000' : '#1e293b',
        })
      })

      // Rechenlinie unter dem Subtrahend
      lines.push({
        row: currentRow,
        strokeWidth: 1.5,
        startCol: Math.max(0, startCol - 1),
        endCol: endCol,
      })
      currentRow++

      // Rest + heruntergeholte nächste Ziffer
      const remStr = String(st.remainder)
      const isLast = sIdx === divSteps.length - 1
      const nextChar = !isLast && dividendDigitsProcessed < num1Str.length ? num1Str[dividendDigitsProcessed] : ''
      const nextDividendStr = isLast ? remStr : `${remStr === '0' ? '' : remStr}${nextChar}`

      const remEndCol = isLast ? endCol : endCol + 1
      const remStartCol = remEndCol - nextDividendStr.length + 1

      nextDividendStr.split('').forEach((ch, idx) => {
        cells.push({
          col: remStartCol + idx,
          row: currentRow,
          char: ch,
          isResult: isLast,
          bgColor: isLast ? (isBwMode ? '#f8fafc' : '#ecfdf5') : undefined,
        })
      })

      currentRow++
    })
  } else {
    // Schüler-Modus: Freies Rechenkästchen-Raster für Zwischenschritte
    // Alle Kästchen ab Zeile 1 sind sauber liniert
  }

  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <RechenkaestchenGrid
        cols={cols}
        rows={totalRows}
        cells={cells}
        lines={lines}
        isBwMode={isBwMode}
        cellWidth={24}
        cellHeight={24}
      />
    </div>
  )
}
