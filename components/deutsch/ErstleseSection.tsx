import React from 'react'
import { LesespurItemData } from '@/lib/generators/deutsch/deutschGenerator1Klasse'
import { SilbenText } from './SilbenText'
import { DeutschIcon } from './DeutschIcons'
import { GrundschulLineatur } from './GrundschulLineatur'

export interface ErstleseSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseErstleseItem(raw: unknown, index: number): LesespurItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const satz = typeof obj.satz === 'string'
      ? obj.satz
      : typeof obj.text === 'string'
      ? obj.text
      : `Das ist ein Lama.`
    const loesungsNummer = typeof obj.loesungsNummer === 'number' ? obj.loesungsNummer : index + 1
    const bildBeschreibung = typeof obj.bildBeschreibung === 'string'
      ? obj.bildBeschreibung
      : 'Passendes Bild'
    const iconKey = typeof obj.iconKey === 'string' ? obj.iconKey : 'lama'
    const falscheBilder = Array.isArray(obj.falscheBilder)
      ? (obj.falscheBilder as { iconKey: string; label: string }[])
      : undefined
    const frage = typeof obj.frage === 'string' ? obj.frage : 'Passt das Bild zum Satz?'
    const stimmteAussage = typeof obj.stimmteAussage === 'boolean'
      ? obj.stimmteAussage
      : typeof obj.loesung === 'string'
      ? !obj.loesung.toLowerCase().includes('nicht')
      : true

    return {
      id: String(obj.id || `lese-${index + 1}`),
      satz,
      loesungsNummer,
      bildBeschreibung,
      iconKey,
      falscheBilder,
      frage,
      stimmteAussage,
    }
  }

  const str = String(raw || 'Das ist ein Lama.')
  return {
    id: `lese-${index + 1}`,
    satz: str,
    loesungsNummer: index + 1,
    bildBeschreibung: 'Passendes Bild',
    iconKey: 'lama',
    frage: 'Passt das Bild zum Satz?',
    stimmteAussage: true,
  }
}

/**
 * ErstleseSection:
 * Druckfertige DIN-A4-Aufgabenkarte für 'Erstes Lesen & Satz-Bild-Verständnis'.
 *
 * Design-Vorgaben:
 * - Klassische Nummerierung: a), b), c) linksbündig
 * - Aussage mit SilbenText (mit echten Wort-Leerzeichen)
 * - Ankreuz-Optionen als saubere Druck-Kästchen: [ ] Stimmt   [ ] Stimmt nicht
 * - Eindeutige, unmissverständlich am Bild prüfbare Aussagen mit gemischten Lösungen
 * - 3-Spalten-Grid (grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5)
 */
export const ErstleseSection: React.FC<ErstleseSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseErstleseItem(it, idx))
  const gridColsClass = parsedItems.length === 1
    ? 'grid-cols-1 max-w-md mx-auto'
    : parsedItems.length === 2 || parsedItems.length === 4
    ? 'grid-cols-2 gap-8'
    : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className={`grid ${gridColsClass} w-full`}>
        {parsedItems.map((item, itemIdx) => {
          const taskLetter = String.fromCharCode(97 + itemIdx) + ')'
          const isStimmt = item.stimmteAussage !== false

          return (
            <div
              key={item.id || itemIdx}
              className="relative flex flex-col justify-between break-inside-avoid py-1 px-1 select-none"
            >
              {/* Header: a), b), c) linksbündig */}
              <div className="w-full flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                <span className="font-bold text-sm text-slate-800 tracking-tight">
                  {taskLetter}
                </span>
              </div>

              {/* Kurzer Erstlese-Satz mit SilbenText */}
              <div className="my-1 text-base sm:text-lg font-bold text-slate-900 leading-snug select-none">
                <SilbenText
                  text={item.satz}
                  silbenschriftAktiv={silbenschriftAktiv}
                  isBwMode={isBwMode}
                  size="lg"
                />
              </div>

              {/* Bild und saubere Druck-Ankreuzkästchen: [ ] Stimmt   [ ] Stimmt nicht */}
              <div className="flex items-center justify-between gap-3 my-1.5">
                {/* SVG-Bild zum Satz (ungerahmt) */}
                <div className="flex items-center justify-center flex-shrink-0">
                  <DeutschIcon
                    name={item.iconKey}
                    colorMode={isBwMode ? 'bw' : 'color'}
                    size={44}
                  />
                </div>

                {/* Ankreuz-Kästchen: [ ] Stimmt   [ ] Stimmt nicht (kompakt w-4 h-4) */}
                <div className="flex-1 flex flex-col justify-center gap-1.5">
                  {/* Option: Stimmt */}
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800 select-none">
                    <div
                      className={`w-4 h-4 rounded-xs border flex items-center justify-center text-[10px] font-black ${
                        isSolution && isStimmt
                          ? isBwMode
                            ? 'border-gray-900 bg-gray-900 text-white'
                            : 'border-green-600 bg-green-600 text-white'
                          : 'border-slate-400 bg-white text-transparent'
                      }`}
                    >
                      {isSolution && isStimmt ? '✓' : ''}
                    </div>
                    <span>Stimmt</span>
                  </div>

                  {/* Option: Stimmt nicht */}
                  <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 select-none">
                    <div
                      className={`w-4 h-4 rounded-xs border flex items-center justify-center text-[10px] font-black ${
                        isSolution && !isStimmt
                          ? isBwMode
                            ? 'border-gray-900 bg-gray-900 text-white'
                            : 'border-green-600 bg-green-600 text-white'
                          : 'border-slate-400 bg-white text-transparent'
                      }`}
                    >
                      {isSolution && !isStimmt ? '✓' : ''}
                    </div>
                    <span>Stimmt nicht</span>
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

export default ErstleseSection
