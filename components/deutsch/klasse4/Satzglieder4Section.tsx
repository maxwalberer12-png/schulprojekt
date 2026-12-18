import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'
import {
  Satzglieder4ItemData,
  Satzglieder4FrageUndGlied,
  SatzgliedArt,
} from '@/lib/generators/deutsch/deutschGenerator4Klasse'

export interface Satzglieder4SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

const DEFAULT_ITEMS: Satzglieder4ItemData[] = [
  {
    id: 'sg4-def-1',
    satz: 'Jeden Morgen füttert der Förster den Rehen im dichten Wald frisches Heu.',
    satzglieder: ['Jeden Morgen', 'füttert', 'der Förster', 'den Rehen', 'im dichten Wald', 'frisches Heu'],
    fragenUndGlieder: [
      { gliedTyp: 'Subjekt', frage: 'Wer oder was füttert den Rehen frisches Heu?', loesung: 'der Förster' },
      { gliedTyp: 'Prädikat', frage: 'Was tut der Förster?', loesung: 'füttert' },
      { gliedTyp: 'Dativobjekt', frage: 'Wem füttert der Förster frisches Heu?', loesung: 'den Rehen' },
      { gliedTyp: 'Akkusativobjekt', frage: 'Wen oder was füttert der Förster?', loesung: 'frisches Heu' },
    ],
    umstellVarianten: [
      'Im dichten Wald füttert der Förster den Rehen jeden Morgen frisches Heu.',
      'Den Rehen füttert der Förster jeden Morgen im dichten Wald frisches Heu.',
    ],
    anweisung: 'Gliedere den Satz in Satzglieder und bestimme die gesuchten Satzglieder mit den passenden Fragen:',
  },
  {
    id: 'sg4-def-2',
    satz: 'Gestern schenkte die Großmutter dem aufgeregten Jungen im Wohnzimmer ein spannendes Buch.',
    satzglieder: ['Gestern', 'schenkte', 'die Großmutter', 'dem aufgeregten Jungen', 'im Wohnzimmer', 'ein spannendes Buch'],
    fragenUndGlieder: [
      { gliedTyp: 'Subjekt', frage: 'Wer oder was schenkte dem Jungen ein Buch?', loesung: 'die Großmutter' },
      { gliedTyp: 'Prädikat', frage: 'Was tat die Großmutter?', loesung: 'schenkte' },
      { gliedTyp: 'Dativobjekt', frage: 'Wem schenkte die Großmutter ein Buch?', loesung: 'dem aufgeregten Jungen' },
      { gliedTyp: 'Akkusativobjekt', frage: 'Wen oder was schenkte die Großmutter?', loesung: 'ein spannendes Buch' },
    ],
    umstellVarianten: [
      'Die Großmutter schenkte dem aufgeregten Jungen gestern im Wohnzimmer ein spannendes Buch.',
      'Ein spannendes Buch schenkte die Großmutter gestern dem aufgeregten Jungen.',
    ],
    anweisung: 'Gliedere den Satz in Satzglieder und beantworte die Fragen nach den Satzgliedern:',
  },
  {
    id: 'sg4-def-3',
    satz: 'Am Nachmittag zeigte der Lehrer den neugierigen Kindern im Chemieraum ein Experiment.',
    satzglieder: ['Am Nachmittag', 'zeigte', 'der Lehrer', 'den neugierigen Kindern', 'im Chemieraum', 'ein Experiment'],
    fragenUndGlieder: [
      { gliedTyp: 'Subjekt', frage: 'Wer oder was zeigte den Kindern das Experiment?', loesung: 'der Lehrer' },
      { gliedTyp: 'Prädikat', frage: 'Was tat der Lehrer?', loesung: 'zeigte' },
      { gliedTyp: 'Dativobjekt', frage: 'Wem zeigte der Lehrer ein Experiment?', loesung: 'den neugierigen Kindern' },
      { gliedTyp: 'Akkusativobjekt', frage: 'Wen oder was zeigte der Lehrer?', loesung: 'ein Experiment' },
    ],
    umstellVarianten: [
      'Der Lehrer zeigte den neugierigen Kindern am Nachmittag im Chemieraum ein Experiment.',
    ],
    anweisung: 'Bestimme die Satzglieder mit den passenden Fragen und führe die Umstellprobe durch:',
  },
]

