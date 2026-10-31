import React from 'react'
import { Satzarten2ItemData } from '@/lib/generators/deutsch/deutschGenerator2Klasse'
import { SilbenText } from '../SilbenText'

export interface Satzarten2SectionProps {
  items: unknown[]
  isSolution?: boolean
  isBwMode?: boolean
  silbenschriftAktiv?: boolean
  useLineatur?: boolean
  className?: string
}

function parseSatzarten2Item(raw: unknown, index: number): Satzarten2ItemData {
  if (typeof raw === 'object' && raw !== null) {
    const obj = raw as Record<string, unknown>
    return {
      id: String(obj.id || `sa2-${index + 1}`),
      satz: typeof obj.satz === 'string' ? obj.satz : 'Der Hund rennt durch den Garten',
      satzart: obj.satzart === 'Aussagesatz' || obj.satzart === 'Fragesatz' || obj.satzart === 'Ausrufesatz' ? obj.satzart : 'Aussagesatz',
      zeichen: obj.zeichen === '.' || obj.zeichen === '?' || obj.zeichen === '!' ? obj.zeichen : '.',
    }
  }
  return {
    id: `sa2-${index + 1}`,
    satz: 'Der Hund rennt durch den Garten',
    satzart: 'Aussagesatz',
    zeichen: '.',
  }
}

export const Satzarten2Section: React.FC<Satzarten2SectionProps> = ({
  items,
  isSolution = false,
  isBwMode = false,
  silbenschriftAktiv = false,
  className = '',
}) => {
  const parsedItems = items.map((it, idx) => parseSatzarten2Item(it, idx))
  if (parsedItems.length === 0) return null

  return (
    <div className={`w-full py-1.5 ${className}`.trim()}>
      <div className="grid grid-cols-1 gap-3 max-w-3xl mx-auto w-full">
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

              <div className="my-1 text-sm font-semibold text-slate-900">
                <SilbenText
                  text={item.satz}
                  silbenschriftAktiv={silbenschriftAktiv}
                  isBwMode={isBwMode}
                  size="base"
                />
              </div>

              {/* Ankreuzoptionen: Aussagesatz (.)  Fragesatz (?)  Ausrufesatz (!) */}
              <div className="flex flex-wrap items-center gap-2.5 my-1 text-xs">
                {(['Aussagesatz', 'Fragesatz', 'Ausrufesatz'] as const).map((sa) => {
                  const isCorrect = item.satzart === sa
                  const symbol = sa === 'Aussagesatz' ? '(.)' : sa === 'Fragesatz' ? '(?)' : '(!)'
                  return (
                    <label
                      key={sa}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded border ${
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
                      <span>{sa}</span>
                      <span className="text-slate-400 font-mono">{symbol}</span>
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
