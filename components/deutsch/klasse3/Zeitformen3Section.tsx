import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'

export interface Zeitformen3SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

export type ZeitformSpalte = 'infinitiv' | 'praesens' | 'praeteritum' | 'perfekt'

export interface ZeitformenTabelleRow {
  infinitiv: string
  praesens: string
  praeteritum: string
  perfekt: string
  luecken: ZeitformSpalte[]
}

export interface ZeitformenSatzData {
  ausgangssatz: string
  ausgangsform?: string
  loesungPraeteritum: string
  loesungPerfekt: string
}

export interface ZeitformenItemData {
  id: string
  modus: 'tabelle' | 'satz'
  anweisung?: string
  tabelleZeilen?: ZeitformenTabelleRow[]
  satz?: ZeitformenSatzData
}

const DEFAULT_ITEMS: ZeitformenItemData[] = [
  {
    id: 'zf-1',
    modus: 'tabelle',
    anweisung: 'Setze die fehlenden Zeitformen in die Tabelle ein:',
    tabelleZeilen: [
      {
        infinitiv: 'fahren',
        praesens: 'er fährt',
        praeteritum: 'er fuhr',
        perfekt: 'er ist gefahren',
        luecken: ['praeteritum', 'perfekt'],
      },
      {
        infinitiv: 'lesen',
        praesens: 'sie liest',
        praeteritum: 'sie las',
        perfekt: 'sie hat gelesen',
        luecken: ['praesens', 'praeteritum'],
      },
      {
        infinitiv: 'schreiben',
        praesens: 'wir schreiben',
        praeteritum: 'wir schrieben',
        perfekt: 'wir haben geschrieben',
        luecken: ['infinitiv', 'perfekt'],
      },
    ],
  },
  {
    id: 'zf-2',
    modus: 'satz',
    anweisung: 'Wandle den Satz in die 1. Vergangenheit (Präteritum) und in die 2. Vergangenheit (Perfekt) um:',
    satz: {
      ausgangssatz: 'Paul geht nach Hause.',
      ausgangsform: 'Gegenwart (Präsens)',
      loesungPraeteritum: 'Paul ging nach Hause.',
      loesungPerfekt: 'Paul ist nach Hause gegangen.',
    },
  },
  {
    id: 'zf-3',
    modus: 'satz',
    anweisung: 'Wandle den Satz in beide Vergangenheitsformen um:',
    satz: {
      ausgangssatz: 'Mia liest ein spannendes Buch.',
      ausgangsform: 'Gegenwart (Präsens)',
      loesungPraeteritum: 'Mia las ein spannendes Buch.',
      loesungPerfekt: 'Mia hat ein spannendes Buch gelesen.',
    },
  },
]