function parseSatzglieder4Item(raw: unknown, index: number): Satzglieder4ItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `sg4-${index + 1}`)

    const satz = typeof obj.satz === 'string' && obj.satz.trim().length > 0
      ? obj.satz.trim()
      : typeof obj.sentence === 'string' && obj.sentence.trim().length > 0
      ? obj.sentence.trim()
      : fallback.satz

    let satzglieder: string[] = fallback.satzglieder
    if (Array.isArray(obj.satzglieder) && obj.satzglieder.length > 0) {
      satzglieder = obj.satzglieder.map((s) => String(s).trim()).filter(Boolean)
    }

    let fragenUndGlieder: Satzglieder4FrageUndGlied[] = fallback.fragenUndGlieder
    if (Array.isArray(obj.fragenUndGlieder) && obj.fragenUndGlieder.length > 0) {
      fragenUndGlieder = obj.fragenUndGlieder
        .filter((fg): fg is Record<string, unknown> => typeof fg === 'object' && fg !== null)
        .map((fg) => ({
          gliedTyp: (fg.gliedTyp as SatzgliedArt) || 'Subjekt',
          frage: String(fg.frage || ''),
          loesung: String(fg.loesung || ''),
        }))
        .filter((fg) => fg.frage && fg.loesung)
    }

    let umstellVarianten: string[] = fallback.umstellVarianten
    if (Array.isArray(obj.umstellVarianten) && obj.umstellVarianten.length > 0) {
      umstellVarianten = obj.umstellVarianten.map((u) => String(u).trim()).filter(Boolean)
    }

    const anweisung = typeof obj.anweisung === 'string' ? obj.anweisung : fallback.anweisung

    return {
      id,
      satz,
      satzglieder,
      fragenUndGlieder,
      umstellVarianten,
      anweisung,
    }
  }

  return {
    ...fallback,
    id: `sg4-${index + 1}`,
  }
}

/**
 * Farb- und Stil-Zuordnung für Satzglieder nach Schulstandard
 */
