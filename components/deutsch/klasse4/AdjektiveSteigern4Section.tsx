import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'
import { AdjektiveSteigernItemData } from '@/lib/generators/deutsch/deutschGenerator4Klasse'

export interface AdjektiveSteigern4SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

const DEFAULT_ITEMS: AdjektiveSteigernItemData[] = [
  {
    id: 'as4-def-1',
    positiv: 'schnell',
    komparativ: 'schneller',
    superlativ: 'am schnellsten',
    vorgegebeneStufe: 'positiv',
    typ: 'regelmaessig',
    beispielsatz: 'Der Gepard rennt schnell, der Falke schneller, aber der Wanderfalke fliegt am schnellsten.',
    anweisung: 'Steigere das Adjektiv in allen drei Stufen (Grundstufe, Höherstufe, Höchststufe):',
  },
  {
    id: 'as4-def-2',
    positiv: 'alt',
    komparativ: 'älter',
    superlativ: 'am ältesten',
    vorgegebeneStufe: 'komparativ',
    typ: 'umlaut',
    beispielsatz: 'Opa ist alt, Uroma ist älter, und die Schildkröte ist am ältesten.',
    anweisung: 'Achtung Umlaut! Ergänze die fehlenden Steigerungsstufen des Adjektivs:',
  },
  {
    id: 'as4-def-3',
    positiv: 'gut',
    komparativ: 'besser',
    superlativ: 'am besten',
    vorgegebeneStufe: 'superlativ',
    typ: 'unregelmaessig',
    beispielsatz: 'Anna schwimmt gut, Ben schwimmt besser, doch Tim schwimmt am besten.',
    anweisung: 'Unregelmäßige Steigerung: Finde die passenden Formen zum Adjektiv:',
  },
]

function parseAdjektiveSteigernItem(raw: unknown, index: number): AdjektiveSteigernItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `as4-${index + 1}`)

    const positiv =
      typeof obj.positiv === 'string' && obj.positiv.trim().length > 0
        ? obj.positiv.trim()
        : fallback.positiv

    const komparativ =
      typeof obj.komparativ === 'string' && obj.komparativ.trim().length > 0
        ? obj.komparativ.trim()
        : fallback.komparativ

    const superlativ =
      typeof obj.superlativ === 'string' && obj.superlativ.trim().length > 0
        ? obj.superlativ.trim()
        : fallback.superlativ

    const vorgegebeneStufe: 'positiv' | 'komparativ' | 'superlativ' =
      obj.vorgegebeneStufe === 'positiv' ||
      obj.vorgegebeneStufe === 'komparativ' ||
      obj.vorgegebeneStufe === 'superlativ'
        ? obj.vorgegebeneStufe
        : fallback.vorgegebeneStufe

    const typ: 'regelmaessig' | 'unregelmaessig' | 'umlaut' | 'el_er_ausfall' =
      obj.typ === 'regelmaessig' ||
      obj.typ === 'unregelmaessig' ||
      obj.typ === 'umlaut' ||
      obj.typ === 'el_er_ausfall'
        ? obj.typ
        : fallback.typ

    const beispielsatz =
      typeof obj.beispielsatz === 'string' ? obj.beispielsatz : fallback.beispielsatz

    const anweisung = typeof obj.anweisung === 'string' ? obj.anweisung : fallback.anweisung

    return {
      id,
      positiv,
      komparativ,
      superlativ,
      vorgegebeneStufe,
      typ,
      beispielsatz,
      anweisung,
    }
  }

  return {
    ...fallback,
    id: `as4-${index + 1}`,
  }
}

/**
 * AdjektiveSteigern4Section:
 * Typ: 'adjektive_steigern_4'
 * 4. Klasse LehrplanPLUS Bayern:
 * Dreistufige Steigerungs-Tabelle / Treppe (Positiv, Komparativ, Superlativ)
 * mit einer vorgegebenen Stufe und Lineatur 4 für die handschriftlichen Ergänzungen.
 */
