import React from 'react'
import { AnlautItemData } from '@/lib/generators/deutsch/deutschGenerator1Klasse'
import { DeutschIcon, hasDeutschIcon } from './DeutschIcons'
import { GrundschulLineatur } from './GrundschulLineatur'

export interface AnlauteSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseAnlautItem(raw: unknown, index: number): AnlautItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const wort = typeof obj.wort === 'string' ? obj.wort : `Wort ${index + 1}`
    const artikel = (obj.artikel === 'der' || obj.artikel === 'die' || obj.artikel === 'das')
      ? obj.artikel
      : 'der'
    const anlaut = typeof obj.anlaut === 'string' ? obj.anlaut.toUpperCase() : wort.charAt(0).toUpperCase()
    const optionen = Array.isArray(obj.optionen) && obj.optionen.length > 0
      ? (obj.optionen as string[])
      : [anlaut, 'M', 'S', 'B']
    const iconKey = typeof obj.iconKey === 'string' ? obj.iconKey : wort.toLowerCase()
    const restWort = typeof obj.restWort === 'string' ? obj.restWort : wort.slice(anlaut.length)

    return {
      id: String(obj.id || `anlaut-${index + 1}`),
      wort,
      artikel,
      anlaut,
      optionen,
      iconKey,
      restWort,
    }
  }

  const str = String(raw || `Wort ${index + 1}`)
  const anl = str.charAt(0).toUpperCase()
  return {
    id: `anlaut-${index + 1}`,
    wort: str,
    artikel: 'der',
    anlaut: anl,
    optionen: [anl, 'M', 'S', 'B'],
    iconKey: str.toLowerCase(),
    restWort: str.slice(1),
  }
}

/**
 * AnlauteSection:
 * Druckfertige A4-Aufgabenkarte für 'Anlaute & Lautschulung'.
 *
 * Design-Vorgaben:
 * - Klassische Nummerierung: a), b), c) linksbündig
 * - Bildimpuls mit SVG-Icon + didaktischem Lückenwort (_onne)
 * - Buchstabenauswahl für den Anlaut
 * - Hörschulung [ A ] [ M ] [ E ] mit sauberen Ankreuzkästchen
 * - Ungerahmte GrundschulLineatur (Höhe 48–52px)
 * - 3-Spalten-Grid (grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5)
 */
export const AnlauteSection: React.FC<AnlauteSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseAnlautItem(it, idx))

  const gridColsClass = parsedItems.length === 1
    ? 'grid-cols-1 max-w-md mx-auto'
    : parsedItems.length === 2 || parsedItems.length === 4
    ? 'grid-cols-2 gap-4 sm:gap-6 print:grid-cols-2'
    : 'grid-cols-3 gap-3.5 print:grid-cols-3'

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className={`grid ${gridColsClass} w-full`}>
        {parsedItems.map((item, itemIdx) => {
          const taskLetter = String.fromCharCode(97 + itemIdx) + ')'

          return (
            <div
              key={item.id || itemIdx}
              className="relative flex flex-col justify-between break-inside-avoid py-1 px-1 select-none"
            >
              {/* Header: a), b), c) linksbündig */}
              <div className="w-full flex items-center justify-between pb-1 mb-1 border-b border-slate-100">
                <span className="font-bold text-sm text-slate-800 tracking-tight">
                  {taskLetter}
                </span>
                {isSolution && (
                  <span className="text-xs font-semibold text-emerald-700">
                    Laut: <strong className="font-extrabold">{item.anlaut}</strong>
                  </span>
                )}
              </div>

              {/* Bild, Lückenwort & Anlaut-Auswahl */}
              <div className="flex items-center gap-3 my-1">
                {/* SVG-Icon & Didaktisches Lückenwort (ohne Box-Rahmen, text-xl) */}
                <div className="flex flex-col items-center flex-shrink-0">
                  {hasDeutschIcon(item.iconKey || item.wort) && (
                    <div className="my-0.5 flex items-center justify-center">
                      <DeutschIcon
                        name={item.iconKey || item.wort}
                        colorMode={isBwMode ? 'bw' : 'color'}
                        size={44}
                      />
                    </div>
                  )}
                  <div className="text-center select-none mt-0.5">
                    <span className="font-mono font-bold text-xl text-slate-900 tracking-wider">
                      _{item.restWort || item.wort.slice(item.anlaut.length)}
                    </span>
                    {isSolution && (
                      <span className="block text-[11px] text-green-700 font-bold mt-0.5">
                        ({item.wort})
                      </span>
                    )}
                  </div>
                </div>

                {/* Buchstabenauswahl Chips (kompakt w-6 h-6) */}
                <div className="flex-1 flex flex-col justify-center min-w-0">
                  <span className="text-[10px] font-medium text-slate-500 mb-1">
                    Anlaut einkreisen:
                  </span>
                  <div className="flex flex-wrap items-center gap-1">
                    {item.optionen.map((opt, optIdx) => {
                      const isCorrect = opt.toUpperCase() === item.anlaut.toUpperCase()
                      return (
                        <div
                          key={optIdx}
                          className={`w-6 h-6 rounded-md flex items-center justify-center font-bold text-xs border transition-all select-none ${
                            isSolution && isCorrect
                              ? isBwMode
                                ? 'border-gray-900 bg-gray-900 text-white'
                                : 'border-green-600 bg-green-500 text-white shadow-xs'
                              : isBwMode
                              ? 'border-gray-300 bg-white text-gray-800'
                              : 'border-slate-300 bg-white text-slate-700'
                          }`}
                        >
                          {opt}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Echte GrundschulLineatur (Höhe 48px, 1:1:1) */}
              {useLineatur ? (
                <div className="w-full mt-1.5">
                  <GrundschulLineatur
                    height={48}
                    isBwMode={isBwMode}
                    isSolution={isSolution}
                    solutionText={item.wort}
                    showHouse={true}
                    className="w-full"
                  />
                </div>
              ) : (
                <div className="w-full mt-1.5 pt-1.5 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] text-slate-400 font-medium">Schreibzeile:</span>
                  <div className="flex-1 ml-2 h-7 border-b border-dashed border-slate-300 flex items-center px-1">
                    {isSolution && (
                      <span className={`text-sm font-bold ${isBwMode ? 'text-black' : 'text-green-600'}`}>
                        {item.wort}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default AnlauteSection
