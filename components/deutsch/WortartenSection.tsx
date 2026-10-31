import React from 'react'
import { SilbenText } from './SilbenText'
import { DeutschIcon } from './DeutschIcons'
import { GrundschulLineatur } from './GrundschulLineatur'

export interface WortartenSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

export type WortartType = 'nomen' | 'verb'

export interface WortartItemData {
  id: string
  wort: string
  wortart: WortartType
  begleiter?: 'der' | 'die' | 'das'
  iconKey: string
  tipp?: string
}

const DEFAULT_WORTARTEN_ITEMS: Omit<WortartItemData, 'id'>[] = [
  { wort: 'Hund', wortart: 'nomen', begleiter: 'der', iconKey: 'dog', tipp: 'der Hund (Tier)' },
  { wort: 'laufen', wortart: 'verb', iconKey: 'snail', tipp: 'was man tut' },
  { wort: 'Sonne', wortart: 'nomen', begleiter: 'die', iconKey: 'sun', tipp: 'die Sonne (Ding/Natur)' },
  { wort: 'malen', wortart: 'verb', iconKey: 'pencil', tipp: 'was man tut' },
  { wort: 'Katze', wortart: 'nomen', begleiter: 'die', iconKey: 'cat', tipp: 'die Katze (Tier)' },
  { wort: 'schlafen', wortart: 'verb', iconKey: 'moon', tipp: 'was man tut' },
]

function inferWortart(wort: string): WortartType {
  const trimmed = wort.trim()
  if (!trimmed) return 'nomen'

  const firstChar = trimmed.charAt(0)
  if (firstChar === firstChar.toUpperCase() && firstChar !== firstChar.toLowerCase()) {
    return 'nomen'
  }

  if (trimmed.endsWith('en') || trimmed.endsWith('eln') || trimmed.endsWith('ern') || trimmed.endsWith('t')) {
    return 'verb'
  }

  return 'nomen'
}

function parseWortartItem(raw: unknown, index: number): WortartItemData {
  const fallback = DEFAULT_WORTARTEN_ITEMS[index % DEFAULT_WORTARTEN_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `wortart-${index + 1}`)

    const wort = typeof obj.wort === 'string' && obj.wort.trim().length > 0
      ? obj.wort.trim()
      : typeof obj.word === 'string' && obj.word.trim().length > 0
      ? obj.word.trim()
      : fallback.wort

    let wortart: WortartType = fallback.wortart
    if (typeof obj.wortart === 'string') {
      const wa = obj.wortart.trim().toLowerCase()
      if (wa === 'nomen' || wa === 'namenwort') {
        wortart = 'nomen'
      } else if (wa === 'verb' || wa === 'tunwort') {
        wortart = 'verb'
      }
    } else {
      wortart = inferWortart(wort)
    }

    let begleiter: 'der' | 'die' | 'das' | undefined = undefined
    if (obj.begleiter === 'der' || obj.begleiter === 'die' || obj.begleiter === 'das') {
      begleiter = obj.begleiter
    } else if (obj.artikel === 'der' || obj.artikel === 'die' || obj.artikel === 'das') {
      begleiter = obj.artikel
    } else if (wortart === 'nomen' && fallback.begleiter) {
      begleiter = fallback.begleiter
    }

    const iconKey = typeof obj.iconKey === 'string' && obj.iconKey.trim().length > 0
      ? obj.iconKey.trim()
      : wort.toLowerCase()

    const tipp = typeof obj.tipp === 'string' ? obj.tipp : fallback.tipp

    return {
      id,
      wort,
      wortart,
      begleiter,
      iconKey,
      tipp,
    }
  }

  if (typeof raw === 'string' && raw.trim().length > 0) {
    const str = raw.trim()
    const detected = inferWortart(str)
    return {
      id: `wortart-${index + 1}`,
      wort: str,
      wortart: detected,
      iconKey: str.toLowerCase(),
    }
  }

  return {
    id: `wortart-${index + 1}`,
    ...fallback,
  }
}

/**
 * WortartenSection:
 * Druckfertiges, kompaktes Schulbuch-Layout für 'Wortarten unterscheiden'.
 * 3-Spalten-Grid (grid-cols-1 sm:grid-cols-3 gap-3.5), nummeriert mit a), b), c),
 * Wort mit Icon, darunter Druck-Kästchen [ ] Nomen (Namenwort)  [ ] Verb (Tunwort).
 */
export const WortartenSection: React.FC<WortartenSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = true,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseWortartItem(it, idx))
  if (parsedItems.length === 0) return null

  const gridColsClass = parsedItems.length === 1
    ? 'grid-cols-1 max-w-md mx-auto'
    : parsedItems.length === 2 || parsedItems.length === 4
    ? 'grid-cols-2 gap-8'
    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className={`grid ${gridColsClass} w-full`}>
        {parsedItems.map((item, itemIdx) => {
          const letter = `${String.fromCharCode(97 + itemIdx)})`
          const isNomen = item.wortart === 'nomen'
          const isVerb = item.wortart === 'verb'
          const solutionLineaturText = isNomen && item.begleiter
            ? `${item.begleiter} ${item.wort}`
            : item.wort

          return (
            <div
              key={item.id || itemIdx}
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

                {/* Wort */}
                <div className="my-1 text-center">
                  <SilbenText
                    text={item.wort}
                    silbenschriftAktiv={silbenschriftAktiv}
                    isBwMode={isBwMode}
                    size="lg"
                    className="font-bold text-slate-900 leading-tight"
                  />
                </div>

                {/* Druck-Kästchen ohne breite Button-Umrandung: [ ] Nomen   [ ] Verb */}
                <div className="flex flex-col gap-1 my-1.5 text-xs select-none">
                  {/* Option 1: Nomen */}
                  <div
                    className={`flex items-center gap-1.5 py-0.5 transition-all ${
                      isSolution && isNomen
                        ? isBwMode
                          ? 'font-black text-black'
                          : 'font-black text-emerald-900'
                        : isSolution
                        ? 'opacity-40 text-slate-400'
                        : 'text-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-xs text-[9px] leading-none font-black ${
                        isSolution && isNomen
                          ? isBwMode
                            ? 'border-gray-900 bg-gray-900 text-white'
                            : 'border-emerald-700 bg-emerald-600 text-white'
                          : 'border-slate-400 bg-white text-transparent'
                      }`}
                    >
                      {isSolution && isNomen ? '✕' : ''}
                    </span>
                    <span>Nomen (Namenwort)</span>
                  </div>

                  {/* Option 2: Verb */}
                  <div
                    className={`flex items-center gap-1.5 py-0.5 transition-all ${
                      isSolution && isVerb
                        ? isBwMode
                          ? 'font-black text-black'
                          : 'font-black text-emerald-900'
                        : isSolution
                        ? 'opacity-40 text-slate-400'
                        : 'text-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-xs text-[9px] leading-none font-black ${
                        isSolution && isVerb
                          ? isBwMode
                            ? 'border-gray-900 bg-gray-900 text-white'
                            : 'border-emerald-700 bg-emerald-600 text-white'
                          : 'border-slate-400 bg-white text-transparent'
                      }`}
                    >
                      {isSolution && isVerb ? '✕' : ''}
                    </span>
                    <span>Verb (Tunwort)</span>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default WortartenSection
