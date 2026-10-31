import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'

export interface DehnungSchaerfung3SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

export type VokalLaenge = 'kurz' | 'lang'

export interface DehnungSchaerfungItemData {
  id: string
  lueckenWort: string
  optionen: string[]
  richtigeOption: string
  vokalLaenge: VokalLaenge
  ganzesWort: string
  tipp?: string
  anweisung?: string
}

const DEFAULT_ITEMS: DehnungSchaerfungItemData[] = [
  {
    id: 'ds-1',
    lueckenWort: 'T___r',
    optionen: ['ie', 'i'],
    richtigeOption: 'ie',
    vokalLaenge: 'lang',
    ganzesWort: 'Tier',
    anweisung: 'Kreise den richtigen Baustein ein und prüfe den Selbstlaut:',
  },
  {
    id: 'ds-2',
    lueckenWort: 'Ka___e',
    optionen: ['tz', 'z'],
    richtigeOption: 'tz',
    vokalLaenge: 'kurz',
    ganzesWort: 'Katze',
    anweisung: 'Kreise den richtigen Baustein ein und prüfe den Selbstlaut:',
  },
  {
    id: 'ds-3',
    lueckenWort: 'Z___n',
    optionen: ['ah', 'a'],
    richtigeOption: 'ah',
    vokalLaenge: 'lang',
    ganzesWort: 'Zahn',
    anweisung: 'Dehnungs-h oder kein h? Kreise ein:',
  },
  {
    id: 'ds-4',
    lueckenWort: 'Ba___',
    optionen: ['ll', 'l'],
    richtigeOption: 'll',
    vokalLaenge: 'kurz',
    ganzesWort: 'Ball',
    anweisung: 'Doppelter Mitlaut oder einfacher? Kreise ein:',
  },
  {
    id: 'ds-5',
    lueckenWort: 'Sä___e',
    optionen: ['ck', 'k'],
    richtigeOption: 'ck',
    vokalLaenge: 'kurz',
    ganzesWort: 'Säcke',
    anweisung: 'ck oder k? Kreise ein und prüfe:',
  },
  {
    id: 'ds-6',
    lueckenWort: 'B___t',
    optionen: ['oo', 'o'],
    richtigeOption: 'oo',
    vokalLaenge: 'lang',
    ganzesWort: 'Boot',
    anweisung: 'Doppelter Selbstlaut? Kreise ein:',
  },
]

function parseVokalLaenge(raw: unknown): VokalLaenge {
  if (typeof raw === 'string') {
    const s = raw.toLowerCase().trim()
    if (s.includes('kurz') || s.includes('schärfung') || s.includes('schaerfung')) return 'kurz'
    if (s.includes('lang') || s.includes('dehnung')) return 'lang'
  }
  return 'lang'
}

function parseDehnungItem(raw: unknown, index: number): DehnungSchaerfungItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `ds-${index + 1}`)

    const lueckenWort = typeof obj.lueckenWort === 'string' && obj.lueckenWort.trim().length > 0
      ? obj.lueckenWort.trim()
      : typeof obj.wort === 'string' && obj.wort.trim().length > 0
      ? obj.wort.trim()
      : fallback.lueckenWort

    let optionen: string[] = fallback.optionen
    if (Array.isArray(obj.optionen) && obj.optionen.length > 0) {
      optionen = obj.optionen.map(o => String(o).trim()).filter(Boolean)
    } else if (Array.isArray(obj.choices) && obj.choices.length > 0) {
      optionen = obj.choices.map(o => String(o).trim()).filter(Boolean)
    }

    const richtigeOption = typeof obj.richtigeOption === 'string' && obj.richtigeOption.trim().length > 0
      ? obj.richtigeOption.trim()
      : typeof obj.loesung === 'string' && obj.loesung.trim().length > 0
      ? obj.loesung.trim()
      : typeof obj.correct === 'string' && obj.correct.trim().length > 0
      ? obj.correct.trim()
      : fallback.richtigeOption

    const vokalLaenge = parseVokalLaenge(obj.vokalLaenge ?? obj.laenge ?? obj.typ ?? fallback.vokalLaenge)

    const ganzesWort = typeof obj.ganzesWort === 'string' && obj.ganzesWort.trim().length > 0
      ? obj.ganzesWort.trim()
      : typeof obj.vollstaendigesWort === 'string' && obj.vollstaendigesWort.trim().length > 0
      ? obj.vollstaendigesWort.trim()
      : fallback.ganzesWort

    const tipp = typeof obj.tipp === 'string' ? obj.tipp : fallback.tipp
    const anweisung = typeof obj.anweisung === 'string' ? obj.anweisung : fallback.anweisung

    return {
      id,
      lueckenWort,
      optionen,
      richtigeOption,
      vokalLaenge,
      ganzesWort,
      tipp,
      anweisung,
    }
  }

  return {
    ...fallback,
    id: `ds-${index + 1}`,
  }
}

