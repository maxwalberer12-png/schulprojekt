import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'
import {
  Lesetext4ItemData,
  Lesetext4FrageData,
} from '@/lib/generators/deutsch/deutschGenerator4Klasse'

export interface Lesetext4KlasseSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

const DEFAULT_ITEMS: Lesetext4ItemData[] = [
  {
    id: 'lt4-def-1',
    titel: 'Die Honigbiene im Bienenstock',
    thema: 'Natur und Tierwelt (Klasse 4)',
    text: 'In einem einzigen Bienenstock leben während des Sommers bis zu fünfzigtausend Bienen in einem perfekt organisierten Volk zusammen. Jede Biene erfüllt von Geburt an eine ganz bestimmte Aufgabe. Die einzige Bienenkönigin legt täglich über tausend Eier, um den Fortbestand des gesamten Volkes zu sichern. Junge Arbeitsbienen putzen zuerst die sechseckigen Waben und füttern die geschlüpften Larven mit nahrhaftem Gelee. Später bauen sie mit eigens erzeugtem Wachs neue Zellen und bewachen als mutige Wächterinnen das Flugloch. Erst in der zweiten Lebenshälfte fliegen die Arbeiterinnen als Sammelbienen aus, um Nektar und Blütenstaub einzutragen. Bei der Rückkehr teilen sie den anderen Bienen durch den kunstvollen Schwänzeltanz die exakte Richtung und Entfernung der Futterquelle mit. Durch ihre unermüdliche Bestäubungsleistung sichern die Honigbienen das Überleben zahlloser Pflanzen und sichern damit unsere Ernten.',
    saetze: [
      'In einem einzigen Bienenstock leben während des Sommers bis zu fünfzigtausend Bienen in einem perfekt organisierten Volk zusammen.',
      'Jede Biene erfüllt von Geburt an eine ganz bestimmte Aufgabe.',
      'Die einzige Bienenkönigin legt täglich über tausend Eier, um den Fortbestand des gesamten Volkes zu sichern.',
      'Junge Arbeitsbienen putzen zuerst die sechseckigen Waben und füttern die geschlüpften Larven mit nahrhaftem Gelee.',
      'Später bauen sie mit eigens erzeugtem Wachs neue Zellen und bewachen als mutige Wächterinnen das Flugloch.',
      'Erst in der zweiten Lebenshälfte fliegen die Arbeiterinnen als Sammelbienen aus, um Nektar und Blütenstaub einzutragen.',
      'Bei der Rückkehr teilen sie den anderen Bienen durch den kunstvollen Schwänzeltanz die exakte Richtung und Entfernung der Futterquelle mit.',
      'Durch ihre unermüdliche Bestäubungsleistung sichern die Honigbienen das Überleben zahlloser Pflanzen und sichern damit unsere Ernten.',
    ],
    fragen: [
      {
        id: 'lt4-def-1-f1',
        frage: 'Welche zentrale Aufgabe hat die Bienenkönigin im Bienenstock?',
        optionen: [
          'Sie baut neue Waben aus Wachs und reinigt den Stock.',
          'Sie legt täglich über tausend Eier für den Fortbestand des Volkes.',
          'Sie bewacht das Flugloch vor feindlichen Wespen.',
          'Sie fliegt aus und sammelt Nektar auf den bunten Blumenwiesen.',
        ],
        richtigeOptionIndex: 1,
        loesung: 'Die Bienenkönigin legt täglich über tausend Eier, um den Fortbestand des Volkes zu sichern.',
        zeilenHinweis: 'Zeile 5',
      },
      {
        id: 'lt4-def-1-f2',
        frage: 'Wie verständigen sich die Sammelbienen über den Ort einer Futterquelle?',
        optionen: [
          'Sie summen in verschiedenen Tonhöhen.',
          'Sie führen einen kunstvollen Schwänzeltanz auf.',
          'Sie hinterlassen eine Duftspur in der Luft.',
          'Sie tippen sich mit den Fühlern an.',
        ],
        richtigeOptionIndex: 1,
        loesung: 'Die Bienen teilen Richtung und Entfernung der Futterquelle durch den kunstvollen Schwänzeltanz mit.',
        zeilenHinweis: 'Zeile 10',
      },
      {
        id: 'lt4-def-1-f3',
        frage: 'Warum sind Honigbienen für die Natur und die Menschen so unersetzlich wichtig?',
        optionen: [
          'Weil sie gefährliche Schädlinge im Garten fressen.',
          'Weil sie die Erde im Garten fruchtbar machen.',
          'Weil sie durch das Bestäuben der Pflanzen unsere Ernten sichern.',
          'Weil sie Wachs für Kerzen herstellen.',
        ],
        richtigeOptionIndex: 2,
        loesung: 'Durch ihre Bestäubung sichern sie das Überleben zahlloser Pflanzen und unsere Ernten.',
        zeilenHinweis: 'Zeile 13',
      },
    ],
    anweisung: 'Lies den Sachtext aufmerksam durch und beantworte die Fragen im ganzen Satz:',
  },
]

