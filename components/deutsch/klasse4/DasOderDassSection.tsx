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

/** Product exercise within the LehrplanPLUS double year 3/4, not an annual requirement. */
export const DasOderDassSection: React.FC<DasOderDassSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map(parseDasOderDassItem)
  if (!parsedItems.length) return null
  const solutionColor = isBwMode ? '#111111' : '#047857'
  return (
    <div className={`w-full py-2 text-base leading-relaxed ${className}`.trim()} style={{ color: isBwMode ? '#111111' : '#0f172a' }}>
      <p className="mb-3">
        <SilbenText text="Setze das oder dass ein, am Satzanfang groß. Schreibe den vollständigen Satz auf."
          silbenschriftAktiv={silbenschriftAktiv} isBwMode={isBwMode} size="base"
          className={isBwMode ? '[&_*]:!text-[#111111] [&_*]:!decoration-[#111111]' : ''} />
      </p>
      <p className="mb-4">Kreuze das richtige Wort an. Prüfe mit dieses/jenes oder welches, ohne Sinn und Satzbau zu verändern. Begründe deine Wahl. Weitere passende Ersatzproben und sinngemäße Begründungen sind richtig.</p>
      <div className="flex flex-col gap-5">
        {parsedItems.map((item, index) => {
          const parts = item.satzMitLuecke.split(/_{3,}/)
          return (
            <div key={item.id || index} data-dasdass-item={item.id} className="w-full break-inside-avoid print:break-inside-avoid">
              <p className="mb-2 font-bold" data-item-number={index + 1}>{index + 1}.</p>
              <p data-gap-sentence="" className="mb-2 leading-loose">
                {parts.map((part, pIdx) => (
                  <React.Fragment key={pIdx}>
                    <span>{part}</span>
                    {pIdx < parts.length - 1 && (
                      <span data-gap="" aria-label={isSolution ? undefined : 'Wortlücke'} className="inline-block align-baseline mx-1 border border-dashed text-center font-bold"
                        style={{ minWidth: 76, minHeight: 32, borderColor: isBwMode ? '#555555' : '#64748b', color: isSolution ? solutionColor : undefined }}>
                        {isSolution ? (pIdx === 0 && !part.trim() ? item.loesung[0].toUpperCase() + item.loesung.slice(1) : item.loesung) : null}
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </p>
              <div className="mb-3 flex flex-wrap gap-4" aria-label="Wort auswählen">
                {(['das', 'dass'] as const).map(word => (
                  <span key={word} className="inline-flex items-center gap-2" style={{ minHeight: 32, color: isSolution && item.loesung === word ? solutionColor : undefined }}>
                    <span data-choice={word} className="inline-flex items-center justify-center border font-bold"
                      style={{ width: 24, height: 24, borderColor: isBwMode ? '#555555' : '#64748b' }}>{isSolution && item.loesung === word ? 'X' : null}</span>
                    {word}
                  </span>
                ))}
              </div>
              <p>Vollständiger Satz:</p>
              {isSolution && <p data-complete-sentence="" className="font-bold break-words" style={{ color: solutionColor }}>{item.ganzerSatz}</p>}
              <div data-writing-space="sentence" style={{ minHeight: 60 }}>
                {useLineatur && [0, 1].map(line => <GrundschulLineatur key={line} jahrgangsstufe={4} height={30} isBwMode={isBwMode} showHouse={false} />)}
              </div>
              <p>Begründung mit Ersatzprobe:</p>
              {isSolution && <p data-reason="" className="break-words" style={{ color: solutionColor }}><strong>{item.wortart}: </strong>{item.ersatzprobe}</p>}
              <div data-writing-space="reason" style={{ minHeight: 60 }}>
                {useLineatur && [0, 1].map(line => <GrundschulLineatur key={line} jahrgangsstufe={4} height={30} isBwMode={isBwMode} showHouse={false} />)}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default DasOderDassSection
