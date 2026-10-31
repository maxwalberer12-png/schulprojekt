import React from 'react'
import { LeseMalAuftragItemData } from '@/lib/generators/deutsch/deutschGenerator1Klasse'
import { SilbenText } from './SilbenText'
import { DeutschIcon } from './DeutschIcons'

export interface LeseMalAuftragSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseLeseMalItem(raw: unknown, index: number): LeseMalAuftragItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const satz = typeof obj.satz === 'string' ? obj.satz : 'Die Sonne ist gelb.'
    const auftrag = typeof obj.auftrag === 'string' ? obj.auftrag : 'Male die Sonne gelb aus.'
    const silben = Array.isArray(obj.silben) && obj.silben.length > 0
      ? (obj.silben as string[])
      : satz.split(' ')
    const iconKey = typeof obj.iconKey === 'string' ? obj.iconKey : 'sun'
    const zielFarbe = typeof obj.zielFarbe === 'string' ? obj.zielFarbe : 'gelb'
    const farbHex = typeof obj.farbHex === 'string' ? obj.farbHex : '#eab308'
    const loesungHinweis = typeof obj.loesungHinweis === 'string'
      ? obj.loesungHinweis
      : `Das Bild ist in ${zielFarbe} ausgemalt.`

    return {
      id: String(obj.id || `lesemal-${index + 1}`),
      satz,
      auftrag,
      silben,
      iconKey,
      zielFarbe,
      farbHex,
      loesungHinweis,
    }
  }

  return {
    id: `lesemal-${index + 1}`,
    satz: 'Die Sonne ist gelb.',
    auftrag: 'Male die Sonne gelb aus.',
    silben: ['Die', 'Son', 'ne', 'ist', 'gelb.'],
    iconKey: 'sun',
    zielFarbe: 'gelb',
    farbHex: '#eab308',
    loesungHinweis: 'Sonne in Gelb angemalt.',
  }
}

/**
 * LeseMalAuftragSection:
 * Druckfertiges, kompaktes Schulbuch-Layout für 'Lese-Mal-Aufträge'.
 * Nummeriert mit a), b), SilbenText mit Wort-Leerzeichen (Fix gegen Zusammenkleben),
 * kindgerechter Malrahmen mit Icon und deutlichem Farbauftrag.
 */
export const LeseMalAuftragSection: React.FC<LeseMalAuftragSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = true,
  className = '',
}) => {
  const parsedItems = items.map((raw, idx) => parseLeseMalItem(raw, idx))
  if (parsedItems.length === 0) return null

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 w-full">
        {parsedItems.map((item, idx) => {
          const letter = `${String.fromCharCode(97 + idx)})`

          return (
            <div
              key={item.id || idx}
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid flex flex-col justify-between select-none"
            >
              <div>
                {/* Header: Buchstabe a), b) (Farbindikator NUR im Lösungsmodus für Lehrkraft!) */}
                <div className="flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                  <span className="font-bold text-slate-800 text-sm">
                    {letter}
                  </span>
                  {isSolution && (
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded border border-emerald-300 bg-emerald-50 text-xs font-semibold text-emerald-800">
                      <span
                        className="w-2.5 h-2.5 rounded-full border border-slate-400"
                        style={{ backgroundColor: item.farbHex }}
                      />
                      {item.zielFarbe}
                    </span>
                  )}
                </div>

                {/* Satz mit sauberem SilbenText (text={item.satz} für echte Wort-Leerzeichen!) */}
                <div className="my-1.5 text-base sm:text-lg font-bold text-slate-900 leading-snug">
                  <SilbenText
                    text={item.satz}
                    silbenschriftAktiv={silbenschriftAktiv}
                    isBwMode={isBwMode}
                    size="base"
                  />
                </div>

                {/* Kindgerechter Ausmal-Rahmen (großzügiger Zeichenbereich zum Ausmalen) */}
                <div
                  className={`my-2 p-3 rounded-lg border-2 border-dashed flex flex-col items-center justify-center min-h-[140px] transition-all ${
                    isSolution
                      ? 'border-emerald-400 bg-emerald-50/20'
                      : 'border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-center">
                    <DeutschIcon
                      name={item.iconKey}
                      colorMode={isSolution && !isBwMode ? 'color' : 'bw'}
                      size={76}
                    />
                  </div>

                  {isSolution && (
                    <span className="mt-1 text-[10px] font-bold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded border border-emerald-300">
                      ✓ In {item.zielFarbe} angemalt
                    </span>
                  )}
                </div>
              </div>

              {/* Hilfszeile nur im Lösungsmodus anzeigen */}
              {isSolution && (
                <div className="mt-1 pt-1 border-t border-slate-100 text-xs text-emerald-700 italic">
                  {item.auftrag}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default LeseMalAuftragSection
