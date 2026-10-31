import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'
import {
  FuturZeitstufenItemData,
  ZeitstufeSpalte,
} from '@/lib/generators/deutsch/deutschGenerator4Klasse'

export interface FuturZeitstufen4SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

const DEFAULT_ITEMS: FuturZeitstufenItemData[] = [
  {
    id: 'fz4-def-1',
    verb: 'schreiben',
    person: 'sie (Einzahl)',
    praesens: 'sie schreibt',
    praeteritum: 'sie schrieb',
    perfekt: 'sie hat geschrieben',
    futur1: 'sie wird schreiben',
    hilfsverb: 'haben',
    beispielsatz: {
      praesens: 'Sie schreibt einen spannenden Brief.',
      praeteritum: 'Sie schrieb einen spannenden Brief.',
      perfekt: 'Sie hat einen spannenden Brief geschrieben.',
      futur1: 'Sie wird einen spannenden Brief schreiben.',
    },
    lueckenSpalten: ['perfekt', 'futur1'],
    anweisung: 'Setze das Verb in alle vier Zeitstufen und bilde das Futur I (werden + Grundform):',
  },
  {
    id: 'fz4-def-2',
    verb: 'laufen',
    person: 'wir',
    praesens: 'wir laufen',
    praeteritum: 'wir liefen',
    perfekt: 'wir sind gelaufen',
    futur1: 'wir werden laufen',
    hilfsverb: 'sein',
    beispielsatz: {
      praesens: 'Wir laufen schnell durch den Park.',
      praeteritum: 'Wir liefen schnell durch den Park.',
      perfekt: 'Wir sind schnell durch den Park gelaufen.',
      futur1: 'Wir werden schnell durch den Park laufen.',
    },
    lueckenSpalten: ['praeteritum', 'futur1'],
    anweisung: 'Wandle die Verbform in die vier Zeitstufen um:',
  },
  {
    id: 'fz4-def-3',
    verb: 'bauen',
    person: 'die Kinder',
    praesens: 'die Kinder bauen',
    praeteritum: 'die Kinder bauten',
    perfekt: 'die Kinder haben gebaut',
    futur1: 'die Kinder werden bauen',
    hilfsverb: 'haben',
    beispielsatz: {
      praesens: 'Die Kinder bauen ein großes Baumhaus.',
      praeteritum: 'Die Kinder bauten ein großes Baumhaus.',
      perfekt: 'Die Kinder haben ein großes Baumhaus gebaut.',
      futur1: 'Die Kinder werden ein großes Baumhaus bauen.',
    },
    lueckenSpalten: ['perfekt', 'futur1'],
    anweisung: 'Bilde die Zeitstufen und achte beim Futur I auf das Hilfsverb „werden“:',
  },
]

function parseFuturZeitstufenItem(raw: unknown, index: number): FuturZeitstufenItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `fz4-${index + 1}`)

    const verb = typeof obj.verb === 'string' && obj.verb.trim().length > 0
      ? obj.verb.trim()
      : typeof obj.infinitiv === 'string' && obj.infinitiv.trim().length > 0
      ? obj.infinitiv.trim()
      : fallback.verb

    const person = typeof obj.person === 'string' ? obj.person : fallback.person
    const praesens = typeof obj.praesens === 'string' ? obj.praesens : fallback.praesens
    const praeteritum = typeof obj.praeteritum === 'string' ? obj.praeteritum : fallback.praeteritum
    const perfekt = typeof obj.perfekt === 'string' ? obj.perfekt : fallback.perfekt
    const futur1 = typeof obj.futur1 === 'string' ? obj.futur1 : fallback.futur1
    const hilfsverb = obj.hilfsverb === 'haben' || obj.hilfsverb === 'sein' ? obj.hilfsverb : fallback.hilfsverb

    let beispielsatz = fallback.beispielsatz
    if (typeof obj.beispielsatz === 'object' && obj.beispielsatz !== null) {
      const bObj = obj.beispielsatz as Record<string, unknown>
      beispielsatz = {
        praesens: String(bObj.praesens || fallback.beispielsatz.praesens),
        praeteritum: String(bObj.praeteritum || fallback.beispielsatz.praeteritum),
        perfekt: String(bObj.perfekt || fallback.beispielsatz.perfekt),
        futur1: String(bObj.futur1 || fallback.beispielsatz.futur1),
      }
    }

    let lueckenSpalten: ZeitstufeSpalte[] = fallback.lueckenSpalten || ['perfekt', 'futur1']
    if (Array.isArray(obj.lueckenSpalten) && obj.lueckenSpalten.length > 0) {
      lueckenSpalten = obj.lueckenSpalten as ZeitstufeSpalte[]
    }

    const anweisung = typeof obj.anweisung === 'string' ? obj.anweisung : fallback.anweisung

    return {
      id,
      verb,
      person,
      praesens,
      praeteritum,
      perfekt,
      futur1,
      hilfsverb,
      beispielsatz,
      lueckenSpalten,
      anweisung,
    }
  }

  return {
    ...fallback,
    id: `fz4-${index + 1}`,
  }
}

