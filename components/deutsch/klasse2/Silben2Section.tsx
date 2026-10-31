import React from 'react'
import { Silben2ItemData } from '@/lib/generators/deutsch/deutschGenerator2Klasse'
import { SilbenText } from '../SilbenText'

export interface Silben2SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseSilben2Item(raw: unknown, index: number): Silben2ItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const wort = typeof obj.wort === 'string' ? obj.wort : `Wort ${index + 1}`
    const silben = Array.isArray(obj.silben) ? (obj.silben as string[]) : [wort]
    const loesungAnzahl = typeof obj.loesungAnzahl === 'number' ? obj.loesungAnzahl : silben.length
    return {
      id: String(obj.id || `silben2-${index + 1}`),
      wort,
      silben,
      loesungAnzahl,
    }
  }
  const str = String(raw || `Wort ${index + 1}`)
  return {
    id: `silben2-${index + 1}`,
    wort: str,
    silben: [str],
    loesungAnzahl: 1,
  }
}

export const Silben2Section: React.FC<Silben2SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseSilben2Item(it, idx))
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
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid flex flex-col items-center justify-between select-none"
            >
              <div className="w-full flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                <span className="font-bold text-slate-800 text-sm">{letter}</span>
              </div>

              <div className="my-1.5 text-center">
                <SilbenText
                  text={item.wort}
                  silben={item.silben}
                  silbenschriftAktiv={silbenschriftAktiv}
                  isBwMode={isBwMode}
                  size="xl"
                  className="tracking-widest font-extrabold"
                />
              </div>

              {/* Freiraum für Silbenbögen */}
              <div className="flex items-center justify-center gap-1.5 mt-1 w-full">
                {item.silben.map((syl, sylIdx) => {
                  const archWidth = Math.max(34, Math.min(64, syl.length * 14 + 16))
                  return (
                    <div
                      key={sylIdx}
                      style={{ width: `${archWidth}px` }}
                      className="h-5 flex items-center justify-center"
                    >
                      {isSolution ? (
                        <svg
                          className="w-full h-5 overflow-visible block"
                          viewBox="0 0 60 22"
                          preserveAspectRatio="none"
                          role="img"
                        >
                          <path
                            d="M 3,3 Q 30,22 57,3"
                            fill="none"
                            stroke={isBwMode ? '#000000' : '#16a34a'}
                            strokeWidth="2.5"
                            strokeLinecap="round"
                          />
                        </svg>
                      ) : (
                        <div className="w-full border-b border-dashed border-slate-300 h-2" />
                      )}
                    </div>
                  )
                })}
              </div>

              {/* Lösungsbox Anzahl Silben */}
              <div className="mt-2 text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <span>Silben:</span>
                <span
                  className={`inline-flex items-center justify-center min-w-[28px] h-6 px-1.5 rounded border text-sm font-bold ${
                    isSolution
                      ? isBwMode
                        ? 'border-black text-black font-extrabold'
                        : 'border-emerald-500 bg-emerald-50 text-emerald-800'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  {isSolution ? item.loesungAnzahl : ''}
                </span>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
