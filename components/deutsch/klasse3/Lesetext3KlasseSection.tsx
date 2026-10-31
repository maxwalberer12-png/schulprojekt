import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'

export interface Lesetext3KlasseSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

export interface LesetextFrage {
  id?: string
  frage: string
  musterantwort: string
}

export interface LesetextItemData {
  id: string
  titel: string
  thema?: string
  text: string
  fragen: LesetextFrage[]
  anweisung?: string
}

const DEFAULT_ITEMS: LesetextItemData[] = [
  {
    id: 'lt-1',
    titel: 'Der schlaue Igel im Herbst',
    thema: 'Lesen – Mit Texten umgehen',
    anweisung: 'Lies den Text aufmerksam durch und beantworte die Fragen in ganzen Sätzen:',
    text: 'Wenn die Tage im Herbst kühler werden, sucht der kleine Igel emsig nach Nahrung. Er frisst besonders gern Käfer, Regenwürmer und Schnecken. Damit er den langen Winter gut übersteht, frisst er sich eine dicke Speckschicht an. Zwischen Laubhaufen und totem Holz baut er sich ein geschütztes, warmes Nest für den Winterschlaf. Sobald der erste Frost kommt, rollt er sich zu einer festen Stachelkugel zusammen und schläft bis zum Frühling. Wir Menschen können den Igeln helfen, indem wir Laubhaufen im Garten liegen lassen.',
    fragen: [
      {
        frage: 'Was frisst der Igel vor dem Winter besonders gern?',
        musterantwort: 'Der Igel frisst besonders gern Käfer, Regenwürmer und Schnecken.',
      },
      {
        frage: 'Wo baut sich der Igel sein Nest für den Winterschlaf?',
        musterantwort: 'Er baut sich sein Nest zwischen Laubhaufen und totem Holz.',
      },
      {
        frage: 'Wie können Menschen den Igeln im Garten helfen?',
        musterantwort: 'Die Menschen können Laubhaufen im Garten für die Igel liegen lassen.',
      },
    ],
  },
  {
    id: 'lt-2',
    titel: 'Die fleißigen Honigbienen',
    thema: 'Lesen – Sachunterricht vernetzt',
    anweisung: 'Lies den Sachtext genau und antworte im ganzen Satz:',
    text: 'Im Sommer summt es laut auf den blühenden Wiesen. Tausende Honigbienen fliegen von Blüte zu Blüte und sammeln süßen Nektar sowie gelben Blütenstaub. Im Bienenstock übergeben die Sammlerinnen den Nektar an die Stockbienen, die daraus wertvollen Honig herstellen. Die Königin legt unermüdlich Eier, damit das Bienenvolk stark bleibt. Mit einem besonderen Schwänzeltanz zeigen sich die Bienen gegenseitig, wo die besten Futterquellen liegen.',
    fragen: [
      {
        frage: 'Was sammeln die Bienen auf der Wiese?',
        musterantwort: 'Die Bienen sammeln süßen Nektar und gelben Blütenstaub.',
      },
      {
        frage: 'Wie zeigen sich die Bienen, wo es Futter gibt?',
        musterantwort: 'Sie zeigen sich den Weg mit einem besonderen Schwänzeltanz.',
      },
      {
        frage: 'Welche wichtige Aufgabe hat die Bienenkönigin?',
        musterantwort: 'Die Bienenkönigin legt unermüdlich Eier für das Volk.',
      },
    ],
  },
]

