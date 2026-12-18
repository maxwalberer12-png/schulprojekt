'use client'
import React from 'react'
import type { DeutschAusbauItem } from '../../lib/generators/deutsch/deutschAusbauGenerator'

const DEMAND_STYLES: Record<'AB I' | 'AB II' | 'AB III', { color: string; bw: string }> = {
  'AB I': { color: 'bg-emerald-100 text-emerald-900 border-emerald-300', bw: 'bg-gray-100 text-gray-900 border-gray-500' },
  'AB II': { color: 'bg-amber-100 text-amber-900 border-amber-300', bw: 'bg-gray-100 text-gray-900 border-gray-700' },
  'AB III': { color: 'bg-violet-100 text-violet-900 border-violet-300', bw: 'bg-gray-200 text-gray-950 border-gray-900' },
}

export function DeutschAusbauSection({
  items,
  isSolution = false,
  isBwMode = false,
}: {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
}) {
  const typed = (Array.isArray(items) ? items : []) as DeutschAusbauItem[]

  return (
    <div className="space-y-3 text-[14.5px] leading-relaxed text-gray-900 w-full">
      {typed.map((item, idx) => {
        const level = item.demandLevel || 'AB I'
        const badgeStyle = DEMAND_STYLES[level]?.[isBwMode ? 'bw' : 'color'] || DEMAND_STYLES['AB I'].bw
        return (
          <div
            key={item.id || idx}
            className="rounded-lg border border-gray-300 bg-white px-3.5 py-2.5 space-y-2 break-inside-avoid"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-baseline gap-2">
                <span className="font-bold text-gray-800 whitespace-nowrap flex-shrink-0">{String.fromCharCode(97 + idx)})</span>
                <span className="font-medium text-gray-950">{item.prompt}</span>
              </div>
              <div className="flex items-center gap-1.5 flex-shrink-0">
                <span className={`rounded border px-1.5 py-0.5 text-[11px] font-bold ${badgeStyle}`}>
                  {level}
                </span>
                {item.badge && (
                  <span className="rounded border border-gray-300 bg-gray-50 px-1.5 py-0.5 text-[11px] font-medium text-gray-700">
                    {item.badge}
                  </span>
                )}
              </div>
            </div>

            {Array.isArray(item.words) && item.words.length > 0 && (
              <div className="flex flex-wrap gap-2 pl-5">
                {item.words.map((w, wi) => (
                  <span
                    key={`${w}-${wi}`}
                    className="rounded border border-gray-400 bg-gray-50 px-2.5 py-0.5 text-[13.5px] font-semibold text-gray-900"
                  >
                    {w}
                  </span>
                ))}
              </div>
            )}

            {item.hint && !isSolution && (
              <p className="m-0 pl-5 text-xs italic text-gray-600">Tipp: {item.hint}</p>
            )}

            <div className="pl-5 pt-1">
              {isSolution ? (
                <div className={`rounded border px-2.5 py-1.5 text-[14px] font-bold ${isBwMode ? 'border-gray-800 bg-gray-50 text-gray-950' : 'border-emerald-300 bg-emerald-50 text-emerald-900'}`}>
                  Lösung: {item.answer}
                  {item.explanation && (
                    <span className="ml-2 font-normal text-xs text-gray-700">({item.explanation})</span>
                  )}
                </div>
              ) : (
                <div
                  aria-label={`Schreiblinie ${idx + 1}`}
                  className="w-full border-b-2 border-gray-700"
                  style={{ height: '30px' }}
                />
              )}
            </div>
          </div>
        )
      })}
    </div>
  )
}
