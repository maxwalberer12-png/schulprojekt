import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'
import { WoertlicheRedeItemData } from '@/lib/generators/deutsch/deutschGenerator4Klasse'
import { BegleitsatzStellung, RedeSatzart } from '@/lib/generators/deutsch/deutschWortliste4Klasse'

export interface WoertlicheRede4SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

const DEFAULT_ITEMS: WoertlicheRedeItemData[] = [
  {
    id: 'wr4-def-1',
    stellung: 'vorangestellt',
    satzart: 'aussagesatz',
    sprecher: 'Oma',
    redeverb: 'ruft',
    ungeuebterSatz: 'Oma ruft das Essen steht auf dem Tisch',
    loesung: 'Oma ruft: „Das Essen steht auf dem Tisch.“',
    begruendung: 'Begleitsatz vorangestellt: Doppelpunkt nach dem Begleitsatz, Rede in Anführungszeichen („ ... “), Punkt am Ende vor dem Schlusszeichen.',
    anweisung: 'Setze alle Redezeichen („ ... “), Doppelpunkt und Satzzeichen richtig:',
  },
  {
    id: 'wr4-def-2',
    stellung: 'nachgestellt',
    satzart: 'fragesatz',
    sprecher: 'Lukas',
    redeverb: 'fragt',
    ungeuebterSatz: 'Wann fahren wir in den Ferien ans Meer fragt Lukas neugierig',
    loesung: '„Wann fahren wir in den Ferien ans Meer?“, fragt Lukas neugierig.',
    begruendung: 'Begleitsatz nachgestellt: Rede in Anführungszeichen („ ... ?“), dann Komma, danach der Begleitsatz mit Punkt am Ende.',
    anweisung: 'Schreibe den Satz mit allen Satz- und Anführungszeichen fehlerfrei auf:',
  },
  {
    id: 'wr4-def-3',
    stellung: 'eingeschoben',
    satzart: 'aussagesatz',
    sprecher: 'der Lehrer',
    redeverb: 'erklärt',
    ungeuebterSatz: 'Morgen erklärt der Lehrer schreiben wir eine Deutscharbeit',
    loesung: '„Morgen“, erklärt der Lehrer, „schreiben wir eine Deutscharbeit.“',
    begruendung: 'Begleitsatz eingeschoben: „Teil 1“, Begleitsatz mit zwei Kommas getrennt, „Teil 2.“',
    anweisung: 'Achtung, eingeschobener Begleitsatz! Setze alle Kommas und Redezeichen richtig:',
  },
]

function parseWoertlicheRedeItem(raw: unknown, index: number): WoertlicheRedeItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `wr4-${index + 1}`)

    const stellung: BegleitsatzStellung =
      obj.stellung === 'vorangestellt' || obj.stellung === 'nachgestellt' || obj.stellung === 'eingeschoben'
        ? obj.stellung
        : fallback.stellung

    const rawSatzart = String(obj.satzart || '').toLowerCase()
    const satzart: RedeSatzart =
      rawSatzart.includes('frage')
        ? 'fragesatz'
        : rawSatzart.includes('ausruf')
        ? 'ausrufesatz'
        : rawSatzart.includes('aussage')
        ? 'aussagesatz'
        : fallback.satzart

    const sprecher = typeof obj.sprecher === 'string' ? obj.sprecher : fallback.sprecher
    const redeverb = typeof obj.redeverb === 'string' ? obj.redeverb : fallback.redeverb

    const ungeuebterSatz =
      typeof obj.ungeuebterSatz === 'string' && obj.ungeuebterSatz.trim().length > 0
        ? obj.ungeuebterSatz.trim()
        : typeof obj.ohneZeichen === 'string' && obj.ohneZeichen.trim().length > 0
        ? obj.ohneZeichen.trim()
        : fallback.ungeuebterSatz

    const loesung =
      typeof obj.loesung === 'string' && obj.loesung.trim().length > 0
        ? obj.loesung.trim()
        : typeof obj.ganzerSatz === 'string' && obj.ganzerSatz.trim().length > 0
        ? obj.ganzerSatz.trim()
        : fallback.loesung

    const begruendung =
      typeof obj.begruendung === 'string' && obj.begruendung.trim().length > 0
        ? obj.begruendung.trim()
        : typeof obj.erklaerungRegel === 'string' && obj.erklaerungRegel.trim().length > 0
        ? obj.erklaerungRegel.trim()
        : fallback.begruendung

    const anweisung = typeof obj.anweisung === 'string' ? obj.anweisung : fallback.anweisung

    return {
      id,
      stellung,
      satzart,
      sprecher,
      redeverb,
      ungeuebterSatz,
      loesung,
      begruendung,
      anweisung,
    }
  }

  return {
    ...fallback,
    id: `wr4-${index + 1}`,
  }
}

/**
 * Hebt im Lösungsmodus Redezeichen und Satzzeichen optisch hervor
 */
function renderSolutionWithHighlightedPunctuation(text: string, isBwMode: boolean) {
  // Teile nach Zeichen: „ “ : , . ? !
  const regex = /([„“:,?!.])/g
  const parts = text.split(regex)

  return (
    <span className="leading-relaxed">
      {parts.map((p, idx) => {
        if (/^[„“:,?!.]$/.test(p)) {
          return (
            <span
              key={idx}
              className={`inline-block font-black text-sm px-0.5 ${
                isBwMode
                  ? 'text-black bg-gray-200 rounded-xs'
                  : 'text-emerald-700 bg-emerald-100/90 rounded-xs'
              }`}
            >
              {p}
            </span>
          )
        }
        return <span key={idx}>{p}</span>
      })}
    </span>
  )
}

