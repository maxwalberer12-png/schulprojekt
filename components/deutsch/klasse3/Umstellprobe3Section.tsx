import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'

export interface Umstellprobe3SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

export interface UmstellprobeItemData {
  id: string
  ausgangssatz?: string
  satzglieder: string[]
  loesungSatz1: string
  loesungSatz2: string
  anweisung?: string
}

const DEFAULT_ITEMS: UmstellprobeItemData[] = [
  {
    id: 'up-1',
    ausgangssatz: 'Am Nachmittag spielt Lukas im Garten.',
    satzglieder: ['Am Nachmittag', 'spielt', 'Lukas', 'im Garten'],
    loesungSatz1: 'Lukas spielt am Nachmittag im Garten.',
    loesungSatz2: 'Im Garten spielt Lukas am Nachmittag.',
    anweisung: 'Stelle die Satzglieder um und schreibe 2 verschiedene neue Sätze auf:',
  },
  {
    id: 'up-2',
    ausgangssatz: 'Die Kinder lesen gerne in der Bücherei.',
    satzglieder: ['Die Kinder', 'lesen', 'gerne', 'in der Bücherei'],
    loesungSatz1: 'In der Bücherei lesen die Kinder gerne.',
    loesungSatz2: 'Gerne lesen die Kinder in der Bücherei.',
    anweisung: 'Mache die Umstellprobe und bilde 2 neue Sätze:',
  },
  {
    id: 'up-3',
    ausgangssatz: 'Morgen fahren wir mit dem Fahrrad zur Schule.',
    satzglieder: ['Morgen', 'fahren', 'wir', 'mit dem Fahrrad', 'zur Schule'],
    loesungSatz1: 'Wir fahren morgen mit dem Fahrrad zur Schule.',
    loesungSatz2: 'Mit dem Fahrrad fahren wir morgen zur Schule.',
    anweisung: 'Stelle die Satzglieder um und schreibe 2 Sätze auf:',
  },
]

function parseUmstellprobeItem(raw: unknown, index: number): UmstellprobeItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `up-${index + 1}`)

    const anweisung = typeof obj.anweisung === 'string'
      ? obj.anweisung
      : fallback.anweisung

    const ausgangssatz = typeof obj.ausgangssatz === 'string'
      ? obj.ausgangssatz
      : typeof obj.satz === 'string'
      ? obj.satz
      : fallback.ausgangssatz

    let satzglieder: string[] = []
    if (Array.isArray(obj.satzglieder) && obj.satzglieder.length > 0) {
      satzglieder = obj.satzglieder.map(s => String(s).trim()).filter(Boolean)
    } else if (Array.isArray(obj.bausteine) && obj.bausteine.length > 0) {
      satzglieder = obj.bausteine.map(s => String(s).trim()).filter(Boolean)
    } else {
      satzglieder = fallback.satzglieder
    }

    let loesungSatz1 = fallback.loesungSatz1
    let loesungSatz2 = fallback.loesungSatz2

    if (Array.isArray(obj.loesungen) && obj.loesungen.length >= 2) {
      loesungSatz1 = String(obj.loesungen[0])
      loesungSatz2 = String(obj.loesungen[1])
    } else {
      if (typeof obj.loesungSatz1 === 'string' && obj.loesungSatz1.trim()) {
        loesungSatz1 = obj.loesungSatz1.trim()
      } else if (typeof obj.loesung1 === 'string' && obj.loesung1.trim()) {
        loesungSatz1 = obj.loesung1.trim()
      }

      if (typeof obj.loesungSatz2 === 'string' && obj.loesungSatz2.trim()) {
        loesungSatz2 = obj.loesungSatz2.trim()
      } else if (typeof obj.loesung2 === 'string' && obj.loesung2.trim()) {
        loesungSatz2 = obj.loesung2.trim()
      }
    }

    return {
      id,
      ausgangssatz,
      satzglieder,
      loesungSatz1,
      loesungSatz2,
      anweisung,
    }
  }

  return {
    ...fallback,
    id: `up-${index + 1}`,
  }
}

/**
 * Umstellprobe3Section:
 * Typ: 'umstellprobe_3'
 * 3. Klasse LehrplanPLUS Bayern.
 * Zeigt Satzglieder als bewegliche Bausteine nebeneinander.
 * Schüler schreiben zwei verschiedene umgestellte Sätze auf Lineatur 3.
 */
export const Umstellprobe3Section: React.FC<Umstellprobe3SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseUmstellprobeItem(it, idx))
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
                      text={item.anweisung || 'Stelle die Satzglieder um und schreibe 2 Sätze auf:'}
                      silbenschriftAktiv={silbenschriftAktiv}
                      isBwMode={isBwMode}
                      size="sm"
                    />
                  </div>
                </div>

                {/* Satzglieder als bewegliche Bausteine */}
                <div className="my-2.5 flex flex-wrap items-center gap-1.5 p-2 bg-slate-50/70 border border-slate-200 rounded-md">
                  {item.satzglieder.map((glied, gIdx) => (
                    <div
                      key={gIdx}
                      className={`inline-flex items-center px-2 py-1 rounded border shadow-2xs text-xs font-semibold ${
                        isBwMode
                          ? 'border-gray-500 bg-white text-gray-900'
                          : 'border-slate-300 bg-white text-slate-800'
                      }`}
                    >
                      <span className="text-[10px] text-slate-400 mr-1 select-none font-normal">
                        [{gIdx + 1}]
                      </span>
                      <span>{glied}</span>
                    </div>
                  ))}
                </div>

                {/* 2 Zeilen für umgestellte Sätze */}
                <div className="mt-3 flex flex-col gap-3">
                  {/* Umstellung 1 */}
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                      <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] font-bold">
                        1
                      </span>
                      <span>1. Umstellung:</span>
                    </div>
                    {useLineatur ? (
                      <GrundschulLineatur
                        jahrgangsstufe={3}
                        isSolution={isSolution}
                        solutionText={item.loesungSatz1}
                        isBwMode={isBwMode}
                        showHouse={false}
                        height={22}
                      />
                    ) : (
                      <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1">
                        {isSolution && (
                          <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                            {item.loesungSatz1}
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Umstellung 2 */}
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
                      <span className="w-4 h-4 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-[10px] font-bold">
                        2
                      </span>
                      <span>2. Umstellung:</span>
                    </div>
                    {useLineatur ? (
                      <GrundschulLineatur
                        jahrgangsstufe={3}
                        isSolution={isSolution}
                        solutionText={item.loesungSatz2}
                        isBwMode={isBwMode}
                        showHouse={false}
                        height={22}
                      />
                    ) : (
                      <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1">
                        {isSolution && (
                          <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                            {item.loesungSatz2}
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

export default Umstellprobe3Section