function parseLesetext4Item(raw: unknown, index: number): Lesetext4ItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `lt4-${index + 1}`)

    const titel =
      typeof obj.titel === 'string' && obj.titel.trim().length > 0
        ? obj.titel.trim()
        : typeof obj.title === 'string' && obj.title.trim().length > 0
        ? obj.title.trim()
        : fallback.titel

    const thema = typeof obj.thema === 'string' ? obj.thema : fallback.thema

    const text =
      typeof obj.text === 'string' && obj.text.trim().length > 0
        ? obj.text.trim()
        : fallback.text

    let saetze: string[] = fallback.saetze
    if (Array.isArray(obj.saetze) && obj.saetze.length > 0) {
      saetze = obj.saetze.map((s) => String(s).trim()).filter(Boolean)
    }

    let fragen: Lesetext4FrageData[] = fallback.fragen
    if (Array.isArray(obj.fragen) && obj.fragen.length > 0) {
      fragen = obj.fragen
        .filter((f): f is Record<string, unknown> => typeof f === 'object' && f !== null)
        .map((f, fIdx) => ({
          id: String(f.id || `f-${fIdx + 1}`),
          frage: String(f.frage || f.question || `Frage ${fIdx + 1}`),
          optionen: Array.isArray(f.optionen)
            ? (f.optionen as string[]).map((o) => String(o).trim())
            : [],
          richtigeOptionIndex:
            typeof f.richtigeOptionIndex === 'number' ? f.richtigeOptionIndex : 0,
          loesung: String(f.loesung || f.musterantwort || f.answer || ''),
          zeilenHinweis: typeof f.zeilenHinweis === 'string' ? f.zeilenHinweis : undefined,
        }))
    }

    const anweisung = typeof obj.anweisung === 'string' ? obj.anweisung : fallback.anweisung

    return {
      id,
      titel,
      thema,
      text,
      saetze,
      fragen,
      anweisung,
    }
  }

  return {
    ...fallback,
    id: `lt4-${index + 1}`,
  }
}

/**
 * Teilt Fließtext in ca. 60–70 Zeichen lange Zeilen auf, um authentische Zeilennummern (alle 5 Zeilen)
 * im Schulbuchstil am linken Rand darstellen zu können.
 */
function splitIntoBookLines(text: string, maxCharsPerLine = 68): string[] {
  const words = text.split(/\s+/)
  const lines: string[] = []
  let currentLine = ''

  for (const word of words) {
    if (!word) continue
    if ((currentLine + ' ' + word).trim().length <= maxCharsPerLine) {
      currentLine = (currentLine + ' ' + word).trim()
    } else {
      if (currentLine) lines.push(currentLine)
      currentLine = word
    }
  }
  if (currentLine) lines.push(currentLine)
  return lines
}

/**
 * Lesetext4KlasseSection:
 * Typ: 'lesetext_4klasse'
 * 4. Klasse LehrplanPLUS Bayern:
 * Anspruchsvoller Schulbuch-Sachtext mit Zeilennummern am linken Rand (alle 5 Zeilen),
 * Multiple-Choice-Optionen zum Ankreuzen und Lineatur 4 für die Beantwortung im ganzen Satz.
 */
