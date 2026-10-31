import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'
import { PronomenPraepositionenItemData } from '@/lib/generators/deutsch/deutschGenerator4Klasse'

export interface PronomenPraepositionen4SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

const DEFAULT_ITEMS: PronomenPraepositionenItemData[] = [
  {
    id: 'pp4-def-1',
    satzMitLuecke: 'Der nette Lehrer hilft ________ (wir) bei den schwierigen Aufgaben.',
    ganzerSatz: 'Der nette Lehrer hilft uns bei den schwierigen Aufgaben.',
    loesung: 'uns',
    optionen: ['uns', 'wir'],
    kategorie: 'personalpronomen',
    fall: 'Dativ',
    erklaerung: 'Das Verb „helfen“ verlangt den Dativ (3. Fall): Wem hilft der Lehrer? ➔ uns (Personalpronomen).',
    anweisung: 'Setze das passende Pronomen in die Lücke ein und bestimme den grammatischen Fall:',
  },
  {
    id: 'pp4-def-2',
    satzMitLuecke: 'Die neugierigen Kinder besuchen ________ (sie, Einzahl) am Nachmittag.',
    ganzerSatz: 'Die neugierigen Kinder besuchen sie am Nachmittag.',
    loesung: 'sie',
    optionen: ['sie', 'ihr'],
    kategorie: 'personalpronomen',
    fall: 'Akkusativ',
    erklaerung: 'Das Verb „besuchen“ fordert den Akkusativ (4. Fall): Wen oder was besuchen die Kinder? ➔ sie.',
    anweisung: 'Wähle das richtige Pronomen und kreuze den geforderten Fall an:',
  },
  {
    id: 'pp4-def-3',
    satzMitLuecke: 'Die Wanderer gehen mutig durch ________ dichten Wald (der Wald).',
    ganzerSatz: 'Die Wanderer gehen mutig durch den dichten Wald.',
    loesung: 'den',
    optionen: ['dem', 'den'],
    kategorie: 'praeposition_akkusativ',
    fall: 'Akkusativ',
    erklaerung: 'Die Präposition „durch“ verlangt immer den 4. Fall (Akkusativ): Durch wen oder was? ➔ durch den Wald.',
    anweisung: 'Achte auf die Präposition und bestimme den richtigen Fall:',
  },
]

function parsePronomenPraepositionenItem(raw: unknown, index: number): PronomenPraepositionenItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `pp4-${index + 1}`)

    const satzMitLuecke =
      typeof obj.satzMitLuecke === 'string' && obj.satzMitLuecke.trim().length > 0
        ? obj.satzMitLuecke.trim()
        : fallback.satzMitLuecke

    const ganzerSatz =
      typeof obj.ganzerSatz === 'string' && obj.ganzerSatz.trim().length > 0
        ? obj.ganzerSatz.trim()
        : fallback.ganzerSatz

    const loesung =
      typeof obj.loesung === 'string' && obj.loesung.trim().length > 0
        ? obj.loesung.trim()
        : fallback.loesung

    let optionen = fallback.optionen
    if (Array.isArray(obj.optionen) && obj.optionen.length > 0) {
      optionen = obj.optionen.map((o) => String(o).trim()).filter(Boolean)
    }

    const kategorie =
      obj.kategorie === 'personalpronomen' ||
      obj.kategorie === 'possessivpronomen' ||
      obj.kategorie === 'praeposition_dativ' ||
      obj.kategorie === 'praeposition_akkusativ'
        ? obj.kategorie
        : fallback.kategorie

    const fall: 'Nominativ' | 'Dativ' | 'Akkusativ' =
      obj.fall === 'Dativ' || obj.fall === 'Akkusativ' || obj.fall === 'Nominativ'
        ? obj.fall
        : fallback.fall

    const erklaerung =
      typeof obj.erklaerung === 'string' ? obj.erklaerung : fallback.erklaerung

    const anweisung = typeof obj.anweisung === 'string' ? obj.anweisung : fallback.anweisung

    return {
      id,
      satzMitLuecke,
      ganzerSatz,
      loesung,
      optionen,
      kategorie,
      fall,
      erklaerung,
      anweisung,
    }
  }

  return {
    ...fallback,
    id: `pp4-${index + 1}`,
  }
}

/**
 * PronomenPraepositionen4Section:
 * Typ: 'pronomen_praepositionen_4'
 * 4. Klasse LehrplanPLUS Bayern:
 * Personal-/Possessivpronomen und Präpositionen mit Dativ (3. Fall) und Akkusativ (4. Fall),
 * Fallbestimmung per Checkbox und Lineatur 4 für die korrekte Form.
 */
