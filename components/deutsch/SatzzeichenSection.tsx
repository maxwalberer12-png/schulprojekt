import React from 'react'
import { SilbenText } from './SilbenText'
import { DeutschIcon } from './DeutschIcons'
import { GrundschulLineatur } from './GrundschulLineatur'

export interface SatzzeichenSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

export type SatzzeichenType = '.' | '?' | '!'
export type SatzartType = 'aussagesatz' | 'fragesatz' | 'ausrufesatz'

export interface SatzzeichenItemData {
  id: string
  satz: string
  satzOhneZeichen: string
  zeichen: SatzzeichenType
  satzart: SatzartType
  iconKey: string
  tipp?: string
}

const DEFAULT_SATZZEICHEN_ITEMS: Omit<SatzzeichenItemData, 'id'>[] = [
  {
    satz: 'Wo ist der Hund',
    satzOhneZeichen: 'Wo ist der Hund',
    zeichen: '?',
    satzart: 'fragesatz',
    iconKey: 'dog',
    tipp: 'Fragewort: Wo?',
  },
  {
    satz: 'Das Lama frisst Gras',
    satzOhneZeichen: 'Das Lama frisst Gras',
    zeichen: '.',
    satzart: 'aussagesatz',
    iconKey: 'lama',
    tipp: 'Aussagesatz endet mit Punkt',
  },
  {
    satz: 'Wer kommt mit in die Schule',
    satzOhneZeichen: 'Wer kommt mit in die Schule',
    zeichen: '?',
    satzart: 'fragesatz',
    iconKey: 'book',
    tipp: 'Fragewort: Wer?',
  },
  {
    satz: 'Die Katze schnurrt leise',
    satzOhneZeichen: 'Die Katze schnurrt leise',
    zeichen: '.',
    satzart: 'aussagesatz',
    iconKey: 'cat',
    tipp: 'Aussagesatz',
  },
  {
    satz: 'Wie heisst du',
    satzOhneZeichen: 'Wie heisst du',
    zeichen: '?',
    satzart: 'fragesatz',
    iconKey: 'pencil',
    tipp: 'Fragewort: Wie?',
  },
  {
    satz: 'Der Apfel schmeckt gut',
    satzOhneZeichen: 'Der Apfel schmeckt gut',
    zeichen: '.',
    satzart: 'aussagesatz',
    iconKey: 'apple',
    tipp: 'Aussagesatz',
  },
]

function inferSatzzeichen(text: string): { satzOhneZeichen: string; zeichen: SatzzeichenType; satzart: SatzartType } {
  const trimmed = text.trim()
  if (trimmed.endsWith('?')) {
    return {
      satzOhneZeichen: trimmed.replace(/[?]+$/, '').trim(),
      zeichen: '?',
      satzart: 'fragesatz',
    }
  }
  if (trimmed.endsWith('!')) {
    return {
      satzOhneZeichen: trimmed.replace(/[!]+$/, '').trim(),
      zeichen: '!',
      satzart: 'ausrufesatz',
    }
  }
  if (trimmed.endsWith('.')) {
    return {
      satzOhneZeichen: trimmed.replace(/[.]+$/, '').trim(),
      zeichen: '.',
      satzart: 'aussagesatz',
    }
  }

  if (/^(wer|wie|was|wo|wohin|woher|wann|warum|weshalb|welche|welcher|welches|hast|kannst|bist)\b/i.test(trimmed)) {
    return {
      satzOhneZeichen: trimmed,
      zeichen: '?',
      satzart: 'fragesatz',
    }
  }

  return {
    satzOhneZeichen: trimmed,
    zeichen: '.',
    satzart: 'aussagesatz',
  }
}

