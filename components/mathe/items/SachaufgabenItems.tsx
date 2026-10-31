'use client'
import { SachaufgabeIconType, RechengeschichteItemData } from '@/lib/generators/mathe/rechengeschichtenGenerator'


// ═════════════════════════════════════════════════════════════════
// RECHENGESCHICHTEN-KOMPONENTEN (KLASSE 1: TEXT-/SACHAUFGABEN)
// ═════════════════════════════════════════════════════════════════

export function SachaufgabeIconSVG({
  icon,
  colorMode = 'color',
  size = 24,
}: {
  icon: SachaufgabeIconType | string
  colorMode?: 'color' | 'bw'
  size?: number
}) {
  const isBw = colorMode === 'bw'
  const ic = String(icon || '').toLowerCase().trim()

  if (ic === 'apple') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <path
          d="M12 21c-4.2 0-7-3.2-7-7.2 0-3.3 2.1-5.3 4.2-5.3 1.5 0 2.3.8 2.8.8s1.3-.8 2.8-.8c2.1 0 4.2 2 4.2 5.3 0 4-2.8 7.2-7 7.2z"
          fill={isBw ? '#ffffff' : '#f87171'}
          stroke={isBw ? '#000000' : '#dc2626'}
          strokeWidth="1.5"
        />
        <path d="M12 8.5V4.5c1.2 0 2-.6 2-1" stroke={isBw ? '#000000' : '#78350f'} strokeWidth="1.6" strokeLinecap="round" fill="none" />
        <path d="M12 6.5c1.8-1.2 3.8-.3 3.8-.3s-.8 1.8-2 1.8c-1.2 0-1.8-1.5-1.8-1.5z" fill={isBw ? '#94a3b8' : '#22c55e'} stroke={isBw ? '#000000' : '#15803d'} strokeWidth="1" />
      </svg>
    )
  }

  if (ic === 'balloon') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <ellipse cx="12" cy="10" rx="7" ry="8" fill={isBw ? '#ffffff' : '#60a5fa'} stroke={isBw ? '#000000' : '#2563eb'} strokeWidth="1.6" />
        <polygon points="11,18 13,18 12,20" fill={isBw ? '#000000' : '#2563eb'} />
        <path d="M12 20c-1.5 1-1.5 2.5 0 3.5" stroke={isBw ? '#000000' : '#64748b'} strokeWidth="1.3" fill="none" />
      </svg>
    )
  }

  if (ic === 'car') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <path d="M3 14h18l-2-5H7l-2 3H3v2z" fill={isBw ? '#ffffff' : '#fbbf24'} stroke={isBw ? '#000000' : '#d97706'} strokeWidth="1.6" strokeLinejoin="round" />
        <circle cx="7" cy="15.5" r="2.5" fill={isBw ? '#ffffff' : '#334155'} stroke={isBw ? '#000000' : '#0f172a'} strokeWidth="1.5" />
        <circle cx="17" cy="15.5" r="2.5" fill={isBw ? '#ffffff' : '#334155'} stroke={isBw ? '#000000' : '#0f172a'} strokeWidth="1.5" />
      </svg>
    )
  }

  if (ic === 'pencil') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <path
          d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7.5 18.5 3 20l1.5-4.5L16.5 3.5z"
          fill={isBw ? '#ffffff' : '#fde047'}
          stroke={isBw ? '#000000' : '#ca8a04'}
          strokeWidth="1.6"
          strokeLinejoin="round"
        />
        <line x1="14" y1="6" x2="18" y2="10" stroke={isBw ? '#000000' : '#ca8a04'} strokeWidth="1.5" />
      </svg>
    )
  }

  if (ic === 'bird') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <path
          d="M16 6c-2.5 0-4 1.5-5 2.5C9 7.5 6 8.5 5 11.5c-1 3 .5 6.5 3.5 7.5 4 1.2 8-.8 9.5-4.5l3 1-1-3 2.5-1-3-1c-.2-2.5-2-4.5-4.5-4.5z"
          fill={isBw ? '#ffffff' : '#67e8f9'}
          stroke={isBw ? '#000000' : '#0891b2'}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="15.5" cy="9.5" r="1.2" fill={isBw ? '#000000' : '#0e7490'} />
      </svg>
    )
  }

  if (ic === 'football') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <circle cx="12" cy="12" r="9" fill="#ffffff" stroke={isBw ? '#000000' : '#1e293b'} strokeWidth="1.6" />
        <polygon points="12,8 15,10 14,14 10,14 9,10" fill={isBw ? '#000000' : '#1e293b'} />
        <line x1="12" y1="8" x2="12" y2="3.2" stroke={isBw ? '#000000' : '#1e293b'} strokeWidth="1.2" />
        <line x1="15" y1="10" x2="19.5" y2="8" stroke={isBw ? '#000000' : '#1e293b'} strokeWidth="1.2" />
        <line x1="14" y1="14" x2="17.5" y2="18" stroke={isBw ? '#000000' : '#1e293b'} strokeWidth="1.2" />
        <line x1="10" y1="14" x2="6.5" y2="18" stroke={isBw ? '#000000' : '#1e293b'} strokeWidth="1.2" />
        <line x1="9" y1="10" x2="4.5" y2="8" stroke={isBw ? '#000000' : '#1e293b'} strokeWidth="1.2" />
      </svg>
    )
  }

  if (ic === 'candy') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <polygon points="7,12 2.5,7.5 2.5,16.5" fill={isBw ? '#ffffff' : '#f472b6'} stroke={isBw ? '#000000' : '#db2777'} strokeWidth="1.5" strokeLinejoin="round" />
        <polygon points="17,12 21.5,7.5 21.5,16.5" fill={isBw ? '#ffffff' : '#f472b6'} stroke={isBw ? '#000000' : '#db2777'} strokeWidth="1.5" strokeLinejoin="round" />
        <circle cx="12" cy="12" r="5.5" fill={isBw ? '#ffffff' : '#ec4899'} stroke={isBw ? '#000000' : '#be185d'} strokeWidth="1.6" />
      </svg>
    )
  }

  if (ic === 'flower') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <circle cx="12" cy="6" r="3.2" fill={isBw ? '#ffffff' : '#fda4af'} stroke={isBw ? '#000000' : '#e11d48'} strokeWidth="1.2" />
        <circle cx="17.5" cy="10" r="3.2" fill={isBw ? '#ffffff' : '#fda4af'} stroke={isBw ? '#000000' : '#e11d48'} strokeWidth="1.2" />
        <circle cx="15.5" cy="16.5" r="3.2" fill={isBw ? '#ffffff' : '#fda4af'} stroke={isBw ? '#000000' : '#e11d48'} strokeWidth="1.2" />
        <circle cx="8.5" cy="16.5" r="3.2" fill={isBw ? '#ffffff' : '#fda4af'} stroke={isBw ? '#000000' : '#e11d48'} strokeWidth="1.2" />
        <circle cx="6.5" cy="10" r="3.2" fill={isBw ? '#ffffff' : '#fda4af'} stroke={isBw ? '#000000' : '#e11d48'} strokeWidth="1.2" />
        <circle cx="12" cy="12" r="3.2" fill={isBw ? '#000000' : '#facc15'} stroke={isBw ? '#000000' : '#ca8a04'} strokeWidth="1.4" />
      </svg>
    )
  }

  if (ic === 'book') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" stroke={isBw ? '#000000' : '#4338ca'} strokeWidth="1.6" fill="none" />
        <path d="M6.5 2H20v19H6.5A2.5 2.5 0 0 1 4 18.5v-14A2.5 2.5 0 0 1 6.5 2z" fill={isBw ? '#ffffff' : '#c7d2fe'} stroke={isBw ? '#000000' : '#4338ca'} strokeWidth="1.6" />
        <line x1="8" y1="7" x2="16" y2="7" stroke={isBw ? '#000000' : '#4338ca'} strokeWidth="1.4" strokeLinecap="round" />
        <line x1="8" y1="11" x2="14" y2="11" stroke={isBw ? '#000000' : '#4338ca'} strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    )
  }

  if (ic === 'star') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <polygon
          points="12,2 15,8.5 22,9.3 17,14.2 18.2,21.2 12,17.8 5.8,21.2 7,14.2 2,9.3 9,8.5"
          fill={isBw ? '#ffffff' : '#fde047'}
          stroke={isBw ? '#000000' : '#ca8a04'}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
      </svg>
    )
  }

  if (ic === 'fish') {
    return (
      <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
        <path
          d="M2 12 C6 7, 14 7, 20 12 C14 17, 6 17, 2 12 Z M20 12 L22 8 L22 16 Z"
          fill={isBw ? '#ffffff' : '#7dd3fc'}
          stroke={isBw ? '#000000' : '#0284c7'}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <circle cx="7" cy="11" r="1.2" fill={isBw ? '#000000' : '#0369a1'} />
      </svg>
    )
  }

  // marble
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" className="inline-block select-none flex-shrink-0">
      <circle cx="12" cy="12" r="8.5" fill={isBw ? '#ffffff' : '#c084fc'} stroke={isBw ? '#000000' : '#7e22ce'} strokeWidth="1.6" />
      <ellipse cx="9" cy="9" rx="3" ry="1.5" transform="rotate(-30 9 9)" fill="#ffffff" opacity={isBw ? 0.4 : 0.8} />
    </svg>
  )
}


