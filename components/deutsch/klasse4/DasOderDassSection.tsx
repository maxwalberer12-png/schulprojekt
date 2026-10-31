import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'
import { DasOderDassItemData } from '@/lib/generators/deutsch/deutschGenerator4Klasse'

export interface DasOderDassSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

const DEFAULT_ITEMS: DasOderDassItemData[] = [
  {
    id: 'dod-def-1',
    satzMitLuecke: 'Ich weiß genau, ________ du die Aufgabe lösen kannst.',
    loesung: 'dass',
    ganzerSatz: 'Ich weiß genau, dass du die Aufgabe lösen kannst.',
    wortart: 'Konjunktion',
    ersatzprobe: 'Ersatzprobe nicht möglich (weder dieses, jenes noch welches passt) ➔ Bindewort „dass“ mit Doppel-s.',
    istErsatzprobeMoeglich: false,
    anweisung: 'Entscheide, ob „das“ oder „dass“ in die Lücke gehört:',
  },
  {
    id: 'dod-def-2',
    satzMitLuecke: 'Wo ist ________ neue Buch, das du gestern gelesen hast?',
    loesung: 'das',
    ganzerSatz: 'Wo ist das neue Buch, das du gestern gelesen hast?',
    wortart: 'Artikel',
    ersatzprobe: 'Ersatzprobe möglich: „Wo ist dieses neue Buch...“ ➔ bestimmter Artikel „das“.',
    istErsatzprobeMoeglich: true,
    anweisung: 'Setze „das“ oder „dass“ ein und prüfe mit der Ersatzprobe:',
  },
  {
    id: 'dod-def-3',
    satzMitLuecke: 'Es ist wichtig, ________ alle Kinder pünktlich in der Schule sind.',
    loesung: 'dass',
    ganzerSatz: 'Es ist wichtig, dass alle Kinder pünktlich in der Schule sind.',
    wortart: 'Konjunktion',
    ersatzprobe: 'Ersatzprobe nicht möglich ➔ Bindewort „dass“ mit Doppel-s.',
    istErsatzprobeMoeglich: false,
    anweisung: 'Wähle das richtige Wort und schreibe den Satz auf die Lineatur:',
  },
]

function parseDasOderDassItem(raw: unknown, index: number): DasOderDassItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `dod-${index + 1}`)

    const satzMitLuecke =
      typeof obj.satzMitLuecke === 'string' && obj.satzMitLuecke.trim().length > 0
        ? obj.satzMitLuecke.trim()
        : fallback.satzMitLuecke

    const loesung: 'das' | 'dass' =
      obj.loesung === 'das' || obj.loesung === 'dass' ? obj.loesung : fallback.loesung

    const ganzerSatz =
      typeof obj.ganzerSatz === 'string' && obj.ganzerSatz.trim().length > 0
        ? obj.ganzerSatz.trim()
        : fallback.ganzerSatz

    const wortart =
      obj.wortart === 'Artikel' || obj.wortart === 'Relativpronomen' || obj.wortart === 'Konjunktion'
        ? obj.wortart
        : fallback.wortart

    const ersatzprobe =
      typeof obj.ersatzprobe === 'string' && obj.ersatzprobe.trim().length > 0
        ? obj.ersatzprobe.trim()
        : fallback.ersatzprobe

    const istErsatzprobeMoeglich =
      typeof obj.istErsatzprobeMoeglich === 'boolean'
        ? obj.istErsatzprobeMoeglich
        : loesung === 'das'

    const anweisung = typeof obj.anweisung === 'string' ? obj.anweisung : fallback.anweisung

    return {
      id,
      satzMitLuecke,
      loesung,
      ganzerSatz,
      wortart,
      ersatzprobe,
      istErsatzprobeMoeglich,
      anweisung,
    }
  }

  return {
    ...fallback,
    id: `dod-${index + 1}`,
  }
}

/**
 * DasOderDassSection:
 * Typ: 'das_oder_dass'
 * 4. Klasse LehrplanPLUS Bayern:
 * Differenzierung von das (Artikel/Pronomen) vs. dass (Konjunktion)
 * mit Ersatzprobe (dieses / jenes / welches) und Schreiblineatur 4.
 */
