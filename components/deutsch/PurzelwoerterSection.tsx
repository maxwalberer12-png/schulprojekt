import React from 'react'
import { PurzelwortItemData } from '@/lib/generators/deutsch/deutschGenerator1Klasse'
import { DeutschIcon, hasDeutschIcon } from './DeutschIcons'
import { GrundschulLineatur } from './GrundschulLineatur'

export interface PurzelwoerterSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parsePurzelItem(raw: unknown, index: number): PurzelwortItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const wort = typeof obj.wort === 'string' ? obj.wort : `Wort ${index + 1}`
    const artikel = (obj.artikel === 'der' || obj.artikel === 'die' || obj.artikel === 'das')
      ? obj.artikel
      : 'das'
    const purzelBuchstaben = Array.isArray(obj.purzelBuchstaben) && obj.purzelBuchstaben.length > 0
      ? (obj.purzelBuchstaben as string[])
      : Array.isArray(obj.buchstaben) && obj.buchstaben.length > 0
      ? (obj.buchstaben as string[])
      : wort.toUpperCase().split('')
    const buchstabenAnzahl = typeof obj.buchstabenAnzahl === 'number'
      ? obj.buchstabenAnzahl
      : purzelBuchstaben.length
    const iconKey = typeof obj.iconKey === 'string' ? obj.iconKey : wort.toLowerCase()
    const tipp = typeof obj.tipp === 'string' ? obj.tipp : undefined

    return {
      id: String(obj.id || `purzel-${index + 1}`),
      wort,
      artikel,
      purzelBuchstaben,
      buchstabenAnzahl,
      iconKey,
      tipp,
    }
  }

  const str = String(raw || `Wort ${index + 1}`)
  const letters = str.toUpperCase().split('')
  return {
    id: `purzel-${index + 1}`,
    wort: str,
    artikel: 'das',
    purzelBuchstaben: letters.reverse(),
    buchstabenAnzahl: letters.length,
    iconKey: str.toLowerCase(),
  }
}

/**
 * PurzelwoerterSection:
 * Druckfertige DIN-A4-Aufgabenkarte für 'Purzelwörter entwirren'.
 *
 * Design-Vorgaben:
 * - Klassische Nummerierung: a), b), c) linksbündig
 * - Bildimpuls: Prominentes SVG-Icon über den gepurzelten Buchstaben
 * - Entwirrte Buchstaben in dezenten Kästchen
 * - Ungerahmte GrundschulLineatur (Höhe 48–52px)
 * - 3-Spalten-Grid (grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5)
 */
export const PurzelwoerterSection: React.FC<PurzelwoerterSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parsePurzelItem(it, idx))
  const gridColsClass = parsedItems.length === 1
    ? 'grid-cols-1 max-w-md mx-auto'
    : parsedItems.length === 2 || parsedItems.length === 4
    ? 'grid-cols-2 gap-8'
    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'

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
              {/* Header: a), b), c) linksbündig (OHNE überflüssigen 'Purzelwort'-Header) */}
              <div className="w-full flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                <span className="font-bold text-sm text-slate-800 tracking-tight">
                  {taskLetter}
                </span>
              </div>

              {/* Prominenter Bildimpuls über den Buchstaben (ungerahmt) */}
              {hasDeutschIcon(item.iconKey || item.wort) && (
                <div className="my-0.5 flex items-center justify-center self-center">
                  <DeutschIcon
                    name={item.iconKey || item.wort}
                    colorMode={isBwMode ? 'bw' : 'color'}
                    size={42}
                  />
                </div>
              )}

              {/* Durcheinandergewürfelte Buchstaben in kleineren, feinen Kästchen (w-7 h-7) */}
              <div className="w-full my-1.5 flex flex-col items-center">
                <div className="flex flex-wrap items-center justify-center gap-1">
                  {item.purzelBuchstaben.map((letter, lIdx) => {
                    return (
                      <div
                        key={lIdx}
                        className={`w-7 h-7 rounded-md flex items-center justify-center font-bold text-sm border transition-all select-none ${
                          isSolution
                            ? isBwMode
                              ? 'border-gray-900 bg-gray-100 text-gray-900'
                              : 'border-green-500 bg-green-50 text-green-900'
                            : isBwMode
                            ? 'border-gray-400 bg-white text-gray-900'
                            : 'border-slate-300 bg-white text-slate-800'
                        }`}
                      >
                        {letter}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Ungerahmte GrundschulLineatur direkt darunter (Höhe 38px) */}
              <div className="w-full mt-1.5">
                {useLineatur ? (
                  <GrundschulLineatur
                    height={38}
                    isBwMode={isBwMode}
                    isSolution={isSolution}
                    solutionText={item.wort}
                    showHouse={true}
                    className="w-full"
                  />
                ) : (
                  <div className="w-full h-8 border-b-2 border-dashed border-slate-300 flex items-center px-2">
                    {isSolution && (
                      <span className={`text-base font-bold ${isBwMode ? 'text-black' : 'text-green-600'}`}>
                        {item.wort}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default PurzelwoerterSection