interface ZeitstufeMeta {
  key: ZeitstufeSpalte
  name: string
  sublabel: string
  badgeBg: string
}

const ZEITSTUFEN_CONFIG: ZeitstufeMeta[] = [
  {
    key: 'praesens',
    name: 'Präsens',
    sublabel: 'Gegenwart',
    badgeBg: 'bg-sky-50 text-sky-800 border-sky-300',
  },
  {
    key: 'praeteritum',
    name: 'Präteritum',
    sublabel: '1. Vergangenheit',
    badgeBg: 'bg-blue-50 text-blue-800 border-blue-300',
  },
  {
    key: 'perfekt',
    name: 'Perfekt',
    sublabel: '2. Vergangenheit',
    badgeBg: 'bg-indigo-50 text-indigo-800 border-indigo-300',
  },
  {
    key: 'futur1',
    name: 'Futur I',
    sublabel: 'Zukunft (werden + Infinitiv)',
    badgeBg: 'bg-emerald-50 text-emerald-900 border-emerald-400 font-bold',
  },
]

/**
 * FuturZeitstufen4Section:
 * Typ: 'futur_zeitstufen_4'
 * 4. Klasse LehrplanPLUS Bayern:
 * Alle 4 Zeitstufen (Präsens, Präteritum, Perfekt, Futur I) im tabellarischen Gegenüberstellen
 * mit Fokus auf die Zukunftsbildung (werden + Infinitiv) und Satzumwandlung.
 */
