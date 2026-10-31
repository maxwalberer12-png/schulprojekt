import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'

export interface SubjektPraedikatSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

export interface SubjektPraedikatItemData {
  id: string
  satz: string
  subjekt: string
  praedikat: string
  anweisung?: string
}

const DEFAULT_ITEMS: SubjektPraedikatItemData[] = [
  {
    id: 'sp-1',
    satz: 'Die fröhlichen Kinder singen ein schönes Lied.',
    subjekt: 'Die fröhlichen Kinder',
    praedikat: 'singen',
    anweisung: 'Bestimme Subjekt und Prädikat im Satz:',
  },
  {
    id: 'sp-2',
    satz: 'Der fleißige Biber baut eine feste Burg.',
    subjekt: 'Der fleißige Biber',
    praedikat: 'baut',
    anweisung: 'Bestimme Subjekt und Prädikat im Satz:',
  },
  {
    id: 'sp-3',
    satz: 'Am Nachmittag backt Oma einen leckeren Apfelkuchen.',
    subjekt: 'Oma',
    praedikat: 'backt',
    anweisung: 'Finde Subjekt und Prädikat im Satz:',
  },
  {
    id: 'sp-4',
    satz: 'Im kalten Winter schlafen viele Tiere fest.',
    subjekt: 'viele Tiere',
    praedikat: 'schlafen',
    anweisung: 'Finde Subjekt und Prädikat im Satz:',
  },
]

function parseSubjektPraedikatItem(raw: unknown, index: number): SubjektPraedikatItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `sp-${index + 1}`)

    const satz = typeof obj.satz === 'string' && obj.satz.trim().length > 0
      ? obj.satz.trim()
      : typeof obj.sentence === 'string' && obj.sentence.trim().length > 0
      ? obj.sentence.trim()
      : fallback.satz

    const subjekt = typeof obj.subjekt === 'string' && obj.subjekt.trim().length > 0
      ? obj.subjekt.trim()
      : typeof obj.subject === 'string' && obj.subject.trim().length > 0
      ? obj.subject.trim()
      : fallback.subjekt

    const praedikat = typeof obj.praedikat === 'string' && obj.praedikat.trim().length > 0
      ? obj.praedikat.trim()
      : typeof obj.verb === 'string' && obj.verb.trim().length > 0
      ? obj.verb.trim()
      : fallback.praedikat

    const anweisung = typeof obj.anweisung === 'string'
      ? obj.anweisung
      : fallback.anweisung

    return {
      id,
      satz,
      subjekt,
      praedikat,
      anweisung,
    }
  }

  return {
    ...fallback,
    id: `sp-${index + 1}`,
  }
}

/**
 * Hebt im Lösungsmodus Subjekt (blau/einfach unterstrichen)
 * und Prädikat (rot/doppelt unterstrichen) im Satz hervor.
 */
function renderSatzWithHighlights(
  satz: string,
  subjekt: string,
  praedikat: string,
  isSolution: boolean,
  isBwMode: boolean
): React.ReactNode {
  if (!isSolution) {
    return <span className="font-normal text-slate-900">{satz}</span>
  }

  // Positionen finden
  const subIdx = satz.indexOf(subjekt)
  const praedIdx = satz.indexOf(praedikat)

  // Falls eines nicht auffindbar ist:
  if (subIdx === -1 || praedIdx === -1) {
    return <span className="font-medium text-slate-900">{satz}</span>
  }

  // Prüfen wer zuerst kommt
  const firstIsSub = subIdx < praedIdx
  const first = firstIsSub ? { text: subjekt, type: 'subjekt', start: subIdx, end: subIdx + subjekt.length } : { text: praedikat, type: 'praedikat', start: praedIdx, end: praedIdx + praedikat.length }
  const second = firstIsSub ? { text: praedikat, type: 'praedikat', start: praedIdx, end: praedIdx + praedikat.length } : { text: subjekt, type: 'subjekt', start: subIdx, end: subIdx + subjekt.length }

  const partBefore = satz.slice(0, first.start)
  const partBetween = satz.slice(first.end, second.start)
  const partAfter = satz.slice(second.end)

  const renderBadge = (type: 'subjekt' | 'praedikat', text: string) => {
    if (type === 'subjekt') {
      return (
        <span
          className={`relative inline-block font-bold ${
            isBwMode
              ? 'underline decoration-2 text-black decoration-gray-900'
              : 'underline decoration-2 text-sky-900 decoration-sky-600 bg-sky-50 px-1 rounded'
          }`}
          title="Subjekt (Wer oder was?)"
        >
          {text}
          <span
            className={`hidden print:inline-block ml-0.5 text-[9px] font-normal uppercase ${
              isBwMode ? 'text-gray-700' : 'text-sky-700'
            }`}
          >
            [S]
          </span>
        </span>
      )
    }
    return (
      <span
        className={`relative inline-block font-bold ${
          isBwMode
            ? 'underline decoration-double decoration-2 text-black decoration-gray-900'
            : 'underline decoration-2 text-rose-900 decoration-rose-600 bg-rose-50 px-1 rounded'
        }`}
        title="Prädikat (Was tut die Person?)"
      >
        {text}
        <span
          className={`hidden print:inline-block ml-0.5 text-[9px] font-normal uppercase ${
            isBwMode ? 'text-gray-700' : 'text-rose-700'
          }`}
        >
          [P]
        </span>
      </span>
    )
  }

  return (
    <span className="leading-relaxed">
      {partBefore}
      {renderBadge(first.type as 'subjekt' | 'praedikat', first.text)}
      {partBetween}
      {renderBadge(second.type as 'subjekt' | 'praedikat', second.text)}
      {partAfter}
    </span>
  )
}

