import React from 'react'
import { SilbenText } from './SilbenText'
import { DeutschIcon, hasDeutschIcon } from './DeutschIcons'
import { GrundschulLineatur } from './GrundschulLineatur'

export interface EinzahlMehrzahlSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

export interface EinzahlMehrzahlItemData {
  id: string
  einzahl: string
  mehrzahl: string
  endung: string
  iconKey: string
  tipp?: string
}

const DEFAULT_ITEMS: Omit<EinzahlMehrzahlItemData, 'id'>[] = [
  { einzahl: 'ein Ball', mehrzahl: '3 Bälle', endung: '-e', iconKey: 'ball' },
  { einzahl: 'ein Hund', mehrzahl: '3 Hunde', endung: '-e', iconKey: 'dog' },
  { einzahl: 'eine Blume', mehrzahl: '4 Blumen', endung: '-n', iconKey: 'flower' },
  { einzahl: 'ein Baum', mehrzahl: '3 Bäume', endung: '-e', iconKey: 'tree' },
  { einzahl: 'ein Haus', mehrzahl: '2 Häuser', endung: '-er', iconKey: 'house' },
  { einzahl: 'eine Katze', mehrzahl: '2 Katzen', endung: '-n', iconKey: 'cat' },
]

function determineEndung(einzahl: string, mehrzahl: string): string {
  const cleanEinzahl = einzahl.replace(/^(ein|eine|der|die|das)\s+/i, '').trim().toLowerCase()
  const cleanMehrzahl = mehrzahl.replace(/^(zwei|drei|vier|viele|alle|die|\d+)\s+/i, '').trim().toLowerCase()

  if (cleanMehrzahl.endsWith('er')) return '-er'
  if (cleanMehrzahl.endsWith('en')) return '-en'
  if (cleanMehrzahl.endsWith('e')) return '-e'
  if (cleanMehrzahl.endsWith('n')) return '-n'
  if (cleanMehrzahl.endsWith('s')) return '-s'

  if (cleanMehrzahl.length > cleanEinzahl.length) {
    return `-${cleanMehrzahl.slice(cleanEinzahl.length)}`
  }
  return '-e'
}

function parseEinzahlMehrzahlItem(raw: unknown, index: number): EinzahlMehrzahlItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `plural-${index + 1}`)

    const einzahlPrefix = obj.einzahlArtikel === 'die' ? 'eine' : 'ein'
    const einzahl = typeof obj.einzahl === 'string' && obj.einzahl.trim().length > 0
      ? obj.einzahl.trim()
      : typeof obj.einzahlWort === 'string' && obj.einzahlWort.trim().length > 0
      ? `${einzahlPrefix} ${obj.einzahlWort.trim()}`
      : typeof obj.singular === 'string' && obj.singular.trim().length > 0
      ? obj.singular.trim()
      : typeof obj.wort === 'string' && obj.wort.trim().length > 0
      ? `${einzahlPrefix} ${obj.wort.trim()}`
      : fallback.einzahl

    const anzahl = typeof obj.anzahlPlural === 'number' ? obj.anzahlPlural : 2
    const mehrzahl = typeof obj.mehrzahl === 'string' && obj.mehrzahl.trim().length > 0
      ? obj.mehrzahl.trim()
      : typeof obj.mehrzahlWort === 'string' && obj.mehrzahlWort.trim().length > 0
      ? `${anzahl} ${obj.mehrzahlWort.trim()}`
      : typeof obj.plural === 'string' && obj.plural.trim().length > 0
      ? obj.plural.trim()
      : fallback.mehrzahl

    const cleanWort = einzahl.replace(/^(ein|eine|der|die|das)\s+/i, '').toLowerCase()
    const iconCandidate = typeof obj.iconKey === 'string' && obj.iconKey.trim().length > 0
      ? obj.iconKey.trim()
      : typeof obj.einzahlWort === 'string'
      ? obj.einzahlWort.trim().toLowerCase()
      : cleanWort
    const iconKey = hasDeutschIcon(iconCandidate) ? iconCandidate : fallback.iconKey

    const endung = typeof obj.endung === 'string' && obj.endung.trim().length > 0
      ? obj.endung.trim()
      : determineEndung(einzahl, mehrzahl)

    const tipp = typeof obj.tipp === 'string' ? obj.tipp : undefined

    return {
      id,
      einzahl,
      mehrzahl,
      endung,
      iconKey,
      tipp,
    }
  }

  if (typeof raw === 'string' && raw.trim().length > 0) {
    const parts = raw.split(/➔|->|–|-|\//).map((s) => s.trim())
    if (parts.length >= 2) {
      return {
        id: `plural-${index + 1}`,
        einzahl: parts[0],
        mehrzahl: parts[1],
        endung: determineEndung(parts[0], parts[1]),
        iconKey: parts[0].replace(/^(ein|eine|der|die|das)\s+/i, '').toLowerCase(),
      }
    }
  }

  return {
    id: `plural-${index + 1}`,
    ...fallback,
  }
}

