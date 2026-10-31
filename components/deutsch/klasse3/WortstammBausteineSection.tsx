import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'

export interface WortstammBausteineSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

export interface WortstammItemData {
  id: string
  typ: 'bausteine' | 'familie'
  wortstamm: string
  anweisung?: string
  vorsilben: string[]
  nachsilben: string[]
  aufgabenWoerter: Array<{
    praefix?: string
    suffix?: string
    vorgegeben?: string
    loesung: string
    hinweis?: string
  }>
}

const DEFAULT_ITEMS: WortstammItemData[] = [
  {
    id: 'ws-1',
    typ: 'bausteine',
    wortstamm: 'fahr',
    anweisung: 'Setze aus den Bausteinen sinnvolle Wörter zusammen und schreibe sie auf die Linien:',
    vorsilben: ['ab', 'ver', 'mit', 'er'],
    nachsilben: ['en', 'er', 'ung', 'rad'],
    aufgabenWoerter: [
      { praefix: 'ab', suffix: 'en', vorgegeben: 'ab + fahr + en', loesung: 'abfahren' },
      { praefix: 'ver', suffix: 'en', vorgegeben: 'ver + fahr + en', loesung: 'verfahren' },
      { praefix: '', suffix: 'er', vorgegeben: 'Fahr + er', loesung: 'Fahrer', hinweis: 'Nomen (groß)' },
    ],
  },
  {
    id: 'ws-2',
    typ: 'familie',
    wortstamm: 'spiel',
    anweisung: 'Finde Wörter aus der Wortfamilie mit dem Wortstamm spiel und schreibe sie auf:',
    vorsilben: ['ver', 'mit', 'Vor'],
    nachsilben: ['en', 'er', 'platz', 'zeug'],
    aufgabenWoerter: [
      { praefix: 'mit', suffix: 'en', vorgegeben: 'mit + spiel + en', loesung: 'mitspielen' },
      { praefix: '', suffix: 'platz', vorgegeben: 'Spiel + platz', loesung: 'Spielplatz', hinweis: 'Nomen (groß)' },
      { praefix: '', suffix: 'zeug', vorgegeben: 'Spiel + zeug', loesung: 'Spielzeug', hinweis: 'Nomen (groß)' },
    ],
  },
  {
    id: 'ws-3',
    typ: 'bausteine',
    wortstamm: 'lauf',
    anweisung: 'Bilde neue Wörter mit den Vorsilben und dem Wortstamm lauf:',
    vorsilben: ['weg', 'an', 'aus'],
    nachsilben: ['en', 'er', 'bahn'],
    aufgabenWoerter: [
      { praefix: 'weg', suffix: 'en', vorgegeben: 'weg + lauf + en', loesung: 'weglaufen' },
      { praefix: 'an', suffix: 'en', vorgegeben: 'an + lauf + en', loesung: 'anlaufen' },
      { praefix: '', suffix: 'bahn', vorgegeben: 'Lauf + bahn', loesung: 'Laufbahn', hinweis: 'Nomen (groß)' },
    ],
  },
]

function parseWortstammItem(raw: unknown, index: number): WortstammItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `ws-${index + 1}`)
    const wortstamm = typeof obj.wortstamm === 'string' && obj.wortstamm.trim().length > 0
      ? obj.wortstamm.trim()
      : typeof obj.stamm === 'string' && obj.stamm.trim().length > 0
      ? obj.stamm.trim()
      : fallback.wortstamm

    const typ: 'bausteine' | 'familie' = obj.typ === 'familie' || obj.typ === 'bausteine'
      ? obj.typ
      : fallback.typ

    const anweisung = typeof obj.anweisung === 'string'
      ? obj.anweisung
      : typeof obj.titel === 'string'
      ? obj.titel
      : fallback.anweisung

    const vorsilben = Array.isArray(obj.vorsilben)
      ? obj.vorsilben.map(v => String(v).trim()).filter(Boolean)
      : fallback.vorsilben

    const nachsilben = Array.isArray(obj.nachsilben)
      ? obj.nachsilben.map(n => String(n).trim()).filter(Boolean)
      : fallback.nachsilben

    let aufgabenWoerter: WortstammItemData['aufgabenWoerter'] = []
    if (Array.isArray(obj.aufgabenWoerter) && obj.aufgabenWoerter.length > 0) {
      aufgabenWoerter = obj.aufgabenWoerter.map(w => {
        if (typeof w === 'object' && w !== null) {
          const wObj = w as Record<string, unknown>
          return {
            praefix: typeof wObj.praefix === 'string' ? wObj.praefix : undefined,
            suffix: typeof wObj.suffix === 'string' ? wObj.suffix : undefined,
            vorgegeben: typeof wObj.vorgegeben === 'string' ? wObj.vorgegeben : undefined,
            loesung: typeof wObj.loesung === 'string' ? wObj.loesung : String(wObj.wort || ''),
            hinweis: typeof wObj.hinweis === 'string' ? wObj.hinweis : undefined,
          }
        }
        return { loesung: String(w) }
      })
    } else if (Array.isArray(obj.woerter) && obj.woerter.length > 0) {
      aufgabenWoerter = obj.woerter.map(w => {
        if (typeof w === 'object' && w !== null) {
          const wObj = w as Record<string, unknown>
          return {
            loesung: typeof wObj.loesung === 'string' ? wObj.loesung : String(wObj.wort || ''),
            vorgegeben: typeof wObj.vorgegeben === 'string' ? wObj.vorgegeben : undefined,
            hinweis: typeof wObj.hinweis === 'string' ? wObj.hinweis : undefined,
          }
        }
        return { loesung: String(w) }
      })
    } else {
      aufgabenWoerter = fallback.aufgabenWoerter
    }

    return {
      id,
      typ,
      wortstamm,
      anweisung,
      vorsilben,
      nachsilben,
      aufgabenWoerter,
    }
  }

  return {
    ...fallback,
    id: `ws-${index + 1}`,
  }
}