/**
 * SubjektPraedikatSection:
 * Typ: 'subjekt_praedikat'
 * 3. Klasse LehrplanPLUS Bayern.
 * Ganzer Satz mit gezieltem Heraussuchen von:
 * 1. Subjekt (Wer oder was?)
 * 2. Prädikat (Was tut die Person / was geschieht?)
 * Beides wird auf Lineatur 3 eingetragen.
 * Im Lösungsmodus: Subjekt blau und Prädikat rot unterstrichen im Satz
 * und Lösungen sauber in Grün auf der Lineatur.
 */
export const SubjektPraedikatSection: React.FC<SubjektPraedikatSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseSubjektPraedikatItem(it, idx))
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
                      text={item.anweisung || 'Bestimme Subjekt und Prädikat:'}
                      silbenschriftAktiv={silbenschriftAktiv}
                      isBwMode={isBwMode}
                      size="sm"
                    />
                  </div>
                </div>

                {/* Satz mit Hervorhebung im Lösungsmodus */}
                <div className="my-2 p-2.5 bg-slate-50/70 border border-slate-200/80 rounded text-sm text-slate-900 leading-relaxed">
                  {renderSatzWithHighlights(
                    item.satz,
                    item.subjekt,
                    item.praedikat,
                    isSolution,
                    isBwMode
                  )}
                </div>

                {/* Didaktische Zeilen mit Lineatur 3 */}
                <div className="mt-3 flex flex-col gap-2.5">
                  {/* 1. Zeile: Subjekt */}
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            isBwMode ? 'bg-gray-800' : 'bg-sky-500'
                          }`}
                        />
                        <span>Subjekt</span>
                        <span className="text-[11px] font-normal text-slate-500">
                          (Wer oder was?)
                        </span>
                      </div>
                    </div>
                    {useLineatur ? (
                      <GrundschulLineatur
                        jahrgangsstufe={3}
                        isSolution={isSolution}
                        solutionText={item.subjekt}
                        isBwMode={isBwMode}
                        showHouse={false}
                        height={22}
                      />
                    ) : (
                      <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1">
                        {isSolution && (
                          <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                            {item.subjekt}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 2. Zeile: Prädikat */}
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`w-2.5 h-2.5 rounded-full ${
                            isBwMode ? 'bg-gray-900 ring-1 ring-black' : 'bg-rose-500'
                          }`}
                        />
                        <span>Prädikat</span>
                        <span className="text-[11px] font-normal text-slate-500">
                          (Was tut jemand? / Was geschieht?)
                        </span>
                      </div>
                    </div>
                    {useLineatur ? (
                      <GrundschulLineatur
                        jahrgangsstufe={3}
                        isSolution={isSolution}
                        solutionText={item.praedikat}
                        isBwMode={isBwMode}
                        showHouse={false}
                        height={22}
                      />
                    ) : (
                      <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1">
                        {isSolution && (
                          <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                            {item.praedikat}
                          </span>
                        )}
                      </div>
                    )}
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

export default SubjektPraedikatSection
