import React from 'react'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'

export interface VierFaelle3SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

export type FallNummer = 1 | 2 | 3 | 4

export interface VierFaelleItemData {
  id: string
  satz: string
  hervorgehoben: string
  richtigerFall: FallNummer
  frage: string
  anweisung?: string
}

const FAELLE_NAMEN: Record<FallNummer, { titel: string; frageWort: string }> = {
  1: { titel: '1. Fall (Nominativ)', frageWort: 'Wer oder was?' },
  2: { titel: '2. Fall (Genitiv)', frageWort: 'Wessen?' },
  3: { titel: '3. Fall (Dativ)', frageWort: 'Wem?' },
  4: { titel: '4. Fall (Akkusativ)', frageWort: 'Wen oder was?' },
}

const DEFAULT_ITEMS: VierFaelleItemData[] = [
  {
    id: 'vf-1',
    satz: 'Die Kinder füttern den Hund.',
    hervorgehoben: 'den Hund',
    richtigerFall: 4,
    frage: 'Wen oder was füttern die Kinder? – den Hund',
    anweisung: 'Bestimme den Fall des unterstrichenen Nomens:',
  },
  {
    id: 'vf-2',
    satz: 'Der braune Hund bellt laut im Garten.',
    hervorgehoben: 'Der braune Hund',
    richtigerFall: 1,
    frage: 'Wer oder was bellt laut? – Der braune Hund',
    anweisung: 'Bestimme den Fall des unterstrichenen Nomens:',
  },
  {
    id: 'vf-3',
    satz: 'Emma schenkt ihrer Freundin ein Buch.',
    hervorgehoben: 'ihrer Freundin',
    richtigerFall: 3,
    frage: 'Wem schenkt Emma ein Buch? – ihrer Freundin',
    anweisung: 'Bestimme den Fall des unterstrichenen Nomens:',
  },
  {
    id: 'vf-4',
    satz: 'Das Fahrrad meines Bruders ist neu.',
    hervorgehoben: 'meines Bruders',
    richtigerFall: 2,
    frage: 'Wessen Fahrrad ist neu? – meines Bruders',
    anweisung: 'Bestimme den Fall des unterstrichenen Nomens:',
  },
]

function parseFallNummer(raw: unknown): FallNummer {
  if (typeof raw === 'number' && [1, 2, 3, 4].includes(raw)) {
    return raw as FallNummer
  }
  if (typeof raw === 'string') {
    const s = raw.toLowerCase().trim()
    if (s.includes('1') || s.includes('nominativ')) return 1
    if (s.includes('2') || s.includes('genitiv')) return 2
    if (s.includes('3') || s.includes('dativ')) return 3
    if (s.includes('4') || s.includes('akkusativ')) return 4
  }
  return 4
}

function parseVierFaelleItem(raw: unknown, index: number): VierFaelleItemData {
  const fallback = DEFAULT_ITEMS[index % DEFAULT_ITEMS.length]

  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const id = String(obj.id || `vf-${index + 1}`)

    const satz = typeof obj.satz === 'string' && obj.satz.trim().length > 0
      ? obj.satz.trim()
      : typeof obj.sentence === 'string' && obj.sentence.trim().length > 0
      ? obj.sentence.trim()
      : fallback.satz

    const hervorgehoben = typeof obj.hervorgehoben === 'string' && obj.hervorgehoben.trim().length > 0
      ? obj.hervorgehoben.trim()
      : typeof obj.unterstrichen === 'string' && obj.unterstrichen.trim().length > 0
      ? obj.unterstrichen.trim()
      : typeof obj.nomen === 'string' && obj.nomen.trim().length > 0
      ? obj.nomen.trim()
      : fallback.hervorgehoben

    const richtigerFall = parseFallNummer(obj.richtigerFall ?? obj.fall ?? fallback.richtigerFall)

    const frage = typeof obj.frage === 'string' && obj.frage.trim().length > 0
      ? obj.frage.trim()
      : typeof obj.question === 'string' && obj.question.trim().length > 0
      ? obj.question.trim()
      : fallback.frage

    const anweisung = typeof obj.anweisung === 'string'
      ? obj.anweisung
      : fallback.anweisung

    return {
      id,
      satz,
      hervorgehoben,
      richtigerFall,
      frage,
      anweisung,
    }
  }

  return {
    ...fallback,
    id: `vf-${index + 1}`,
  }
}

