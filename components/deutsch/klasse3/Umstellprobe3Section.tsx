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

  return (
    <div className={`w-full py-2 text-base leading-normal ${isBwMode ? 'umstellprobe3-bw' : ''} ${className}`.trim()}
      style={isBwMode ? { color: '#000000' } : undefined}>
      {isBwMode && <style>{`.umstellprobe3-bw, .umstellprobe3-bw * {
        color: #000000 !important;
        border-color: #555555 !important;
        text-decoration-color: #000000 !important;
      }`}</style>}
      <p className="mb-3">
        Schreibe zwei verschiedene neue Aussagesätze, nicht den Ausgangssatz.
        Verwende alle Wörter genau einmal und lass die Wortgruppen zusammen.
        Beginne groß, behalte sonst die Schreibung bei und setze einen Punkt am Ende.
      </p>
      {isSolution && (
        <p className="mb-3 text-base leading-normal">
          Beispiellösungen. Weitere sinnvolle Umstellungen sind richtig: alle Wörter genau einmal,
          Wortgruppen zusammen, gebeugter Verbteil an der zweiten Stelle (nach dem ersten Satzglied),
          zweiter Prädikatsteil am Ende. Zwei verschiedene neue Aussagesätze, nicht der Ausgangssatz;
          Satzanfang groß, sonst Schreibung beibehalten, Punkt am Ende.
          Getrennte Prädikatsteile gehören zusammen und sind keine Teile des Objekts.
        </p>
      )}
      <div className="w-full space-y-5">
        {parsedItems.map((item, itemIdx) => {
          const letter = `${String.fromCharCode(97 + itemIdx)})`

          return (
            <div
              key={item.id || itemIdx}
              data-umstell-item={item.id}
              className="w-full py-1 break-inside-avoid print:break-inside-avoid"
            >
              <div>
                {/* Header ohne Box */}
                <div className="flex items-baseline gap-2 mb-2">
                  <span className="font-bold">{letter}</span>
                  <div className="min-w-0">
                    <SilbenText
                      text={item.anweisung || 'Stelle die Satzglieder um und schreibe 2 Sätze auf:'}
                      silbenschriftAktiv={silbenschriftAktiv}
                      isBwMode={isBwMode}
                      size="base"
                    />
                  </div>
                </div>

                <p className="mb-2" data-original-sentence="true">Ausgangssatz: {item.ausgangssatz}</p>
                <p className="mb-2">Bausteine: Wortgruppen bleiben zusammen. Getrennte Prädikatsteile gehören zusammen.</p>
                <div className="my-2 flex flex-wrap items-center gap-2">
                  {item.satzglieder.map((glied, gIdx) => (
                    <div
                      key={gIdx}
                      data-word-group="true"
                      className="inline-flex items-center px-2 py-1 border font-semibold"
                      style={{ whiteSpace: 'nowrap', borderColor: isBwMode ? '#555555' : '#64748b' }}
                    >
                      <span className="mr-2 font-normal">
                        [{gIdx + 1}]
                      </span>
                      <span>{glied}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-col gap-3">
                  {[item.loesungSatz1, item.loesungSatz2].map((solution, index) => (
                    <div key={index}>
                      <p>{index + 1}. Umstellung{isSolution ? ' (Beispiel)' : ''}:</p>
                      <div data-writing-space={index + 1} style={{ minHeight: '60px' }}>
                        {isSolution ? (
                          <p data-example-sentence="true" className="font-bold leading-loose"
                            style={{ color: isBwMode ? '#000000' : '#047857', overflowWrap: 'anywhere' }}>
                            {solution}
                          </p>
                        ) : useLineatur ? (
                          <>
                            <GrundschulLineatur jahrgangsstufe={3} height={30} isBwMode={isBwMode} showHouse={false} />
                            <GrundschulLineatur jahrgangsstufe={3} height={30} isBwMode={isBwMode} showHouse={false} />
                          </>
                        ) : null}
                      </div>
                    </div>
                  ))}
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