export const FuturZeitstufen4Section: React.FC<FuturZeitstufen4SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseFuturZeitstufenItem(it, idx))
  if (parsedItems.length === 0) return null

  const gridColsClass =
    parsedItems.length === 1
      ? 'max-w-3xl mx-auto w-full'
      : parsedItems.length === 2
      ? 'grid-cols-1 md:grid-cols-2 gap-8 w-full'
      : parsedItems.length === 3
      ? 'grid-cols-1 md:grid-cols-3 gap-6 w-full'
      : parsedItems.length === 4
      ? 'grid-cols-1 md:grid-cols-2 gap-8 w-full'
      : 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 w-full'

  return (
    <div className={`w-full py-2 ${className}`.trim()}>
      <div className={`grid ${gridColsClass}`}>
        {parsedItems.map((item, itemIdx) => {
          const letter = `${String.fromCharCode(97 + itemIdx)})`
          const lueckenSet = new Set(item.lueckenSpalten || ['perfekt', 'futur1'])

          return (
            <div
              key={item.id || itemIdx}
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid flex flex-col justify-between select-none"
            >
              <div>
                {/* Header ohne Box */}
                <div className="flex items-baseline justify-between pb-1.5 mb-2.5 border-b border-slate-200">
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-slate-800 text-sm">{letter}</span>
                    <div className="text-xs text-slate-600 leading-snug">
                      <SilbenText
                        text={item.anweisung || 'Wandle das Verb in die 4 Zeitstufen um:'}
                        silbenschriftAktiv={silbenschriftAktiv}
                        isBwMode={isBwMode}
                        size="sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Vorgabe: Verb & Person */}
                <div className="my-2 p-2 bg-slate-50/70 border border-slate-200 rounded flex items-center justify-between">
                  <div className="flex items-center gap-2 text-xs text-slate-700">
                    <span className="text-slate-500">Grundform (Infinitiv):</span>
                    <span className="font-bold text-sm text-slate-900 font-serif">{item.verb}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-white px-2 py-0.5 rounded border border-slate-200">
                    <span className="text-slate-400">Person:</span>
                    <span className="font-semibold text-slate-800">{item.person}</span>
                  </div>
                </div>

                {/* Gegenüberstellung der 4 Zeitstufen */}
                <div className="mt-3 flex flex-col gap-2">
                  <span className="text-[11px] font-semibold text-slate-500">
                    Die 4 Zeitstufen:
                  </span>

                  <div className="flex flex-col gap-2.5">
                    {ZEITSTUFEN_CONFIG.map((z) => {
                      const isLuecke = lueckenSet.has(z.key)
                      const formValue =
                        z.key === 'praesens'
                          ? item.praesens
                          : z.key === 'praeteritum'
                          ? item.praeteritum
                          : z.key === 'perfekt'
                          ? item.perfekt
                          : item.futur1

                      const isFutur = z.key === 'futur1'

                      return (
                        <div
                          key={z.key}
                          className={`p-1.5 rounded transition-all ${
                            isFutur
                              ? isBwMode
                                ? 'bg-gray-100/70 border border-gray-400'
                                : 'bg-emerald-50/50 border border-emerald-300'
                              : 'bg-slate-50/40 border border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between text-xs mb-1">
                            <div className="flex items-center gap-1.5">
                              <span
                                className={`px-1.5 py-0.2 rounded text-[10px] font-bold border ${
                                  isBwMode ? 'bg-white text-black border-gray-400' : z.badgeBg
                                }`}
                              >
                                {z.name}
                              </span>
                              <span className="text-[10px] text-slate-400 hidden sm:inline-block">
                                ({z.sublabel})
                              </span>
                            </div>
                            {!isLuecke && (
                              <span className="text-[10px] text-slate-400 font-mono">Vorgabe</span>
                            )}
                          </div>

                          {/* Lineatur oder Vorgabe-Text */}
                          {isLuecke ? (
                            useLineatur ? (
                              <GrundschulLineatur
                                jahrgangsstufe={4}
                                height={24}
                                isSolution={isSolution}
                                solutionText={formValue}
                                isBwMode={isBwMode}
                                showHouse={false}
                              />
                            ) : (
                              <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1">
                                {isSolution && (
                                  <span
                                    className={`text-xs font-bold ${
                                      isBwMode ? 'text-black' : 'text-emerald-700'
                                    }`}
                                  >
                                    {formValue}
                                  </span>
                                )}
                              </div>
                            )
                          ) : (
                            <div className="h-6 flex items-center px-2 bg-white/80 rounded border border-slate-200/60 text-xs font-semibold text-slate-800">
                              {formValue}
                            </div>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Satzumwandlung ins Futur I */}
                {item.beispielsatz && (
                  <div className="mt-3.5 pt-2 border-t border-dashed border-slate-200 flex flex-col gap-1.5">
                    <div className="text-xs text-slate-700 flex items-center justify-between">
                      <span className="font-semibold text-slate-800 text-[11px]">
                        ➔ Satz im Futur I (Zukunft):
                      </span>
                      <span className="text-[10px] text-slate-400 italic">
                        Präsens: „{item.beispielsatz.praesens}“
                      </span>
                    </div>

                    {useLineatur ? (
                      <div className="w-full mt-0.5">
                        <GrundschulLineatur
                          jahrgangsstufe={4}
                          height={26}
                          isSolution={isSolution}
                          solutionText={item.beispielsatz.futur1}
                          isBwMode={isBwMode}
                          showHouse={false}
                        />
                      </div>
                    ) : (
                      <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1 mt-0.5">
                        {isSolution && (
                          <span
                            className={`text-xs font-bold ${
                              isBwMode ? 'text-black' : 'text-emerald-700'
                            }`}
                          >
                            {item.beispielsatz.futur1}
                          </span>
                        )}
                      </div>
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

export default FuturZeitstufen4Section
