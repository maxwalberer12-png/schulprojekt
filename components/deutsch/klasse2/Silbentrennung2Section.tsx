import React from 'react'
import { Silbentrennung2ItemData } from '@/lib/generators/deutsch/deutschGenerator2Klasse'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'

export interface Silbentrennung2SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseSilbentrennung2Item(raw: unknown, index: number): Silbentrennung2ItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    return {
      id: String(obj.id || `st2-${index + 1}`),
      wort: typeof obj.wort === 'string' ? obj.wort : 'Garten',
      getrennt: typeof obj.getrennt === 'string' ? obj.getrennt : 'Gar-ten',
      silbenAnzahl: typeof obj.silbenAnzahl === 'number' ? obj.silbenAnzahl : 2,
    }
  }
  return {
    id: `st2-${index + 1}`,
    wort: 'Garten',
    getrennt: 'Gar-ten',
    silbenAnzahl: 2,
  }
}

export const Silbentrennung2Section: React.FC<Silbentrennung2SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = true,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseSilbentrennung2Item(it, idx))
  if (parsedItems.length === 0) return null

  const gridColsClass =
    parsedItems.length === 1
      ? 'max-w-md mx-auto grid-cols-1'
      : parsedItems.length === 2 || parsedItems.length === 4
      ? 'grid-cols-2 gap-8'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'

  return (
    <div className={`w-full py-1.5 ${isBwMode ? 'deutsch2-st-bw' : ''} ${className}`.trim()}>
      {isBwMode && <style>{`.deutsch2-st-bw, .deutsch2-st-bw * { color: #000000 !important; border-color: #555555 !important; background-color: transparent !important; text-decoration-color: #555555 !important; }`}</style>}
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
                <span className="text-[11px] text-slate-500">
                  {item.silbenAnzahl} Silben
                </span>
              </div>

              <div className="my-1.5 text-center">
                <SilbenText
                  text={item.wort}
                  silbenschriftAktiv={silbenschriftAktiv}
                  isBwMode={isBwMode}
                  size="xl"
                  className="font-bold tracking-wide"
                />
              </div>

              {useLineatur ? (
                <div className="mt-1 w-full">
                  <GrundschulLineatur
                    jahrgangsstufe={2}
                    vorlageText=""
                    solutionText={item.getrennt}
                    isSolution={isSolution}
                    isBwMode={isBwMode}
                  />
                </div>
              ) : (
                <div data-answer-space="true" className="mt-1 min-h-[30px] w-full text-lg break-words" style={{ color: isBwMode ? '#111111' : '#16a34a' }}>
                  {isSolution ? item.getrennt : ''}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
