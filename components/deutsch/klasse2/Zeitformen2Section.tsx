import React from 'react'
import { Zeitformen2ItemData } from '@/lib/generators/deutsch/deutschGenerator2Klasse'
import { GrundschulLineatur } from '../GrundschulLineatur'

export interface Zeitformen2SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseZeitformen2Item(raw: unknown, index: number): Zeitformen2ItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    return {
      id: String(obj.id || `zf2-${index + 1}`),
      verb: typeof obj.verb === 'string' ? obj.verb : 'spielen',
      praesens: typeof obj.praesens === 'string' ? obj.praesens : 'spielt',
      praeteritum: typeof obj.praeteritum === 'string' ? obj.praeteritum : 'spielte',
      beispielSatz: typeof obj.beispielSatz === 'string' ? obj.beispielSatz : 'Er spielt. Gestern spielte er.',
    }
  }
  return {
    id: `zf2-${index + 1}`,
    verb: 'spielen',
    praesens: 'spielt',
    praeteritum: 'spielte',
    beispielSatz: 'Er spielt. Gestern spielte er.',
  }
}

export const Zeitformen2Section: React.FC<Zeitformen2SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseZeitformen2Item(it, idx))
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
                <span className="text-xs font-bold text-slate-800">{item.verb}</span>
              </div>

              {/* 2 Zeilen: Heute (Präsens) & Gestern (Präteritum) */}
              <div className="flex flex-col gap-2 my-1.5">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-slate-600 font-medium">
                    heute (Gegenwart): er / sie ...
                  </span>
                  {useLineatur ? (
                    <GrundschulLineatur
                      jahrgangsstufe={2}
                      vorlageText=""
                      solutionText={item.praesens}
                      isSolution={isSolution}
                      isBwMode={isBwMode}
                    />
                  ) : (
                    <div className="border-b border-slate-400 h-6 text-sm text-emerald-700">
                      {isSolution ? item.praesens : ''}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-slate-600 font-medium">
                    gestern (Vergangenheit): er / sie ...
                  </span>
                  {useLineatur ? (
                    <GrundschulLineatur
                      jahrgangsstufe={2}
                      vorlageText=""
                      solutionText={item.praeteritum}
                      isSolution={isSolution}
                      isBwMode={isBwMode}
                    />
                  ) : (
                    <div className="border-b border-slate-400 h-6 text-sm text-emerald-700">
                      {isSolution ? item.praeteritum : ''}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
