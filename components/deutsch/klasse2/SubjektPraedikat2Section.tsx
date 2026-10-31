import React from 'react'
import { SubjektPraedikat2ItemData } from '@/lib/generators/deutsch/deutschGenerator2Klasse'
import { GrundschulLineatur } from '../GrundschulLineatur'
import { SilbenText } from '../SilbenText'

export interface SubjektPraedikat2SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseSubjektPraedikat2Item(raw: unknown, index: number): SubjektPraedikat2ItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    return {
      id: String(obj.id || `sp2-${index + 1}`),
      satz: typeof obj.satz === 'string' ? obj.satz : 'Emma malt ein schönes Bild.',
      subjekt: typeof obj.subjekt === 'string' ? obj.subjekt : 'Emma',
      praedikat: typeof obj.praedikat === 'string' ? obj.praedikat : 'malt',
    }
  }
  return {
    id: `sp2-${index + 1}`,
    satz: 'Emma malt ein schönes Bild.',
    subjekt: 'Emma',
    praedikat: 'malt',
  }
}

export const SubjektPraedikat2Section: React.FC<SubjektPraedikat2SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  useLineatur = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseSubjektPraedikat2Item(it, idx))
  if (parsedItems.length === 0) return null

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className="grid grid-cols-1 gap-4 max-w-3xl mx-auto w-full">
        {parsedItems.map((item, itemIdx) => {
          const letter = `${String.fromCharCode(97 + itemIdx)})`
          return (
            <div
              key={item.id || itemIdx}
              className="py-1 px-1 break-inside-avoid print:break-inside-avoid flex flex-col justify-between select-none"
            >
              <div className="w-full flex items-center justify-between pb-0.5 mb-1 border-b border-slate-100">
                <span className="font-bold text-slate-800 text-sm">{letter}</span>
              </div>

              {/* Satzdarstellung */}
              <div className="my-1 text-sm sm:text-base font-semibold text-slate-900">
                <SilbenText
                  text={item.satz}
                  silbenschriftAktiv={silbenschriftAktiv}
                  isBwMode={isBwMode}
                  size="base"
                />
              </div>

              {/* 2 Zeilen: Subjekt & Prädikat */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1.5">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-slate-600 font-medium">
                    Wer oder was? → <strong className="text-slate-800">Subjekt:</strong>
                  </span>
                  {useLineatur ? (
                    <GrundschulLineatur
                      jahrgangsstufe={2}
                      vorlageText=""
                      solutionText={item.subjekt}
                      isSolution={isSolution}
                      isBwMode={isBwMode}
                    />
                  ) : (
                    <div className="border-b border-slate-400 h-6 text-sm text-emerald-700">
                      {isSolution ? item.subjekt : ''}
                    </div>
                  )}
                </div>

                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-slate-600 font-medium">
                    Was tut ...? → <strong className="text-slate-800">Prädikat:</strong>
                  </span>
                  {useLineatur ? (
                    <GrundschulLineatur
                      jahrgangsstufe={2}
                      vorlageText=""
                      solutionText={item.praedikat}
                      isSolution={isSolution}
                      isBwMode={isBwMode}
                    />
                  ) : (
                    <div className="border-b border-slate-400 h-6 text-sm text-emerald-700">
                      {isSolution ? item.praedikat : ''}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