/**
 * EinzahlMehrzahlSection:
 * Druckfertige DIN-A4-Aufgabenkarte für 'Einzahl und Mehrzahl'.
 *
 * Design-Vorgaben:
 * - Klassische Nummerierung: a), b), c) linksbündig
 * - "1 -> viele" Badge & Kreis-Nummern restlos entfernt
 * - 3-Spalten-Grid (grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5)
 * - Ungerahmte GrundschulLineatur (Höhe 48–52px)
 */
export const EinzahlMehrzahlSection: React.FC<EinzahlMehrzahlSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = true,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseEinzahlMehrzahlItem(it, idx))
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
              {/* Header: a), b), c) linksbündig (OHNE überflüssigen 'Einzahl ➔ Mehrzahl'-Header) */}
              <div className="w-full flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                <span className="font-bold text-sm text-slate-800 tracking-tight">
                  {taskLetter}
                </span>
              </div>

              {/* Visueller Übergang: Links Einzahl ➔ Rechts Mehrzahl (ungerahmt) */}
              <div className="flex items-center justify-between gap-1.5 my-1">
                {/* Linke Seite: Einzahl */}
                <div className="flex-1 flex flex-col items-center justify-center py-1">
                  {hasDeutschIcon(item.iconKey) && (
                    <div className="mb-0.5 flex items-center justify-center">
                      <DeutschIcon
                        name={item.iconKey}
                        colorMode={isBwMode ? 'bw' : 'color'}
                        size={34}
                      />
                    </div>
                  )}
                  <SilbenText
                    text={item.einzahl}
                    silbenschriftAktiv={silbenschriftAktiv}
                    isBwMode={isBwMode}
                    size="sm"
                    className="font-bold text-slate-800 text-center"
                  />
                </div>

                {/* Mitte: Übergangspfeil */}
                <div className="flex flex-col items-center justify-center px-0.5">
                  <span className="text-sm font-black text-slate-400">➔</span>
                </div>

                {/* Rechte Seite: Mehrzahl-Vorschau */}
                <div className="flex-1 flex flex-col items-center justify-center py-1">
                  {hasDeutschIcon(item.iconKey) && (
                    <div className="flex items-center justify-center gap-0.5 mb-0.5">
                      <DeutschIcon
                        name={item.iconKey}
                        colorMode={isBwMode ? 'bw' : 'color'}
                        size={24}
                      />
                      <DeutschIcon
                        name={item.iconKey}
                        colorMode={isBwMode ? 'bw' : 'color'}
                        size={24}
                      />
                    </div>
                  )}
                  {isSolution ? (
                    <span className="text-xs font-black text-green-700 text-center">
                      {item.mehrzahl}
                    </span>
                  ) : (
                    <span className="text-[11px] font-medium text-slate-400 text-center italic">
                      (Mehrzahl)
                    </span>
                  )}
                </div>
              </div>

              {/* Ungerahmte GrundschulLineatur direkt darunter (Höhe 38px) */}
              {useLineatur && (
                <div className="w-full mt-1.5">
                  <GrundschulLineatur
                    solutionText={item.mehrzahl}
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

export default EinzahlMehrzahlSection