export const DasOderDassSection: React.FC<DasOderDassSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseDasOderDassItem(it, idx))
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
          const isDas = item.loesung === 'das'
          const isDass = item.loesung === 'dass'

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
                        text={item.anweisung || 'Entscheide, ob „das“ oder „dass“ eingesetzt werden muss:'}
                        silbenschriftAktiv={silbenschriftAktiv}
                        isBwMode={isBwMode}
                        size="sm"
                      />
                    </div>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono hidden sm:inline-block">
                    Ersatzprobe
                  </span>
                </div>

                {/* Lückensatz */}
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

                {/* Kapseln / Checkboxen [ ] das  [ ] dass */}
                <div className="mt-2.5 flex items-center gap-4 py-1">
                  <span className="text-xs font-semibold text-slate-600">Kreuz an:</span>
                  <div
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-semibold transition-all ${
                      isSolution && isDas
                        ? isBwMode
                          ? 'border-gray-900 bg-gray-900 text-white font-black'
                          : 'border-emerald-600 bg-emerald-50 text-emerald-800 font-bold'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-xs text-[10px] leading-none ${
                        isSolution && isDas
                          ? isBwMode
                            ? 'border-white bg-white text-black font-black'
                            : 'border-emerald-700 bg-emerald-600 text-white font-black'
                          : 'border-slate-400 bg-white'
                      }`}
                    >
                      {isSolution && isDas ? '✓' : ''}
                    </span>
                    <span>das</span>
                    <span className="text-[10px] text-slate-400 font-normal">
                      (dieses / jenes)
                    </span>
                  </div>

                  <div
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border text-xs font-semibold transition-all ${
                      isSolution && isDass
                        ? isBwMode
                          ? 'border-gray-900 bg-gray-900 text-white font-black'
                          : 'border-emerald-600 bg-emerald-50 text-emerald-800 font-bold'
                        : 'border-slate-300 bg-white text-slate-700'
                    }`}
                  >
                    <span
                      className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-xs text-[10px] leading-none ${
                        isSolution && isDass
                          ? isBwMode
                            ? 'border-white bg-white text-black font-black'
                            : 'border-emerald-700 bg-emerald-600 text-white font-black'
                          : 'border-slate-400 bg-white'
                      }`}
                    >
                      {isSolution && isDass ? '✓' : ''}
                    </span>
                    <span>dass</span>
                    <span className="text-[10px] text-slate-400 font-normal">
                      (Bindewort)
                    </span>
                  </div>
                </div>

                {/* Didaktischer Merkkasten / Ersatzprobe */}
                <div className="mt-2.5 p-2 bg-slate-50/50 border border-slate-200/80 rounded flex flex-col gap-1 text-xs">
                  <div className="flex items-center justify-between text-slate-700 font-medium">
                    <span className="font-semibold text-[11px] text-slate-800">
                      🔍 Ersatzprobe:
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Passt „dieses / jenes / welches“?
                    </span>
                  </div>

                  <div className="flex items-center gap-4 mt-0.5">
                    <div
                      className={`inline-flex items-center gap-1 text-[11px] ${
                        isSolution && item.istErsatzprobeMoeglich
                          ? isBwMode
                            ? 'font-bold text-black'
                            : 'font-bold text-emerald-800'
                          : 'text-slate-600'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center justify-center w-3 h-3 border rounded-xs text-[8px] ${
                          isSolution && item.istErsatzprobeMoeglich
                            ? isBwMode
                              ? 'border-black bg-black text-white'
                              : 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-400 bg-white'
                        }`}
                      >
                        {isSolution && item.istErsatzprobeMoeglich ? '✓' : ''}
                      </span>
                      <span>Ja ➔ „das“</span>
                    </div>

                    <div
                      className={`inline-flex items-center gap-1 text-[11px] ${
                        isSolution && !item.istErsatzprobeMoeglich
                          ? isBwMode
                            ? 'font-bold text-black'
                            : 'font-bold text-emerald-800'
                          : 'text-slate-600'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center justify-center w-3 h-3 border rounded-xs text-[8px] ${
                          isSolution && !item.istErsatzprobeMoeglich
                            ? isBwMode
                              ? 'border-black bg-black text-white'
                              : 'border-emerald-600 bg-emerald-600 text-white'
                            : 'border-slate-400 bg-white'
                        }`}
                      >
                        {isSolution && !item.istErsatzprobeMoeglich ? '✓' : ''}
                      </span>
                      <span>Nein ➔ „dass“</span>
                    </div>
                  </div>

                  {isSolution && item.ersatzprobe && (
                    <div
                      className={`mt-1 pt-1 border-t text-[11px] leading-tight ${
                        isBwMode
                          ? 'border-gray-300 text-black font-medium'
                          : 'border-emerald-200 text-emerald-900 font-medium'
                      }`}
                    >
                      <span className="font-bold">Begründung: </span>
                      {item.ersatzprobe}
                    </div>
                  )}
                </div>

                {/* Schreiblineatur 4 für den ganzen Satz */}
                <div className="mt-3 flex flex-col gap-1">
                  <div className="text-[11px] font-semibold text-slate-500">
                    Schreibe den vollständigen Satz auf:
                  </div>
                  {useLineatur ? (
                    <div className="w-full mt-0.5">
                      <GrundschulLineatur
                        jahrgangsstufe={4}
                        height={26}
                        isSolution={isSolution}
                        solutionText={item.ganzerSatz}
                        isBwMode={isBwMode}
                        showHouse={false}
                      />
                    </div>
                  ) : (
                    <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1 mt-0.5">
                      {isSolution && (
                        <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                          {item.ganzerSatz}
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

export default DasOderDassSection