export const AdjektiveSteigern4Section: React.FC<AdjektiveSteigern4SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseAdjektiveSteigernItem(it, idx))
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

          const isPositivVorgegeben = item.vorgegebeneStufe === 'positiv'
          const isKomparativVorgegeben = item.vorgegebeneStufe === 'komparativ'
          const isSuperlativVorgegeben = item.vorgegebeneStufe === 'superlativ'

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
                        text={item.anweisung || 'Ergänze die fehlenden Steigerungsstufen des Adjektivs:'}
                        silbenschriftAktiv={silbenschriftAktiv}
                        isBwMode={isBwMode}
                        size="sm"
                      />
                    </div>
                  </div>
                  {item.typ !== 'regelmaessig' && (
                    <span
                      className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                        item.typ === 'unregelmaessig'
                          ? isBwMode
                            ? 'border-gray-500 bg-gray-100 text-black'
                            : 'border-amber-300 bg-amber-50 text-amber-800'
                          : isBwMode
                          ? 'border-gray-500 bg-gray-100 text-black'
                          : 'border-sky-300 bg-sky-50 text-sky-800'
                      }`}
                    >
                      {item.typ === 'unregelmaessig' ? 'unregelmäßig' : item.typ === 'umlaut' ? 'mit Umlaut' : 'Besonderheit'}
                    </span>
                  )}
                </div>

                {/* Didaktische Steigerungs-Treppe (Positiv ➔ Komparativ ➔ Superlativ) */}
                <div className="my-2.5 flex flex-col gap-2">
                  <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-semibold text-slate-600">
                    <div className="flex flex-col items-center">
                      <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-700 w-full truncate border border-slate-200">
                        1. Positiv
                      </span>
                      <span className="text-[9px] text-slate-400 mt-0.5">(Grundstufe)</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span className="px-1.5 py-0.5 bg-slate-100 rounded text-slate-700 w-full truncate border border-slate-200">
                        2. Komparativ
                      </span>
                      <span className="text-[9px] text-slate-400 mt-0.5">(Höherstufe / -er)</span>
                    </div>
                    <div className="flex flex-col items-center">
                      <span
                        className={`px-1.5 py-0.5 rounded w-full truncate border ${
                          isBwMode
                            ? 'bg-gray-100 text-black border-gray-400 font-bold'
                            : 'bg-emerald-50 text-emerald-900 border-emerald-300 font-bold'
                        }`}
                      >
                        3. Superlativ
                      </span>
                      <span className="text-[9px] text-slate-400 mt-0.5">(Höchststufe)</span>
                    </div>
                  </div>

                  {/* 3 Stufen nebeneinander */}
                  <div className="grid grid-cols-3 gap-2 items-center">
                    {/* Stufe 1: Positiv */}
                    <div className="flex flex-col items-center">
                      {isPositivVorgegeben ? (
                        <div className="w-full h-8 flex items-center justify-center bg-slate-50 border border-slate-200 rounded text-xs font-bold text-slate-900 font-serif">
                          {item.positiv}
                        </div>
                      ) : useLineatur ? (
                        <div className="w-full">
                          <GrundschulLineatur
                            jahrgangsstufe={4}
                            height={24}
                            isSolution={isSolution}
                            solutionText={item.positiv}
                            isBwMode={isBwMode}
                            showHouse={false}
                          />
                        </div>
                      ) : (
                        <div className="w-full h-7 border-b border-dashed border-slate-400 flex items-end justify-center px-1">
                          {isSolution && (
                            <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                              {item.positiv}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Stufe 2: Komparativ */}
                    <div className="flex flex-col items-center">
                      {isKomparativVorgegeben ? (
                        <div className="w-full h-8 flex items-center justify-center bg-slate-50 border border-slate-200 rounded text-xs font-bold text-slate-900 font-serif">
                          {item.komparativ}
                        </div>
                      ) : useLineatur ? (
                        <div className="w-full">
                          <GrundschulLineatur
                            jahrgangsstufe={4}
                            height={24}
                            isSolution={isSolution}
                            solutionText={item.komparativ}
                            isBwMode={isBwMode}
                            showHouse={false}
                          />
                        </div>
                      ) : (
                        <div className="w-full h-7 border-b border-dashed border-slate-400 flex items-end justify-center px-1">
                          {isSolution && (
                            <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                              {item.komparativ}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Stufe 3: Superlativ */}
                    <div className="flex flex-col items-center">
                      {isSuperlativVorgegeben ? (
                        <div className="w-full h-8 flex items-center justify-center bg-slate-50 border border-slate-200 rounded text-xs font-bold text-slate-900 font-serif">
                          {item.superlativ}
                        </div>
                      ) : useLineatur ? (
                        <div className="w-full">
                          <GrundschulLineatur
                            jahrgangsstufe={4}
                            height={24}
                            isSolution={isSolution}
                            solutionText={item.superlativ}
                            isBwMode={isBwMode}
                            showHouse={false}
                          />
                        </div>
                      ) : (
                        <div className="w-full h-7 border-b border-dashed border-slate-400 flex items-end justify-center px-1">
                          {isSolution && (
                            <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                              {item.superlativ}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                {/* Beispielsatz zur Festigung */}
                {item.beispielsatz && (
                  <div className="mt-2.5 p-2 bg-slate-50/60 rounded text-xs text-slate-700 leading-relaxed italic border border-slate-200/80">
                    <span className="font-semibold text-slate-800 not-italic">Beispielsatz: </span>
                    „{item.beispielsatz}“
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

export default AdjektiveSteigern4Section
