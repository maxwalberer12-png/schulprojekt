import React from 'react'
import { SilbenText } from './SilbenText'
import { DeutschIcon, hasDeutschIcon } from './DeutschIcons'
import { GrundschulLineatur } from './GrundschulLineatur'

export interface ReimwoerterSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

export interface ReimwortItemData {
  id: string
  wort1: string
  wort2: string
  iconKey1: string
  iconKey2: string
  optionen: string[]
  reimLaut?: string
}

const DEFAULT_REIM_PAIRS: Omit<ReimwortItemData, 'id'>[] = [
  { wort1: 'Haus', wort2: 'Maus', iconKey1: 'house', iconKey2: 'mouse', optionen: ['Maus', 'Baum', 'Hund'], reimLaut: '-aus' },
  { wort1: 'Hund', wort2: 'Mund', iconKey1: 'dog', iconKey2: '', optionen: ['Mund', 'Katze', 'Ball'], reimLaut: '-und' },
  { wort1: 'Fisch', wort2: 'Tisch', iconKey1: 'fish', iconKey2: '', optionen: ['Tisch', 'Schiff', 'Frosch'], reimLaut: '-isch' },
  { wort1: 'Sonne', wort2: 'Tonne', iconKey1: 'sun', iconKey2: '', optionen: ['Tonne', 'Mond', 'Wolke'], reimLaut: '-onne' },
  { wort1: 'Rose', wort2: 'Hose', iconKey1: 'rose', iconKey2: '', optionen: ['Hose', 'Blume', 'Ast'], reimLaut: '-ose' },
  { wort1: 'Katze', wort2: 'Tatze', iconKey1: 'cat', iconKey2: '', optionen: ['Tatze', 'Maus', 'Eule'], reimLaut: '-atze' },
]

function parseReimwortItem(raw: unknown, index: number): ReimwortItemData {
  const fallback = DEFAULT_REIM_PAIRS[index % DEFAULT_REIM_PAIRS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `reim-${index + 1}`)
    const wort1 = typeof obj.wort1 === 'string' && obj.wort1.trim().length > 0
      ? obj.wort1.trim()
      : typeof obj.wort === 'string' && obj.wort.trim().length > 0
      ? obj.wort.trim()
      : fallback.wort1

    const wort2 = typeof obj.wort2 === 'string' && obj.wort2.trim().length > 0
      ? obj.wort2.trim()
      : typeof obj.reimWort === 'string' && obj.reimWort.trim().length > 0
      ? obj.reimWort.trim()
      : typeof obj.reimwort === 'string' && obj.reimwort.trim().length > 0
      ? obj.reimwort.trim()
      : fallback.wort2

    const iconCandidate = typeof obj.iconKey1 === 'string' && obj.iconKey1.trim().length > 0
      ? obj.iconKey1.trim()
      : typeof obj.iconKey === 'string' && obj.iconKey.trim().length > 0
      ? obj.iconKey.trim()
      : wort1.toLowerCase()
    const iconKey1 = hasDeutschIcon(iconCandidate) ? iconCandidate : fallback.iconKey1

    const iconKey2 = typeof obj.iconKey2 === 'string' && obj.iconKey2.trim().length > 0
      ? obj.iconKey2.trim()
      : ''

    let optionen: string[] = []
    if (Array.isArray(obj.optionen) && obj.optionen.length > 0) {
      optionen = obj.optionen.map((o) => String(o).trim())
    } else if (Array.isArray(obj.choices) && obj.choices.length > 0) {
      optionen = obj.choices.map((c) => String(c).trim())
    } else {
      const distractors = ['Baum', 'Stern', 'Ball', 'Blume', 'Boot'].filter(
        (d) => d.toLowerCase() !== wort2.toLowerCase() && d.toLowerCase() !== wort1.toLowerCase()
      )
      optionen = [wort2, distractors[0] || 'Baum', distractors[1] || 'Stern']
      if (index % 2 === 1) {
        optionen.reverse()
      }
    }

    if (!optionen.includes(wort2)) {
      optionen[0] = wort2
    }

    const reimLaut = typeof obj.reimLaut === 'string' ? obj.reimLaut : fallback.reimLaut

    return {
      id,
      wort1,
      wort2,
      iconKey1,
      iconKey2,
      optionen,
      reimLaut,
    }
  }

  if (typeof raw === 'string' && raw.trim().length > 0) {
    const parts = raw.split(/[-–—/]/).map((p) => p.trim())
    if (parts.length >= 2) {
      return {
        id: `reim-${index + 1}`,
        wort1: parts[0],
        wort2: parts[1],
        iconKey1: parts[0].toLowerCase(),
        iconKey2: '',
        optionen: [parts[1], 'Baum', 'Stern'],
        reimLaut: undefined,
      }
    }
  }

  return {
    id: `reim-${index + 1}`,
    ...fallback,
  }
}