function getGliedBadgeStyle(
  art: SatzgliedArt,
  isSolution: boolean,
  isBwMode: boolean
): { borderClass: string; textClass: string; badgeLabel: string; indicatorClass: string } {
  if (!isSolution) {
    return {
      borderClass: isBwMode ? 'border-gray-400 bg-white' : 'border-slate-300 bg-white',
      textClass: 'text-slate-800',
      badgeLabel: '',
      indicatorClass: '',
    }
  }

  switch (art) {
    case 'Subjekt':
      return {
        borderClass: isBwMode
          ? 'border-gray-900 bg-gray-50 border-b-2'
          : 'border-sky-500 bg-sky-50/70 border-b-2 shadow-2xs',
        textClass: isBwMode ? 'text-black font-bold' : 'text-sky-950 font-bold',
        badgeLabel: isBwMode ? 'S' : 'Subjekt',
        indicatorClass: isBwMode ? 'bg-black' : 'bg-sky-600',
      }
    case 'Prädikat':
      return {
        borderClass: isBwMode
          ? 'border-gray-900 bg-gray-50 border-b-4 border-double'
          : 'border-rose-500 bg-rose-50/70 border-b-2 shadow-2xs',
        textClass: isBwMode ? 'text-black font-bold' : 'text-rose-950 font-bold',
        badgeLabel: isBwMode ? 'P' : 'Prädikat',
        indicatorClass: isBwMode ? 'bg-black' : 'bg-rose-600',
      }
    case 'Dativobjekt':
      return {
        borderClass: isBwMode
          ? 'border-gray-800 bg-gray-50 border-b-2 border-dashed'
          : 'border-emerald-600 bg-emerald-50/70 border-b-2 shadow-2xs',
        textClass: isBwMode ? 'text-black font-bold' : 'text-emerald-950 font-bold',
        badgeLabel: isBwMode ? 'O3' : 'Dativobjekt',
        indicatorClass: isBwMode ? 'bg-gray-700' : 'bg-emerald-600',
      }
    case 'Akkusativobjekt':
      return {
        borderClass: isBwMode
          ? 'border-gray-800 bg-gray-50 border-b-2 border-dotted'
          : 'border-amber-500 bg-amber-50/70 border-b-2 shadow-2xs',
        textClass: isBwMode ? 'text-black font-bold' : 'text-amber-950 font-bold',
        badgeLabel: isBwMode ? 'O4' : 'Akkusativobjekt',
        indicatorClass: isBwMode ? 'bg-gray-600' : 'bg-amber-600',
      }
    case 'Zeitangabe':
      return {
        borderClass: isBwMode
          ? 'border-gray-600 bg-gray-50 border-b'
          : 'border-violet-500 bg-violet-50/60 border-b-2 shadow-2xs',
        textClass: isBwMode ? 'text-black font-bold' : 'text-violet-950 font-bold',
        badgeLabel: isBwMode ? 'Zeit' : 'Zeitangabe',
        indicatorClass: isBwMode ? 'bg-gray-500' : 'bg-violet-600',
      }
    case 'Ortsangabe':
      return {
        borderClass: isBwMode
          ? 'border-gray-600 bg-gray-50 border-b'
          : 'border-teal-500 bg-teal-50/60 border-b-2 shadow-2xs',
        textClass: isBwMode ? 'text-black font-bold' : 'text-teal-950 font-bold',
        badgeLabel: isBwMode ? 'Ort' : 'Ortsangabe',
        indicatorClass: isBwMode ? 'bg-gray-500' : 'bg-teal-600',
      }
  }
}

/**
 * Finde heraus, welches Satzglied ein gegebener Baustein ist (anhand von fragenUndGlieder).
 */
function findGliedArtForBaustein(
  bausteinText: string,
  fragenUndGlieder: Satzglieder4FrageUndGlied[]
): SatzgliedArt | null {
  const cleanBaustein = bausteinText.trim().toLowerCase().replace(/[.,!?:;]$/, '')
  for (const fg of fragenUndGlieder) {
    const cleanLoesung = fg.loesung.trim().toLowerCase().replace(/[.,!?:;]$/, '')
    if (cleanBaustein === cleanLoesung || cleanLoesung.includes(cleanBaustein) || cleanBaustein.includes(cleanLoesung)) {
      return fg.gliedTyp
    }
  }
  return null
}

/**
 * Satzglieder4Section:
 * Typ: 'satzglieder_4_komplett'
 * LehrplanPLUS Bayern Deutsch 4. Klasse:
 * Satzglieder als feine Bausteine, gezielte Fragen nach Subjekt, Prädikat, Dativ- und Akkusativobjekt
 * sowie Umstellprobe mit GrundschulLineatur 4.
 */
