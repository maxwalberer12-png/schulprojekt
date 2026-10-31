import React from 'react'
import { KoenigsbuchstabenItemData } from '@/lib/generators/deutsch/deutschGenerator1Klasse'
import { DeutschIcon, hasDeutschIcon } from './DeutschIcons'
import { GrundschulLineatur } from './GrundschulLineatur'

export interface KoenigsbuchstabenSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

const DEFAULT_VOKALE = ['A', 'E', 'I', 'O', 'U']

function parseKoenigsItem(raw: unknown, index: number): KoenigsbuchstabenItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const wort = typeof obj.wort === 'string' ? obj.wort : `Wort ${index + 1}`
    const artikel = (obj.artikel === 'der' || obj.artikel === 'die' || obj.artikel === 'das')
      ? obj.artikel
      : 'die'
    const lueckenWort = typeof obj.lueckenWort === 'string'
      ? obj.lueckenWort
      : wort.replace(/[aeiouäöüAEIOUÄÖÜ]/g, '_ ')
    const fehlendeVokale = Array.isArray(obj.fehlendeVokale) && obj.fehlendeVokale.length > 0
      ? (obj.fehlendeVokale as string[])
      : wort.match(/[aeiouAEIOU]/gi) || ['A']
    const vokalOptionen = Array.isArray(obj.vokalOptionen) && obj.vokalOptionen.length > 0
      ? (obj.vokalOptionen as string[])
      : DEFAULT_VOKALE
    const iconKey = typeof obj.iconKey === 'string' ? obj.iconKey : wort.toLowerCase()

    return {
      id: String(obj.id || `luecke-${index + 1}`),
      wort,
      artikel,
      lueckenWort,
      fehlendeVokale: fehlendeVokale.map((v) => v.toUpperCase()),
      vokalOptionen,
      iconKey,
    }
  }

  const str = String(raw || `Wort ${index + 1}`)
  return {
    id: `luecke-${index + 1}`,
    wort: str,
    artikel: 'die',
    lueckenWort: str.replace(/[aeiouAEIOU]/g, '_ '),
    fehlendeVokale: ['A'],
    vokalOptionen: DEFAULT_VOKALE,
    iconKey: str.toLowerCase(),
  }
}

/**
 * KoenigsbuchstabenSection:
 * Druckfertige DIN-A4-Aufgabenkarte für 'Königsbuchstaben einsetzen (Vokale A, E, I, O, U)'.
 *
 * Design-Vorgaben:
 * - Klassische Nummerierung: a), b), c) linksbündig
 * - Prominenter Bildimpuls für eindeutige Worterkennung (z.B. Hund für H _ n d)
 * - Dezente Vokal-Auswahl [ A ] [ E ] [ I ] [ O ] [ U ]
 * - Lückenwort mit strukturierten Kästchen
 * - Ungerahmte GrundschulLineatur (Höhe 48–52px)
 * - 3-Spalten-Grid (grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5)
 */
export const KoenigsbuchstabenSection: React.FC<KoenigsbuchstabenSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseKoenigsItem(it, idx))
  const gridColsClass = parsedItems.length === 1
    ? 'grid-cols-1 max-w-md mx-auto'
    : parsedItems.length === 2 || parsedItems.length === 4
    ? 'grid-cols-2 gap-4 sm:gap-6 print:grid-cols-2'
    : 'grid-cols-3 gap-3.5 print:grid-cols-3'

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className={`grid ${gridColsClass} w-full`}>
        {parsedItems.map((item, itemIdx) => {
          const chars = item.wort.split('')
          const taskLetter = String.fromCharCode(97 + itemIdx) + ')'

          return (
            <div
              key={item.id || itemIdx}
              className="relative flex flex-col justify-between break-inside-avoid py-1 px-1 select-none"
            >
              {/* Header: a), b), c) linksbündig (OHNE überflüssigen 'Königsbuchstaben'-Header) */}
              <div className="w-full flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                <span className="font-bold text-sm text-slate-800 tracking-tight">
                  {taskLetter}
                </span>
              </div>

              {/* Prominenter Bildimpuls (ungerahmt) */}
              {hasDeutschIcon(item.iconKey || item.wort) && (
                <div className="my-0.5 flex items-center justify-center self-center">
                  <DeutschIcon
                    name={item.iconKey || item.wort}
                    colorMode={isBwMode ? 'bw' : 'color'}
                    size={42}
                  />
                </div>
              )}

              {/* Dezente Vokal-Auswahl [ A ] [ E ] [ I ] [ O ] [ U ] (kompakt w-6 h-6) */}
              <div className="w-full my-1 flex items-center justify-center gap-1">
                {(item.vokalOptionen || DEFAULT_VOKALE).map((vokal) => {
                  const isMissing = item.fehlendeVokale.includes(vokal)
                  return (
                    <div
                      key={vokal}
                      className={`w-6 h-6 rounded-md border flex items-center justify-center text-[11px] font-bold select-none ${
                        isSolution && isMissing
                          ? isBwMode
                            ? 'border-gray-900 bg-gray-900 text-white'
                            : 'border-green-600 bg-green-500 text-white shadow-xs'
                          : isBwMode
                          ? 'border-gray-300 bg-white text-gray-800'
                          : 'border-slate-300 bg-white text-slate-700'
                      }`}
                    >
                      {vokal}
                    </div>
                  )
                })}
              </div>

              {/* Lückenwort */}
              <div className="flex items-center justify-center gap-1.5 my-1.5">
                {chars.map((char, cIdx) => {
                  const isVowel = DEFAULT_VOKALE.includes(char.toUpperCase())

                  if (!isVowel) {
                    return (
                      <span
                        key={cIdx}
                        className="text-xl font-extrabold text-slate-800 select-none"
                      >
                        {char}
                      </span>
                    )
                  }

                  // Vokal-Lücke
                  return (
                    <div
                      key={cIdx}
                      className={`w-6 h-7 rounded border-2 flex items-center justify-center font-extrabold text-lg select-none ${
                        isSolution
                          ? isBwMode
                            ? 'border-gray-900 bg-gray-100 text-black'
                            : 'border-green-500 bg-green-50 text-green-700'
                          : 'border-dashed border-slate-400 bg-slate-50 text-transparent'
                      }`}
                    >
                      {isSolution ? char : ''}
                    </div>
                  )
                })}
              </div>

              {/* Ungerahmte GrundschulLineatur direkt darunter (Höhe 48px, 1:1:1) */}
              <div className="w-full mt-1.5">
                {useLineatur ? (
                  <GrundschulLineatur
                    height={48}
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

export default KoenigsbuchstabenSection