export function parseRechengeschichteItemData(
  item: unknown,
  index = 0
): RechengeschichteItemData | null {
  const letters = ['a', 'b', 'c', 'd']
  const defaultPrefix = `${letters[index] || index + 1})`

  if (!item) return null
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    if (typeof obj.num1 === 'number' && typeof obj.num2 === 'number' && typeof obj.result === 'number') {
      return {
        prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
        storySentence1: String(obj.storySentence1 || ''),
        storySentence2: String(obj.storySentence2 || ''),
        questionText: String(obj.questionText || ''),
        icon: (obj.icon || 'apple') as SachaufgabeIconType,
        num1: obj.num1,
        op: (obj.op === '-' ? '-' : '+') as '+' | '-',
        num2: obj.num2,
        result: obj.result,
        answerPrefix: String(obj.answerPrefix || 'Es sind jetzt'),
        answerSuffix: String(obj.answerSuffix || 'Äpfel.'),
        nounPlural: String(obj.nounPlural || 'Äpfel'),
      }
    }
  }
  return null
}


export function renderStorySentenceWithInlineIcons(
  sentence: string,
  icon: SachaufgabeIconType,
  colorMode: 'color' | 'bw'
) {
  const parts = sentence.split(/(\d+)/g)
  return (
    <>
      {parts.map((part, pIdx) => {
        if (/^\d+$/.test(part)) {
          return (
            <span key={pIdx} className="font-bold text-slate-900 inline-flex items-center gap-0.5 mx-0.5">
              <span>{part}</span>
              <SachaufgabeIconSVG icon={icon} colorMode={colorMode} size={15} />
            </span>
          )
        }
        return <span key={pIdx}>{part}</span>
      })}
    </>
  )
}


