import React from 'react'
import { GrossKleinschreibung2ItemData } from '@/lib/generators/deutsch/deutschGenerator2Klasse'
import { GrundschulLineatur } from '../GrundschulLineatur'

export interface GrossKleinschreibung2SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseGrossKlein2Item(raw: unknown, index: number): GrossKleinschreibung2ItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    return {
      id: String(obj.id || `gk2-${index + 1}`),
      satz: typeof obj.satz === 'string' ? obj.satz : 'Der Hund bellt laut.',
      fehlerSatz: typeof obj.fehlerSatz === 'string' ? obj.fehlerSatz : 'der hund bellt laut.',
      fehlerWort: typeof obj.fehlerWort === 'string' ? obj.fehlerWort : 'der / hund',
    }
  }
  return {
    id: `gk2-${index + 1}`,
    satz: 'Der Hund bellt laut.',
    fehlerSatz: 'der hund bellt laut.',
    fehlerWort: 'der / hund',
  }
}

export const GrossKleinschreibung2Section: React.FC<GrossKleinschreibung2SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseGrossKlein2Item(it, idx))
  if (parsedItems.length === 0) return null

  return (
    <div className={`w-full py-1.5 ${isBwMode ? 'deutsch2-gk-bw' : ''} ${className}`.trim()}>
      {isBwMode && <style>{`.deutsch2-gk-bw, .deutsch2-gk-bw * { color: #000000 !important; border-color: #555555 !important; background-color: transparent !important; }`}</style>}
      <div className="grid grid-cols-1 gap-4 max-w-3xl mx-auto w-full">
        {parsedItems.map((item, itemIdx) => {
          const letter = `${String.fromCharCode(97 + itemIdx)})`
          return (
            <div
              key={item.id || itemIdx}
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid flex flex-col justify-between select-none"
            >
              <div className="flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                <span className="font-bold text-slate-800 text-sm">{letter}</span>
                <span className="text-[11px] text-slate-500">
                  {isSolution ? (
                    <span className="text-emerald-700 font-semibold">Groß: {item.fehlerWort}</span>
                  ) : (
                    'Finde die kleingeschriebenen Wörter und korrigiere sie:'
                  )}
                </span>
              </div>

              {/* Fehlerhafter Satz */}
              <div className="my-1.5 py-1 px-2.5 rounded bg-amber-50/60 border border-dashed border-amber-200 text-slate-800 text-sm font-medium">
                {item.fehlerSatz}
              </div>

              {useLineatur ? (
                <div className="mt-1 w-full">
                  <GrundschulLineatur
                    jahrgangsstufe={2}
                    vorlageText=""
                    solutionText={item.satz}
                    isSolution={isSolution}
                    isBwMode={isBwMode}
                  />
                </div>
              ) : (
                <div data-answer-space="true" className="mt-1 min-h-[30px] w-full text-lg break-words" style={{ color: isBwMode ? '#111111' : '#16a34a' }}>
                  {isSolution ? item.satz : ''}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
