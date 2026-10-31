import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'
import { SLauteItemData } from '@/lib/generators/deutsch/deutschGenerator4Klasse'
import { SLautTyp } from '@/lib/generators/deutsch/deutschWortliste4Klasse'

export interface SLaute4SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

const DEFAULT_ITEMS: SLauteItemData[] = [
  {
    id: 'sl4-def-1',
    wortMitLuecke: 'Schlo__',
    optionen: ['s', 'ss', 'ß'],
    loesung: 'ss',
    ganzesWort: 'Schloss',
    satzMitLuecke: 'Der alte Schlüssel passt in das schwere Schlo__.',
    ganzerSatz: 'Der alte Schlüssel passt in das schwere Schloss.',
    vokallaenge: 'kurz',
    begruendung: 'Kurzer Vokal (o kurz gesprochen) ➔ nach kurzem Vokal folgt „ss“.',
    verlaengerungsprobe: 'Schlösser (zwei Silben mit kurzem Vokal)',
    anweisung: 'Welcher s-Laut ist richtig? Kreise ein und begründe mit der Vokallänge:',
  },
  {
    id: 'sl4-def-2',
    wortMitLuecke: 'Fu__ball',
    optionen: ['s', 'ss', 'ß'],
    loesung: 'ß',
    ganzesWort: 'Fußball',
    satzMitLuecke: 'Auf dem Sportplatz spielen die Kinder Fu__ball.',
    ganzerSatz: 'Auf dem Sportplatz spielen die Kinder Fußball.',
    vokallaenge: 'lang',
    begruendung: 'Langer Vokal (u lang gesprochen) ➔ nach langem Vokal folgt „ß“.',
    verlaengerungsprobe: 'Füße (lang gezogenes u/ü)',
    anweisung: 'Prüfe die Vokallänge (kurz oder lang/Zwielaut) und setze s, ss oder ß ein:',
  },
  {
    id: 'sl4-def-3',
    wortMitLuecke: 'Gra__',
    optionen: ['s', 'ss', 'ß'],
    loesung: 's',
    ganzesWort: 'Gras',
    satzMitLuecke: 'Die Kühe fressen das saftige grüne Gra__.',
    ganzerSatz: 'Die Kühe fressen das saftige grüne Gras.',
    vokallaenge: 'lang',
    begruendung: 'Verlängerungsprobe: Grä-ser (stimmhaftes s in der 2. Silbe) ➔ einfaches „s“.',
    verlaengerungsprobe: 'Gräser (stimmhaftes weiches s)',
    anweisung: 'Finde den passenden s-Laut und schreibe das Wort auf die Lineatur:',
  },
]

function parseSLauteItem(raw: unknown, index: number): SLauteItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `sl4-${index + 1}`)

    const wortMitLuecke =
      typeof obj.wortMitLuecke === 'string' && obj.wortMitLuecke.trim().length > 0
        ? obj.wortMitLuecke.trim()
        : fallback.wortMitLuecke

    const optionen: SLautTyp[] =
      Array.isArray(obj.optionen) && obj.optionen.length > 0
        ? (obj.optionen as SLautTyp[])
        : ['s', 'ss', 'ß']

    const loesung: SLautTyp =
      obj.loesung === 's' || obj.loesung === 'ss' || obj.loesung === 'ß'
        ? obj.loesung
        : fallback.loesung

    const ganzesWort =
      typeof obj.ganzesWort === 'string' && obj.ganzesWort.trim().length > 0
        ? obj.ganzesWort.trim()
        : typeof obj.wort === 'string' && obj.wort.trim().length > 0
        ? obj.wort.trim()
        : fallback.ganzesWort

    const satzMitLuecke =
      typeof obj.satzMitLuecke === 'string' ? obj.satzMitLuecke : fallback.satzMitLuecke

    const ganzerSatz =
      typeof obj.ganzerSatz === 'string'
        ? obj.ganzerSatz
        : typeof obj.satz === 'string'
        ? obj.satz
        : fallback.ganzerSatz

    const vokallaenge: 'kurz' | 'lang' | 'diphthong' | 'konsonant' =
      obj.vokallaenge === 'kurz' || obj.vokallaenge === 'lang' || obj.vokallaenge === 'diphthong' || obj.vokallaenge === 'konsonant'
        ? obj.vokallaenge
        : fallback.vokallaenge

    const begruendung =
      typeof obj.begruendung === 'string' ? obj.begruendung : fallback.begruendung

    const verlaengerungsprobe =
      typeof obj.verlaengerungsprobe === 'string'
        ? obj.verlaengerungsprobe
        : typeof obj.verlaengerung === 'string'
        ? obj.verlaengerung
        : fallback.verlaengerungsprobe

    const anweisung = typeof obj.anweisung === 'string' ? obj.anweisung : fallback.anweisung

    return {
      id,
      wortMitLuecke,
      optionen,
      loesung,
      ganzesWort,
      satzMitLuecke,
      ganzerSatz,
      vokallaenge,
      begruendung,
      verlaengerungsprobe,
      anweisung,
    }
  }

  return {
    ...fallback,
    id: `sl4-${index + 1}`,
  }
}

/**
 * SLaute4Section:
 * Typ: 's_laute_4'
 * 4. Klasse LehrplanPLUS Bayern:
 * Differenzierung von s, ss und ß nach Vokallänge (kurz vs. lang/Zwielaut)
 * mit Kreisauswahl, Laut-Prüfung, Verlängerungsprobe und Lineatur 4.
 */
