import React from 'react'
import { Wortbausteine2ItemData } from '@/lib/generators/deutsch/deutschGenerator2Klasse'
import { GrundschulLineatur } from '../GrundschulLineatur'

export interface Wortbausteine2SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseWortbausteine2Item(raw: unknown, index: number): Wortbausteine2ItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    return {
      id: String(obj.id || `wb2-${index + 1}`),
      stamm: typeof obj.stamm === 'string' ? obj.stamm : 'spiel',
      vorsilbe: typeof obj.vorsilbe === 'string' ? obj.vorsilbe : undefined,
      nachsilbe: typeof obj.nachsilbe === 'string' ? obj.nachsilbe : undefined,
      ergebnis: typeof obj.ergebnis === 'string' ? obj.ergebnis : 'vorspielen',
    }
  }
  return {
    id: `wb2-${index + 1}`,
    stamm: 'spiel',
    vorsilbe: 'vor',
    nachsilbe: 'en',
    ergebnis: 'vorspielen',
  }
}

export const Wortbausteine2Section: React.FC<Wortbausteine2SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseWortbausteine2Item(it, idx))
  if (parsedItems.length === 0) return null

  const gridColsClass =
    parsedItems.length === 1
      ? 'max-w-md mx-auto grid-cols-1'
      : parsedItems.length === 2 || parsedItems.length === 4
      ? 'grid-cols-2 gap-8'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'

  return (
    <div className={`w-full py-1.5 ${isBwMode ? 'deutsch2-wb-bw' : ''} ${className}`.trim()}>
      {isBwMode && <style>{`.deutsch2-wb-bw, .deutsch2-wb-bw * { color: #000000 !important; border-color: #555555 !important; background-color: transparent !important; }`}</style>}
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

              {/* Baustein-Kapseln: [ vor- ] + [ spiel ] + [ -en ] = ________ */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 my-2 text-xs font-semibold text-slate-700">
                {item.vorsilbe && (
                  <>
                    <span className="px-2 py-0.5 rounded bg-blue-50/80 border border-blue-200 text-blue-900 font-mono">
                      {item.vorsilbe}-
                    </span>
                    <span>+</span>
                  </>
                )}
                <span className="px-2 py-0.5 rounded bg-amber-50/80 border border-amber-300 text-amber-950 font-bold font-mono">
                  {item.stamm}
                </span>
                {item.nachsilbe && (
                  <>
                    <span>+</span>
                    <span className="px-2 py-0.5 rounded bg-purple-50/80 border border-purple-200 text-purple-900 font-mono">
                      -{item.nachsilbe}
                    </span>
                  </>
                )}
                <span>=</span>
              </div>

              {useLineatur ? (
                <div className="mt-1 w-full">
                  <GrundschulLineatur
                    jahrgangsstufe={2}
                    vorlageText=""
                    solutionText={item.ergebnis}
                    isSolution={isSolution}
                    isBwMode={isBwMode}
                  />
                </div>
              ) : (
                <div data-answer-space="true" className="mt-1 min-h-[30px] w-full text-lg break-words" style={{ color: isBwMode ? '#111111' : '#16a34a' }}>
                  {isSolution ? item.ergebnis : ''}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