function parseZeitformenItem(raw: unknown, index: number): ZeitformenItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `zf-${index + 1}`)

    // Prüfen, ob es Tabellenform oder Satzform ist
    const modus: 'tabelle' | 'satz' = obj.modus === 'satz' || obj.satz || obj.ausgangssatz
      ? 'satz'
      : obj.modus === 'tabelle' || Array.isArray(obj.tabelleZeilen) || Array.isArray(obj.zeilen)
      ? 'tabelle'
      : fallback.modus

    const anweisung = typeof obj.anweisung === 'string'
      ? obj.anweisung
      : typeof obj.titel === 'string'
      ? obj.titel
      : fallback.anweisung

    if (modus === 'satz') {
      const satzObj = (typeof obj.satz === 'object' && obj.satz !== null ? obj.satz : obj) as Record<string, unknown>
      const fallbackSatz = fallback.satz || DEFAULT_ITEMS[1].satz!

      const ausgangssatz = typeof satzObj.ausgangssatz === 'string' && satzObj.ausgangssatz.trim()
        ? satzObj.ausgangssatz.trim()
        : typeof satzObj.satz === 'string' && satzObj.satz.trim()
        ? satzObj.satz.trim()
        : fallbackSatz.ausgangssatz

      const ausgangsform = typeof satzObj.ausgangsform === 'string'
        ? satzObj.ausgangsform
        : fallbackSatz.ausgangsform

      const loesungPraeteritum = typeof satzObj.loesungPraeteritum === 'string' && satzObj.loesungPraeteritum.trim()
        ? satzObj.loesungPraeteritum.trim()
        : typeof satzObj.praeteritum === 'string' && satzObj.praeteritum.trim()
        ? satzObj.praeteritum.trim()
        : fallbackSatz.loesungPraeteritum

      const loesungPerfekt = typeof satzObj.loesungPerfekt === 'string' && satzObj.loesungPerfekt.trim()
        ? satzObj.loesungPerfekt.trim()
        : typeof satzObj.perfekt === 'string' && satzObj.perfekt.trim()
        ? satzObj.perfekt.trim()
        : fallbackSatz.loesungPerfekt

      return {
        id,
        modus: 'satz',
        anweisung,
        satz: {
          ausgangssatz,
          ausgangsform,
          loesungPraeteritum,
          loesungPerfekt,
        },
      }
    }

    // Modus Tabelle
    const rawZeilen = Array.isArray(obj.tabelleZeilen)
      ? obj.tabelleZeilen
      : Array.isArray(obj.zeilen)
      ? obj.zeilen
      : Array.isArray(obj.verben)
      ? obj.verben
      : []

    if (rawZeilen.length > 0) {
      const tabelleZeilen: ZeitformenTabelleRow[] = rawZeilen.map((r, rIdx) => {
        if (typeof r === 'object' && r !== null) {
          const rObj = r as Record<string, unknown>
          const infinitiv = String(rObj.infinitiv || rObj.grundform || `Verb ${rIdx + 1}`)
          const praesens = String(rObj.praesens || rObj.gegenwart || '')
          const praeteritum = String(rObj.praeteritum || rObj.vergangenheit1 || '')
          const perfekt = String(rObj.perfekt || rObj.vergangenheit2 || '')

          let luecken: ZeitformSpalte[] = []
          if (Array.isArray(rObj.luecken)) {
            luecken = rObj.luecken as ZeitformSpalte[]
          } else {
            // Standard: Mindestens Präteritum und Perfekt als Lücke wenn nicht vorgegeben
            luecken = ['praeteritum', 'perfekt']
          }

          return {
            infinitiv,
            praesens,
            praeteritum,
            perfekt,
            luecken,
          }
        }
        return {
          infinitiv: String(r),
          praesens: '',
          praeteritum: '',
          perfekt: '',
          luecken: ['praesens', 'praeteritum', 'perfekt'],
        }
      })

      return {
        id,
        modus: 'tabelle',
        anweisung,
        tabelleZeilen,
      }
    }

    return {
      id,
      modus: 'tabelle',
      anweisung,
      tabelleZeilen: fallback.tabelleZeilen,
    }
  }

  return {
    ...fallback,
    id: `zf-${index + 1}`,
  }
}

/**
 * Zeitformen3Section:
 * Typ: 'zeitformen_3'
 * 3. Klasse LehrplanPLUS Bayern.
 * Gegenüberstellung von Grundform (Infinitiv), Gegenwart (Präsens),
 * 1. Vergangenheit (Präteritum) und 2. Vergangenheit (Perfekt).
 * Tabellarisch oder als Umwandlung von Sätzen auf GrundschulLineatur 3.
 */
