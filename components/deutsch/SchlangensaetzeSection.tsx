import React from 'react'
import { DeutschIcon } from './DeutschIcons'
import { GrundschulLineatur } from './GrundschulLineatur'

export interface SchlangensaetzeSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

export interface SchlangensatzItemData {
  id: string
  schlangensatz: string
  woerter: string[]
  loesungssatz: string
  iconKey: string
  tipp?: string
}

const DEFAULT_SCHLANGENSAETZE: Omit<SchlangensatzItemData, 'id'>[] = [
  {
    schlangensatz: 'OMARUFTOPA',
    woerter: ['OMA', 'RUFT', 'OPA'],
    loesungssatz: 'Oma ruft Opa.',
    iconKey: 'heart',
  },
  {
    schlangensatz: 'DIESONNESCHEINT',
    woerter: ['DIE', 'SONNE', 'SCHEINT'],
    loesungssatz: 'Die Sonne scheint.',
    iconKey: 'sun',
  },
  {
    schlangensatz: 'DASLAMAFRISSTGRAS',
    woerter: ['DAS', 'LAMA', 'FRISST', 'GRAS'],
    loesungssatz: 'Das Lama frisst Gras.',
    iconKey: 'lama',
  },
  {
    schlangensatz: 'DERHUNDBELLTLAUT',
    woerter: ['DER', 'HUND', 'BELLT', 'LAUT'],
    loesungssatz: 'Der Hund bellt laut.',
    iconKey: 'dog',
  },
  {
    schlangensatz: 'DIEKATZESCHLAEFT',
    woerter: ['DIE', 'KATZE', 'SCHLÄFT'],
    loesungssatz: 'Die Katze schläft.',
    iconKey: 'cat',
  },
  {
    schlangensatz: 'DERFISCHSCHWIMMT',
    woerter: ['DER', 'FISCH', 'SCHWIMMT'],
    loesungssatz: 'Der Fisch schwimmt.',
    iconKey: 'fish',
  },
]

function ensurePeriod(str: string): string {
  const trimmed = str.trim()
  if (/[.?!]$/.test(trimmed)) return trimmed
  return `${trimmed}.`
}

function parseSchlangensatzItem(raw: unknown, index: number): SchlangensatzItemData {
  const fallback = DEFAULT_SCHLANGENSAETZE[index % DEFAULT_SCHLANGENSAETZE.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `schlangen-${index + 1}`)

    let loesungssatz = fallback.loesungssatz
    if (typeof obj.loesungssatz === 'string' && obj.loesungssatz.trim().length > 0) {
      loesungssatz = ensurePeriod(obj.loesungssatz.trim())
    } else if (typeof obj.satz === 'string' && obj.satz.trim().length > 0) {
      loesungssatz = ensurePeriod(obj.satz.trim())
    }

    let woerter: string[] = []
    if (Array.isArray(obj.woerter) && obj.woerter.length > 0) {
      woerter = obj.woerter.map((w) => String(w).trim().toUpperCase())
    } else {
      woerter = loesungssatz
        .replace(/[.?!]/g, '')
        .split(/\s+/)
        .filter((w) => w.length > 0)
        .map((w) => w.toUpperCase())
    }

    let schlangensatz = fallback.schlangensatz
    if (typeof obj.schlangensatz === 'string' && obj.schlangensatz.trim().length > 0) {
      schlangensatz = obj.schlangensatz.trim().toUpperCase()
    } else if (woerter.length > 0) {
      schlangensatz = woerter.join('')
    }

    const iconKey = typeof obj.iconKey === 'string' && obj.iconKey.trim().length > 0
      ? obj.iconKey.trim()
      : typeof obj.icon === 'string' && obj.icon.trim().length > 0
      ? obj.icon.trim()
      : fallback.iconKey

    const tipp = typeof obj.tipp === 'string' ? obj.tipp : undefined

    return {
      id,
      schlangensatz,
      woerter,
      loesungssatz,
      iconKey,
      tipp,
    }
  }

  if (typeof raw === 'string' && raw.trim().length > 0) {
    const str = raw.trim()
    const cleanWords = str.replace(/[.?!]/g, '').split(/\s+/).filter(Boolean)
    if (cleanWords.length > 1) {
      return {
        id: `schlangen-${index + 1}`,
        schlangensatz: cleanWords.join('').toUpperCase(),
        woerter: cleanWords.map((w) => w.toUpperCase()),
        loesungssatz: ensurePeriod(str),
        iconKey: fallback.iconKey,
      }
    }
    return {
      id: `schlangen-${index + 1}`,
      schlangensatz: str.toUpperCase(),
      woerter: fallback.woerter,
      loesungssatz: fallback.loesungssatz,
      iconKey: fallback.iconKey,
    }
  }

  return {
    id: `schlangen-${index + 1}`,
    ...fallback,
  }
}

/**
 * SchlangensaetzeSection:
 * Druckfertiges, kompaktes Schulbuch-Layout für 'Schlangensätze trennen'.
 * Keine Scrollbalken (overflow-x-auto entfernt), Nummerierung a), b), c),
 * zentrierter Schlangensatz mit Scheren-Symbol und ungerahmter Grundschullineatur.
 */
export const SchlangensaetzeSection: React.FC<SchlangensaetzeSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseSchlangensatzItem(it, idx))
  if (parsedItems.length === 0) return null

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className="grid grid-cols-1 gap-3 max-w-3xl mx-auto w-full">
        {parsedItems.map((item, itemIdx) => {
          const letter = `${String.fromCharCode(97 + itemIdx)})`

          return (
            <div
              key={item.id || itemIdx}
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid select-none"
            >
              {/* Header: Buchstabe a), b) + Icon (OHNE überflüssigen Untertitel) */}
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

              {/* Wortschlange dezent zentriert mit Scheren-Symbol */}
              <div
                className={`py-1 px-2.5 rounded border border-dashed text-center flex items-center justify-center gap-2 my-1 ${
                  isSolution
                    ? isBwMode
                      ? 'bg-gray-50 border-gray-400'
                      : 'bg-emerald-50/40 border-emerald-300 text-emerald-950'
                    : 'border-slate-300 text-slate-900'
                }`}
              >
                <span className="text-xs select-none" aria-hidden="true">
                  ✂️
                </span>

                {isSolution ? (
                  <div className="font-mono text-sm sm:text-base font-black tracking-wider flex flex-wrap items-center justify-center gap-1">
                    {item.woerter.map((wort, wIdx) => {
                      const isLast = wIdx === item.woerter.length - 1
                      return (
                        <React.Fragment key={wIdx}>
                          <span
                            className={
                              isBwMode
                                ? 'text-black font-extrabold'
                                : 'text-emerald-800 font-extrabold'
                            }
                          >
                            {wort}
                          </span>
                          {!isLast && (
                            <span
                              className={`font-black select-none px-0.5 ${
                                isBwMode ? 'text-gray-900' : 'text-emerald-600'
                              }`}
                            >
                              |
                            </span>
                          )}
                        </React.Fragment>
                      )
                    })}
                  </div>
                ) : (
                  <span className="font-mono text-sm sm:text-base font-bold tracking-[0.2em] uppercase select-none">
                    {item.schlangensatz}
                  </span>
                )}
              </div>

              {/* Ungerahmte Grundschullineatur (Höhe 38px) */}
              {useLineatur && (
                <div className="mt-1.5">
                  <GrundschulLineatur
                    solutionText={item.loesungssatz}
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

export default SchlangensaetzeSection
