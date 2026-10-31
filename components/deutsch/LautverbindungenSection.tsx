import React from 'react'
import { LautverbindungItemData } from '@/lib/generators/deutsch/deutschGenerator1Klasse'
import { GrundschulLineatur } from './GrundschulLineatur'
import { DeutschIcon } from './DeutschIcons'

export interface LautverbindungenSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseLautverbindungItem(raw: unknown, index: number): LautverbindungItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const wort = typeof obj.wort === 'string' ? obj.wort : 'Maus'
    const laut = typeof obj.laut === 'string' ? obj.laut : 'au'
    const anzeigeLaut = typeof obj.anzeigeLaut === 'string' ? obj.anzeigeLaut : 'Au / au'
    const lueckenWort = typeof obj.lueckenWort === 'string' ? obj.lueckenWort : 'M _ _ s'
    const fehlenderLaut = typeof obj.fehlenderLaut === 'string' ? obj.fehlenderLaut : 'au'
    const optionen = Array.isArray(obj.optionen) && obj.optionen.length > 0
      ? (obj.optionen as string[])
      : ['au', 'ei', 'eu']
    const iconKey = typeof obj.iconKey === 'string' ? obj.iconKey : 'mouse'
    const artikel = (obj.artikel === 'der' || obj.artikel === 'die' || obj.artikel === 'das')
      ? obj.artikel
      : 'die'
    const tipp = typeof obj.tipp === 'string' ? obj.tipp : undefined

    return {
      id: String(obj.id || `lautverbindung-${index + 1}`),
      laut,
      anzeigeLaut,
      wort,
      lueckenWort,
      fehlenderLaut,
      optionen,
      iconKey,
      artikel,
      tipp,
    }
  }

  return {
    id: `lautverbindung-${index + 1}`,
    laut: 'au',
    anzeigeLaut: 'Au / au',
    wort: 'Maus',
    lueckenWort: 'M _ _ s',
    fehlenderLaut: 'au',
    optionen: ['au', 'ei', 'eu'],
    iconKey: 'mouse',
    artikel: 'die',
  }
}

/**
 * LautverbindungenSection:
 * Druckfertiges, kompaktes Schulbuch-Layout für 'Lautverbindungen (au, ei, eu) einsetzen'.
 * 3-Spalten-Grid (grid-cols-1 sm:grid-cols-3 gap-3.5), nummeriert mit a), b), c),
 * Lückenwort mit Auswahlliste [ au ] [ ei ] [ eu ] und ungerahmter Grundschullineatur.
 */
export const LautverbindungenSection: React.FC<LautverbindungenSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((raw, idx) => parseLautverbindungItem(raw, idx))
  if (parsedItems.length === 0) return null

  const gridColsClass = parsedItems.length === 1
    ? 'grid-cols-1 max-w-md mx-auto'
    : parsedItems.length === 2 || parsedItems.length === 4
    ? 'grid-cols-2 gap-8'
    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className={`grid ${gridColsClass} w-full`}>
        {parsedItems.map((item, idx) => {
          const letter = `${String.fromCharCode(97 + idx)})`

          return (
            <div
              key={item.id || idx}
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid flex flex-col justify-between select-none"
            >
              <div>
                {/* Header: Buchstabe a), b) + Icon */}
                <div className="flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                  <span className="font-bold text-slate-800 text-sm">
                    {letter}
                  </span>
                  {item.iconKey && (
                    <div className="flex-shrink-0">
                      <DeutschIcon
                        name={item.iconKey}
                        colorMode={isBwMode ? 'bw' : 'color'}
                        size={24}
                      />
                    </div>
                  )}
                </div>

                {/* Lückenwort / Wort mit Artikel */}
                <div className="text-center my-1">
                  <span className="text-xs text-slate-400 font-medium mr-1.5">
                    {item.artikel}
                  </span>
                  <span className="font-mono text-base sm:text-lg font-bold tracking-wider text-slate-900">
                    {isSolution ? (
                      <span className={isBwMode ? 'text-black' : 'text-emerald-800'}>
                        {item.wort}
                      </span>
                    ) : (
                      <span>{item.lueckenWort}</span>
                    )}
                  </span>
                </div>

                {/* Auswahlliste für Lautverbindungen: Runde Kapseln ohne eckige Klammern */}
                <div className="flex items-center justify-center gap-2 my-2 select-none">
                  {item.optionen.map((opt, oIdx) => {
                    const isCorrect = opt.toLowerCase() === item.fehlenderLaut.toLowerCase()
                    return (
                      <span
                        key={oIdx}
                        className={`whitespace-nowrap px-3 py-1 border rounded-full text-xs font-bold font-mono transition-all ${
                          isSolution && isCorrect
                            ? isBwMode
                              ? 'border-gray-900 bg-gray-900 text-white'
                              : 'border-emerald-600 bg-emerald-500 text-white shadow-xs'
                            : isSolution
                            ? 'opacity-40 border-slate-200 text-slate-400'
                            : 'border-slate-300 bg-white text-slate-800'
                        }`}
                      >
                        {opt}{isSolution && isCorrect ? ' ✓' : ''}
                      </span>
                    )
                  })}
                </div>
              </div>

              {/* Ungerahmte Grundschullineatur (Höhe 38px) */}
              {useLineatur && (
                <div className="mt-1">
                  <GrundschulLineatur
                    solutionText={item.wort}
                    isSolution={isSolution}
                    isBwMode={isBwMode}
                    showHouse={true}
                    height={38}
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

export default LautverbindungenSection
