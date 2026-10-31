import React from 'react'
import { NomenVerbAdjektiv2ItemData } from '@/lib/generators/deutsch/deutschGenerator2Klasse'
import { SilbenText } from '../SilbenText'

export interface NomenVerbAdjektiv2SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseNomenVerbAdjektiv2Item(raw: unknown, index: number): NomenVerbAdjektiv2ItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    return {
      id: String(obj.id || `nva2-${index + 1}`),
      wort: typeof obj.wort === 'string' ? obj.wort : 'Hund',
      wortart: obj.wortart === 'Nomen' || obj.wortart === 'Verb' || obj.wortart === 'Adjektiv' ? obj.wortart : 'Nomen',
    }
  }
  return {
    id: `nva2-${index + 1}`,
    wort: String(raw || 'Hund'),
    wortart: 'Nomen',
  }
}

export const NomenVerbAdjektiv2Section: React.FC<NomenVerbAdjektiv2SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = true,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseNomenVerbAdjektiv2Item(it, idx))
  if (parsedItems.length === 0) return null

  const gridColsClass =
    parsedItems.length === 1
      ? 'max-w-md mx-auto grid-cols-1'
      : parsedItems.length === 2 || parsedItems.length === 4
      ? 'grid-cols-2 gap-8'
      : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6'

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className={`grid ${gridColsClass} w-full`}>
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

              <div className="my-1.5 text-center">
                <SilbenText
                  text={item.wort}
                  silbenschriftAktiv={silbenschriftAktiv}
                  isBwMode={isBwMode}
                  size="xl"
                  className="font-bold"
                />
              </div>

              {/* Ankreuzoptionen: [ ] Nomen  [ ] Verb  [ ] Adjektiv */}
              <div className="flex items-center justify-center gap-2 my-1 text-xs">
                {(['Nomen', 'Verb', 'Adjektiv'] as const).map((wa) => {
                  const isCorrect = item.wortart === wa
                  return (
                    <label
                      key={wa}
                      className={`flex items-center gap-1 px-2 py-0.5 rounded border ${
                        isSolution && isCorrect
                          ? isBwMode
                            ? 'border-black bg-gray-100 font-bold'
                            : 'border-emerald-500 bg-emerald-50 text-emerald-800 font-bold'
                          : 'border-slate-300 text-slate-700'
                      }`}
                    >
                      <span className="font-mono text-[11px] font-bold">
                        [{isSolution && isCorrect ? 'X' : ' '}]
                      </span>
                      <span>{wa}</span>
                    </label>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
