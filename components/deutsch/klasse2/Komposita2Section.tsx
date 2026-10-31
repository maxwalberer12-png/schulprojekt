import React from 'react'
import { Komposita2ItemData } from '@/lib/generators/deutsch/deutschGenerator2Klasse'
import { GrundschulLineatur } from '../GrundschulLineatur'

export interface Komposita2SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseKomposita2Item(raw: unknown, index: number): Komposita2ItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    return {
      id: String(obj.id || `komp2-${index + 1}`),
      teil1: typeof obj.teil1 === 'string' ? obj.teil1 : 'Haus',
      teil2: typeof obj.teil2 === 'string' ? obj.teil2 : 'Tür',
      kompositum: typeof obj.kompositum === 'string' ? obj.kompositum : 'Haustür',
      artikel: obj.artikel === 'der' || obj.artikel === 'die' || obj.artikel === 'das' ? obj.artikel : 'die',
    }
  }
  return {
    id: `komp2-${index + 1}`,
    teil1: 'Haus',
    teil2: 'Tür',
    kompositum: 'Haustür',
    artikel: 'die',
  }
}

export const Komposita2Section: React.FC<Komposita2SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseKomposita2Item(it, idx))
  if (parsedItems.length === 0) return null

  const gridColsClass =
    parsedItems.length === 1
      ? 'max-w-md mx-auto grid-cols-1'
      : parsedItems.length === 2 || parsedItems.length === 4
      ? 'grid-cols-2 gap-8'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className={`grid ${gridColsClass} w-full`}>
        {parsedItems.map((item, itemIdx) => {
          const letter = `${String.fromCharCode(97 + itemIdx)})`
          return (
            <div
              key={item.id || itemIdx}
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid flex flex-col justify-between select-none"
            >
              <div className="w-full flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                <span className="font-bold text-slate-800 text-sm">{letter}</span>
              </div>

              {/* [ Haus ] + [ Tür ] = ________ */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 my-2 text-xs font-semibold text-slate-700">
                <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-900 font-bold">
                  {item.teil1}
                </span>
                <span>+</span>
                <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-300 text-slate-900 font-bold">
                  {item.teil2}
                </span>
                <span>=</span>
              </div>

              {/* Artikel-Auswahl */}
              <div className="flex items-center justify-center gap-2 mb-1.5 text-xs">
                {(['der', 'die', 'das'] as const).map((art) => {
                  const isCorrect = item.artikel === art
                  return (
                    <label
                      key={art}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded border ${
                        isSolution && isCorrect
                          ? isBwMode
                            ? 'border-black bg-gray-100 font-bold'
                            : 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold'
                          : 'border-slate-300 text-slate-700'
                      }`}
                    >
                      <span className="font-mono text-[11px] font-bold">
                        [{isSolution && isCorrect ? 'X' : ' '}]
                      </span>
                      <span>{art}</span>
                    </label>
                  )
                })}
              </div>

              {useLineatur && (
                <div className="mt-1 w-full">
                  <GrundschulLineatur
                    jahrgangsstufe={2}
                    vorlageText=""
                    solutionText={`${item.artikel} ${item.kompositum}`}
                    isSolution={isSolution}
                    isBwMode={isBwMode}
                  />
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