/**
 * ReimwoerterSection:
 * Druckfertige DIN-A4-Aufgabenkarte für 'Reimwörter verbinden oder auswählen'.
 *
 * Design-Vorgaben:
 * - Klassische Nummerierung: a), b) linksbündig
 * - Reimklang-Badges ("Reimklang: -onne") und Kreis-Nummern restlos entfernt
 * - 3-Spalten-Grid (grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5)
 * - Keine Verbindungspunkte (···) mehr
 * - Eckige Ankreuzkästchen [ ] statt runder Radio-Buttons
 * - Ungerahmte GrundschulLineatur (Höhe 48–52px)
 */
export const ReimwoerterSection: React.FC<ReimwoerterSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = true,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseReimwortItem(it, idx))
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
              {/* Header: a), b) linksbündig (OHNE überflüssigen 'Reimwort finden'-Header) */}
              <div className="w-full flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                <span className="font-bold text-sm text-slate-800 tracking-tight">
                  {taskLetter}
                </span>
              </div>

              {/* Zuordnungsbereich: Links Ausgangswort, Mitte Verbindung, Rechts Optionen */}
              <div className="flex items-center justify-between gap-2 my-1">
                {/* Ausgangswort mit Icon (ungerahmt) */}
                <div className="flex-1 flex flex-col items-center justify-center py-1">
                  {hasDeutschIcon(item.iconKey1 || item.wort1) && (
                    <div className="mb-0.5 flex items-center justify-center">
                      <DeutschIcon
                        name={item.iconKey1 || item.wort1}
                        colorMode={isBwMode ? 'bw' : 'color'}
                        size={36}
                      />
                    </div>
                  )}
                  <SilbenText
                    text={item.wort1}
                    silbenschriftAktiv={silbenschriftAktiv}
                    isBwMode={isBwMode}
                    size="base"
                    className="font-extrabold text-slate-800 text-center"
                  />
                </div>

                {/* Mitte: Pfeil */}
                <div className="flex flex-col items-center justify-center px-1">
                  <span
                    className={`text-sm font-black select-none ${
                      isSolution
                        ? isBwMode
                          ? 'text-black'
                          : 'text-green-600'
                        : 'text-slate-300'
                    }`}
                  >
                    ➔
                  </span>
                </div>

                {/* Rechts: Reim-Optionen mit eckigen Ankreuzkästchen [ ] */}
                <div className="flex-1 flex flex-col gap-1 min-w-0">
                  {item.optionen.map((opt, optIdx) => {
                    const isCorrect = opt.trim().toLowerCase() === item.wort2.trim().toLowerCase()
                    const isMatching = isSolution && isCorrect

                    return (
                      <div
                        key={optIdx}
                        className={`flex items-center gap-1.5 px-1.5 py-1 rounded text-xs font-bold transition-all select-none min-w-0 ${
                          isMatching
                            ? isBwMode
                              ? 'bg-gray-100 text-black font-black'
                              : 'bg-green-50 text-green-900 font-black'
                            : 'text-slate-700'
                        }`}
                      >
                        {/* Eckiges Ankreuz-Kästchen [ ] */}
                        <div
                          className={`w-3.5 h-3.5 rounded-xs border flex items-center justify-center text-[9px] font-black flex-shrink-0 ${
                            isMatching
                              ? isBwMode
                                ? 'border-gray-900 bg-gray-900 text-white'
                                : 'border-green-600 bg-green-600 text-white'
                              : 'border-slate-400 bg-white text-transparent'
                          }`}
                        >
                          {isMatching ? '✓' : ''}
                        </div>
                        <span className="whitespace-nowrap">{opt}</span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default ReimwoerterSection