export const Satzglieder4Section: React.FC<Satzglieder4SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseSatzglieder4Item(it, idx))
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
          // Wir zeigen bis zu 3-4 gezielte Fragen pro Teilaufgabe
          const displayFragen = item.fragenUndGlieder.slice(0, 4)

          return (
            <div
              key={item.id || itemIdx}
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid flex flex-col justify-between select-none"
            >
              <div>
                {/* Header ohne Box */}
                <div className="flex items-baseline gap-2 pb-1.5 mb-2.5 border-b border-slate-200">
                  <span className="font-bold text-slate-800 text-sm shrink-0 whitespace-nowrap">{letter}</span>
                  <div className="text-xs text-slate-600 leading-snug min-w-0 flex-1">
                    <SilbenText
                      text={item.anweisung || 'Gliedere den Satz und bestimme die Satzglieder mit den passenden Fragen:'}
                      silbenschriftAktiv={silbenschriftAktiv}
                      isBwMode={isBwMode}
                      size="sm"
                    />
                  </div>
                </div>

                {/* Satzglieder als feine Bausteine nebeneinander */}
                <div className="my-2.5">
                  <div className="text-[11px] font-semibold text-slate-500 mb-1.5">
                    Satzglieder (Bausteine des Satzes):
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 p-2 bg-slate-50/70 border border-slate-200/90 rounded-md">
                    {item.satzglieder.map((glied, gIdx) => {
                      const gliedArt = findGliedArtForBaustein(glied, item.fragenUndGlieder)
                      const style = gliedArt
                        ? getGliedBadgeStyle(gliedArt, isSolution, isBwMode)
                        : { borderClass: 'border-slate-300 bg-white', textClass: 'text-slate-800', badgeLabel: '', indicatorClass: '' }

                      return (
                        <div
                          key={gIdx}
                          className={`inline-flex flex-col items-start px-2 py-1 rounded border text-xs ${style.borderClass} ${style.textClass} transition-all`}
                        >
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400 select-none font-normal">
                              [{gIdx + 1}]
                            </span>
                            <span className="leading-tight">{glied}</span>
                          </div>
                          {isSolution && style.badgeLabel && (
                            <span
                              className={`text-[9px] font-bold mt-0.5 uppercase tracking-wide ${
                                isBwMode ? 'text-gray-700' : 'text-emerald-700'
                              }`}
                            >
                              ➔ {style.badgeLabel}
                            </span>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Gezielte Fragen nach den Satzgliedern */}
                <div className="mt-3.5 flex flex-col gap-3">
                  {displayFragen.map((fg, fIdx) => {
                    const gliedArt = fg.gliedTyp
                    const style = getGliedBadgeStyle(gliedArt, true, isBwMode)

                    return (
                      <div key={fIdx} className="flex flex-col gap-1">
                        <div className="flex items-center justify-between text-xs text-slate-700 leading-snug">
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full flex-shrink-0 ${style.indicatorClass || 'bg-slate-400'}`} />
                            <span className="italic text-slate-600">„{fg.frage}“</span>
                          </div>
                          <span className="font-bold text-[11px] text-slate-800 ml-1 flex-shrink-0">
                            ➔ {fg.gliedTyp}:
                          </span>
                        </div>

                        {/* Lineatur 4 für die Antwort */}
                        {useLineatur ? (
                          <div className="w-full mt-0.5">
                            <GrundschulLineatur
                              jahrgangsstufe={4}
                              height={24}
                              isSolution={isSolution}
                              solutionText={fg.loesung}
                              isBwMode={isBwMode}
                              showHouse={false}
                            />
                          </div>
                        ) : (
                          <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1 mt-0.5">
                            {isSolution && (
                              <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                                {fg.loesung}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}

                  {/* Umstellprobe (LehrplanPLUS Bayern) */}
                  {item.umstellVarianten.length > 0 && (
                    <div className="mt-1 pt-2 border-t border-dashed border-slate-200 flex flex-col gap-1">
                      <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                        <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] font-bold">
                          ⇄
                        </span>
                        <span>Umstellprobe (Satzglieder umstellen):</span>
                      </div>
                      {useLineatur ? (
                        <div className="w-full mt-0.5">
                          <GrundschulLineatur
                            jahrgangsstufe={4}
                            height={24}
                            isSolution={isSolution}
                            solutionText={item.umstellVarianten[0]}
                            isBwMode={isBwMode}
                            showHouse={false}
                          />
                        </div>
                      ) : (
                        <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1 mt-0.5">
                          {isSolution && (
                            <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                              {item.umstellVarianten[0]}
                            </span>
                          )}
                        </div>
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

export default Satzglieder4Section
