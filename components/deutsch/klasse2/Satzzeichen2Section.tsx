import React from 'react'
import { Satzzeichen2ItemData } from '@/lib/generators/deutsch/deutschGenerator2Klasse'
import { SilbenText } from '../SilbenText'

export interface Satzzeichen2SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseSatzzeichen2Item(raw: unknown, index: number): Satzzeichen2ItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    return {
      id: String(obj.id || `sz2-${index + 1}`),
      satz: typeof obj.satz === 'string' ? obj.satz : 'Wo hast du dein rotes Heft',
      fehlendesZeichen: obj.fehlendesZeichen === '.' || obj.fehlendesZeichen === '?' || obj.fehlendesZeichen === '!' ? obj.fehlendesZeichen : '?',
      satzart: typeof obj.satzart === 'string' ? obj.satzart : 'Fragesatz',
    }
  }
  return {
    id: `sz2-${index + 1}`,
    satz: 'Wo hast du dein rotes Heft',
    fehlendesZeichen: '?',
    satzart: 'Fragesatz',
  }
}

export const Satzzeichen2Section: React.FC<Satzzeichen2SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseSatzzeichen2Item(it, idx))
  if (parsedItems.length === 0) return null

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className="grid grid-cols-1 gap-3 max-w-3xl mx-auto w-full">
        {parsedItems.map((item, itemIdx) => {
          const letter = `${String.fromCharCode(97 + itemIdx)})`
          return (
            <div
              key={item.id || itemIdx}
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid flex flex-col justify-between select-none"
            >
              <div className="w-full flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                <span className="font-bold text-slate-800 text-sm">{letter}</span>
                <span className="text-[11px] text-slate-500">
                  {isSolution ? (
                    <span className="text-emerald-700 font-semibold">{item.satzart}</span>
                  ) : (
                    'Wähle das passende Satzzeichen:'
                  )}
                </span>
              </div>

              <div className="my-1.5 flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-semibold text-slate-900">
                  <SilbenText
                    text={item.satz}
                    silbenschriftAktiv={silbenschriftAktiv}
                    isBwMode={isBwMode}
                    size="base"
                  />
                  <span className="ml-1 px-2 py-0.5 border-b-2 border-slate-400 font-mono text-sm text-emerald-700">
                    {isSolution ? item.fehlendesZeichen : '___'}
                  </span>
                </div>

                {/* Auswahl [ . ]  [ ? ]  [ ! ] */}
                <div className="flex items-center gap-2">
                  {(['.', '?', '!'] as const).map((z) => {
                    const isCorrect = item.fehlendesZeichen === z
                    return (
                      <span
                        key={z}
                        className={`inline-flex items-center justify-center w-7 h-7 rounded border font-mono font-bold text-sm ${
                          isSolution && isCorrect
                            ? isBwMode
                              ? 'border-black bg-gray-100 font-extrabold text-black'
                              : 'border-emerald-500 bg-emerald-50 text-emerald-800'
                            : 'border-slate-300 text-slate-700'
                        }`}
                      >
                        {z}
                      </span>
                    )
                  })}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
