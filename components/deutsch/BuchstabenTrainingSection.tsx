import React from 'react'
import { BuchstabenTrainingItemData } from '@/lib/generators/deutsch/deutschGenerator1Klasse'
import { GrundschulLineatur } from './GrundschulLineatur'
import { DeutschIcon } from './DeutschIcons'

export interface BuchstabenTrainingSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseBuchstabenItem(raw: unknown, index: number): BuchstabenTrainingItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const buchstabeGross = typeof obj.buchstabeGross === 'string' ? obj.buchstabeGross : 'A'
    const buchstabeKlein = typeof obj.buchstabeKlein === 'string' ? obj.buchstabeKlein : 'a'
    const anzeige = typeof obj.anzeige === 'string' ? obj.anzeige : `${buchstabeGross} ${buchstabeKlein}`
    const spurenText = typeof obj.spurenText === 'string' ? obj.spurenText : `${buchstabeGross} ${buchstabeKlein} ${buchstabeGross} ${buchstabeKlein}`
    const woerterReihe = Array.isArray(obj.woerterReihe) && obj.woerterReihe.length > 0
      ? (obj.woerterReihe as string[])
      : ['Affe', 'Auto', 'Maus']
    const zielBuchstaben = Array.isArray(obj.zielBuchstaben) && obj.zielBuchstaben.length > 0
      ? (obj.zielBuchstaben as string[])
      : [buchstabeGross, buchstabeKlein]
    const vorkommenCount = typeof obj.vorkommenCount === 'number' ? obj.vorkommenCount : 5
    const iconKey = typeof obj.iconKey === 'string' ? obj.iconKey : 'apple'
    const tipp = typeof obj.tipp === 'string' ? obj.tipp : 'Spure nach und kreise ein!'

    return {
      id: String(obj.id || `buchstabe-${index + 1}`),
      buchstabeGross,
      buchstabeKlein,
      anzeige,
      spurenText,
      woerterReihe,
      zielBuchstaben,
      vorkommenCount,
      iconKey,
      tipp,
    }
  }

  return {
    id: `buchstabe-${index + 1}`,
    buchstabeGross: 'A',
    buchstabeKlein: 'a',
    anzeige: 'A a',
    spurenText: 'A a A a',
    woerterReihe: ['Affe', 'Auto', 'Maus', 'Ball'],
    zielBuchstaben: ['A', 'a'],
    vorkommenCount: 5,
    iconKey: 'apple',
    tipp: 'Spure nach und kreise ein!',
  }
}

/**
 * BuchstabenTrainingSection:
 * Druckfertiges, kompaktes Schulbuch-Layout für 'Buchstaben nachspuren & erkennen'.
 * Nummerierung mit a), b), Zielbuchstabe in Lineatur zum Nachspuren (ohne overflow-x-auto)
 * und Wortreihe zum Einkreisen.
 */
export const BuchstabenTrainingSection: React.FC<BuchstabenTrainingSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  className = '',
}) => {
  const parsedItems = items.map((raw, idx) => parseBuchstabenItem(raw, idx))
  if (parsedItems.length === 0) return null

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-w-4xl mx-auto w-full">
        {parsedItems.map((item, idx) => {
          const letter = `${String.fromCharCode(97 + idx)})`

          return (
            <div
              key={item.id || idx}
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid flex flex-col justify-between select-none"
            >
              {/* Header: Buchstabe a), b) + Zielbuchstabe + Icon */}
              <div className="flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-slate-800 text-sm">
                    {letter}
                  </span>
                  <span className="font-bold text-base text-slate-900 font-sans tracking-wide">
                    {item.anzeige}
                  </span>
                </div>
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

              {/* Zielbuchstabe in Lineatur zum Nachspuren (Höhe 38px) */}
              <div className="my-1">
                <div className="text-[10px] font-medium text-slate-500 mb-0.5">
                  Spure sauber nach:
                </div>
                <GrundschulLineatur
                  height={38}
                  vorlageText={item.spurenText}
                  solutionText={item.spurenText}
                  isSolution={isSolution}
                  showHouse={true}
                  isBwMode={isBwMode}
                />
              </div>

              {/* Wortreihe: Zielbuchstaben einkreisen */}
              <div className="mt-1.5 pt-1 border-t border-slate-100">
                <div className="flex items-center justify-between text-[11px] font-medium text-slate-500 mb-1.5">
                  <span>
                    Kreise alle &bdquo;{item.buchstabeGross}&ldquo; und &bdquo;{item.buchstabeKlein}&ldquo; ein:
                  </span>
                  {isSolution ? (
                    <span className="font-bold text-emerald-700">
                      {item.vorkommenCount}× gefunden ✓
                    </span>
                  ) : null}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {item.woerterReihe.map((word, wIdx) => {
                    const chars = word.split('')
                    return (
                      <span
                        key={wIdx}
                        className="px-2 py-1 rounded border border-slate-200 bg-slate-50/70 text-xs font-mono font-bold tracking-wide text-slate-800"
                      >
                        {chars.map((char, cIdx) => {
                          const isMatch = item.zielBuchstaben.includes(char)
                          if (isSolution && isMatch) {
                            return (
                              <span
                                key={cIdx}
                                className={`inline-block rounded-full px-0.5 font-black ${
                                  isBwMode
                                    ? 'bg-black text-white'
                                    : 'bg-emerald-600 text-white'
                                }`}
                              >
                                {char}
                              </span>
                            )
                          }
                          return (
                            <span key={cIdx}>
                              {char}
                            </span>
                          )
                        })}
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

export default BuchstabenTrainingSection