export const PronomenPraepositionen4Section: React.FC<PronomenPraepositionen4SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parsePronomenPraepositionenItem(it, idx))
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

  const casesList: Array<{ id: 'Dativ' | 'Akkusativ'; label: string; question: string }> = [
    { id: 'Dativ', label: 'Dativ (3. Fall)', question: 'Wem-Fall' },
    { id: 'Akkusativ', label: 'Akkusativ (4. Fall)', question: 'Wen-Fall' },
  ]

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
                <div className="flex items-baseline justify-between pb-1.5 mb-2.5 border-b border-slate-200">
                  <div className="flex items-baseline gap-2">
                    <span className="font-bold text-slate-800 text-sm">{letter}</span>
                    <div className="text-xs text-slate-600 leading-snug">
                      <SilbenText
                        text={item.anweisung || 'Setze das passende Pronomen ein und kreuze den richtigen Fall an:'}
                        silbenschriftAktiv={silbenschriftAktiv}
                        isBwMode={isBwMode}
                        size="sm"
                      />
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono hidden sm:inline-block">
                    Dativ vs. Akkusativ
                  </span>
                </div>

                {/* Lückensatz mit Vorgabe */}
                <div className="my-2 p-2.5 bg-slate-50/70 border border-slate-200 rounded text-sm text-slate-900 leading-relaxed font-sans">
                  {item.satzMitLuecke.includes('________') ? (
                    item.satzMitLuecke.split('________').map((part, pIdx, arr) => (
                      <React.Fragment key={pIdx}>
                        <span>{part}</span>
                        {pIdx < arr.length - 1 && (
                          <span
                            className={`inline-block mx-1.5 px-2 py-0.5 border-b-2 font-bold min-w-[50px] text-center ${
                              isSolution
                                ? isBwMode
                                  ? 'border-black text-black font-black underline'
                                  : 'border-emerald-600 text-emerald-700 bg-emerald-50 rounded-xs'
                                : 'border-slate-400 text-transparent'
                            }`}
                          >
                            {isSolution ? item.loesung : '____'}
                          </span>
                        )}
                      </React.Fragment>
                    ))
                  ) : (
                    <span>{item.satzMitLuecke}</span>
                  )}
                </div>

                {/* Fall-Bestimmung mit didaktischen Checkboxen */}
                <div className="mt-2.5 flex flex-col gap-1.5">
                  <span className="text-[11px] font-semibold text-slate-500">
                    Welcher Fall wird verlangt?
                  </span>
                  <div className="flex items-center gap-4 text-xs select-none">
                    {casesList.map((c) => {
                      const isCorrect = item.fall === c.id

                      return (
                        <div
                          key={c.id}
                          className={`inline-flex items-center gap-1.5 py-1 px-2 rounded border transition-all ${
                            isSolution && isCorrect
                              ? isBwMode
                                ? 'border-gray-900 bg-gray-100 text-black font-black'
                                : 'border-emerald-500 bg-emerald-50 text-emerald-900 font-bold'
                              : isSolution
                              ? 'opacity-40 border-slate-200 text-slate-400'
                              : 'border-slate-300 bg-white text-slate-700'
                          }`}
                        >
                          <span
                            className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-xs text-[9px] leading-none ${
                              isSolution && isCorrect
                                ? isBwMode
                                  ? 'border-black bg-black text-white font-black'
                                  : 'border-emerald-600 bg-emerald-600 text-white font-black'
                                : 'border-slate-400 bg-white'
                            }`}
                          >
                            {isSolution && isCorrect ? '✓' : ''}
                          </span>
                          <span className="font-semibold">{c.label}</span>
                          <span className="text-[10px] text-slate-400 font-normal">
                            ({c.question})
                          </span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Lineatur 4 für das korrekte Pronomen / die Wortgruppe */}
                <div className="mt-3 flex flex-col gap-1">
                  <div className="text-[11px] font-semibold text-slate-500">
                    Gesuchtes Pronomen / richtige Form:
                  </div>
                  {useLineatur ? (
                    <div className="w-full mt-0.5">
                      <GrundschulLineatur
                        jahrgangsstufe={4}
                        height={24}
                        isSolution={isSolution}
                        solutionText={item.loesung}
                        isBwMode={isBwMode}
                        showHouse={false}
                      />
                    </div>
                  ) : (
                    <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1 mt-0.5">
                      {isSolution && (
                        <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                          {item.loesung}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* Erklärung im Lösungsmodus */}
                {isSolution && item.erklaerung && (
                  <div
                    className={`mt-2 p-1.5 rounded text-[11px] border leading-tight ${
                      isBwMode
                        ? 'border-gray-300 bg-gray-50 text-black'
                        : 'border-emerald-200 bg-emerald-50/70 text-emerald-900'
                    }`}
                  >
                    <span className="font-bold">Erklärung: </span>
                    {item.erklaerung}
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

export default PronomenPraepositionen4Section
