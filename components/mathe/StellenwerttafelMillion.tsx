'use client'

import React from 'react'
import { StellenwertMillionItemData } from '@/lib/generators/mathe/grade34Generator'

interface StellenwerttafelMillionProps {
  data: StellenwertMillionItemData
  isSolution?: boolean
  isBwMode?: boolean
  className?: string
}

/**
 * Stellenwerttafel für den Zahlenraum bis 1.000.000 (Klasse 4, LehrplanPLUS Bayern).
 * Spalten: M | HT | ZT | T | H | Z | E
 * Schulbuch-Verlagslayout ohne überflüssige Box-Rahmen.
 */
export function StellenwerttafelMillion({
  data,
  isSolution = false,
  isBwMode = false,
  className = '',
}: StellenwerttafelMillionProps) {
  const { prefix, num, m, ht, zt, t, h, z, e, zerlegung, sumZerlegung } = data

  const columns: Array<{ key: string; label: string; sub: string; val: number }> = [
    { key: 'M', label: 'M', sub: 'Millionen', val: m },
    { key: 'HT', label: 'HT', sub: 'Hunderttausender', val: ht },
    { key: 'ZT', label: 'ZT', sub: 'Zehntausender', val: zt },
    { key: 'T', label: 'T', sub: 'Tausender', val: t },
    { key: 'H', label: 'H', sub: 'Hunderter', val: h },
    { key: 'Z', label: 'Z', sub: 'Zehner', val: z },
    { key: 'E', label: 'E', sub: 'Einer', val: e },
  ]

  const numFormatted = num.toLocaleString('de-DE')

  return (
    <div className={`space-y-2.5 ${className}`}>
      {/* Aufgabentext mit Nummerierung */}
      <div className="flex items-baseline justify-between">
        <div className="flex items-baseline gap-2">
          <span className="font-bold text-sm text-slate-800">{prefix}</span>
          <span className="font-mono text-base font-bold text-slate-900 tracking-wider">
            {numFormatted}
          </span>
        </div>
        <span className="text-xs text-slate-400 font-sans">
          Trage in die Stellenwerttafel ein
        </span>
      </div>

      {/* Die Stellenwerttafel */}
      <div className="overflow-hidden rounded-lg border border-slate-300">
        <table className="w-full text-center border-collapse">
          <thead>
            <tr className={isBwMode ? 'bg-slate-100 border-b border-slate-300' : 'bg-slate-50 border-b border-slate-300'}>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="py-1 px-2 border-r last:border-r-0 border-slate-300 text-xs font-bold text-slate-700"
                >
                  <div className="font-mono">{col.label}</div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {columns.map((col) => {
                const showVal = isSolution ? (col.val > 0 || (col.key === 'E' && num % 10 === 0) ? String(col.val) : '') : ''
                return (
                  <td
                    key={col.key}
                    className="h-10 border-r last:border-r-0 border-slate-300 text-base font-bold font-mono text-slate-800"
                  >
                    {isSolution ? (
                      <span className={showVal ? (isBwMode ? 'text-black font-bold' : 'text-emerald-700 font-bold') : 'text-slate-300'}>
                        {showVal || '–'}
                      </span>
                    ) : (
                      <span className="text-transparent">0</span>
                    )}
                  </td>
                )
              })}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Zerlegung & Stellenwertschreibweise */}
      <div className="text-xs font-mono pt-1 text-slate-700">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="font-sans font-medium text-slate-500">Stellenwerte:</span>
          {isSolution ? (
            <span className={isBwMode ? 'font-bold text-black' : 'font-bold text-emerald-700'}>
              {zerlegung}
            </span>
          ) : (
            <span className="border-b border-dashed border-slate-400 flex-1 min-w-[200px] inline-block h-4" />
          )}
        </div>
        <div className="flex items-center gap-1.5 flex-wrap mt-1">
          <span className="font-sans font-medium text-slate-500">Summe:</span>
          {isSolution ? (
            <span className={isBwMode ? 'font-bold text-black' : 'font-bold text-emerald-700'}>
              {sumZerlegung}
            </span>
          ) : (
            <span className="border-b border-dashed border-slate-400 flex-1 min-w-[200px] inline-block h-4" />
          )}
        </div>
      </div>
    </div>
  )
}