function parseLesetextItem(raw: unknown, index: number): LesetextItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `lt-${index + 1}`)

    const titel = typeof obj.titel === 'string' && obj.titel.trim().length > 0
      ? obj.titel.trim()
      : typeof obj.title === 'string' && obj.title.trim().length > 0
      ? obj.title.trim()
      : fallback.titel

    const thema = typeof obj.thema === 'string' ? obj.thema : fallback.thema
    const anweisung = typeof obj.anweisung === 'string' ? obj.anweisung : fallback.anweisung

    const text = typeof obj.text === 'string' && obj.text.trim().length > 0
      ? obj.text.trim()
      : typeof obj.inhalt === 'string' && obj.inhalt.trim().length > 0
      ? obj.inhalt.trim()
      : fallback.text

    let fragen: LesetextFrage[] = fallback.fragen
    if (Array.isArray(obj.fragen) && obj.fragen.length > 0) {
      fragen = obj.fragen.map((f, fIdx) => {
        if (typeof f === 'object' && f !== null) {
          const fObj = f as Record<string, unknown>
          return {
            id: String(fObj.id || `f-${fIdx + 1}`),
            frage: typeof fObj.frage === 'string' ? fObj.frage : String(fObj.question || `Frage ${fIdx + 1}`),
            musterantwort: typeof fObj.musterantwort === 'string'
              ? fObj.musterantwort
              : typeof fObj.loesung === 'string'
              ? fObj.loesung
              : typeof fObj.antwort === 'string'
              ? fObj.antwort
              : '',
          }
        }
        return {
          id: `f-${fIdx + 1}`,
          frage: String(f),
          musterantwort: '',
        }
      })
    } else if (Array.isArray(obj.questions) && obj.questions.length > 0) {
      fragen = obj.questions.map((f, fIdx) => {
        if (typeof f === 'object' && f !== null) {
          const fObj = f as Record<string, unknown>
          return {
            id: `f-${fIdx + 1}`,
            frage: String(fObj.frage || fObj.question || ''),
            musterantwort: String(fObj.musterantwort || fObj.answer || fObj.loesung || ''),
          }
        }
        return { id: `f-${fIdx + 1}`, frage: String(f), musterantwort: '' }
      })
    }

    return {
      id,
      titel,
      thema,
      text,
      fragen,
      anweisung,
    }
  }

  return {
    ...fallback,
    id: `lt-${index + 1}`,
  }
}

/**
 * Lesetext3KlasseSection:
 * Typ: 'lesetext_3klasse'
 * 3. Klasse LehrplanPLUS Bayern.
 * Luftiger, ungerahmter Schulbuch-Lesetext (5-6 Sätze, text-sm sm:text-base leading-relaxed)
 * mit 2-3 nummerierten Verständnisfragen und Lineatur 3 zur Beantwortung im ganzen Satz.
 */
export const Lesetext3KlasseSection: React.FC<Lesetext3KlasseSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseLesetextItem(it, idx))
  if (parsedItems.length === 0) return null

  // Bei Texten standardmäßig volle Breite / max-w-3xl
  const gridColsClass = parsedItems.length === 1
    ? 'max-w-3xl mx-auto w-full'
    : 'grid grid-cols-1 gap-10 w-full max-w-4xl mx-auto'

  return (
    <div className={`w-full py-2 ${className}`.trim()}>
      <div className={gridColsClass}>
        {parsedItems.map((item, itemIdx) => {
          const letter = `${String.fromCharCode(97 + itemIdx)})`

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
                        text={item.anweisung || 'Lies den Text und beantworte die Fragen im ganzen Satz:'}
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

                {/* Lesetext-Bereich: Luftig, ungerahmt im echten Schulbuchstil */}
                <div className="my-3 px-1">
                  <h3 className="font-bold text-base sm:text-lg text-slate-900 mb-2 tracking-tight">
                    {item.titel}
                  </h3>
                  <p className="text-sm sm:text-base leading-relaxed text-slate-800 text-justify font-sans">
                    {item.text}
                  </p>
                </div>

                {/* Feiner Trenner zu den Verständnisfragen */}
                <div className="mt-4 pt-2 border-t border-slate-200">
                  <span className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-2">
                    Fragen zum Text:
                  </span>

                  {/* Fragenliste */}
                  <div className="flex flex-col gap-3.5">
                    {item.fragen.map((fr, fIdx) => (
                      <div key={fr.id || fIdx} className="flex flex-col gap-1">
                        <div className="flex items-baseline gap-1.5 text-xs sm:text-sm font-semibold text-slate-800">
                          <span className="text-slate-500 font-bold">{fIdx + 1}.</span>
                          <span>{fr.frage}</span>
                        </div>

                        {/* Antwortzeile mit Lineatur 3 */}
                        {useLineatur ? (
                          <div className="w-full mt-0.5">
                            <GrundschulLineatur
                              jahrgangsstufe={3}
                              isSolution={isSolution}
                              solutionText={fr.musterantwort}
                              isBwMode={isBwMode}
                              showHouse={false}
                              height={24}
                            />
                          </div>
                        ) : (
                          <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1 mt-0.5">
                            {isSolution && (
                              <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                                {fr.musterantwort}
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

export default Lesetext3KlasseSection