export const SLaute4Section: React.FC<SLaute4SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseSLauteItem(it, idx))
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

  const optionList: SLautTyp[] = ['s', 'ss', 'ß']

  return (
    <div className={`w-full py-2 ${className}`.trim()}>
      <div className={`grid ${gridColsClass}`}>
        {parsedItems.map((item, itemIdx) => {
          const letter = `${String.fromCharCode(97 + itemIdx)})`
          const isKurz = item.vokallaenge === 'kurz'
          const isLangOderDiphthong = item.vokallaenge === 'lang' || item.vokallaenge === 'diphthong'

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
                        text={item.anweisung || 'Entscheide zwischen s, ss und ß nach der Vokallänge:'}
                        silbenschriftAktiv={silbenschriftAktiv}
                        isBwMode={isBwMode}
                        size="sm"
                      />
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono hidden sm:inline-block">
                    s / ss / ß
                  </span>
                </div>

                {/* Großes Lückenwort & Satzkontext */}
                <div className="my-2 p-2 bg-slate-50/70 border border-slate-200 rounded flex flex-col gap-1.5">
                  <div className="flex items-baseline justify-between">
                    <span className="text-base sm:text-lg font-bold tracking-wide text-slate-900 font-serif">
                      {item.wortMitLuecke}
                    </span>
                    {/* Kreisauswahl ( s ) ( ss ) ( ß ) */}
                    <div className="flex items-center gap-2">
                      {optionList.map((opt) => {
                        const isMatch = item.loesung === opt
                        return (
                          <div
                            key={opt}
                            className={`w-7 h-7 sm:w-8 sm:h-8 rounded-full border-2 flex items-center justify-center text-xs sm:text-sm font-bold transition-all ${
                              isSolution && isMatch
                                ? isBwMode
                                  ? 'border-black bg-black text-white font-black ring-2 ring-gray-400'
                                  : 'border-emerald-600 bg-emerald-100 text-emerald-900 ring-2 ring-emerald-500 font-black'
                                : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'
                            }`}
                            title={`Laut: ${opt}`}
                          >
                            {opt}
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  {item.satzMitLuecke && (
                    <div className="text-xs text-slate-600 italic border-t border-slate-200/80 pt-1 mt-0.5">
                      Satz: „{item.satzMitLuecke}“
                    </div>
                  )}
                </div>

                {/* Laut-Prüfung & Verlängerungsprobe */}
                <div className="mt-2.5 p-2 bg-slate-50/50 border border-slate-200/80 rounded flex flex-col gap-1.5 text-xs">
                  <div className="font-semibold text-slate-700 flex items-center justify-between text-[11px]">
                    <span>1. Selbstlaut (Vokal) davor prüfen:</span>
                    <span className="text-slate-400 font-normal">kurz vs. lang</span>
                  </div>

                  <div className="flex items-center gap-4">
                    <div
                      className={`inline-flex items-center gap-1.5 ${
                        isSolution && isKurz
                          ? isBwMode
                            ? 'font-bold text-black'
                            : 'font-bold text-emerald-800'
                          : 'text-slate-600'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-xs text-[9px] ${
                          isSolution && isKurz
                            ? isBwMode
                              ? 'border-black bg-black text-white'
                              : 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-400 bg-white'
                        }`}
                      >
                        {isSolution && isKurz ? '✓' : ''}
                      </span>
                      <span>kurzer Vokal (➔ ss)</span>
                    </div>

                    <div
                      className={`inline-flex items-center gap-1.5 ${
                        isSolution && isLangOderDiphthong
                          ? isBwMode
                            ? 'font-bold text-black'
                            : 'font-bold text-emerald-800'
                          : 'text-slate-600'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-xs text-[9px] ${
                          isSolution && isLangOderDiphthong
                            ? isBwMode
                              ? 'border-black bg-black text-white'
                              : 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-400 bg-white'
                        }`}
                      >
                        {isSolution && isLangOderDiphthong ? '✓' : ''}
                      </span>
                      <span>langer Vokal / Zwielaut (➔ ß / s)</span>
                    </div>
                  </div>

                  {/* Verlängerungsprobe */}
                  <div className="mt-1 pt-1 border-t border-slate-200 flex items-center gap-1.5 text-[11px] text-slate-600">
                    <span className="font-semibold text-slate-700">Verlängerungsprobe:</span>
                    {isSolution && item.verlaengerungsprobe ? (
                      <span className={`font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                        {item.verlaengerungsprobe}
                      </span>
                    ) : (
                      <span className="text-slate-400">____________________</span>
                    )}
                  </div>

                  {isSolution && item.begruendung && (
                    <div
                      className={`mt-1 pt-1 border-t text-[11px] ${
                        isBwMode ? 'text-black font-medium' : 'text-emerald-900 font-medium'
                      }`}
                    >
                      <span className="font-bold">Regel: </span>
                      {item.begruendung}
                    </div>
                  )}
                </div>

                {/* Lineatur 4 für das vollständige Wort */}
                <div className="mt-3 flex flex-col gap-1">
                  <div className="text-[11px] font-semibold text-slate-500">
                    Schreibe das richtige Wort auf:
                  </div>
                  {useLineatur ? (
                    <div className="w-full mt-0.5">
                      <GrundschulLineatur
                        jahrgangsstufe={4}
                        height={24}
                        isSolution={isSolution}
                        solutionText={item.ganzesWort}
                        isBwMode={isBwMode}
                        showHouse={false}
                      />
                    </div>
                  ) : (
                    <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1 mt-0.5">
                      {isSolution && (
                        <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                          {item.ganzesWort}
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default SLaute4Section