/**
 * DehnungSchaerfung3Section:
 * Typ: 'dehnung_schaerfung_3'
 * 3. Klasse LehrplanPLUS Bayern.
 * Lückenwörter mit ie/i, Dehnungs-h, Doppelvokalen, ck/k, tz/z, Doppelkonsonanten.
 * 1. Auswahl als runde Kapseln (Pills) zum Einkreisen (ohne Text-Klammern).
 * 2. Regelüberprüfung: Selbstlaut kurz (Schärfung) oder lang (Dehnung)?
 * 3. Vollständiges Wort auf GrundschulLineatur 3 aufschreiben.
 */
export const DehnungSchaerfung3Section: React.FC<DehnungSchaerfung3SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseDehnungItem(it, idx))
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
          const isKurz = item.vokalLaenge === 'kurz'
          const isLang = item.vokalLaenge === 'lang'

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
                      text={item.anweisung || 'Prüfe Dehnung oder Schärfung:'}
                      silbenschriftAktiv={silbenschriftAktiv}
                      isBwMode={isBwMode}
                      size="sm"
                    />
                  </div>
                </div>

                {/* Großes Lückenwort + Auswahl-Kapseln */}
                <div className="my-2 p-3 bg-slate-50/70 border border-slate-200 rounded-md flex flex-col sm:flex-row items-center justify-between gap-3">
                  {/* Lückenwort */}
                  <div className="text-base sm:text-lg font-bold tracking-wider text-slate-900 font-mono">
                    {item.lueckenWort}
                  </div>

                  {/* Runde Kapseln (Pills) zum Einkreisen */}
                  <div className="flex items-center gap-2">
                    {item.optionen.map((opt, oIdx) => {
                      const isCorrect = opt.trim().toLowerCase() === item.richtigeOption.trim().toLowerCase()

                      return (
                        <div
                          key={oIdx}
                          className={`inline-flex items-center justify-center min-w-[34px] px-2.5 py-1 rounded-full text-xs transition-all ${
                            isSolution && isCorrect
                              ? isBwMode
                                ? 'border-2 border-gray-900 bg-gray-200 text-black font-extrabold ring-1 ring-black'
                                : 'border-2 border-emerald-600 bg-emerald-100 text-emerald-950 font-extrabold ring-2 ring-emerald-300'
                              : isSolution
                              ? 'border border-slate-200 bg-white text-slate-300 opacity-40'
                              : 'border border-slate-400 bg-white text-slate-800 font-semibold hover:border-slate-600'
                          }`}
                          title={`Auswahl: ${opt}`}
                        >
                          {opt}
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Regelüberprüfung: Selbstlaut kurz oder lang? */}
                <div className="mt-2.5 p-2 bg-white rounded border border-slate-100">
                  <span className="block text-[11px] font-semibold text-slate-600 mb-1">
                    Selbstlaut kurz oder lang?
                  </span>
                  <div className="flex items-center gap-4 text-xs select-none">
                    {/* Kurz / Schärfung */}
                    <div
                      className={`flex items-center gap-1.5 py-0.5 ${
                        isSolution && isKurz
                          ? isBwMode
                            ? 'font-black text-black'
                            : 'font-black text-emerald-900'
                          : isSolution
                          ? 'opacity-40 text-slate-400'
                          : 'text-slate-700'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-xs text-[9px] leading-none font-black flex-shrink-0 ${
                          isSolution && isKurz
                            ? isBwMode
                              ? 'border-gray-900 bg-gray-900 text-white'
                              : 'border-emerald-700 bg-emerald-600 text-white'
                            : 'border-slate-400 bg-white text-transparent'
                        }`}
                      >
                        {isSolution && isKurz ? '✕' : ''}
                      </span>
                      <span>kurz <span className="text-[10px] text-slate-500">(Schärfung)</span></span>
                    </div>

                    {/* Lang / Dehnung */}
                    <div
                      className={`flex items-center gap-1.5 py-0.5 ${
                        isSolution && isLang
                          ? isBwMode
                            ? 'font-black text-black'
                            : 'font-black text-emerald-900'
                          : isSolution
                          ? 'opacity-40 text-slate-400'
                          : 'text-slate-700'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-xs text-[9px] leading-none font-black flex-shrink-0 ${
                          isSolution && isLang
                            ? isBwMode
                              ? 'border-gray-900 bg-gray-900 text-white'
                              : 'border-emerald-700 bg-emerald-600 text-white'
                            : 'border-slate-400 bg-white text-transparent'
                        }`}
                      >
                        {isSolution && isLang ? '✕' : ''}
                      </span>
                      <span>lang <span className="text-[10px] text-slate-500">(Dehnung)</span></span>
                    </div>
                  </div>
                </div>

                {/* Aufschreiben des ganzen Wortes auf Lineatur 3 */}
                <div className="mt-3 flex flex-col gap-1">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Schreibe das ganze Wort auf:
                  </span>
                  {useLineatur ? (
                    <GrundschulLineatur
                      jahrgangsstufe={3}
                      isSolution={isSolution}
                      solutionText={item.ganzesWort}
                      isBwMode={isBwMode}
                      showHouse={false}
                      height={22}
                    />
                  ) : (
                    <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1">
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

export default DehnungSchaerfung3Section
