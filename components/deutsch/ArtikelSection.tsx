import React from 'react'
import { SilbenText } from './SilbenText'
import { DeutschIcon, hasDeutschIcon } from './DeutschIcons'
import { GrundschulLineatur } from './GrundschulLineatur'

export interface ArtikelSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

export type ArtikelType = 'der' | 'die' | 'das'

export interface ArtikelItemData {
  id: string
  wort: string
  artikel: ArtikelType
  iconKey: string
  tipp?: string
}

const DEFAULT_ARTIKEL_ITEMS: Omit<ArtikelItemData, 'id'>[] = [
  { wort: 'Hund', artikel: 'der', iconKey: 'dog' },
  { wort: 'Katze', artikel: 'die', iconKey: 'cat' },
  { wort: 'Haus', artikel: 'das', iconKey: 'house' },
  { wort: 'Baum', artikel: 'der', iconKey: 'tree' },
  { wort: 'Sonne', artikel: 'die', iconKey: 'sun' },
  { wort: 'Auto', artikel: 'das', iconKey: 'car' },
]

function normalizeArtikel(val: unknown): ArtikelType | null {
  if (typeof val === 'string') {
    const clean = val.trim().toLowerCase()
    if (clean === 'der' || clean === 'die' || clean === 'das') {
      return clean
    }
  }
  return null
}

function parseArtikelItem(raw: unknown, index: number): ArtikelItemData {
  const fallback = DEFAULT_ARTIKEL_ITEMS[index % DEFAULT_ARTIKEL_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `artikel-${index + 1}`)
    const wort = typeof obj.wort === 'string' && obj.wort.trim().length > 0
      ? obj.wort.trim()
      : typeof obj.word === 'string' && obj.word.trim().length > 0
      ? obj.word.trim()
      : fallback.wort

    const artikel = normalizeArtikel(obj.artikel) || normalizeArtikel(obj.begleiter) || fallback.artikel

    const iconKey = typeof obj.iconKey === 'string' && obj.iconKey.trim().length > 0
      ? obj.iconKey.trim()
      : typeof obj.icon === 'string' && obj.icon.trim().length > 0
      ? obj.icon.trim()
      : wort.toLowerCase()

    const tipp = typeof obj.tipp === 'string' ? obj.tipp : undefined

    return {
      id,
      wort,
      artikel,
      iconKey,
      tipp,
    }
  }

  if (typeof raw === 'string' && raw.trim().length > 0) {
    const str = raw.trim()
    const match = str.match(/^(der|die|das)\s+(.+)$/i)
    if (match) {
      const art = match[1].toLowerCase() as ArtikelType
      const w = match[2].trim()
      return {
        id: `artikel-${index + 1}`,
        wort: w,
        artikel: art,
        iconKey: w.toLowerCase(),
      }
    }
    return {
      id: `artikel-${index + 1}`,
      wort: str,
      artikel: fallback.artikel,
      iconKey: str.toLowerCase(),
    }
  }

  return {
    id: `artikel-${index + 1}`,
    ...fallback,
  }
}

const ARTIKEL_OPTIONS: ArtikelType[] = ['der', 'die', 'das']

/**
 * ArtikelSection:
 * Druckfertige DIN-A4-Aufgabenkarte für 'Begleiter zuordnen (der, die, das)'.
 *
 * Design-Vorgaben:
 * - Klassische Nummerierung: a), b), c) linksbündig
 * - "NAMENWORT (NOMEN)" & Kreis-Nummern restlos entfernt
 * - Saubere Druck-Ankreuzkästchen: [ ] der   [ ] die   [ ] das
 * - Ungerahmte GrundschulLineatur (Höhe 48–52px)
 * - 3-Spalten-Grid (grid-cols-1 sm:grid-cols-3 gap-3.5)
 */
export const ArtikelSection: React.FC<ArtikelSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = true,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseArtikelItem(it, idx))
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
              {/* Header: a), b), c) linksbündig */}
              <div className="w-full flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                <span className="font-bold text-sm text-slate-800 tracking-tight">
                  {taskLetter}
                </span>
              </div>

              {/* Bild und Wort (ungerahmt) */}
              <div className="flex items-center gap-2.5 my-1">
                {hasDeutschIcon(item.iconKey || item.wort) && (
                  <div className="flex items-center justify-center flex-shrink-0">
                    <DeutschIcon
                      name={item.iconKey || item.wort}
                      colorMode={isBwMode ? 'bw' : 'color'}
                      size={40}
                    />
                  </div>
                )}
                <div className="flex-1 flex flex-col justify-center">
                  <SilbenText
                    text={item.wort}
                    silbenschriftAktiv={silbenschriftAktiv}
                    isBwMode={isBwMode}
                    size="xl"
                    className="font-black text-slate-800 leading-tight"
                  />
                </div>
              </div>

              {/* Saubere, kompakte Druck-Ankreuzkästchen: [ ] der   [ ] die   [ ] das */}
              <div className="my-1.5">
                <div className="flex items-center justify-around gap-1.5">
                  {ARTIKEL_OPTIONS.map((art) => {
                    const isCorrect = art === item.artikel
                    const isSelectedSolution = isSolution && isCorrect

                    return (
                      <div
                        key={art}
                        className={`flex items-center gap-1.5 py-1 px-1.5 rounded text-xs font-bold transition-all select-none ${
                          isSelectedSolution
                            ? isBwMode
                              ? 'bg-gray-100 text-gray-950 font-black'
                              : 'bg-green-50 text-green-900 font-black'
                            : 'text-slate-700'
                        }`}
                      >
                        {/* Sauberes quadratisches Druck-Ankreuzkästchen */}
                        <div
                          className={`w-3.5 h-3.5 rounded-xs border flex items-center justify-center text-[9px] font-black ${
                            isSelectedSolution
                              ? isBwMode
                                ? 'border-gray-900 bg-gray-900 text-white'
                                : 'border-green-600 bg-green-600 text-white'
                              : 'border-slate-400 bg-white text-transparent'
                          }`}
                        >
                          {isSelectedSolution ? '✓' : ''}
                        </div>
                        <span className="tracking-wide">{art}</span>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Ungerahmte GrundschulLineatur direkt darunter (Höhe 38px) */}
              {useLineatur && (
                <div className="w-full mt-1.5">
                  <GrundschulLineatur
                    solutionText={`${item.artikel} ${item.wort}`}
                    isSolution={isSolution}
                    isBwMode={isBwMode}
                    showHouse={true}
                    height={38}
                    className="w-full"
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

export default ArtikelSection
