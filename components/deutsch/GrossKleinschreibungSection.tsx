import React from 'react'
import { GrossKleinschreibungItemData } from '@/lib/generators/deutsch/deutschGenerator1Klasse'
import { SilbenText } from './SilbenText'
import { GrundschulLineatur } from './GrundschulLineatur'
import { DeutschIcon } from './DeutschIcons'

export interface GrossKleinschreibungSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseGrossKleinItem(raw: unknown, index: number): GrossKleinschreibungItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const fehlerSatz = typeof obj.fehlerSatz === 'string' ? obj.fehlerSatz : 'das lama frisst gras.'
    const korrekterSatz = typeof obj.korrekterSatz === 'string' ? obj.korrekterSatz : 'Das Lama frisst Gras.'
    const korrekturen = Array.isArray(obj.korrekturen) && obj.korrekturen.length > 0
      ? (obj.korrekturen as GrossKleinschreibungItemData['korrekturen'])
      : [
          { wortFalsch: 'das', wortRichtig: 'Das', grund: 'Satzanfang' as const },
          { wortFalsch: 'lama', wortRichtig: 'Lama', grund: 'Namenwort' as const },
        ]
    const iconKey = typeof obj.iconKey === 'string' ? obj.iconKey : 'lama'
    const erklaerung = typeof obj.erklaerung === 'string'
      ? obj.erklaerung
      : 'Satzanfänge und Namenwörter werden großgeschrieben.'

    return {
      id: String(obj.id || `grossklein-${index + 1}`),
      fehlerSatz,
      korrekterSatz,
      korrekturen,
      iconKey,
      erklaerung,
    }
  }

  return {
    id: `grossklein-${index + 1}`,
    fehlerSatz: 'das lama frisst gras.',
    korrekterSatz: 'Das Lama frisst Gras.',
    korrekturen: [
      { wortFalsch: 'das', wortRichtig: 'Das', grund: 'Satzanfang' },
      { wortFalsch: 'lama', wortRichtig: 'Lama', grund: 'Namenwort' },
      { wortFalsch: 'gras', wortRichtig: 'Gras', grund: 'Namenwort' },
    ],
    iconKey: 'lama',
    erklaerung: 'Satzanfang und Namenwörter großschreiben.',
  }
}

/**
 * GrossKleinschreibungSection:
 * Druckfertiges, kompaktes Schulbuch-Layout für 'Groß- und Kleinschreibung'.
 * Nummeriert mit a), b), SilbenText mit Wort-Leerzeichen für fehlerhaften und korrekten Satz,
 * ungerahmte Grundschullineatur zum Aufschreiben.
 */
export const GrossKleinschreibungSection: React.FC<GrossKleinschreibungSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = true,
  className = '',
}) => {
  const parsedItems = items.map((raw, idx) => parseGrossKleinItem(raw, idx))
  if (parsedItems.length === 0) return null

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className="grid grid-cols-1 gap-3 max-w-3xl mx-auto w-full">
        {parsedItems.map((item, idx) => {
          const letter = `${String.fromCharCode(97 + idx)})`

          return (
            <div
              key={item.id || idx}
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid select-none"
            >
              {/* Header: Buchstabe a), b) + Icon */}
              <div className="flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                <span className="font-bold text-slate-800 text-sm">
                  {letter}
                </span>
                {item.iconKey && (
                  <div className="flex-shrink-0">
                    <DeutschIcon
                      name={item.iconKey}
                      colorMode={isBwMode ? 'bw' : 'color'}
                      size={24}
                    />
                  </div>
                )}
              </div>

              {/* Satzdarstellung frei auf dem Blatt (OHNE innere Box) */}
              <div className="text-base sm:text-lg font-bold text-slate-900 leading-snug my-1">
                <SilbenText
                  text={isSolution ? item.korrekterSatz : item.fehlerSatz}
                  silbenschriftAktiv={silbenschriftAktiv}
                  isBwMode={isBwMode}
                  size="base"
                />
              </div>

              {/* Lösungs-Hinweis */}
              {isSolution && (
                <div className="mt-0.5 text-xs text-emerald-800 font-medium flex items-center justify-between">
                  <span>
                    ✓ Groß: {item.korrekturen.map((k) => `${k.wortRichtig} (${k.grund})`).join(', ')}
                  </span>
                </div>
              )}

              {/* Ungerahmte Grundschullineatur (Höhe 38px) */}
              <div className="mt-1.5">
                <GrundschulLineatur
                  height={38}
                  solutionText={item.korrekterSatz}
                  isSolution={isSolution}
                  showHouse={true}
                  isBwMode={isBwMode}
                />
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default GrossKleinschreibungSection