function getStellungBadge(stellung: BegleitsatzStellung, isBwMode: boolean) {
  switch (stellung) {
    case 'vorangestellt':
      return {
        label: 'Vorangestellter Begleitsatz',
        hint: 'Begleitsatz ➔ Doppelpunkt ➔ „Rede ...“',
        bg: isBwMode ? 'bg-gray-100 text-gray-800 border-gray-400' : 'bg-sky-50 text-sky-800 border-sky-300',
      }
    case 'nachgestellt':
      return {
        label: 'Nachgestellter Begleitsatz',
        hint: '„Rede ...“, ➔ Komma ➔ Begleitsatz',
        bg: isBwMode ? 'bg-gray-100 text-gray-800 border-gray-400' : 'bg-indigo-50 text-indigo-800 border-indigo-300',
      }
    case 'eingeschoben':
      return {
        label: 'Eingeschobener Begleitsatz',
        hint: '„Teil 1“, ➔ Begleitsatz, ➔ „Teil 2.“',
        bg: isBwMode ? 'bg-gray-200 text-black border-gray-600 font-bold' : 'bg-amber-50 text-amber-900 border-amber-300 font-bold',
      }
  }
}

/**
 * WoertlicheRede4Section:
 * Typ: 'woertliche_rede_4'
 * 4. Klasse LehrplanPLUS Bayern:
 * Wörtliche Rede mit vorangestelltem, nachgestelltem und eingeschobenem Redebegleitsatz.
 * Satz ohne Satzzeichen vorgegeben, saubere Lineatur 4 zum fehlerfreien Aufschreiben.
 */
export const WoertlicheRede4Section: React.FC<WoertlicheRede4SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseWoertlicheRedeItem(it, idx))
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
          const stellungMeta = getStellungBadge(item.stellung, isBwMode)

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
                        text={item.anweisung || 'Setze alle Redezeichen („ ... “), Kommas und Satzzeichen richtig:'}
                        silbenschriftAktiv={silbenschriftAktiv}
                        isBwMode={isBwMode}
                        size="sm"
                      />
                    </div>
                  </div>
                </div>

                {/* Angabe der Stellung */}
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-[11px] border ${stellungMeta.bg}`}
                  >
                    <span className="font-semibold">{stellungMeta.label}</span>
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono hidden sm:inline-block">
                    {stellungMeta.hint}
                  </span>
                </div>

                {/* Ausgangssatz ohne Satzzeichen */}
                <div className="my-2 p-2 bg-slate-50/70 border border-slate-200 rounded text-sm text-slate-800 font-serif leading-relaxed italic">
                  {item.ungeuebterSatz}
                </div>

                {/* Schreiblineatur(en) für die Lösung */}
                <div className="mt-3 flex flex-col gap-2">
                  <div className="text-[11px] font-semibold text-slate-500 flex items-center justify-between">
                    <span>Vollständiger Satz mit Redezeichen:</span>
                    {isSolution && (
                      <span className={`text-[10px] font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                        Lösung korrekt gesetzt:
                      </span>
                    )}
                  </div>

                  {useLineatur ? (
                    <div className="w-full flex flex-col gap-1.5">
                      <GrundschulLineatur
                        jahrgangsstufe={4}
                        height={26}
                        isSolution={isSolution}
                        solutionText={item.loesung}
                        isBwMode={isBwMode}
                        showHouse={false}
                      />
                      {/* Zweite Leerzeile zum entspannten Weiterschreiben langer Sätze im Druck */}
                      <GrundschulLineatur
                        jahrgangsstufe={4}
                        height={26}
                        isSolution={false}
                        solutionText=""
                        isBwMode={isBwMode}
                        showHouse={false}
                      />
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2">
                      <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1">
                        {isSolution && (
                          <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                            {item.loesung}
                          </span>
                        )}
                      </div>
                      <div className="h-6 border-b border-dashed border-slate-300" />
                    </div>
                  )}

                  {/* Lösungsanzeige mit hervorgehobenen Satzzeichen */}
                  {isSolution && (
                    <div
                      className={`mt-2 p-2 rounded text-xs leading-relaxed border ${
                        isBwMode
                          ? 'border-gray-800 bg-gray-50 text-black'
                          : 'border-emerald-300 bg-emerald-50/80 text-emerald-950'
                      }`}
                    >
                      <div className="font-bold mb-1 flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${isBwMode ? 'bg-black' : 'bg-emerald-600'}`} />
                        <span>Hervorgehobene Satzzeichen:</span>
                      </div>
                      <div className="font-medium">
                        {renderSolutionWithHighlightedPunctuation(item.loesung, isBwMode)}
                      </div>
                      {item.begruendung && (
                        <div className="mt-1.5 pt-1.5 border-t border-emerald-200/60 text-[11px] text-slate-600 italic">
                          <span className="font-bold text-slate-700 not-italic">Merkregel: </span>
                          {item.begruendung}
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

export default WoertlicheRede4Section
