'use client'

import React from 'react'
import { RechenkaestchenGrid, GridCell, GridHorizontalLine } from './RechenkaestchenGrid'
import { WrittenCalcGridItemData } from '@/lib/generators/mathe/klasse3Generator'

interface SchriftlicheSubtraktionAbziehenProps {
  data: WrittenCalcGridItemData
  isSolution?: boolean
  isBwMode?: boolean
  className?: string
}

/**
 * Schriftliche Subtraktion nach dem bayerischen LehrplanPLUS:
 * ZWINGEND das Abziehverfahren mit Entbündeln!
 * - Zeile 0: Entbündelungszeile über dem Minuenden
 * - Zeile 1: Minuend mit durchgestrichenen Ziffern an den entbündelten Stellen
 * - Zeile 2: Subtrahend mit Minuszeichen
 * - Rechenstrich
 * - KEINE Überträge unten!
 * - Zeile 3: Differenz (Ergebnis)
 */
export function SchriftlicheSubtraktionAbziehen({
  data,
  isSolution = false,
  isBwMode = false,
  className = '',
}: SchriftlicheSubtraktionAbziehenProps) {
  const isMoney = Boolean(data.isMoney)

  if (isMoney) {
    // 7 Spalten: [0: Op, 1: Zehner, 2: Einer, 3: Komma, 4: Zehntel, 5: Hundertstel, 6: €]
    const cols = 7
    const rows = 4 // Zeile 0: Entbündeln, Zeile 1: Minuend, Zeile 2: Subtrahend, Zeile 3: Differenz
    const colHeaders = ['', 'Z', 'E', ',', 'z', 'e', '€']

    const p1 = data.num1Str.split('') // e.g. ['4', '5', ',', '3', '0']
    const p2 = data.num2Str.split('')
    const pRes = data.resultStr.split('')

    const cells: GridCell[] = []

    // Zeile 0: Entbündelungszeile (über Minuend)
    if (isSolution && data.entbuendeln) {
      // Map 4 Cent-Ziffern [Z, E, z, e] auf Spalten [1, 2, 4, 5]
      const colMap = [1, 2, 4, 5]
      data.entbuendeln.topRow.forEach((val, i) => {
        if (val !== null && colMap[i] !== undefined) {
          cells.push({
            col: colMap[i],
            row: 0,
            char: val,
            isUnbundled: true,
            bgColor: isBwMode ? '#f1f5f9' : '#ecfdf5',
          })
        }
      })
    }

    // Zeile 1: Minuend (Zahl 1)
    p1.forEach((ch, idx) => {
      // Indizes ohne Komma: [0, 1] für Z, E; [3, 4] für z, e
      const digitIdx = idx < 2 ? idx : idx === 2 ? -1 : idx - 1
      const isStruck =
        isSolution &&
        digitIdx >= 0 &&
        Boolean(data.entbuendeln?.struckDigits.includes(digitIdx))

      cells.push({
        col: idx + 1,
        row: 1,
        char: ch,
        isStruck,
        struckColor: isBwMode ? '#000000' : '#dc2626',
      })
    })
    cells.push({ col: 6, row: 1, char: '€' })

    // Zeile 2: Operator und Subtrahend (Zahl 2)
    cells.push({ col: 0, row: 2, char: '-', textColor: isBwMode ? '#000000' : '#2563eb' })
    p2.forEach((ch, idx) => {
      cells.push({ col: idx + 1, row: 2, char: ch })
    })
    cells.push({ col: 6, row: 2, char: '€' })

    // Rechenstrich unter Zeile 2 (KEINE Übertragszeile!)
    const lines: GridHorizontalLine[] = [
      { row: 2, strokeWidth: 2, strokeColor: isBwMode ? '#000000' : '#1e293b' },
    ]

    // Zeile 3: Differenz (Ergebnis)
    if (isSolution) {
      pRes.forEach((ch, idx) => {
        cells.push({
          col: idx + 1,
          row: 3,
          char: ch,
          isResult: true,
          bgColor: isBwMode ? '#f8fafc' : '#ecfdf5',
        })
      })
      cells.push({
        col: 6,
        row: 3,
        char: '€',
        isResult: true,
        bgColor: isBwMode ? '#f8fafc' : '#ecfdf5',
      })
    } else {
      // Leere Kästchen für Schülerlösung
      for (let c = 1; c <= 6; c++) {
        cells.push({
          col: c,
          row: 3,
          char: c === 3 ? ',' : '',
          isDashed: c !== 3,
        })
      }
    }

    return (
      <div className={`inline-flex flex-col items-center ${className}`}>
        <RechenkaestchenGrid
          cols={cols}
          rows={rows}
          colHeaders={colHeaders}
          cells={cells}
          lines={lines}
          isBwMode={isBwMode}
          cellWidth={24}
          cellHeight={24}
        />
      </div>
    )
  }

  // Standard (H, Z, E): 4 Spalten [0: Op, 1: H, 2: Z, 3: E]
  const cols = 4
  const rows = 4 // 0: Entbündeln, 1: Minuend, 2: Subtrahend, 3: Ergebnis
  const colHeaders = ['', 'H', 'Z', 'E']

  const s1 = data.num1Str.padStart(3, ' ').split('')
  const s2 = data.num2Str.padStart(3, ' ').split('')
  const sRes = data.resultStr.padStart(3, ' ').split('')

  const cells: GridCell[] = []

  // Zeile 0: Entbündelungszeile
  if (isSolution && data.entbuendeln) {
    data.entbuendeln.topRow.forEach((val, i) => {
      if (val !== null) {
        cells.push({
          col: i + 1,
          row: 0,
          char: val,
          isUnbundled: true,
          bgColor: isBwMode ? '#f1f5f9' : '#ecfdf5',
        })
      }
    })
  }

  // Zeile 1: Minuend
  s1.forEach((ch, idx) => {
    const isStruck =
      isSolution && Boolean(data.entbuendeln?.struckDigits.includes(idx))
    cells.push({
      col: idx + 1,
      row: 1,
      char: ch.trim(),
      isStruck,
      struckColor: isBwMode ? '#000000' : '#dc2626',
    })
  })

  // Zeile 2: Operator und Subtrahend
  cells.push({ col: 0, row: 2, char: '-', textColor: isBwMode ? '#000000' : '#2563eb' })
  s2.forEach((ch, idx) => {
    cells.push({ col: idx + 1, row: 2, char: ch.trim() })
  })

  // Rechenstrich unter Zeile 2 (KEINE Übertrags-Einsen unten!)
  const lines: GridHorizontalLine[] = [
    { row: 2, strokeWidth: 2, strokeColor: isBwMode ? '#000000' : '#1e293b' },
  ]

  // Zeile 3: Differenz (Ergebnis)
  if (isSolution) {
    sRes.forEach((ch, idx) => {
      cells.push({
        col: idx + 1,
        row: 3,
        char: ch.trim(),
        isResult: true,
        bgColor: isBwMode ? '#f8fafc' : '#ecfdf5',
      })
    })
  } else {
    for (let c = 1; c <= 3; c++) {
      cells.push({ col: c, row: 3, char: '', isDashed: true })
    }
  }

  return (
    <div className={`inline-flex flex-col items-center ${className}`}>
      <RechenkaestchenGrid
        cols={cols}
        rows={rows}
        colHeaders={colHeaders}
        cells={cells}
        lines={lines}
        isBwMode={isBwMode}
        cellWidth={26}
        cellHeight={26}
      />
    </div>
  )
}