function parseSatzzeichenItem(raw: unknown, index: number): SatzzeichenItemData {
  const fallback = DEFAULT_SATZZEICHEN_ITEMS[index % DEFAULT_SATZZEICHEN_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `zeichen-${index + 1}`)

    const rawSatz = typeof obj.satz === 'string' && obj.satz.trim().length > 0
      ? obj.satz.trim()
      : typeof obj.satzOhneZeichen === 'string' && obj.satzOhneZeichen.trim().length > 0
      ? obj.satzOhneZeichen.trim()
      : typeof obj.text === 'string' && obj.text.trim().length > 0
      ? obj.text.trim()
      : fallback.satzOhneZeichen

    const inferred = inferSatzzeichen(rawSatz)

    let zeichen: SatzzeichenType = inferred.zeichen
    if (obj.zeichen === '.' || obj.zeichen === '?' || obj.zeichen === '!') {
      zeichen = obj.zeichen
    }

    let satzart: SatzartType = inferred.satzart
    if (obj.satzart === 'aussagesatz' || obj.satzart === 'fragesatz' || obj.satzart === 'ausrufesatz') {
      satzart = obj.satzart
    } else if (zeichen === '?') {
      satzart = 'fragesatz'
    } else if (zeichen === '!') {
      satzart = 'ausrufesatz'
    } else {
      satzart = 'aussagesatz'
    }

    const iconKey = typeof obj.iconKey === 'string' && obj.iconKey.trim().length > 0
      ? obj.iconKey.trim()
      : fallback.iconKey

    const tipp = typeof obj.tipp === 'string' ? obj.tipp : fallback.tipp

    return {
      id,
      satz: inferred.satzOhneZeichen,
      satzOhneZeichen: inferred.satzOhneZeichen,
      zeichen,
      satzart,
      iconKey,
      tipp,
    }
  }

  if (typeof raw === 'string' && raw.trim().length > 0) {
    const inferred = inferSatzzeichen(raw)
    return {
      id: `zeichen-${index + 1}`,
      satz: inferred.satzOhneZeichen,
      satzOhneZeichen: inferred.satzOhneZeichen,
      zeichen: inferred.zeichen,
      satzart: inferred.satzart,
      iconKey: fallback.iconKey,
    }
  }

  return {
    id: `zeichen-${index + 1}`,
    ...fallback,
  }
}

/**
 * SatzzeichenSection:
 * Druckfertiges, kompaktes Schulbuch-Layout für 'Satzzeichen (. oder ?) setzen'.
 * Ohne Web-Badges, nummeriert mit a), b), SilbenText mit Wortabständen,
 * druckfreundliche Ankreuz-Kästchen [ . ]  [ ? ] und ungerahmte Lineatur.
 */
export const SatzzeichenSection: React.FC<SatzzeichenSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = true,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseSatzzeichenItem(it, idx))
  if (parsedItems.length === 0) return null

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className="grid grid-cols-1 gap-3 max-w-3xl mx-auto w-full">
        {parsedItems.map((item, itemIdx) => {
          const letter = `${String.fromCharCode(97 + itemIdx)})`
          const loesungsSatz = `${item.satzOhneZeichen}${item.zeichen}`

          return (
            <div
              key={item.id || itemIdx}
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid select-none"
            >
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

              {/* Satz mit SilbenText & kompakten Ankreuzkästchen [ ] .  [ ] ? */}
              <div className="flex flex-wrap items-center justify-between gap-3 my-1">
                <div className="text-base font-medium text-slate-900 leading-snug">
                  <SilbenText
                    text={item.satz}
                    silbenschriftAktiv={silbenschriftAktiv}
                    isBwMode={isBwMode}
                    size="base"
                  />
                </div>

                {/* Druckfreundliche, kompakte Ankreuz-Kästchen ohne Button-Umrandung: [ ] .  [ ] ? */}
                <div className="flex items-center gap-3 select-none flex-shrink-0">
                  {(['.', '?'] as const).map((sign) => {
                    const isCorrect = item.zeichen === sign
                    return (
                      <span
                        key={sign}
                        className={`inline-flex items-center gap-1 text-sm font-bold ${
                          isSolution && isCorrect
                            ? isBwMode
                              ? 'text-black font-black'
                              : 'text-emerald-800 font-black'
                            : 'text-slate-800'
                        }`}
                      >
                        <span
                          className={`inline-block w-4 h-4 border rounded-xs text-[10px] leading-none text-center font-black ${
                            isSolution && isCorrect
                              ? isBwMode
                                ? 'border-gray-900 bg-gray-900 text-white'
                                : 'border-emerald-700 bg-emerald-600 text-white'
                              : 'border-slate-400 bg-white text-transparent'
                          }`}
                        >
                          {isSolution && isCorrect ? '✕' : ''}
                        </span>
                        <span className="font-mono text-base font-black">{sign}</span>
                      </span>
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

export default SatzzeichenSection
