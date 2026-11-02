import React from 'react'
import { AbschreibUebungItemData } from '@/lib/generators/deutsch/deutschGenerator1Klasse'
import { SilbenText } from './SilbenText'
import { GrundschulLineatur } from './GrundschulLineatur'
import { DeutschIcon } from './DeutschIcons'

export interface AbschreibUebungSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
  jahrgangsstufe?: 1 | 2 | 3 | 4
  extraZeilen?: number
}

function parseAbschreibItem(raw: unknown, index: number): AbschreibUebungItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const vorlageSatz = typeof obj.vorlageSatz === 'string' ? obj.vorlageSatz : 'Das Lama ist da.'
    const silben = Array.isArray(obj.silben) && obj.silben.length > 0
      ? (obj.silben as string[])
      : vorlageSatz.split(' ')
    const woerterAnzahl = typeof obj.woerterAnzahl === 'number'
      ? obj.woerterAnzahl
      : vorlageSatz.split(' ').length
    const tipp = typeof obj.tipp === 'string'
      ? obj.tipp
      : 'Achte auf den großen Satzanfang und den Punkt am Ende!'
    const iconKey = typeof obj.iconKey === 'string' ? obj.iconKey : 'lama'

    return {
      id: String(obj.id || `abschreiben-${index + 1}`),
      vorlageSatz,
      silben,
      woerterAnzahl,
      tipp,
      iconKey,
    }
  }

  return {
    id: `abschreiben-${index + 1}`,
    vorlageSatz: 'Das Lama ist da.',
    silben: ['Das', 'La', 'ma', 'ist', 'da.'],
    woerterAnzahl: 4,
    tipp: 'Achte auf den großen Satzanfang und den Punkt am Ende!',
    iconKey: 'lama',
  }
}

/**
 * AbschreibUebungSection:
 * Druckfertiges, kompaktes Schulbuch-Layout für 'Sätze sauber abschreiben'.
 * Nummeriert mit a), b), SilbenText mit echten Wort-Leerzeichen (Fix gegen Zusammenkleben),
 * ungerahmte Grundschullineatur (kein grauer Kasten darum herum).
 */
export const AbschreibUebungSection: React.FC<AbschreibUebungSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = true,
  className = '',
  jahrgangsstufe = 1,
  extraZeilen = 0,
}) => {
  const parsedItems = items.map((raw, idx) => parseAbschreibItem(raw, idx))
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

              {/* Vorlage: SilbenText frei auf dem Blatt (OHNE innere Box) */}
              <div className="text-base sm:text-lg font-bold text-slate-900 leading-snug my-1 break-words">
                <SilbenText
                  text={item.vorlageSatz}
                  silbenschriftAktiv={silbenschriftAktiv}
                  isBwMode={isBwMode}
                  size="base"
                />
              </div>

              {/* Ungerahmte Grundschullineatur */}
              <div className="mt-1.5 flex flex-col gap-1.5">
                <GrundschulLineatur
                  height={jahrgangsstufe === 1 ? 40 : 30}
                  solutionText={item.vorlageSatz}
                  isSolution={isSolution}
                  jahrgangsstufe={jahrgangsstufe}
                  showHouse={jahrgangsstufe <= 2}
                  isBwMode={isBwMode}
                />
                {extraZeilen > 0 && Array.from({ length: extraZeilen }).map((_, lineIdx) => (
                  <GrundschulLineatur
                    key={`extra-line-${lineIdx}`}
                    height={jahrgangsstufe === 1 ? 40 : 30}
                    isSolution={false}
                    jahrgangsstufe={jahrgangsstufe}
                    showHouse={jahrgangsstufe <= 2}
                    isBwMode={isBwMode}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default AbschreibUebungSection
