import React from 'react'
import { SilbenboegenItemData } from '@/lib/generators/deutsch/deutschGenerator1Klasse'
import { SilbenText } from './SilbenText'
import { DeutschIcon, hasDeutschIcon } from './DeutschIcons'

export interface SilbenboegenSectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseSilbenItem(raw: unknown, index: number): SilbenboegenItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    const wort = typeof obj.wort === 'string' ? obj.wort : `Wort ${index + 1}`
    const artikel = (obj.artikel === 'der' || obj.artikel === 'die' || obj.artikel === 'das')
      ? obj.artikel
      : 'das'
    const silben = Array.isArray(obj.silben) && obj.silben.length > 0
      ? (obj.silben as string[])
      : [wort]
    const silbenAnzahl = typeof obj.silbenAnzahl === 'number'
      ? obj.silbenAnzahl
      : silben.length
    const iconKey = typeof obj.iconKey === 'string' ? obj.iconKey : wort.toLowerCase()
    const zeigeSilbenTrenner = Boolean(obj.zeigeSilbenTrenner)

    return {
      id: String(obj.id || `silbe-${index + 1}`),
      wort,
      artikel,
      silben,
      silbenAnzahl,
      iconKey,
      zeigeSilbenTrenner,
    }
  }

  const str = String(raw || `Wort ${index + 1}`)
  return {
    id: `silbe-${index + 1}`,
    wort: str,
    artikel: 'das',
    silben: [str],
    silbenAnzahl: 1,
    iconKey: str.toLowerCase(),
  }
}

/**
 * SilbenboegenSection:
 * Druckfertige DIN-A4-Aufgabenkarte für 'Silben schwingen & Silbenbögen zeichnen'.
 *
 * Design-Vorgaben:
 * - Linksbündige klassische Nummerierung: a), b), c)
 * - Keine Web-Badges, kein Artikel-Spoiler
 * - Wort zusammenhängend mit leichtem Letter-Spacing (tracking-widest)
 * - Darunter Freiraum für Silbenbögen und Kästchen: Silben: [ ]
 * - 3-Spalten-Grid (grid-cols-1 sm:grid-cols-3 gap-3.5)
 */
export const SilbenboegenSection: React.FC<SilbenboegenSectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseSilbenItem(it, idx))
  const gridColsClass = parsedItems.length === 1
    ? 'grid-cols-1 max-w-md mx-auto'
    : parsedItems.length === 2 || parsedItems.length === 4
    ? 'grid-cols-2 gap-4 sm:gap-6 print:grid-cols-2'
    : 'grid-cols-3 gap-3.5 print:grid-cols-3'

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className={`grid ${gridColsClass} w-full`}>
        {parsedItems.map((item, itemIdx) => {
          const silben = item.silben && item.silben.length > 0 ? item.silben : [item.wort]
          const taskLetter = String.fromCharCode(97 + itemIdx) + ')'

          return (
            <div
              key={item.id || itemIdx}
              className="relative flex flex-col items-center justify-between break-inside-avoid py-1 px-1 select-none"
            >
              {/* Klassische Teilaufgaben-Nummerierung a), b), c) linksbündig */}
              <div className="w-full flex items-center justify-between mb-0.5">
                <span className="font-bold text-sm text-slate-800 tracking-tight">
                  {taskLetter}
                </span>
              </div>

              {/* Kindgerechtes SVG-Icon (nur wenn Icon existiert, ungerahmt) */}
              {hasDeutschIcon(item.iconKey || item.wort) && (
                <div className="my-0.5 flex items-center justify-center">
                  <DeutschIcon
                    name={item.iconKey || item.wort}
                    colorMode={isBwMode ? 'bw' : 'color'}
                    size={42}
                  />
                </div>
              )}

              {/* Wort zusammenhängend mit leichtem Letter-Spacing (tracking-widest) */}
              <div className="w-full my-1.5 flex flex-col items-center">
                <div className="text-lg sm:text-xl font-extrabold tracking-widest select-none text-center">
                  <SilbenText
                    text={item.wort}
                    silben={silben}
                    silbenschriftAktiv={isSolution && silbenschriftAktiv}
                    isBwMode={isBwMode}
                    size="xl"
                    className="tracking-widest"
                  />
                </div>

                {/* Freiraum für Silbenbögen unter den Silben: Schüler zeichnen frei selbst! */}
                <div className="flex items-center justify-center gap-2 mt-1 w-full min-h-[26px]">
                  {isSolution ? (
                    silben.map((syl, sylIdx) => {
                      const archWidth = Math.max(34, Math.min(64, syl.length * 14 + 16))
                      return (
                        <div
                          key={sylIdx}
                          style={{ width: `${archWidth}px` }}
                          className="h-6 flex items-center justify-center"
                        >
                          <svg
                            className="w-full h-5 overflow-visible block"
                            viewBox="0 0 60 22"
                            preserveAspectRatio="none"
                            role="img"
                            aria-label={`Silbenbogen ${sylIdx + 1}`}
                          >
                            <path
                              d="M 3,3 Q 30,22 57,3"
                              stroke={isBwMode ? '#111827' : '#16a34a'}
                              fill="none"
                              strokeWidth="2.4"
                              strokeLinecap="round"
                            />
                          </svg>
                        </div>
                      )
                    })
                  ) : (
                    /* Freie, unvoreingenommene Zeichenfläche für Schüler */
                    <div
                      className="w-36 h-7 min-h-[28px] border-b border-dashed border-slate-300"
                      aria-label="Zeichenfläche für Silbenbögen"
                    />
                  )}
                </div>
              </div>

              {/* Kästchen: Silben: [  ] (kompakt w-6 h-6) */}
              <div className="mt-0.5 flex items-center gap-1.5 text-slate-700">
                <span className="text-xs font-semibold">Silben:</span>
                <div
                  className={`w-6 h-6 rounded-xs border flex items-center justify-center font-bold text-xs select-none ${
                    isSolution
                      ? isBwMode
                        ? 'border-gray-900 bg-white text-black font-extrabold'
                        : 'border-green-600 bg-green-50 text-green-800 font-extrabold'
                      : 'border-slate-400 bg-white text-transparent'
                  }`}
                >
                  {isSolution ? item.silbenAnzahl : ''}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default SilbenboegenSection