/**
 * WortstammBausteineSection:
 * Typ: 'wortstamm_bausteine'
 * 3. Klasse LehrplanPLUS Bayern.
 * Zeigt den gemeinsamen Wortstamm optisch klar hervor (gelb/grau)
 * und lässt Schüler Wörter aus Bausteinen (Vorsilbe + Stamm + Nachsilbe) bilden
 * und auf Lineatur 3 schreiben.
 */
export const WortstammBausteineSection: React.FC<WortstammBausteineSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseWortstammItem(it, idx))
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
                {/* Schulbuch-Header frei ohne Box */}
                <div className="flex items-baseline gap-2 pb-1.5 mb-2 border-b border-slate-200">
                  <span className="font-bold text-slate-800 text-sm">{letter}</span>
                  <div className="text-xs text-slate-600 leading-snug">
                    <SilbenText
                      text={item.anweisung || 'Wortstamm und Wortbausteine:'}
                      silbenschriftAktiv={silbenschriftAktiv}
                      isBwMode={isBwMode}
                      size="sm"
                    />
                  </div>
                </div>

                {/* Zentraler Wortstamm-Bausteinkasten (didaktisch aufbereitet) */}
                <div className="my-2.5 flex flex-col gap-2 p-2.5 bg-slate-50/70 border border-slate-200 rounded-md">
                  {/* Visuelle Bausteine: Vorsilben | Wortstamm (Hervorgehoben) | Nachsilben */}
                  <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs sm:text-sm">
                    {/* Vorsilben */}
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-[10px] uppercase font-bold text-slate-500 mr-0.5">Vor:</span>
                      {item.vorsilben.map((v, vIdx) => (
                        <span
                          key={vIdx}
                          className={`px-1.5 py-0.5 rounded border text-xs font-semibold ${
                            isBwMode
                              ? 'border-gray-400 bg-white text-gray-800'
                              : 'border-sky-300 bg-sky-50 text-sky-900'
                          }`}
                        >
                          {v}-
                        </span>
                      ))}
                    </div>

                    <span className="text-slate-400 font-bold px-0.5">+</span>

                    {/* Wortstamm - Auffällig hervorgehoben (gelb / grauer Hintergrund) */}
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] uppercase font-bold text-slate-500 mr-0.5">Stamm:</span>
                      <span
                        className={`px-2.5 py-1 rounded border-2 text-sm font-extrabold tracking-wide uppercase ${
                          isBwMode
                            ? 'border-gray-800 bg-gray-200 text-black shadow-xs'
                            : 'border-amber-400 bg-amber-100 text-amber-950 shadow-xs'
                        }`}
                        title="Gemeinsamer Wortstamm"
                      >
                        -{item.wortstamm}-
                      </span>
                    </div>

                    <span className="text-slate-400 font-bold px-0.5">+</span>

                    {/* Nachsilben */}
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="text-[10px] uppercase font-bold text-slate-500 mr-0.5">Nach:</span>
                      {item.nachsilben.map((n, nIdx) => (
                        <span
                          key={nIdx}
                          className={`px-1.5 py-0.5 rounded border text-xs font-semibold ${
                            isBwMode
                              ? 'border-gray-400 bg-white text-gray-800'
                              : 'border-indigo-300 bg-indigo-50 text-indigo-900'
                          }`}
                        >
                          -{n}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Aufgabenzeilen: Baustein-Kombination + GrundschulLineatur 3 */}
                <div className="flex flex-col gap-3 mt-3">
                  {item.aufgabenWoerter.map((aufg, aIdx) => {
                    const vorgegeben = aufg.vorgegeben || (
                      aufg.praefix && aufg.suffix
                        ? `${aufg.praefix} + ${item.wortstamm} + ${aufg.suffix}`
                        : aufg.praefix
                        ? `${aufg.praefix} + ${item.wortstamm}`
                        : aufg.suffix
                        ? `${item.wortstamm} + ${aufg.suffix}`
                        : `${item.wortstamm}…`
                    )

                    return (
                      <div key={aIdx} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-xs text-slate-700">
                          <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-[11px] text-slate-700">
                            {vorgegeben}
                          </span>
                          {aufg.hinweis && (
                            <span className="text-[10px] italic text-slate-500">
                              ({aufg.hinweis})
                            </span>
                          )}
                        </div>

                        {/* Lineatur 3. Klasse */}
                        {useLineatur ? (
                          <div className="w-full">
                            <GrundschulLineatur
                              jahrgangsstufe={3}
                              isSolution={isSolution}
                              solutionText={aufg.loesung}
                              isBwMode={isBwMode}
                              showHouse={false}
                              height={22}
                            />
                          </div>
                        ) : (
                          <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1">
                            {isSolution && (
                              <span
                                className={`text-xs font-bold ${
                                  isBwMode ? 'text-black' : 'text-emerald-700'
                                }`}
                              >
                                {aufg.loesung}
                              </span>
                            )}
                          </div>
                        )}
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

export default WortstammBausteineSection