export const Lesetext4KlasseSection: React.FC<Lesetext4KlasseSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseLesetext4Item(it, idx))
  if (parsedItems.length === 0) return null

  const gridColsClass =
    parsedItems.length === 1
      ? 'max-w-3xl mx-auto w-full'
      : 'grid grid-cols-1 gap-10 w-full max-w-4xl mx-auto'

  return (
    <div className={`w-full py-2 ${className}`.trim()}>
      <div className={gridColsClass}>
        {parsedItems.map((item, itemIdx) => {
          const letter = `${String.fromCharCode(97 + itemIdx)})`
          const bookLines = splitIntoBookLines(item.text, 68)

          return (
            <div
              key={item.id || itemIdx}
              className="break-inside-avoid print:break-inside-avoid flex flex-col justify-between select-none"
            >
              <div>
                {/* Header ohne Box */}
                <div className="flex items-baseline justify-between pb-1.5 mb-2.5 border-b border-slate-200">
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-slate-800 text-sm">{letter}</span>
                    <div className="text-xs text-slate-600 leading-snug">
                      <SilbenText
                        text={item.anweisung || 'Lies den Sachtext aufmerksam durch und beantworte die Fragen im ganzen Satz:'}
                        silbenschriftAktiv={silbenschriftAktiv}
                        isBwMode={isBwMode}
                        size="sm"
                      />
                    </div>
                  </div>
                  {item.thema && (
                    <span className="text-[10px] text-slate-400 font-medium hidden sm:inline-block">
                      {item.thema}
                    </span>
                  )}
                </div>

                {/* Sachtext-Bereich mit Zeilennummern am linken Rand (alle 5 Zeilen) */}
                <div className="my-3 px-1">
                  <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2.5 tracking-tight font-serif">
                    {item.titel}
                  </h3>

                  <div className="relative font-sans text-xs sm:text-sm leading-relaxed text-slate-800">
                    <div className="flex flex-col gap-0.5">
                      {bookLines.map((line, lineIdx) => {
                        const lineNum = lineIdx + 1
                        const showNumber = lineNum % 5 === 0

                        return (
                          <div key={lineIdx} className="flex items-baseline">
                            {/* Zeilennummer-Spalte */}
                            <span
                              className={`w-7 flex-shrink-0 text-right pr-2 text-[10px] select-none font-mono ${
                                showNumber
                                  ? isBwMode
                                    ? 'text-gray-900 font-bold'
                                    : 'text-slate-400 font-semibold'
                                  : 'text-transparent'
                              }`}
                            >
                              {showNumber ? lineNum : ''}
                            </span>
                            {/* Textzeile */}
                            <span className="flex-1 text-justify">{line}</span>
                          </div>
                        )
                      })}
                    </div>
                  </div>
                </div>

                {/* Trenner zu den Verständnisfragen */}
                <div className="mt-5 pt-2.5 border-t border-slate-200">
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-slate-700 uppercase tracking-wider">
                      Fragen zum Leseverständnis:
                    </span>
                    <span className="text-[10px] text-slate-400">
                      Antworte in vollständigen Sätzen
                    </span>
                  </div>

                  {/* Fragenliste */}
                  <div className="flex flex-col gap-4">
                    {item.fragen.map((fr, fIdx) => (
                      <div key={fr.id || fIdx} className="flex flex-col gap-1.5">
                        <div className="flex items-baseline justify-between gap-2 text-xs sm:text-sm font-semibold text-slate-800">
                          <div className="flex items-baseline gap-1.5">
                            <span className="text-slate-500 font-bold">{fIdx + 1}.</span>
                            <span>{fr.frage}</span>
                          </div>
                          {fr.zeilenHinweis && (
                            <span className="text-[10px] text-slate-400 font-normal flex-shrink-0">
                              ({fr.zeilenHinweis})
                            </span>
                          )}
                        </div>

                        {/* Multiple-Choice-Optionen (falls vorhanden) */}
                        {fr.optionen && fr.optionen.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pl-4 my-1">
                            {fr.optionen.map((opt, optIdx) => {
                              const isCorrect = optIdx === fr.richtigeOptionIndex

                              return (
                                <div
                                  key={optIdx}
                                  className={`flex items-start gap-1.5 py-0.5 text-xs transition-all ${
                                    isSolution && isCorrect
                                      ? isBwMode
                                        ? 'font-bold text-black'
                                        : 'font-bold text-emerald-900'
                                      : isSolution
                                      ? 'opacity-40 text-slate-400'
                                      : 'text-slate-700'
                                  }`}
                                >
                                  <span
                                    className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-xs text-[9px] mt-0.5 flex-shrink-0 ${
                                      isSolution && isCorrect
                                        ? isBwMode
                                          ? 'border-black bg-black text-white font-black'
                                          : 'border-emerald-600 bg-emerald-600 text-white font-black'
                                        : 'border-slate-400 bg-white'
                                    }`}
                                  >
                                    {isSolution && isCorrect ? '✓' : ''}
                                  </span>
                                  <span className="leading-snug">{opt}</span>
                                </div>
                              )
                            })}
                          </div>
                        )}

                        {/* Antwortzeile mit Lineatur 4 */}
                        {useLineatur ? (
                          <div className="w-full mt-1">
                            <GrundschulLineatur
                              jahrgangsstufe={4}
                              height={26}
                              isSolution={isSolution}
                              solutionText={fr.loesung}
                              isBwMode={isBwMode}
                              showHouse={false}
                            />
                          </div>
                        ) : (
                          <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1 mt-1">
                            {isSolution && (
                              <span
                                className={`text-xs font-bold ${
                                  isBwMode ? 'text-black' : 'text-emerald-700'
                                }`}
                              >
                                {fr.loesung}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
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

export default Lesetext4KlasseSection