export const Zeitformen3Section: React.FC<Zeitformen3SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseZeitformenItem(it, idx))
  if (parsedItems.length === 0) return null

  const gridColsClass = parsedItems.length === 1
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

          return (
            <div
              key={item.id || itemIdx}
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid flex flex-col justify-between select-none"
            >
              <div>
                {/* Header ohne Box */}
                <div className="flex items-baseline gap-2 pb-1.5 mb-2.5 border-b border-slate-200">
                  <span className="font-bold text-slate-800 text-sm">{letter}</span>
                  <div className="text-xs text-slate-600 leading-snug">
                    <SilbenText
                      text={item.anweisung || 'Zeitformen anwenden:'}
                      silbenschriftAktiv={silbenschriftAktiv}
                      isBwMode={isBwMode}
                      size="sm"
                    />
                  </div>
                </div>

                {/* MODUS 1: TABELLE */}
                {item.modus === 'tabelle' && item.tabelleZeilen && (
                  <div className="w-full overflow-x-auto my-2">
                    <table className="w-full border-collapse text-left text-xs">
                      <thead>
                        <tr className="border-b-2 border-slate-700 bg-slate-50/80">
                          <th className="py-1.5 px-2 font-bold text-slate-800 border-r border-slate-200">
                            Grundform
                            <span className="block text-[10px] font-normal text-slate-500">(Infinitiv)</span>
                          </th>
                          <th className="py-1.5 px-2 font-bold text-slate-800 border-r border-slate-200">
                            Gegenwart
                            <span className="block text-[10px] font-normal text-slate-500">(Präsens)</span>
                          </th>
                          <th className="py-1.5 px-2 font-bold text-slate-800 border-r border-slate-200">
                            1. Vergangenheit
                            <span className="block text-[10px] font-normal text-slate-500">(Präteritum)</span>
                          </th>
                          <th className="py-1.5 px-2 font-bold text-slate-800">
                            2. Vergangenheit
                            <span className="block text-[10px] font-normal text-slate-500">(Perfekt)</span>
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {item.tabelleZeilen.map((row, rIdx) => {
                          const cols: Array<{ key: ZeitformSpalte; text: string }> = [
                            { key: 'infinitiv', text: row.infinitiv },
                            { key: 'praesens', text: row.praesens },
                            { key: 'praeteritum', text: row.praeteritum },
                            { key: 'perfekt', text: row.perfekt },
                          ]

                          return (
                            <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-slate-50/40' : ''}>
                              {cols.map((col, cIdx) => {
                                const isLuecke = row.luecken.includes(col.key)
                                return (
                                  <td
                                    key={cIdx}
                                    className={`py-2 px-2 align-middle ${
                                      cIdx < cols.length - 1 ? 'border-r border-slate-200' : ''
                                    }`}
                                  >
                                    {isLuecke ? (
                                      isSolution ? (
                                        <span
                                          className={`font-semibold ${
                                            isBwMode ? 'text-black underline font-bold' : 'text-emerald-700 font-bold'
                                          }`}
                                        >
                                          {col.text}
                                        </span>
                                      ) : (
                                        <div className="h-4 border-b border-dashed border-slate-400 w-full min-w-[70px]" />
                                      )
                                    ) : (
                                      <span className="text-slate-800 font-medium">{col.text}</span>
                                    )}
                                  </td>
                                )
                              })}
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* MODUS 2: SATZUMWANDLUNG */}
                {item.modus === 'satz' && item.satz && (
                  <div className="flex flex-col gap-3 my-2">
                    {/* Ausgangssatz */}
                    <div className="p-2 bg-slate-50 border border-slate-200 rounded text-xs text-slate-800 flex items-center justify-between">
                      <span className="font-semibold">{item.satz.ausgangssatz}</span>
                      {item.satz.ausgangsform && (
                        <span className="text-[10px] uppercase font-bold text-slate-500 bg-white px-1.5 py-0.5 rounded border border-slate-200">
                          {item.satz.ausgangsform}
                        </span>
                      )}
                    </div>

                    {/* 1. Zeile: 1. Vergangenheit (Präteritum) */}
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                        <span>1. Vergangenheit (Präteritum):</span>
                      </div>
                      {useLineatur ? (
                        <GrundschulLineatur
                          jahrgangsstufe={3}
                          isSolution={isSolution}
                          solutionText={item.satz.loesungPraeteritum}
                          isBwMode={isBwMode}
                          showHouse={false}
                          height={22}
                        />
                      ) : (
                        <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1">
                          {isSolution && (
                            <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                              {item.satz.loesungPraeteritum}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* 2. Zeile: 2. Vergangenheit (Perfekt) */}
                    <div className="flex flex-col gap-1 mt-1">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                        <span>2. Vergangenheit (Perfekt):</span>
                      </div>
                      {useLineatur ? (
                        <GrundschulLineatur
                          jahrgangsstufe={3}
                          isSolution={isSolution}
                          solutionText={item.satz.loesungPerfekt}
                          isBwMode={isBwMode}
                          showHouse={false}
                          height={22}
                        />
                      ) : (
                        <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1">
                          {isSolution && (
                            <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                              {item.satz.loesungPerfekt}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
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

export default Zeitformen3Section