export function RechengeschichteCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: RechengeschichteItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const {
    prefix,
    storySentence1,
    storySentence2,
    questionText,
    icon,
    num1,
    op,
    num2,
    result,
    answerPrefix,
    answerSuffix,
  } = data

  const getFieldWidth = (val: number) => {
    const digits = Math.max(1, String(Math.abs(val)).length)
    // Mindestens 24 CSS-px je Ziffer (z. B. 1 Ziffer: 40px, 2 Ziffern: 62px, 3 Ziffern: 87px, 4 Ziffern: 112px)
    return Math.max(40, digits * 25 + 12)
  }
  const w1 = getFieldWidth(num1)
  const w2 = getFieldWidth(num2)
  const wRes = getFieldWidth(result)

  return (
    <div className="py-3.5 space-y-3 font-sans border-b border-gray-200/80 last:border-b-0 print:border-gray-300">
      {/* 1. Kurze Rechengeschichte mit fettgedruckten Zahlen & Mini-SVG */}
      <div className="flex items-start gap-2">
        <span className="font-bold text-gray-950 font-mono text-sm select-none min-w-[20px] pt-0.5">
          {prefix}
        </span>
        <div className="flex-1 text-xs sm:text-sm text-slate-800 leading-snug">
          <span>{renderStorySentenceWithInlineIcons(storySentence1, icon, colorMode)} </span>
          <span>{renderStorySentenceWithInlineIcons(storySentence2, icon, colorMode)} </span>
          <span className="font-semibold text-slate-900 block mt-1">{questionText}</span>
        </div>
        <div className="flex-shrink-0 pt-0.5">
          <SachaufgabeIconSVG icon={icon} colorMode={colorMode} size={24} />
        </div>
      </div>

      {/* 2. Strukturierte Rechnungs-Kästchen */}
      <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100 print:border-gray-200">
        <span className={`text-[11px] sm:text-xs font-semibold uppercase tracking-wide min-w-[62px] select-none font-mono ${
          isSolution && !isBw ? 'text-emerald-800' : 'text-gray-500'
        }`}>
          Rechnung:
        </span>
        <div className="flex items-center gap-1.5 font-mono select-none flex-wrap">
          {/* Zahl 1 */}
          <div
            style={{ width: `${w1}px`, minWidth: `${w1}px` }}
            className={`h-8 min-h-[30px] border-2 rounded-lg flex items-center justify-center font-bold text-sm ${
              isSolution
                ? isBw
                  ? 'border-black text-black bg-white'
                  : 'border-emerald-600 text-emerald-700 bg-white'
                : isBw
                  ? 'border-slate-600 border-dashed bg-white'
                  : 'border-slate-400 border-dashed bg-white'
            }`}
          >
            {isSolution ? num1 : ''}
          </div>
          {/* Operator (+ / -) */}
          <div
            className={`w-8 h-8 min-w-[32px] min-h-[30px] border-2 rounded-lg flex items-center justify-center font-bold text-sm ${
              isSolution
                ? isBw
                  ? 'border-black text-black bg-white'
                  : 'border-emerald-600 text-emerald-700 bg-white'
                : isBw
                  ? 'border-slate-600 border-dashed bg-white'
                  : 'border-slate-400 border-dashed bg-white'
            }`}
          >
            {isSolution ? op : ''}
          </div>
          {/* Zahl 2 */}
          <div
            style={{ width: `${w2}px`, minWidth: `${w2}px` }}
            className={`h-8 min-h-[30px] border-2 rounded-lg flex items-center justify-center font-bold text-sm ${
              isSolution
                ? isBw
                  ? 'border-black text-black bg-white'
                  : 'border-emerald-600 text-emerald-700 bg-white'
                : isBw
                  ? 'border-slate-600 border-dashed bg-white'
                  : 'border-slate-400 border-dashed bg-white'
            }`}
          >
            {isSolution ? num2 : ''}
          </div>
          <span className={`font-bold text-base mx-0.5 select-none ${
            isSolution ? (isBw ? 'text-black' : 'text-emerald-700') : 'text-gray-400'
          }`}>=</span>
          {/* Ergebnis */}
          <div
            style={{ width: `${wRes}px`, minWidth: `${wRes}px` }}
            className={`h-8 min-h-[30px] border-2 rounded-lg flex items-center justify-center font-bold text-sm ${
              isSolution
                ? isBw
                  ? 'border-black text-black bg-white'
                  : 'border-emerald-600 text-emerald-700 bg-white'
                : isBw
                  ? 'border-slate-600 border-dashed bg-white'
                  : 'border-slate-400 border-dashed bg-white'
            }`}
          >
            {isSolution ? result : ''}
          </div>
        </div>
      </div>

      {/* 3. Vorgefertigter Lücken-Antwortsatz */}
      <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100 print:border-gray-200 flex-wrap text-xs sm:text-sm">
        <span className={`text-[11px] sm:text-xs font-semibold uppercase tracking-wide min-w-[62px] select-none font-mono ${
          isSolution && !isBw ? 'text-emerald-800' : 'text-gray-500'
        }`}>
          Antwort:
        </span>
        <span className={`select-none ${
          isSolution
            ? isBw
              ? 'text-black font-medium'
              : 'text-emerald-700 font-medium'
            : 'text-slate-800'
        }`}>
          {answerPrefix}
        </span>
        <div
          style={{ width: `${wRes}px`, minWidth: `${wRes}px` }}
          className={`h-8 min-h-[30px] border-2 rounded-lg inline-flex items-center justify-center font-mono font-bold text-sm select-none ${
            isSolution
              ? isBw
                ? 'border-black text-black bg-white'
                : 'border-emerald-600 text-emerald-700 bg-white'
              : isBw
                ? 'border-slate-600 border-dashed bg-white'
                : 'border-slate-400 border-dashed bg-white'
          }`}
        >
          {isSolution ? result : ''}
        </div>
        <span className={`select-none ${
          isSolution
            ? isBw
              ? 'text-black font-medium'
              : 'text-emerald-700 font-medium'
            : 'text-slate-800'
        }`}>
          {answerSuffix}
        </span>
      </div>
    </div>
  )
}