/**
 * Hebt das gesuchte Nomen im Satz hervor (unterstrichen + fett).
 */
function renderSentenceWithHighlight(satz: string, highlight: string) {
  if (!highlight || !satz.includes(highlight)) {
    return <span>{satz}</span>
  }

  const parts = satz.split(highlight)
  return (
    <span>
      {parts.map((part, idx) => (
        <React.Fragment key={idx}>
          {part}
          {idx < parts.length - 1 && (
            <span className="font-extrabold underline decoration-2 decoration-slate-900 underline-offset-4">
              {highlight}
            </span>
          )}
        </React.Fragment>
      ))}
    </span>
  )
}

/**
 * VierFaelle3Section:
 * Typ: 'vier_faelle_3'
 * 3. Klasse LehrplanPLUS Bayern.
 * Satz mit unterstrichenem/fettem Nomen.
 * 1. Frage nach dem Fall (Wer?, Wessen?, Wem?, Wen oder was?) auf Lineatur 3.
 * 2. 4 Fälle zum Ankreuzen mit w-3.5 h-3.5 Checkboxen.
 */
export const VierFaelle3Section: React.FC<VierFaelle3SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseVierFaelleItem(it, idx))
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

  const alleFaelle: FallNummer[] = [1, 2, 3, 4]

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
                      text={item.anweisung || 'Bestimme den Fall des markierten Nomens:'}
                      silbenschriftAktiv={silbenschriftAktiv}
                      isBwMode={isBwMode}
                      size="sm"
                    />
                  </div>
                </div>

                {/* Satz mit unterstrichenem Nomen */}
                <div className="my-2 p-2 bg-slate-50/60 rounded text-sm text-slate-900 leading-relaxed">
                  {renderSentenceWithHighlight(item.satz, item.hervorgehoben)}
                </div>

                {/* 1. Frage nach dem Fall */}
                <div className="mt-3 flex flex-col gap-1">
                  <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                    <span>Frage nach dem Fall:</span>
                  </div>
                  {useLineatur ? (
                    <GrundschulLineatur
                      jahrgangsstufe={3}
                      isSolution={isSolution}
                      solutionText={item.frage}
                      isBwMode={isBwMode}
                      showHouse={false}
                      height={22}
                    />
                  ) : (
                    <div className="h-6 border-b border-dashed border-slate-400 flex items-end px-1">
                      {isSolution && (
                        <span className={`text-xs font-bold ${isBwMode ? 'text-black' : 'text-emerald-700'}`}>
                          {item.frage}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {/* 2. Fall ankreuzen: 4 Checkboxen */}
                <div className="mt-3">
                  <span className="block text-[11px] font-semibold text-slate-500 mb-1.5">
                    Kreuz den richtigen Fall an:
                  </span>
                  <div className="grid grid-cols-2 gap-x-2 gap-y-1.5 text-xs select-none">
                    {alleFaelle.map((fall) => {
                      const isCorrect = item.richtigerFall === fall
                      const fallMeta = FAELLE_NAMEN[fall]

                      return (
                        <div
                          key={fall}
                          className={`flex items-center gap-1.5 py-0.5 transition-all ${
                            isSolution && isCorrect
                              ? isBwMode
                                ? 'font-black text-black'
                                : 'font-black text-emerald-900'
                              : isSolution
                              ? 'opacity-40 text-slate-400'
                              : 'text-slate-700'
                          }`}
                        >
                          <span
                            className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-xs text-[9px] leading-none font-black flex-shrink-0 ${
                              isSolution && isCorrect
                                ? isBwMode
                                  ? 'border-gray-900 bg-gray-900 text-white'
                                  : 'border-emerald-700 bg-emerald-600 text-white'
                                : 'border-slate-400 bg-white text-transparent'
                            }`}
                          >
                            {isSolution && isCorrect ? '✕' : ''}
                          </span>
                          <span className="truncate" title={fallMeta.titel}>
                            {fallMeta.titel}
                          </span>
                        </div>
                      )
                    })}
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

export default VierFaelle3Section
