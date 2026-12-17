'use client'
import React from 'react'
import { DiagrammKlasse2ItemData, TabelleKlasse2ItemData, KombinatorikKlasse2ItemData } from '@/lib/generators/mathe/klasse2Generator'
import { SchriftlichItemData, RundenItemData, StellenwertMillionItemData, FlaecheUmfangItemData, GewichteHohlmasseItemData, DiagrammItemData, computeWrittenMultiplicationSteps, computeWrittenDivisionSteps } from '@/lib/generators/mathe/grade34Generator'
import { WrittenCalcGridItemData, StellenwertHZEItemData, DienesTausenderItemData, NachbarzahlenK3ItemData, Zahlenstrahl1000ItemData, HalbschriftlichK3ItemData, HalbschriftlichMultItemData, WuerfelnetzItemData, WuerfelgebaeudeItemData, RechtWinkelItemData, WaageItemData, MessbecherItemData, FahrplanItemData, WahrscheinlichkeitItemData, calculateEntbuendelnGeneral, calculateCarriesGeneral } from '@/lib/generators/mathe/klasse3Generator'
import { renderWorksheetItem } from "./WorksheetItemRenderers"


// ── 20. BarChartKlasse2Card (Säulendiagramm) ─────────────────────────
export function parseDiagrammKlasse2ItemData(item: unknown): DiagrammKlasse2ItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  return {
    title: String(obj.title || 'Lieblingstiere der Klasse 2a'),
    categories: Array.isArray(obj.categories)
      ? (obj.categories as { label: string; count: number; color: string }[])
      : [],
    questions: Array.isArray(obj.questions)
      ? (obj.questions as { question: string; solution: string }[])
      : [],
  }
}


export function BarChartKlasse2Card({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: DiagrammKlasse2ItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { title, categories, questions } = data
  const chartHeight = 110
  const chartWidth = 220
  const maxVal = Math.max(10, Math.ceil(Math.max(0, ...categories.map((cat) => cat.count)) / 2) * 2)

  return (
    <div className="py-1.5 space-y-2 break-inside-avoid">
      <div className="font-bold text-xs text-slate-700 flex items-center justify-between">
        <span>Säulendiagramm: {title}</span>
      </div>

      <div className="flex flex-col md:flex-row items-center justify-around gap-4 py-1">
        {/* SVG Säulendiagramm */}
        <div className="p-1 flex-shrink-0">
          <svg
            width={chartWidth}
            height={chartHeight + 25}
            viewBox={`0 0 ${chartWidth} ${chartHeight + 25}`}
            className="overflow-visible select-none"
          >
            {Array.from({ length: maxVal + 1 }, (_, v) => v).map((v) => {
              const y = chartHeight - (v / maxVal) * chartHeight + 10
              return (
                <g key={`y-${v}`}>
                  <line x1={25} y1={y} x2={chartWidth - 10} y2={y} stroke="#e2e8f0" strokeWidth="0.8" />
                  {v % 2 === 0 && <text x={20} y={y + 3} textAnchor="end" fontSize="8" fontFamily="monospace" fill="#64748b">
                    {v}
                  </text>}
                </g>
              )
            })}

            {categories.map((cat, cIdx) => {
              const barWidth = 28
              const gap = 16
              const x = 32 + cIdx * (barWidth + gap)
              const bHeight = (cat.count / maxVal) * chartHeight
              const y = chartHeight - bHeight + 10
              return (
                <g key={`bar-${cIdx}`}>
                  <rect
                    x={x}
                    y={y}
                    width={barWidth}
                    height={bHeight}
                    rx={2}
                    fill={isBw ? '#94a3b8' : cat.color}
                    stroke="#1e293b"
                    strokeWidth="1.2"
                  />
                  <text
                    x={x + barWidth / 2}
                    y={chartHeight + 22}
                    textAnchor="middle"
                    fontSize="8.5"
                    fontWeight="bold"
                    fill="#1e293b"
                  >
                    {cat.label}
                  </text>
                </g>
              )
            })}
          </svg>
        </div>

        {/* Ablese-Fragen */}
        <div className="flex-1 space-y-2 text-xs">
          {questions.map((q, qIdx) => (
            <div key={qIdx} className="space-y-1">
              <span className="text-slate-700 font-medium">{q.question}</span>
              <div
                className={`min-h-[26px] px-2 py-0.5 rounded border-2 flex items-center font-mono text-xs ${
                  isSolution
                    ? isBw ? 'border-black text-black bg-white' : 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                    : 'border-slate-400 border-dashed bg-white text-transparent'
                }`}
              >
                {isSolution ? q.solution : ''}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}


// ── 21. TabelleKlasse2Card & KombinatorikKlasse2Card ─────────────────
export function parseTabelleKlasse2ItemData(item: unknown, index = 0): TabelleKlasse2ItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)']
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : letters[index] || `${index + 1})`,
    fruit: String(obj.fruit || 'Obst'),
    count: Number(obj.count ?? 0),
  }
}


export function TabelleKlasse2Source({ items }: { items: unknown[] }) {
  const rows = items.map((item, index) => parseTabelleKlasse2ItemData(item, index)).filter((row): row is TabelleKlasse2ItemData => row !== null)
  return (
    <div className="col-span-full">
      <table className="w-full border-collapse text-sm text-slate-900 mb-3">
        <caption className="text-left font-bold mb-2">Pausenobst – Datentabelle</caption>
        <thead><tr><th scope="col" className="border border-slate-400 p-2 text-left">Obst</th><th scope="col" className="border border-slate-400 p-2 text-left">Anzahl (Stück)</th></tr></thead>
        <tbody>{rows.map((row, index) => (
          <tr key={index}><th scope="row" className="border border-slate-400 p-2 text-left font-normal">{row.fruit}</th><td className="border border-slate-400 p-2">{row.count}</td></tr>
        ))}</tbody>
      </table>
    </div>
  )
}


export function TabelleKlasse2Card({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: TabelleKlasse2ItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, fruit, count } = data

  return (
    <div className="py-1 space-y-1 font-mono text-xs sm:text-sm break-inside-avoid">
      <div className="flex items-center gap-2 font-sans text-xs text-slate-600">
        <span className="font-bold text-gray-500 font-mono text-sm min-w-[20px]">{prefix}</span>
        <span>Wie viele Stück {fruit} sind es?</span>
      </div>
      <div className="flex items-center gap-2 pl-6">
        <span className="font-bold text-slate-800">{fruit}:</span>
        <div className="inline-flex items-center gap-1.5 shrink-0">
          <div
            className={`inline-flex px-2 h-7 min-w-[60px] shrink-0 rounded border-2 items-center justify-center font-bold text-xs sm:text-sm ${
              isSolution
                ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white text-transparent'
            }`}
          >
            {isSolution ? count : ''}
          </div>
          <span className="font-bold text-slate-800 shrink-0">Stück</span>
        </div>
      </div>
    </div>
  )
}


export function parseKombinatorikKlasse2ItemData(item: unknown): KombinatorikKlasse2ItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const itemsA = Array.isArray(obj.itemsA)
    ? (obj.itemsA as string[])
    : Array.isArray(obj.set1)
    ? (obj.set1 as string[])
    : []
  const itemsB = Array.isArray(obj.itemsB)
    ? (obj.itemsB as string[])
    : Array.isArray(obj.set2)
    ? (obj.set2 as string[])
    : []
  const categoryA = String(obj.categoryA || obj.labelA || (obj.context === 'Eisdiele' ? 'Behälter' : 'Auswahl 1'))
  const categoryB = String(obj.categoryB || obj.labelB || (obj.context === 'Eisdiele' ? 'Eissorten' : 'Auswahl 2'))
  const solutionCount = Number(obj.solutionCount ?? obj.totalCombinations ?? ((itemsA.length * itemsB.length) || 6))
  const problemText = String(
    obj.problemText || obj.question || 'Finde alle verschiedenen Möglichkeiten und schreibe sie auf.'
  )

  return {
    prefix: String(obj.prefix || 'a)'),
    problemText,
    categoryA,
    itemsA,
    categoryB,
    itemsB,
    solutionCount,
  }
}


export function KombinatorikKlasse2Card({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: KombinatorikKlasse2ItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, problemText, categoryA, itemsA, categoryB, itemsB, solutionCount } = data
  const combinations: string[] = []
  for (const a of itemsA) {
    for (const b of itemsB) {
      combinations.push(`${a} + ${b}`)
    }
  }

  const numSlots = Math.max(6, solutionCount || combinations.length || 6)

  return (
    <div className="py-1.5 space-y-2 break-inside-avoid">
      <div className="flex items-start gap-2">
        <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">{prefix}</span>
        <span className="text-xs sm:text-sm text-slate-800 font-medium">{problemText}</span>
      </div>

      <div className="grid grid-cols-2 gap-3 py-1 text-xs">
        <div>
          <span className="font-bold block text-slate-800 mb-1">{categoryA || 'Auswahl 1'} ({itemsA.length}):</span>
          <div className="flex flex-wrap gap-1.5">
            {itemsA.map((it, idx) => (
              <span key={idx} className="px-2 py-0.5 rounded bg-white border border-slate-200 font-medium text-slate-700">
                {it}
              </span>
            ))}
          </div>
        </div>
        <div>
          <span className="font-bold block text-slate-800 mb-1">{categoryB || 'Auswahl 2'} ({itemsB.length}):</span>
          <div className="flex flex-wrap gap-1.5">
            {itemsB.map((it, idx) => (
              <span key={idx} className="px-2 py-0.5 rounded bg-white border border-slate-200 font-medium text-slate-700">
                {it}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Arbeitsfläche / Auflistung oder Skizze: 6 Zeilen mit je mind. 28px Höhe (min-h-[168px]) */}
      <div className="pt-1">
        <span className="text-[11px] font-sans font-medium text-slate-600 block mb-1.5">
          {isSolution ? 'Alle Möglichkeiten aufgelistet:' : 'Schreibe oder zeichne hier alle Möglichkeiten auf:'}
        </span>
        {isSolution ? (
          <div className="w-full rounded border border-emerald-200 bg-emerald-50/40 p-2 min-h-[168px] flex flex-col justify-around text-xs sm:text-sm font-mono text-emerald-900">
            {combinations.map((c, cIdx) => (
              <div key={cIdx} className="flex items-center gap-2 h-7 border-b border-emerald-200/80 last:border-b-0">
                <span className="text-emerald-700 font-bold min-w-[22px]">{cIdx + 1}.</span>
                <span className="font-medium">{c}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="w-full rounded border border-dashed border-slate-300 bg-white p-2 min-h-[168px] flex flex-col justify-around">
            {Array.from({ length: numSlots }, (_, idx) => (
              <div key={idx} className="flex items-center gap-2 h-7 border-b border-slate-300 print:border-slate-400 last:border-b-0">
                <span className="text-slate-400 font-mono text-xs min-w-[22px]">{idx + 1}.</span>
                <span className="flex-1" />
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-1 font-mono text-xs sm:text-sm">
        <span className="font-sans font-medium text-slate-700">Rechnung / Ergebnis:</span>
        <div className="inline-flex items-center gap-1.5 shrink-0">
          <div
            className={`inline-flex px-3 h-8 min-w-[150px] shrink-0 rounded border-2 items-center justify-center font-bold text-xs sm:text-sm ${
              isSolution
                ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white text-transparent'
            }`}
          >
            {isSolution ? `${itemsA.length} · ${itemsB.length} = ${solutionCount}` : ''}
          </div>
          <span className="font-medium text-slate-700 shrink-0">Möglichkeiten</span>
        </div>
      </div>
    </div>
  )
}


// ── 22. SachaufgabeStructuredCard (Klasse 1-4 Sachaufgaben) ───────────
export interface SachaufgabeStructuredItemData {
  prefix: string
  storyText: string
  questionText: string
  calculation: string
  answerText: string
}


export function parseSachaufgabeStructuredData(
  item: unknown,
  solutionItem: unknown,
  index = 0
): SachaufgabeStructuredItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (!item) return null

  // If object
  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    let calculation = String(obj.calculation || obj.rechnung || '')
    let answerText = String(obj.answerText || obj.answer || obj.antwort || '')
    const storyText = String(obj.storyText || obj.text || '')
    const questionText = String(obj.questionText || obj.question || obj.frage || '')

    if (!calculation && typeof solutionItem === 'object' && solutionItem !== null) {
      const sObj = solutionItem as Record<string, unknown>
      calculation = String(sObj.calculation || sObj.rechnung || '')
      if (!answerText) answerText = String(sObj.answerText || sObj.answer || sObj.antwort || '')
    }

    return {
      prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
      storyText,
      questionText,
      calculation,
      answerText,
    }
  }

  // If string
  if (typeof item === 'string') {
    const s = item.trim()
    const prefixMatch = s.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const clean = prefixMatch ? s.slice(prefixMatch[0].length).trim() : s

    let storyText = clean
    let questionText = ''
    let calculation = ''
    let answerText = ''

    const frageIdx = clean.search(/Frage\s*:/i)
    const rechnungIdx = clean.search(/Rechnung\s*:/i)
    const antwortIdx = clean.search(/Antwort\s*:/i)

    if (frageIdx !== -1) {
      storyText = clean.slice(0, frageIdx).trim()
      const endFrage = rechnungIdx !== -1 ? rechnungIdx : rechnungIdx !== -1 ? rechnungIdx : clean.length
      questionText = clean.slice(frageIdx, endFrage).replace(/Frage\s*:\s*/i, '').trim()
    }

    const solStr = typeof solutionItem === 'string' ? solutionItem : ''
    if (solStr) {
      const sFrageIdx = solStr.search(/Frage\s*:/i)
      const sRechnungIdx = solStr.search(/Rechnung\s*:/i)
      const sAntwortIdx = solStr.search(/Antwort\s*:/i)

      if (!questionText && sFrageIdx !== -1) {
        const endF = sRechnungIdx !== -1 ? sRechnungIdx : sAntwortIdx !== -1 ? sAntwortIdx : solStr.length
        questionText = solStr.slice(sFrageIdx, endF).replace(/Frage\s*:\s*/i, '').replace(/[|]\s*$/, '').trim()
      }
      if (sRechnungIdx !== -1) {
        const endR = sAntwortIdx !== -1 ? sAntwortIdx : solStr.length
        calculation = solStr.slice(sRechnungIdx, endR).replace(/Rechnung\s*:\s*/i, '').replace(/[|]\s*$/, '').trim()
      }
      if (sAntwortIdx !== -1) {
        answerText = solStr.slice(sAntwortIdx).replace(/Antwort\s*:\s*/i, '').replace(/[|]\s*$/, '').trim()
      }
    }

    return {
      prefix,
      storyText,
      questionText,
      calculation,
      answerText,
    }
  }

  return null
}


export function SachaufgabeStructuredCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: SachaufgabeStructuredItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, storyText, questionText, calculation, answerText } = data

  return (
    <div className="w-full space-y-2.5 py-1">
      {/* Aufgabentext */}
      <div className="flex items-start gap-2.5">
        <span className="font-bold text-gray-900 font-mono text-sm select-none min-w-[20px] pt-0.5">
          {prefix}
        </span>
        <div className="text-sm text-slate-900 leading-relaxed font-sans">
          {storyText}
        </div>
      </div>

      {/* Frage */}
      {questionText && (
        <div className="pl-7 text-sm">
          <span className="font-bold text-slate-800">Frage: </span>
          <span className="font-medium text-slate-700">{questionText}</span>
        </div>
      )}

      {/* Rechnung */}
      <div className="pl-7 space-y-1">
        <span className="font-bold text-xs text-slate-800 font-sans">Rechnung:</span>
        {isSolution ? (
          <div
            className={`font-mono text-sm font-bold leading-relaxed ${
              isBw ? 'text-black' : 'text-emerald-700'
            }`}
          >
            {calculation || 'Keine Rechnung hinterlegt'}
          </div>
        ) : (
          <div className="w-full border border-dashed border-gray-300 rounded-xs bg-white divide-y divide-dashed divide-gray-300">
            <div className="h-7" />
            <div className="h-7" />
            <div className="h-7" />
          </div>
        )}
      </div>

      {/* Antwort */}
      <div className="pl-7 space-y-1">
        <span className="font-bold text-xs text-slate-800 font-sans">Antwort:</span>
        {isSolution ? (
          <div
            className={`font-sans text-sm font-semibold leading-relaxed ${
              isBw ? 'text-black' : 'text-emerald-700'
            }`}
          >
            {answerText || 'Keine Antwort hinterlegt'}
          </div>
        ) : (
          <div className="w-full border border-dashed border-gray-300 rounded-xs bg-white divide-y divide-dashed divide-gray-300">
            <div className="h-7" />
            <div className="h-7" />
          </div>
        )}
      </div>
    </div>
  )
}


// ── 23. KalenderDatumCard (Kalenderfragen & Datum) ───────────────────
export interface KalenderDatumItemData {
  prefix: string
  question: string
  answer: string
}


export function parseKalenderDatumItemData(item: unknown, solutionItem: unknown, index = 0): KalenderDatumItemData | null {
  if (!item) return null
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`

  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    return {
      prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
      question: String(obj.question || obj.q || ''),
      answer: String(obj.answer || obj.a || obj.solution || ''),
    }
  }

  if (typeof item === 'string') {
    const s = item.trim()
    const prefixMatch = s.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const clean = prefixMatch ? s.slice(prefixMatch[0].length).trim() : s

    const qPart = clean.replace(/\s*Antwort\s*:\s*_{2,}\s*$/i, '').replace(/\s*_{2,}\s*$/, '').trim()
    let answer = ''
    if (typeof solutionItem === 'string') {
      const solClean = solutionItem.replace(/^([a-z0-9]+[).])\s*/i, '').trim()
      const arrMatch = solClean.match(/(?:->|Antwort\s*:)\s*(.+)$/i)
      answer = arrMatch ? arrMatch[1].trim() : solClean
    }
    return {
      prefix,
      question: qPart,
      answer,
    }
  }

  return null
}


export function KalenderDatumCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: KalenderDatumItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, question, answer } = data

  return (
    <div className="py-1.5 space-y-1.5 break-inside-avoid">
      <div className="flex items-start gap-2">
        <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">{prefix}</span>
        <span className="text-xs sm:text-sm text-slate-800 font-medium">{question}</span>
      </div>

      <div className="flex items-center gap-2 pl-6 pt-0.5 text-xs sm:text-sm">
        <span className="font-semibold text-slate-600">Antwort:</span>
        <div
          className={`min-h-[28px] px-3 py-1 rounded border-2 flex items-center font-mono text-xs sm:text-sm flex-1 ${
            isSolution
              ? isBw ? 'border-black text-black bg-white font-bold' : 'border-slate-600 text-blue-700 bg-blue-50/60 font-bold'
              : 'border-slate-400 border-dashed bg-white text-transparent'
          }`}
        >
          {isSolution ? answer : ''}
        </div>
      </div>
    </div>
  )
}


// ── 24. ZahlenfolgenCard (Zahlenfolgen & Rechenregeln) ────────────────
export interface ZahlenfolgenItemData {
  prefix: string
  numbers: (number | null)[]
  solutions: number[]
  rule?: string
}


export function parseZahlenfolgenItemData(
  item: unknown,
  solutionItem?: unknown,
  index = 0
): ZahlenfolgenItemData | null {
  if (!item) return null
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`

  if (typeof item === 'object' && item !== null) {
    const obj = item as Record<string, unknown>
    const prefix = typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix
    const numbers = Array.isArray(obj.numbers)
      ? obj.numbers.map((n) => (n === null || n === undefined ? null : Number(n)))
      : Array.isArray(obj.sequence)
      ? obj.sequence.map((n) => (n === null || n === undefined ? null : Number(n)))
      : []
    const solutions = Array.isArray(obj.solutions) ? obj.solutions.map(Number) : []
    const rule = typeof obj.rule === 'string' ? obj.rule : undefined
    return { prefix, numbers, solutions, rule }
  }

  if (typeof item === 'string') {
    const s = item.trim()
    const prefixMatch = s.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const clean = prefixMatch ? s.slice(prefixMatch[0].length).trim() : s

    // Rule extracting
    const ruleMatch = clean.match(/\((?:Regel:\s*)?([+\-·:]\s*\d+)\)/i)
    const rule = ruleMatch ? ruleMatch[1].replace(/\s+/g, '') : undefined
    const cleanWithoutRule = clean.replace(/\s*\([^)]*\)\s*$/, '').trim()

    // Parts split by comma
    const parts = cleanWithoutRule.split(',').map((p) => p.trim())
    const numbers: (number | null)[] = parts.map((p) => {
      if (/^(_+|\[\s*\]|\?)$/.test(p)) return null
      const n = parseInt(p, 10)
      return isNaN(n) ? null : n
    })

    // Parse solution
    const solutions: number[] = []
    if (typeof solutionItem === 'string') {
      const solClean = solutionItem.replace(/^([a-z0-9]+[).])\s*/i, '').replace(/\s*\([^)]*\)\s*$/, '').trim()
      const solParts = solClean.split(',').map((p) => p.trim())
      numbers.forEach((num, idx) => {
        if (num === null && solParts[idx]) {
          const val = parseInt(solParts[idx], 10)
          if (!isNaN(val)) solutions.push(val)
        }
      })
    }

    return { prefix, numbers, solutions, rule }
  }

  return null
}


export function ZahlenfolgenCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: ZahlenfolgenItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, numbers, solutions, rule } = data

  let solIdx = 0
  return (
    <div className="py-1.5 space-y-1.5 break-inside-avoid">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-bold text-gray-500 font-mono text-sm select-none min-w-[20px]">{prefix}</span>
          <span className="text-xs text-slate-600 font-medium">Zahlenfolge:</span>
        </div>
        {rule && (
          <span
            className={`text-[11px] font-mono px-2 py-0.5 rounded ${
              isBw ? 'border border-gray-400 text-gray-700' : 'bg-slate-100 text-slate-600 font-semibold'
            }`}
          >
            Regel: {rule}
          </span>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-start gap-1.5 py-1 font-mono text-xs sm:text-sm">
        {numbers.map((num, i) => {
          if (num !== null) {
            return (
              <React.Fragment key={i}>
                {i > 0 && <span className="text-slate-400 font-bold">,</span>}
                <div
                  className={`min-w-[34px] px-2 h-7 rounded border flex items-center justify-center font-bold text-slate-800 ${
                    isBw ? 'border-gray-300 bg-white' : 'border-slate-200 bg-slate-50'
                  }`}
                >
                  {num}
                </div>
              </React.Fragment>
            )
          }

          const solVal = solutions[solIdx++]
          return (
            <React.Fragment key={i}>
              {i > 0 && <span className="text-slate-400 font-bold">,</span>}
              <div
                className={`min-w-[34px] px-2 h-7 rounded border-2 flex items-center justify-center font-bold ${
                  isSolution
                    ? isBw ? 'border-black text-black bg-white' : 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                    : 'border-slate-400 border-dashed bg-white text-transparent'
                }`}
              >
                {isSolution && solVal !== undefined ? solVal : ''}
              </div>
            </React.Fragment>
          )
        })}
      </div>
    </div>
  )
}


// ── KLASSE 3 SPEZIAL-CARDS & DETERMINISTISCHE SVGS ──────────────────

// 1. KERN-FEATURE: WrittenCalcGridSVG (Karopapier-Raster für schriftliches Rechnen)
export function parseWrittenCalcGridItemData(item: unknown, index = 0): WrittenCalcGridItemData | null {
  if (!item) return null
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (typeof item === 'object') {
    const obj = item as Record<string, unknown>
    if (obj.num1 !== undefined && obj.num2 !== undefined) {
      const op = (obj.operation === '-' ? '-' : '+') as '+' | '-'
      const isMoney = Boolean(obj.isMoney)
      const n1 = Number(obj.num1 || 0)
      const n2 = Number(obj.num2 || 0)
      let entbuendeln = obj.entbuendeln as WrittenCalcGridItemData['entbuendeln']
      if (!entbuendeln && op === '-' && !isMoney && !obj.missingMask && n1 > n2) {
        const s1 = String(n1)
        const s2 = String(n2)
        const len = Math.max(s1.length, s2.length)
        const d1 = s1.padStart(len, '0').split('').map(Number)
        const d2 = s2.padStart(len, '0').split('').map(Number)
        entbuendeln = calculateEntbuendelnGeneral(d1, d2)
      }

      return {
        prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
        operation: op,
        isMoney,
        unit: typeof obj.unit === 'string' ? obj.unit : undefined,
        num1: n1,
        num2: n2,
        result: Number(obj.result || 0),
        num1Str: String(obj.num1Str || obj.num1 || ''),
        num2Str: String(obj.num2Str || obj.num2 || ''),
        resultStr: String(obj.resultStr || obj.result || ''),
        carries: Array.isArray(obj.carries) ? obj.carries.map(Number) : [],
        entbuendeln,
        missingMask: obj.missingMask as WrittenCalcGridItemData['missingMask'],
        ueberschlag: obj.ueberschlag as WrittenCalcGridItemData['ueberschlag'],
      }
    }
  }
  return null
}


export function WrittenCalcGridSVG({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: WrittenCalcGridItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const isMoney = Boolean(data.isMoney)

  // Standard (H, Z, E) vs Geld (Z, E, ',', z, e, '€') — 20x20 px (5 mm Schulnorm)
  if (isMoney) {
    const cellW = 20
    const cellH = 20
    const carryH = 16
    const totalW = 7 * cellW
    const totalH = 18 + cellH + cellH + carryH + cellH

    // Nummern aufsplitten: e.g. "24,65" -> ['2', '4', ',', '6', '5']
    const parts1 = data.num1Str.split('')
    const parts2 = data.num2Str.split('')
    const partsRes = data.resultStr.split('')

    // 7 Spalten: [0: Op, 1: Zehner, 2: Einer, 3: Komma, 4: Zehntel, 5: Hundertstel, 6: Währung]
    const colLabels = ['', 'Z', 'E', ',', 'z', 'e', '€']

    const renderCell = (
      col: number,
      y: number,
      h: number,
      char: string,
      isMissing = false,
      isResult = false,
      isCarry = false
    ) => {
      const x = col * cellW
      const isKomma = col === 3
      const bgFill = isMissing
        ? isSolution
          ? isBw ? '#e2e8f0' : '#fef3c7'
          : isBw ? '#ffffff' : '#fffbeb'
        : isResult
        ? isSolution
          ? isBw ? '#f1f5f9' : '#ecfdf5'
          : '#ffffff'
        : '#ffffff'

      const stroke = isMissing && !isSolution
        ? isBw ? '#64748b' : '#f59e0b'
        : isResult && !isSolution
        ? '#94a3b8'
        : '#cbd5e1'

      const isDashed = (isResult && !isSolution) || (isMissing && !isSolution)

      let textColor = isBw ? '#000000' : '#1e293b'
      if (isCarry) textColor = isBw ? '#000000' : '#047857'
      if (isResult && isSolution) textColor = isBw ? '#000000' : '#047857'
      if (isMissing && isSolution) textColor = isBw ? '#000000' : '#d97706'

      return (
        <g key={`cell-${col}-${y}`}>
          <rect
            x={x}
            y={y}
            width={cellW}
            height={h}
            fill={bgFill}
            stroke={stroke}
            strokeWidth={isMissing && !isSolution ? 1.5 : 1}
            strokeDasharray={isDashed ? '3 2' : undefined}
          />
          {char ? (
            <text
              x={x + cellW / 2}
              y={y + h / 2 + 1}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={isCarry ? 10 : isKomma ? 13 : 12}
              fontWeight={isCarry ? 'bold' : isResult ? 'bold' : '600'}
              fill={textColor}
              fontFamily="monospace, Courier, monospace"
            >
              {char}
            </text>
          ) : isMissing && !isSolution ? (
            <text
              x={x + cellW / 2}
              y={y + h / 2 + 1}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={11}
              fontWeight="bold"
              fill={isBw ? '#64748b' : '#d97706'}
            >
              ?
            </text>
          ) : null}
        </g>
      )
    }

    return (
      <svg width={totalW} height={totalH} viewBox={`0 0 ${totalW} ${totalH}`} className="block select-none">
        {/* Spaltenköpfe */}
        {colLabels.map((lbl, c) => (
          <g key={`head-${c}`}>
            <rect x={c * cellW} y={0} width={cellW} height={18} fill="#f8fafc" stroke="#e2e8f0" strokeWidth={1} />
            <text
              x={c * cellW + cellW / 2}
              y={9}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={9.5}
              fontWeight="bold"
              fill="#64748b"
            >
              {lbl}
            </text>
          </g>
        ))}

        {/* Zeile 1: Zahl 1 */}
        {renderCell(0, 18, cellH, '')}
        {parts1.map((ch, idx) => renderCell(idx + 1, 18, cellH, ch))}
        {renderCell(6, 18, cellH, '€')}

        {/* Zeile 2: Operator + Zahl 2 */}
        {renderCell(0, 18 + cellH, cellH, data.operation)}
        {parts2.map((ch, idx) => renderCell(idx + 1, 18 + cellH, cellH, ch))}
        {renderCell(6, 18 + cellH, cellH, '€')}

        {/* Zeile 3: Übertragszeile */}
        {renderCell(0, 18 + 2 * cellH, carryH, '')}
        {Array.from({ length: 6 }).map((_, c) => {
          const carryVal = data.carries && data.carries[c] ? String(data.carries[c]) : ''
          return renderCell(c + 1, 18 + 2 * cellH, carryH, isSolution ? carryVal : '', false, false, true)
        })}

        {/* Dicke Rechenlinie */}
        <line
          x1={0}
          y1={18 + 2 * cellH + carryH}
          x2={totalW}
          y2={18 + 2 * cellH + carryH}
          stroke="#1e293b"
          strokeWidth={2}
        />

        {/* Zeile 4: Ergebnis-Zeile */}
        {renderCell(0, 18 + 2 * cellH + carryH, cellH, '')}
        {partsRes.map((ch, idx) =>
          renderCell(idx + 1, 18 + 2 * cellH + carryH, cellH, isSolution ? ch : '', false, true)
        )}
        {renderCell(6, 18 + 2 * cellH + carryH, cellH, isSolution ? '€' : '', false, true)}
      </svg>
    )
  }

  // Standard Karopapier (20x20 px = 5 mm Schulnorm, dynamisch nach Stellenzahl)
  const cellW = 20
  const cellH = 20
  const carryH = 16

  const s1Raw = data.num1Str || String(data.num1 || '')
  const s2Raw = data.num2Str || String(data.num2 || '')
  const sResRaw = data.resultStr || String(data.result || '')
  const maxLen = Math.max(3, s1Raw.length, s2Raw.length, sResRaw.length)
  const totalW = (maxLen + 1) * cellW

  const placeLabels = ['M', 'HT', 'ZT', 'T', 'H', 'Z', 'E']
  const colLabels = ['', ...(maxLen <= placeLabels.length ? placeLabels.slice(placeLabels.length - maxLen) : Array.from({ length: maxLen }, (_, i) => `S${maxLen - i}`))]

  const s1 = s1Raw.padStart(maxLen, ' ').split('')
  const s2 = s2Raw.padStart(maxLen, ' ').split('')
  const sRes = sResRaw.padStart(maxLen, ' ').split('')

  const hasEntbuendeln = Boolean(data.operation === '-' && data.entbuendeln && !data.missingMask)
  const entbuendelnH = hasEntbuendeln ? 18 : 0
  const totalH = 18 + entbuendelnH + cellH + cellH + carryH + cellH

  const yEntbuendeln = 18
  const y1 = 18 + entbuendelnH
  const y2 = y1 + cellH
  const yCarry = y2 + cellH
  const yLine = yCarry + carryH
  const yRes = yLine

  const isMasked = (row: 1 | 2 | 'res', colIdx: number) => {
    if (!data.missingMask) return false
    if (row === 1) return data.missingMask.num1Hidden?.includes(colIdx) ?? false
    if (row === 2) return data.missingMask.num2Hidden?.includes(colIdx) ?? false
    if (row === 'res') return data.missingMask.resultHidden?.includes(colIdx) ?? false
    return false
  }

  const renderCell = (
    col: number,
    y: number,
    h: number,
    char: string,
    isMissing = false,
    isResult = false,
    isCarry = false,
    isStruck = false,
    fontSizeOverride?: number
  ) => {
    const x = col * cellW
    const bgFill = isMissing
      ? isSolution
        ? isBw ? '#e2e8f0' : '#fef3c7'
        : isBw ? '#ffffff' : '#fffbeb'
      : isResult
      ? isSolution
        ? isBw ? '#f1f5f9' : '#ecfdf5'
        : '#ffffff'
      : '#ffffff'

    const stroke = isMissing && !isSolution
      ? isBw ? '#64748b' : '#f59e0b'
      : isResult && !isSolution
      ? '#94a3b8'
      : '#cbd5e1'

    const isDashed = (isResult && !isSolution) || (isMissing && !isSolution)

    let textColor = isBw ? '#000000' : '#1e293b'
    if (isCarry) textColor = isBw ? '#000000' : '#047857'
    if (isResult && isSolution) textColor = isBw ? '#000000' : '#047857'
    if (isMissing && isSolution) textColor = isBw ? '#000000' : '#d97706'

    const displayChar = isMissing && !isSolution ? '' : char.trim()
    const fontSize = fontSizeOverride ?? (isCarry ? 10 : 13)

    return (
      <g key={`cell-${col}-${y}`}>
        <rect
          x={x}
          y={y}
          width={cellW}
          height={h}
          fill={bgFill}
          stroke={stroke}
          strokeWidth={isMissing && !isSolution ? 1.5 : 1}
          strokeDasharray={isDashed ? '3 2' : undefined}
        />
        {displayChar ? (
          <text
            x={x + cellW / 2}
            y={y + h / 2 + 1}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={fontSize}
            fontWeight={isCarry ? 'bold' : isResult ? 'bold' : '600'}
            fill={textColor}
            fontFamily="monospace, Courier, monospace"
          >
            {displayChar}
          </text>
        ) : isMissing && !isSolution ? (
          <text
            x={x + cellW / 2}
            y={y + h / 2 + 1}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={11}
            fontWeight="bold"
            fill={isBw ? '#64748b' : '#d97706'}
          >
            ?
          </text>
        ) : null}
        {isStruck && displayChar ? (
          <line
            x1={x + 3}
            y1={y + h - 4}
            x2={x + cellW - 3}
            y2={y + 4}
            stroke={isBw ? '#000000' : '#059669'}
            strokeWidth={1.6}
            strokeLinecap="round"
          />
        ) : null}
      </g>
    )
  }

  // Überträge berechnen
  const showCarries = Boolean(isSolution && data.operation === '+')
  const carries = data.carries && data.carries.length === maxLen
    ? data.carries
    : calculateCarriesGeneral(data.num1, data.num2, maxLen)

  return (
    <svg width={totalW} height={totalH} viewBox={`0 0 ${totalW} ${totalH}`} className="block select-none">
      {/* Spaltenköpfe */}
      {colLabels.map((lbl, c) => (
        <g key={`head-${c}`}>
          <rect x={c * cellW} y={0} width={cellW} height={18} fill="#f8fafc" stroke="#e2e8f0" strokeWidth={1} />
          <text
            x={c * cellW + cellW / 2}
            y={9}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={10}
            fontWeight="bold"
            fill="#64748b"
          >
            {lbl}
          </text>
        </g>
      ))}

      {/* Entbündelungszeile (Schreibzeile über dem Minuenden) */}
      {hasEntbuendeln && (
        <>
          {renderCell(0, yEntbuendeln, entbuendelnH, '')}
          {Array.from({ length: maxLen }).map((_, idx) => {
            const topVal = data.entbuendeln?.topRow?.[idx]
            const char = isSolution && topVal ? String(topVal) : ''
            const fs = char.length > 1 ? 9.5 : 11
            return renderCell(idx + 1, yEntbuendeln, entbuendelnH, char, false, false, true, false, fs)
          })}
        </>
      )}

      {/* Zeile 1: Zahl 1 */}
      {renderCell(0, y1, cellH, '')}
      {s1.map((d, idx) => {
        const isStruck = Boolean(
          isSolution &&
            hasEntbuendeln &&
            data.entbuendeln?.struckDigits?.includes(idx)
        )
        return renderCell(idx + 1, y1, cellH, d, isMasked(1, idx), false, false, isStruck)
      })}

      {/* Zeile 2: Operator + Zahl 2 */}
      {renderCell(0, y2, cellH, data.operation)}
      {s2.map((d, idx) => renderCell(idx + 1, y2, cellH, d, isMasked(2, idx)))}

      {/* Zeile 3: Übertragszeile */}
      {renderCell(0, yCarry, carryH, '')}
      {Array.from({ length: maxLen }).map((_, idx) => {
        const carryVal = showCarries && carries && carries[idx] ? String(carries[idx]) : ''
        return renderCell(idx + 1, yCarry, carryH, carryVal, false, false, true)
      })}

      {/* Dicke horizontale Rechenlinie */}
      <line
        x1={0}
        y1={yLine}
        x2={totalW}
        y2={yLine}
        stroke="#1e293b"
        strokeWidth={2}
      />

      {/* Zeile 4: Ergebnis-Kästchen */}
      {renderCell(0, yRes, cellH, '')}
      {sRes.map((d, idx) =>
        renderCell(
          idx + 1,
          yRes,
          cellH,
          isSolution || data.missingMask ? d : '',
          isMasked('res', idx),
          true
        )
      )}
    </svg>
  )
}


export function WrittenCalcGridCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: WrittenCalcGridItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const hasUeberschlag = Boolean(data.ueberschlag)

  return (
    <div className="flex flex-col items-center justify-start py-1 px-1 w-full break-inside-avoid">
      <div className="w-full flex items-center justify-between mb-1">
        <span className="font-bold text-sm text-gray-900">{data.prefix}</span>
      </div>

      {/* Überschlagszeile (falls vorhanden) */}
      {hasUeberschlag && data.ueberschlag && (() => {
        const a1Str = data.ueberschlag.approx1.toLocaleString('de-DE')
        const a2Str = data.ueberschlag.approx2.toLocaleString('de-DE')
        const aResStr = data.ueberschlag.approxResult.toLocaleString('de-DE')
        // Jedes Schülerfeld nach maximal benötigter Ziffernzahl bemessen, mindestens 24 CSS-px pro Ziffer und mindestens 28 CSS-px Höhe
        const w1 = Math.max(72, a1Str.length * 24)
        const w2 = Math.max(72, a2Str.length * 24)
        const wRes = Math.max(72, aResStr.length * 24)
        const opChar = data.operation === '-' ? '−' : data.operation

        return (
          <div className="w-full mb-3 text-sm flex items-center justify-center font-mono">
            {isSolution ? (
              <div className="flex items-center justify-center gap-x-2.5 gap-y-2 font-bold text-emerald-800 flex-wrap">
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="font-bold text-slate-800 mr-0.5">Ü:</span>
                  <span
                    style={{ minWidth: `${w1}px`, minHeight: '28px' }}
                    className={`px-2 py-0.5 border ${isBw ? 'border-gray-800 bg-gray-100 text-black' : 'border-emerald-400 bg-emerald-50 text-emerald-800'} rounded flex items-center justify-center text-sm`}
                  >
                    {a1Str}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="font-bold text-gray-800">{opChar}</span>
                  <span
                    style={{ minWidth: `${w2}px`, minHeight: '28px' }}
                    className={`px-2 py-0.5 border ${isBw ? 'border-gray-800 bg-gray-100 text-black' : 'border-emerald-400 bg-emerald-50 text-emerald-800'} rounded flex items-center justify-center text-sm`}
                  >
                    {a2Str}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="font-bold text-gray-800">=</span>
                  <span
                    style={{ minWidth: `${wRes}px`, minHeight: '28px' }}
                    className={`px-2 py-0.5 border ${isBw ? 'border-gray-800 bg-gray-100 text-black' : 'border-emerald-400 bg-emerald-50 text-emerald-800'} rounded flex items-center justify-center text-sm`}
                  >
                    {aResStr}
                  </span>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-x-2.5 gap-y-2 text-slate-800 flex-wrap">
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="font-bold text-slate-800 mr-0.5">Ü:</span>
                  <div
                    style={{ minWidth: `${w1}px`, minHeight: '28px', height: '28px' }}
                    className="border-2 border-dashed border-slate-400 rounded bg-white"
                  />
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="font-bold text-gray-800">{opChar}</span>
                  <div
                    style={{ minWidth: `${w2}px`, minHeight: '28px', height: '28px' }}
                    className="border-2 border-dashed border-slate-400 rounded bg-white"
                  />
                </div>
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <span className="font-bold text-gray-800">=</span>
                  <div
                    style={{ minWidth: `${wRes}px`, minHeight: '28px', height: '28px' }}
                    className="border-2 border-dashed border-slate-400 rounded bg-white"
                  />
                </div>
              </div>
            )}
          </div>
        )
      })()}

      {/* Das Karopapier-Raster */}
      <div className="bg-white flex items-center justify-center w-full">
        <WrittenCalcGridSVG data={data} isSolution={isSolution} colorMode={colorMode} />
      </div>
    </div>
  )
}


// 2. StellenwertHZE Card (H | Z | E & Zahlwörter)
export function parseStellenwertHZEItemData(item: unknown, index = 0): StellenwertHZEItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  return {
    prefix: typeof obj.prefix === 'string' ? obj.prefix : letters[index] || `${index + 1})`,
    num: Number(obj.num || 0),
    h: Number(obj.h || 0),
    z: Number(obj.z || 0),
    e: Number(obj.e || 0),
    zerlegung: String(obj.zerlegung || ''),
    zahlwort: String(obj.zahlwort || ''),
  }
}


export function StellenwertHZECard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: StellenwertHZEItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  return (
    <div className="py-1.5 space-y-1.5 break-inside-avoid">
      <div className="flex items-center justify-between">
        <span className="font-bold text-xs text-gray-700">{data.prefix} Zahl: <span className="font-mono text-sm text-blue-700">{data.num}</span></span>
        <span className="text-[11px] font-mono text-gray-400">Stellenwerte (H-Z-E)</span>
      </div>

      <div className="w-full">
        <table className="w-full text-center border-collapse border border-slate-300 text-xs font-mono">
          <thead>
            <tr className="bg-slate-100 text-slate-700 font-bold">
              <th className="border border-slate-300 p-1 w-1/3">Hunderter (H)</th>
              <th className="border border-slate-300 p-1 w-1/3">Zehner (Z)</th>
              <th className="border border-slate-300 p-1 w-1/3">Einer (E)</th>
            </tr>
          </thead>
          <tbody>
            <tr className="bg-white">
              <td className="border border-slate-300 p-1.5 text-center">
                <div
                  className={`w-8 h-8 mx-auto rounded border-2 flex items-center justify-center font-bold text-xs sm:text-sm ${
                    isSolution
                      ? isBw ? 'border-black text-black bg-white' : 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                      : 'border-slate-400 border-dashed bg-white text-transparent'
                  }`}
                >
                  {isSolution ? data.h : ''}
                </div>
              </td>
              <td className="border border-slate-300 p-1.5 text-center">
                <div
                  className={`w-8 h-8 mx-auto rounded border-2 flex items-center justify-center font-bold text-xs sm:text-sm ${
                    isSolution
                      ? isBw ? 'border-black text-black bg-white' : 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                      : 'border-slate-400 border-dashed bg-white text-transparent'
                  }`}
                >
                  {isSolution ? data.z : ''}
                </div>
              </td>
              <td className="border border-slate-300 p-1.5 text-center">
                <div
                  className={`w-8 h-8 mx-auto rounded border-2 flex items-center justify-center font-bold text-xs sm:text-sm ${
                    isSolution
                      ? isBw ? 'border-black text-black bg-white' : 'border-emerald-600 text-emerald-800 bg-emerald-50/60'
                      : 'border-slate-400 border-dashed bg-white text-transparent'
                  }`}
                >
                  {isSolution ? data.e : ''}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="space-y-1.5 text-xs">
        <div className="py-1 font-mono flex flex-wrap items-center gap-1.5">
          <span className="text-slate-600 font-sans font-medium mr-1 shrink-0">Zerlegung:</span>
          <span className="font-bold text-slate-800 shrink-0">{data.num} =</span>
          <div className="inline-flex items-center gap-1 shrink-0">
            <div
              className={`h-7 min-w-[60px] px-2 rounded border-2 flex items-center justify-center font-bold text-xs shrink-0 ${
                isSolution
                  ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                  : 'border-slate-400 border-dashed bg-white text-transparent'
              }`}
            >
              {isSolution ? data.h * 100 : ''}
            </div>
            <span className="font-bold text-slate-500 shrink-0">+</span>
          </div>
          <div className="inline-flex items-center gap-1 shrink-0">
            <div
              className={`h-7 min-w-[60px] px-2 rounded border-2 flex items-center justify-center font-bold text-xs shrink-0 ${
                isSolution
                  ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                  : 'border-slate-400 border-dashed bg-white text-transparent'
              }`}
            >
              {isSolution ? data.z * 10 : ''}
            </div>
            <span className="font-bold text-slate-500 shrink-0">+</span>
          </div>
          <div
            className={`h-7 min-w-[60px] px-2 rounded border-2 flex items-center justify-center font-bold text-xs shrink-0 ${
              isSolution
                ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white text-transparent'
            }`}
          >
            {isSolution ? data.e : ''}
          </div>
        </div>
        <div className="py-0.5 flex flex-col gap-1">
          <span className="text-slate-600 font-sans font-medium text-xs">Zahlwort:</span>
          {isSolution ? (
            <div className={`w-full min-h-[30px] px-2.5 py-1 rounded border-2 font-bold text-xs flex items-center ${
              isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
            }`}>
              {data.zahlwort}
            </div>
          ) : (
            <div className="w-full h-7 rounded border-2 border-slate-400 border-dashed bg-white" />
          )}
        </div>
      </div>
    </div>
  )
}



// 3. DienesTausenderSVG & Card (Hunderterplatten, Zehnerstangen, Einerwürfel)
export function parseDienesTausenderItemData(item: unknown, index = 0): DienesTausenderItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const num = Number(obj.number || 0)
  return {
    prefix: typeof obj.prefix === 'string' ? obj.prefix : letters[index] || `${index + 1})`,
    number: num,
    platten: Number(obj.platten ?? (obj.h ?? Math.floor(num / 100))),
    stangen: Number(obj.stangen ?? (obj.z ?? Math.floor((num % 100) / 10))),
    wuerfel: Number(obj.wuerfel ?? (obj.e ?? (num % 10))),
  }
}


export function DienesTausenderSVG({
  platten,
  stangen,
  wuerfel,
  colorMode = 'color',
}: {
  platten: number
  stangen: number
  wuerfel: number
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const plateSize = 42
  const rodW = 6
  const rodH = 42
  const cubeSize = 6

  const platesW = platten * (plateSize + 4)
  const rodsW = stangen * (rodW + 3)
  const cubesW = Math.ceil(wuerfel / 3) * (cubeSize + 3)
  const totalW = Math.max(160, platesW + rodsW + cubesW + 24)
  const totalH = 50

  let curX = 4

  return (
    <svg width={totalW} height={totalH} viewBox={`0 0 ${totalW} ${totalH}`} className="block select-none">
      {/* Hunderterplatten (10x10) */}
      {Array.from({ length: platten }).map((_, pIdx) => {
        const x = curX
        curX += plateSize + 4
        return (
          <g key={`plate-${pIdx}`}>
            <rect
              x={x}
              y={4}
              width={plateSize}
              height={plateSize}
              fill={isBw ? '#ffffff' : '#dbeafe'}
              stroke={isBw ? '#000000' : '#2563eb'}
              strokeWidth={1.5}
            />
            {/* 10x10 Linien */}
            {Array.from({ length: 9 }).map((_, i) => (
              <g key={`pl-line-${i}`}>
                <line
                  x1={x + (i + 1) * (plateSize / 10)}
                  y1={4}
                  x2={x + (i + 1) * (plateSize / 10)}
                  y2={4 + plateSize}
                  stroke={isBw ? '#94a3b8' : '#93c5fd'}
                  strokeWidth={0.5}
                />
                <line
                  x1={x}
                  y1={4 + (i + 1) * (plateSize / 10)}
                  x2={x + plateSize}
                  y2={4 + (i + 1) * (plateSize / 10)}
                  stroke={isBw ? '#94a3b8' : '#93c5fd'}
                  strokeWidth={0.5}
                />
              </g>
            ))}
          </g>
        )
      })}

      {curX += 4}

      {/* Zehnerstangen */}
      {Array.from({ length: stangen }).map((_, rIdx) => {
        const x = curX
        curX += rodW + 3
        return (
          <g key={`rod-${rIdx}`}>
            <rect
              x={x}
              y={4}
              width={rodW}
              height={rodH}
              fill={isBw ? '#ffffff' : '#d1fae5'}
              stroke={isBw ? '#000000' : '#059669'}
              strokeWidth={1}
            />
            {Array.from({ length: 9 }).map((_, i) => (
              <line
                key={`rod-line-${i}`}
                x1={x}
                y1={4 + (i + 1) * (rodH / 10)}
                x2={x + rodW}
                y2={4 + (i + 1) * (rodH / 10)}
                stroke={isBw ? '#94a3b8' : '#6ee7b7'}
                strokeWidth={0.5}
              />
            ))}
          </g>
        )
      })}

      {curX += 4}

      {/* Einerwürfel */}
      {Array.from({ length: wuerfel }).map((_, cIdx) => {
        const col = Math.floor(cIdx / 5)
        const row = cIdx % 5
        const cx = curX + col * (cubeSize + 3)
        const cy = 4 + row * (cubeSize + 2.5)
        return (
          <rect
            key={`cube-${cIdx}`}
            x={cx}
            y={cy}
            width={cubeSize}
            height={cubeSize}
            fill={isBw ? '#ffffff' : '#fef3c7'}
            stroke={isBw ? '#000000' : '#d97706'}
            strokeWidth={1}
          />
        )
      })}
    </svg>
  )
}


export function DienesTausenderCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: DienesTausenderItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  return (
    <div className="py-1.5 space-y-1.5 break-inside-avoid">
      <div className="flex items-center justify-between mb-1">
        <span className="font-bold text-xs text-gray-700">{data.prefix} Hunderterplatten, Zehnerstangen & Einer</span>
        <span className="text-[11px] font-mono text-gray-400">Dienes-Material</span>
      </div>

      <div className="py-1 my-1 overflow-x-auto flex justify-center">
        <DienesTausenderSVG platten={data.platten} stangen={data.stangen} wuerfel={data.wuerfel} colorMode={colorMode} />
      </div>

      <div className="mt-1 py-1 flex flex-wrap items-center justify-center gap-1.5 font-mono text-xs sm:text-sm">
        <div className="inline-flex items-center gap-1 shrink-0">
          <div
            className={`h-7 min-w-[32px] px-1.5 rounded border-2 flex items-center justify-center font-bold text-xs sm:text-sm ${
              isSolution
                ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white text-transparent'
            }`}
          >
            {isSolution ? data.platten : ''}
          </div>
          <span className="font-bold text-slate-700 shrink-0">H</span>
        </div>
        <span className="font-bold text-slate-500 shrink-0">+</span>
        <div className="inline-flex items-center gap-1 shrink-0">
          <div
            className={`h-7 min-w-[32px] px-1.5 rounded border-2 flex items-center justify-center font-bold text-xs sm:text-sm ${
              isSolution
                ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white text-transparent'
            }`}
          >
            {isSolution ? data.stangen : ''}
          </div>
          <span className="font-bold text-slate-700 shrink-0">Z</span>
        </div>
        <span className="font-bold text-slate-500 shrink-0">+</span>
        <div className="inline-flex items-center gap-1 shrink-0">
          <div
            className={`h-7 min-w-[32px] px-1.5 rounded border-2 flex items-center justify-center font-bold text-xs sm:text-sm ${
              isSolution
                ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                : 'border-slate-400 border-dashed bg-white text-transparent'
            }`}
          >
            {isSolution ? data.wuerfel : ''}
          </div>
          <span className="font-bold text-slate-700 shrink-0">E</span>
        </div>
        <span className="font-bold text-slate-500 shrink-0">=</span>
        <div
          className={`h-7 min-w-[60px] px-2 rounded border-2 flex items-center justify-center font-bold text-xs sm:text-sm shrink-0 ${
            isSolution
              ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
              : 'border-slate-400 border-dashed bg-white text-transparent'
          }`}
        >
          {isSolution ? data.number : ''}
        </div>
      </div>
    </div>
  )
}


// 3b. NachbarzahlenK3Card (NH | NZ | V | Zahl | N | NZ | NH)
export function parseNachbarzahlenK3ItemData(item: unknown, index = 0): NachbarzahlenK3ItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const num = Number(obj.num || 0)
  return {
    prefix: typeof obj.prefix === 'string' ? obj.prefix : letters[index] || `${index + 1})`,
    num,
    nhLinks: Number(obj.nhLinks ?? Math.floor(num / 100) * 100),
    nzLinks: Number(obj.nzLinks ?? Math.floor(num / 10) * 10),
    vorgaenger: Number(obj.vorgaenger ?? num - 1),
    nachfolger: Number(obj.nachfolger ?? num + 1),
    nzRechts: Number(obj.nzRechts ?? (Math.floor(num / 10) * 10 + 10)),
    nhRechts: Number(obj.nhRechts ?? (Math.floor(num / 100) * 100 + 100)),
  }
}


export function NachbarzahlenK3Card({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: NachbarzahlenK3ItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const renderCell = (val: number) => (
    <div
      className={`h-7 min-w-[50px] max-w-[64px] mx-auto rounded border-2 flex items-center justify-center font-bold text-xs sm:text-sm ${
        isSolution
          ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
          : 'border-slate-400 border-dashed bg-white text-transparent'
      }`}
    >
      {isSolution ? val : ''}
    </div>
  )

  return (
    <div className="py-1.5 break-inside-avoid">
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-bold text-xs text-gray-700">{data.prefix} Nachbarzahlen zu {data.num}</span>
        <span className="text-[11px] font-mono text-gray-400">NH | NZ | V | Zahl | N | NZ | NH</span>
      </div>

      <div className="overflow-x-auto my-1">
        <table className="w-full text-center border-collapse border border-slate-300 text-xs font-mono">
          <thead>
            <tr className="bg-slate-100 text-slate-700 font-bold text-[10px]">
              <th className="border border-slate-300 p-1">NH</th>
              <th className="border border-slate-300 p-1">NZ</th>
              <th className="border border-slate-300 p-1">V</th>
              <th className="border border-slate-300 p-1 bg-blue-50 text-blue-800">Zahl</th>
              <th className="border border-slate-300 p-1">N</th>
              <th className="border border-slate-300 p-1">NZ</th>
              <th className="border border-slate-300 p-1">NH</th>
            </tr>
          </thead>
          <tbody>
            <tr className="bg-white">
              <td className="border border-slate-300 p-1 text-center">{renderCell(data.nhLinks)}</td>
              <td className="border border-slate-300 p-1 text-center">{renderCell(data.nzLinks)}</td>
              <td className="border border-slate-300 p-1 text-center">{renderCell(data.vorgaenger)}</td>
              <td className="border border-slate-300 p-1 text-center font-bold bg-blue-50/50 text-blue-800 text-sm">
                {data.num}
              </td>
              <td className="border border-slate-300 p-1 text-center">{renderCell(data.nachfolger)}</td>
              <td className="border border-slate-300 p-1 text-center">{renderCell(data.nzRechts)}</td>
              <td className="border border-slate-300 p-1 text-center">{renderCell(data.nhRechts)}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  )
}


// 4. Zahlenstrahl bis 1.000 Card & SVG
export function parseZahlenstrahl1000ItemData(item: unknown): Zahlenstrahl1000ItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  return {
    min: Number(obj.min ?? 0),
    max: Number(obj.max ?? 1000),
    stepMajor: Number(obj.stepMajor ?? 100),
    stepMedium: Number(obj.stepMedium ?? 50),
    stepMinor: Number(obj.stepMinor ?? 10),
    markers: Array.isArray(obj.markers)
      ? obj.markers.map((m: any) => ({
          id: (m.id || m.label || 'A') as 'A' | 'B' | 'C' | 'D',
          value: Number(m.value || 0),
        }))
      : [],
  }
}


export function Zahlenstrahl1000SVG({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: Zahlenstrahl1000ItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const svgW = 560
  const svgH = 85
  const lineStartX = 25
  const lineEndX = 535
  const lineY = 55
  const lineLen = lineEndX - lineStartX

  const max = data.max || 1000
  const stepMajor = data.stepMajor || (max === 100 ? 10 : 100)
  const stepMedium = data.stepMedium || (max === 100 ? 5 : 50)
  const stepMinor = data.stepMinor || (max === 100 ? 1 : 10)
  const numMinorTicks = Math.round(max / stepMinor) + 1
  const numMajorTicks = Math.round(max / stepMajor) + 1

  const getX = (val: number) => lineStartX + (val / max) * lineLen

  return (
    <svg width={svgW} height={svgH} viewBox={`0 0 ${svgW} ${svgH}`} className="block select-none max-w-full">
      {/* Hauptachse mit Pfeil */}
      <line x1={lineStartX} y1={lineY} x2={lineEndX + 10} y2={lineY} stroke="#1e293b" strokeWidth={2} />
      <polygon
        points={`${lineEndX + 10},${lineY - 4} ${lineEndX + 18},${lineY} ${lineEndX + 10},${lineY + 4}`}
        fill="#1e293b"
      />

      {/* Minor Ticks */}
      {Array.from({ length: numMinorTicks }).map((_, i) => {
        const val = i * stepMinor
        const x = getX(val)
        const isMajor = val % stepMajor === 0
        const isMed = val % stepMedium === 0 && !isMajor
        const tickH = isMajor ? 12 : isMed ? 8 : 4
        return (
          <line
            key={`tick-${val}`}
            x1={x}
            y1={lineY - tickH}
            x2={x}
            y2={lineY + tickH}
            stroke="#475569"
            strokeWidth={isMajor ? 1.5 : 0.75}
          />
        )
      })}

      {/* Major Beschriftung */}
      {Array.from({ length: numMajorTicks }).map((_, i) => {
        const val = i * stepMajor
        const x = getX(val)
        return (
          <text
            key={`lbl-${val}`}
            x={x}
            y={lineY + 20}
            textAnchor="middle"
            fontSize={10}
            fontFamily="monospace, Courier, monospace"
            fontWeight="bold"
            fill="#334155"
          >
            {val}
          </text>
        )
      })}

      {/* Markierungs-Pfeile / Schilder A, B, C, D */}
      {data.markers.map((m) => {
        const x = getX(m.value)
        return (
          <g key={`marker-${m.id}`}>
            <rect
              x={x - 12}
              y={lineY - 42}
              width={24}
              height={18}
              rx={3}
              fill={isBw ? '#ffffff' : '#3b82f6'}
              stroke={isBw ? '#000000' : '#1d4ed8'}
              strokeWidth={1.5}
            />
            <text
              x={x}
              y={lineY - 30}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={11}
              fontWeight="bold"
              fill={isBw ? '#000000' : '#ffffff'}
            >
              {m.id}
            </text>
            <polygon
              points={`${x - 4},${lineY - 24} ${x + 4},${lineY - 24} ${x},${lineY - 14}`}
              fill={isBw ? '#000000' : '#1d4ed8'}
            />
          </g>
        )
      })}
    </svg>
  )
}


export function Zahlenstrahl1000Card({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: Zahlenstrahl1000ItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  return (
    <div className="py-1.5 break-inside-avoid">
      <div className="flex items-center justify-between mb-1">
        <span className="font-bold text-xs text-gray-700">
          {data.max === 100 ? 'Zahlenstrahl von 0 bis 100' : 'Zahlenstrahl von 0 bis 1.000'}
        </span>
        <span className="text-[11px] font-mono text-gray-400">Pfeile ablesen</span>
      </div>

      <div className="py-1 my-1 overflow-x-auto flex justify-center">
        <Zahlenstrahl1000SVG data={data} isSolution={isSolution} colorMode={colorMode} />
      </div>

      <div className="flex flex-wrap items-center justify-around gap-2 mt-1.5">
        {data.markers.map((m) => (
          <div key={`ans-${m.id}`} className="py-1 px-1 inline-flex items-center gap-1.5 font-mono text-xs sm:text-sm">
            <span className="font-bold text-slate-800 shrink-0">{m.id} =</span>
            <div
              className={`h-7 min-w-[60px] px-2 rounded border-2 flex items-center justify-center font-bold text-xs sm:text-sm shrink-0 ${
                isSolution
                  ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
                  : 'border-slate-400 border-dashed bg-white text-transparent'
              }`}
            >
              {isSolution ? m.value : ''}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}


// 5. Würfelnetze erkennen Card & SVG
export function parseWuerfelnetzItemData(item: unknown, index = 0): WuerfelnetzItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)']
  return {
    prefix: typeof obj.prefix === 'string' ? obj.prefix : letters[index] || `${index + 1})`,
    name: typeof obj.name === 'string' ? obj.name : `Netz ${index + 1}`,
    squares: Array.isArray(obj.squares)
      ? obj.squares.map((sq: any) => ({ c: Number(sq.c ?? sq.x ?? 0), r: Number(sq.r ?? sq.y ?? 0) }))
      : [],
    isValid: Boolean(obj.isValid ?? obj.isValidCube),
  }
}


export function WuerfelnetzeCard({
  items,
  isSolution = false,
  colorMode = 'color',
}: {
  items: WuerfelnetzItemData[]
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const sqSize = 16

  return (
    <div className="py-1">
      <div className="flex items-center justify-between mb-1.5 text-xs text-slate-500 font-medium">
        <span>Würfelnetze (6 Quadrate)</span>
        <span className="text-[11px] font-mono text-slate-400">Entsteht ein Würfel?</span>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 my-1">
        {items.map((net, idx) => (
          <div key={idx} className="p-1 flex flex-col items-center">
            <span className="font-bold text-xs text-blue-700 mb-1">{net.prefix}</span>

            <svg width={sqSize * 5 + 4} height={sqSize * 4 + 4} viewBox={`0 0 ${sqSize * 5 + 4} ${sqSize * 4 + 4}`} className="my-1">
              {net.squares.map((sq, sIdx) => (
                <rect
                  key={sIdx}
                  x={sq.c * sqSize + 2}
                  y={sq.r * sqSize + 2}
                  width={sqSize}
                  height={sqSize}
                  fill={isBw ? '#ffffff' : '#e0e7ff'}
                  stroke={isBw ? '#000000' : '#4338ca'}
                  strokeWidth={1.5}
                />
              ))}
            </svg>

            <div className="mt-2 text-xs flex items-center gap-2.5 select-none">
              <div className="flex items-center gap-1">
                <span
                  className={`w-4 h-4 rounded inline-flex items-center justify-center text-[11px] leading-none ${
                    isSolution && net.isValid
                      ? (isBw ? 'border-2 border-black font-bold text-black' : 'border-2 border-emerald-600 bg-emerald-50 text-emerald-700 font-bold')
                      : 'border border-slate-400 bg-white'
                  }`}
                >
                  {isSolution && net.isValid ? '✓' : ''}
                </span>
                <span className={isSolution && net.isValid ? (isBw ? 'font-bold text-black' : 'font-bold text-emerald-700') : 'text-slate-600'}>
                  Ja
                </span>
              </div>
              <div className="flex items-center gap-1">
                <span
                  className={`w-4 h-4 rounded inline-flex items-center justify-center text-[11px] leading-none ${
                    isSolution && !net.isValid
                      ? (isBw ? 'border-2 border-black font-bold text-black' : 'border-2 border-emerald-600 bg-emerald-50 text-emerald-700 font-bold')
                      : 'border border-slate-400 bg-white'
                  }`}
                >
                  {isSolution && !net.isValid ? '✓' : ''}
                </span>
                <span className={isSolution && !net.isValid ? (isBw ? 'font-bold text-black' : 'font-bold text-emerald-700') : 'text-slate-600'}>
                  Nein
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}


// 6. Würfelgebäude & 3D-Bauplan Card & Isometric SVG
export function parseWuerfelgebaeudeItemData(item: unknown, index = 0): WuerfelgebaeudeItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)']
  return {
    prefix: typeof obj.prefix === 'string' ? obj.prefix : letters[index] || `${index + 1})`,
    totalCubes: Number(obj.totalCubes || 0),
    grid3x3: Array.isArray(obj.grid3x3)
      ? (obj.grid3x3 as number[][])
      : Array.isArray(obj.grid)
      ? (obj.grid as number[][])
      : [[1, 0, 0], [0, 1, 0], [0, 0, 1]],
  }
}


export function WuerfelgebaeudeSVG({
  grid,
  colorMode = 'color',
}: {
  grid: number[][]
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  // Isometrische Projektion für 3x3 Würfel
  const originX = 85
  const originY = 95
  const dx = 16
  const dy = 9
  const dz = 18

  // Zeichne jeden Würfel (x, y, z)
  const cubes: Array<{ x: number; y: number; z: number }> = []
  for (let y = 0; y < 3; y++) {
    for (let x = 0; x < 3; x++) {
      const height = grid[y]?.[x] || 0
      for (let z = 0; z < height; z++) {
        cubes.push({ x, y, z })
      }
    }
  }

  // Sortiere für korrekte Verdeckung: erst y klein, dann x klein, dann z klein
  cubes.sort((a, b) => a.y - b.y || a.x - b.x || a.z - b.z)

  return (
    <svg width={170} height={140} viewBox="0 0 170 140" className="block select-none">
      {cubes.map((c, idx) => {
        const cx = originX + (c.x - c.y) * dx
        const cy = originY + (c.x + c.y) * dy - c.z * dz

        // Top face
        const topPts = `${cx},${cy - dz} ${cx + dx},${cy - dz + dy} ${cx},${cy - dz + 2 * dy} ${cx - dx},${cy - dz + dy}`
        // Left face
        const leftPts = `${cx - dx},${cy - dz + dy} ${cx},${cy - dz + 2 * dy} ${cx},${cy + 2 * dy} ${cx - dx},${cy + dy}`
        // Right face
        const rightPts = `${cx},${cy - dz + 2 * dy} ${cx + dx},${cy - dz + dy} ${cx + dx},${cy + dy} ${cx},${cy + 2 * dy}`

        return (
          <g key={`cube-iso-${idx}`}>
            <polygon
              points={topPts}
              fill={isBw ? '#f8fafc' : '#93c5fd'}
              stroke={isBw ? '#000000' : '#1e3a8a'}
              strokeWidth={1}
            />
            <polygon
              points={leftPts}
              fill={isBw ? '#e2e8f0' : '#60a5fa'}
              stroke={isBw ? '#000000' : '#1e3a8a'}
              strokeWidth={1}
            />
            <polygon
              points={rightPts}
              fill={isBw ? '#cbd5e1' : '#3b82f6'}
              stroke={isBw ? '#000000' : '#1e3a8a'}
              strokeWidth={1}
            />
          </g>
        )
      })}
    </svg>
  )
}


export function WuerfelgebaeudeCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: WuerfelgebaeudeItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  return (
    <div className="py-1">
      <div className="flex items-center justify-between mb-1.5">
        <span className="font-bold text-xs text-gray-800">{data.prefix} 3D-Würfelgebäude & Bauplan</span>
        <span className="text-[11px] font-mono text-gray-400">Stockwerke eintragen</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center my-1">
        {/* Isometrisches 3D Bild */}
        <div className="flex justify-center p-1">
          <WuerfelgebaeudeSVG grid={data.grid3x3} colorMode={colorMode} />
        </div>

        {/* 3x3 Grundriss Bauplan */}
        <div className="flex flex-col items-center p-1">
          <span className="text-xs font-bold text-slate-700 mb-2">Bauplan (3×3)</span>
          <div className="grid grid-cols-3 gap-1.5 p-1 rounded border border-slate-300 bg-white">
            {data.grid3x3.map((row, r) =>
              row.map((val, c) => (
                <div
                  key={`cell-${r}-${c}`}
                  className="w-8 h-8 rounded border border-slate-300 bg-white flex items-center justify-center font-mono font-bold text-sm"
                >
                  {isSolution ? (
                    <span className={isBw ? 'font-bold text-black' : 'font-bold text-emerald-700'}>{val}</span>
                  ) : null}
                </div>
              ))
            )}
          </div>
          <div className="mt-3 text-xs flex items-center gap-2">
            <span className="font-medium text-slate-700">Gesamtwürfel:</span>
            {isSolution ? (
              <span className={`min-w-[56px] h-7 px-2 border rounded inline-flex items-center justify-center font-bold text-sm ${
                isBw ? 'border-black text-black bg-white' : 'border-emerald-600 bg-emerald-50 text-emerald-700'
              }`}>
                {data.totalCubes}
              </span>
            ) : (
              <span className="min-w-[56px] h-7 border border-dashed border-slate-400 rounded bg-white inline-flex items-center justify-center" />
            )}
            <span className="text-slate-600 font-medium">Würfel</span>
          </div>
        </div>
      </div>
    </div>
  )
}


// 7. Waagen ablesen Card & ScaleSVG
export function parseWaageItemData(item: unknown, index = 0): WaageItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)']
  const weights = Array.isArray(obj.weights) ? obj.weights.map(Number) : [500, 200, 50]
  const totalGrams = Number(obj.totalGrams ?? obj.totalWeight ?? weights.reduce((a, b) => a + b, 0))
  const ergaenzung1kg = Number(obj.ergaenzung1kg ?? obj.neededTo1kg ?? Math.max(0, 1000 - totalGrams))
  return {
    prefix: typeof obj.prefix === 'string' ? obj.prefix : letters[index] || `${index + 1})`,
    weights,
    totalGrams,
    ergaenzung1kg,
  }
}


export function ScaleSVG({
  weights,
  colorMode = 'color',
}: {
  weights: number[]
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const svgW = 180
  const svgH = 80
  const totalWeightsW = (weights.length - 1) * 36 + 30
  const startX = Math.max(15, Math.round((svgW - totalWeightsW) / 2))

  return (
    <svg width={svgW} height={svgH} viewBox={`0 0 ${svgW} ${svgH}`} className="block select-none">
      {/* Waagenteller */}
      <polygon points="10,50 170,50 150,60 30,60" fill={isBw ? '#e2e8f0' : '#cbd5e1'} stroke="#475569" strokeWidth={1.5} />
      {/* Standfuß */}
      <polygon points="75,60 105,60 115,75 65,75" fill={isBw ? '#94a3b8' : '#64748b'} stroke="#334155" strokeWidth={1.5} />

      {/* Gewichtssteine auf dem Teller */}
      {weights.map((w, idx) => {
        const x = startX + idx * 36
        const wHeight = w >= 500 ? 32 : w >= 200 ? 26 : w >= 100 ? 22 : w >= 50 ? 18 : 14
        const y = 50 - wHeight
        return (
          <g key={`wt-${idx}`}>
            {/* Knopf oben */}
            <circle cx={x + 15} cy={y - 3} r={3} fill={isBw ? '#94a3b8' : '#d97706'} stroke="#78350f" strokeWidth={0.75} />
            {/* Körper */}
            <rect
              x={x}
              y={y}
              width={30}
              height={wHeight}
              rx={2}
              fill={isBw ? '#f1f5f9' : '#fef3c7'}
              stroke={isBw ? '#000000' : '#b45309'}
              strokeWidth={1}
            />
            <text
              x={x + 15}
              y={y + wHeight / 2 + 1}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={w >= 100 ? 8.5 : 8}
              fontWeight="bold"
              fill={isBw ? '#000000' : '#78350f'}
            >
              {w}g
            </text>
          </g>
        )
      })}
    </svg>
  )
}


export function WaagenAblesenCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: WaageItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  return (
    <div className="py-2">
      <div className="flex items-center justify-between mb-1.5 font-sans">
        <span className="font-bold text-sm text-gray-900">{data.prefix} Küchenwaage</span>
        <span className="text-xs font-medium text-gray-500">Ergänzen auf <span className="whitespace-nowrap">1 kg</span></span>
      </div>

      <div className="flex justify-center my-2 py-1">
        <ScaleSVG weights={data.weights} colorMode={colorMode} />
      </div>

      <div className="space-y-2 mt-2 font-sans text-xs sm:text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-800">Gesamtgewicht:</span>
          <div className="inline-flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap">
            {isSolution ? (
              <span className="inline-flex h-7 min-w-[64px] px-2 border-2 border-emerald-600 bg-emerald-50 text-emerald-800 rounded font-bold font-mono items-center justify-center whitespace-nowrap print:border-black">
                {data.totalGrams}
              </span>
            ) : (
              <div className="h-7 w-16 min-w-[64px] min-h-[28px] border-2 border-dashed border-slate-400 rounded bg-white print:border-black" />
            )}
            <span className="font-bold text-gray-900 font-mono">g</span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-800">Es fehlen bis <span className="whitespace-nowrap">1 kg (1.000 g):</span></span>
          <div className="inline-flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap">
            {isSolution ? (
              <span className="inline-flex h-7 min-w-[64px] px-2 border-2 border-emerald-600 bg-emerald-50 text-emerald-800 rounded font-bold font-mono items-center justify-center whitespace-nowrap print:border-black">
                {data.ergaenzung1kg}
              </span>
            ) : (
              <div className="h-7 w-16 min-w-[64px] min-h-[28px] border-2 border-dashed border-slate-400 rounded bg-white print:border-black" />
            )}
            <span className="font-bold text-gray-900 font-mono">g</span>
          </div>
        </div>
      </div>
    </div>
  )
}


// 8. Messbecher ablesen Card & MeasuringCupSVG
export function parseMessbecherItemData(item: unknown, index = 0): MessbecherItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const fillMl = Number(obj.fillMl ?? obj.levelMl ?? 500)
  const totalCapacityMl = Number(obj.totalCapacityMl ?? 1000)
  const diffTo1Liter = Number(obj.diffTo1Liter ?? obj.neededTo1l ?? Math.max(0, 1000 - fillMl))
  return {
    prefix: typeof obj.prefix === 'string' ? obj.prefix : letters[index] || `${index + 1})`,
    fillMl,
    totalCapacityMl,
    diffTo1Liter,
  }
}


export function MeasuringCupSVG({
  levelMl,
  colorMode = 'color',
}: {
  levelMl: number
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const cupH = 100
  const maxMl = 1000
  const liquidH = (levelMl / maxMl) * (cupH - 20)

  return (
    <svg width={130} height={115} viewBox="0 0 130 115" className="block select-none">
      {/* Messbecher Glas-Körper */}
      <polygon
        points="30,10 90,10 82,105 38,105"
        fill="#f8fafc"
        stroke="#475569"
        strokeWidth={2}
      />

      {/* Griff rechts */}
      <path
        d="M 88,25 C 115,25 115,80 84,80"
        fill="none"
        stroke="#475569"
        strokeWidth={3}
      />

      {/* Blaues Wasser */}
      <polygon
        points={`38,${105 - liquidH} 82,${105 - liquidH} 82,105 38,105`}
        fill={isBw ? '#cbd5e1' : '#60a5fa'}
        opacity={0.7}
      />

      {/* Skala-Striche: 200, 400, 600, 800, 1000 ml */}
      {[200, 400, 600, 800, 1000].map((ml) => {
        const y = 105 - (ml / maxMl) * (cupH - 20)
        return (
          <g key={`mark-${ml}`}>
            <line x1={42} y1={y} x2={52} y2={y} stroke="#1e293b" strokeWidth={1.5} />
            <text x={26} y={y} textAnchor="end" dominantBaseline="central" fontSize={7.5} fontWeight="bold" fill="#334155">
              {ml === 1000 ? '1 l' : ml}
            </text>
          </g>
        )
      })}
    </svg>
  )
}


export function MessbecherAblesenCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: MessbecherItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  return (
    <div className="py-2">
      <div className="flex items-center justify-between mb-1.5 font-sans">
        <span className="font-bold text-sm text-gray-900">{data.prefix} Messbecher</span>
        <span className="text-xs font-medium text-gray-500">Wasserstand ablesen</span>
      </div>

      <div className="flex justify-center my-2 py-1">
        <MeasuringCupSVG levelMl={data.fillMl} colorMode={colorMode} />
      </div>

      <div className="space-y-2 mt-2 font-sans text-xs sm:text-sm">
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-800">Flüssigkeitsstand:</span>
          <div className="inline-flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap">
            {isSolution ? (
              <span className="inline-flex h-7 min-w-[64px] px-2 border-2 border-emerald-600 bg-emerald-50 text-emerald-800 rounded font-bold font-mono items-center justify-center whitespace-nowrap print:border-black">
                {data.fillMl}
              </span>
            ) : (
              <div className="h-7 w-16 min-w-[64px] min-h-[28px] border-2 border-dashed border-slate-400 rounded bg-white print:border-black" />
            )}
            <span className="font-bold text-gray-900 font-mono">ml</span>
          </div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <span className="text-gray-800">Bis <span className="whitespace-nowrap">1 Liter (1.000 ml)</span> fehlen:</span>
          <div className="inline-flex items-center gap-1.5 flex-shrink-0 whitespace-nowrap">
            {isSolution ? (
              <span className="inline-flex h-7 min-w-[64px] px-2 border-2 border-emerald-600 bg-emerald-50 text-emerald-800 rounded font-bold font-mono items-center justify-center whitespace-nowrap print:border-black">
                {data.diffTo1Liter}
              </span>
            ) : (
              <div className="h-7 w-16 min-w-[64px] min-h-[28px] border-2 border-dashed border-slate-400 rounded bg-white print:border-black" />
            )}
            <span className="font-bold text-gray-900 font-mono">ml</span>
          </div>
        </div>
      </div>
    </div>
  )
}


// 9. Wahrscheinlichkeit Card & UrneSVG
export function parseWahrscheinlichkeitItemData(item: unknown, index = 0): WahrscheinlichkeitItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)']
  return {
    prefix: typeof obj.prefix === 'string' ? obj.prefix : letters[index] || `${index + 1})`,
    redBalls: Number(obj.redBalls || 0),
    blueBalls: Number(obj.blueBalls || 0),
    yellowBalls: Number(obj.yellowBalls || 0),
    statements: Array.isArray(obj.statements)
      ? obj.statements.map((st: any) => ({
          text: String(st.text || ''),
          answer: st.answer as 'sicher' | 'möglich' | 'unmöglich',
        }))
      : [],
  }
}


export function UrneSVG({
  red,
  blue,
  yellow,
  colorMode = 'color',
}: {
  red: number
  blue: number
  yellow: number
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const balls: string[] = []
  for (let i = 0; i < red; i++) balls.push('red')
  for (let i = 0; i < blue; i++) balls.push('blue')
  for (let i = 0; i < yellow; i++) balls.push('yellow')

  return (
    <svg width={130} height={100} viewBox="0 0 130 100" className="block select-none">
      {/* Glasgefäß / Urne */}
      <path
        d="M 35,15 L 95,15 C 95,15 110,85 90,92 L 40,92 C 20,85 35,15 35,15 Z"
        fill="#f8fafc"
        stroke="#475569"
        strokeWidth={2}
      />
      {/* Rand oben */}
      <ellipse cx={65} cy={15} rx={30} ry={5} fill="#e2e8f0" stroke="#475569" strokeWidth={1.5} />

      {/* Kugeln im Gefäß */}
      {balls.map((b, idx) => {
        const col = idx % 4
        const row = Math.floor(idx / 4)
        const cx = 45 + col * 13 + (row % 2) * 6
        const cy = 78 - row * 13
        const fill =
          b === 'red'
            ? isBw ? '#475569' : '#ef4444'
            : b === 'blue'
            ? isBw ? '#94a3b8' : '#3b82f6'
            : isBw ? '#cbd5e1' : '#eab308'
        return (
          <circle
            key={idx}
            cx={cx}
            cy={cy}
            r={5.5}
            fill={fill}
            stroke="#1e293b"
            strokeWidth={1}
          />
        )
      })}
    </svg>
  )
}


export function WahrscheinlichkeitCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: WahrscheinlichkeitItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  return (
    <div className="py-2 space-y-2">
      <div className="font-bold text-sm text-gray-900 mb-1 flex items-baseline gap-1.5">
        <span>{data.prefix}</span>
        <span>Kugeln ziehen aus der Urne</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center my-1">
        <div className="flex justify-center items-center">
          <UrneSVG red={data.redBalls} blue={data.blueBalls} yellow={data.yellowBalls} colorMode={colorMode} />
        </div>

        <div className="sm:col-span-2 space-y-2.5">
          {data.statements.map((st, idx) => (
            <div key={idx} className="text-xs space-y-1">
              <div className="font-medium text-slate-800">{st.text}</div>
              <div className="flex items-center gap-4 text-[11px]">
                {(['sicher', 'möglich', 'unmöglich'] as const).map((opt) => (
                  <label key={opt} className="flex items-center gap-1.5 cursor-pointer select-none">
                    <input
                      type="radio"
                      name={`st-${data.prefix}-${idx}`}
                      readOnly
                      checked={isSolution && st.answer === opt}
                      className={
                        isSolution && st.answer === opt
                          ? 'text-emerald-600 focus:ring-emerald-500 accent-emerald-600'
                          : 'text-gray-400'
                      }
                    />
                    <span
                      className={
                        isSolution && st.answer === opt ? 'font-bold text-emerald-800' : 'text-gray-700'
                      }
                    >
                      {opt}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}


// 10. HalbschriftlichK3Card (3 Schritte unter dem Strich)
export function parseHalbschriftlichK3ItemData(item: unknown, index = 0): HalbschriftlichK3ItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)']
  const n1 = Number(obj.n1 || 0)
  const n2 = Number(obj.n2 || 0)
  const op = (obj.op === '-' ? '-' : '+') as '+' | '-'
  const h2 = Number(obj.h2 ?? Math.floor(n2 / 100) * 100)
  const z2 = Number(obj.z2 ?? Math.floor((n2 % 100) / 10) * 10)
  const e2 = Number(obj.e2 ?? n2 % 10)
  const step1 = (obj.step1 as { term: string; res: number }) || { term: `${n1} ${op} ${h2}`, res: op === '+' ? n1 + h2 : n1 - h2 }
  const step2 = (obj.step2 as { term: string; res: number }) || { term: `${step1.res} ${op} ${z2}`, res: op === '+' ? step1.res + z2 : step1.res - z2 }
  const step3 = (obj.step3 as { term: string; res: number }) || { term: `${step2.res} ${op} ${e2}`, res: op === '+' ? step2.res + e2 : step2.res - e2 }
  const result = Number(obj.result || step3.res)

  return {
    prefix: typeof obj.prefix === 'string' ? obj.prefix : letters[index] || `${index + 1})`,
    op,
    n1,
    n2,
    h2,
    z2,
    e2,
    step1,
    step2,
    step3,
    result,
  }
}


export function HalbschriftlichK3Card({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: HalbschriftlichK3ItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  return (
    <div className="py-1.5 break-inside-avoid">
      <div className="flex items-center justify-between mb-1">
        <span className="font-bold text-xs text-gray-700">{data.prefix} {data.n1} {data.op} {data.n2}</span>
        <span className="text-[11px] font-mono text-gray-400">Halbschriftlich in 3 Schritten</span>
      </div>

      <div className="py-1 font-mono text-xs space-y-1">
        <div className="font-bold text-slate-800 tracking-wider">
          {data.n1} {data.op} {data.n2}
        </div>
        <hr className="border-slate-800 border-t-2 my-1" />
        {isSolution ? (
          <div className="space-y-1.5 text-slate-700">
            <div className="flex items-center gap-1.5">
              <span>{data.n1} {data.op} {data.h2} =</span>
              <div className={`h-6 min-w-[55px] px-1.5 rounded border-2 flex items-center justify-center font-bold text-xs ${
                isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
              }`}>{data.step1.res}</div>
            </div>
            <div className="flex items-center gap-1.5">
              <div className={`h-6 min-w-[55px] px-1.5 rounded border-2 flex items-center justify-center font-bold text-xs ${
                isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
              }`}>{data.step1.res}</div>
              <span>{data.op} {data.z2} =</span>
              <div className={`h-6 min-w-[55px] px-1.5 rounded border-2 flex items-center justify-center font-bold text-xs ${
                isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
              }`}>{data.step2.res}</div>
            </div>
            <div className="flex items-center gap-1.5">
              <div className={`h-6 min-w-[55px] px-1.5 rounded border-2 flex items-center justify-center font-bold text-xs ${
                isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
              }`}>{data.step2.res}</div>
              <span>{data.op} {data.e2} =</span>
              <div className={`h-6 min-w-[55px] px-1.5 rounded border-2 flex items-center justify-center font-bold text-xs ${
                isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
              }`}>{data.step3.res}</div>
            </div>
          </div>
        ) : (
          <div className="space-y-1.5 text-slate-700">
            <div className="flex items-center gap-1.5">
              <span>{data.n1} {data.op} {data.h2} =</span>
              <div className="h-6 min-w-[55px] rounded border-2 border-slate-400 border-dashed bg-white text-transparent" />
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-6 min-w-[55px] rounded border-2 border-slate-400 border-dashed bg-white text-transparent" />
              <span>{data.op} {data.z2} =</span>
              <div className="h-6 min-w-[55px] rounded border-2 border-slate-400 border-dashed bg-white text-transparent" />
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-6 min-w-[55px] rounded border-2 border-slate-400 border-dashed bg-white text-transparent" />
              <span>{data.op} {data.e2} =</span>
              <div className="h-6 min-w-[55px] rounded border-2 border-slate-400 border-dashed bg-white text-transparent" />
            </div>
          </div>
        )}
        <hr className="border-slate-800 border-t my-1" />
        <div className="flex items-center gap-1.5 font-bold text-slate-900 pt-0.5">
          <span>=</span>
          <div className={`h-7 min-w-[60px] px-2 rounded border-2 flex items-center justify-center font-bold text-xs sm:text-sm ${
            isSolution
              ? isBw ? 'border-black text-black bg-white' : 'border-slate-600 text-blue-700 bg-blue-50/60'
              : 'border-slate-400 border-dashed bg-white text-transparent'
          }`}>
            {isSolution ? data.result : ''}
          </div>
        </div>
      </div>
    </div>
  )
}


// 10b. HalbschriftlichMultCard (in Schritten multiplizieren)
export function parseHalbschriftlichMultItemData(item: unknown, index = 0): HalbschriftlichMultItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)']
  return {
    prefix: typeof obj.prefix === 'string' ? obj.prefix : letters[index] || `${index + 1})`,
    factor1: Number(obj.factor1 || 0),
    factor2: Number(obj.factor2 || 0),
    z2: Number(obj.z2 || 0),
    e2: Number(obj.e2 || 0),
    step1: (obj.step1 as { term: string; res: number }) || { term: '', res: 0 },
    step2: (obj.step2 as { term: string; res: number }) || { term: '', res: 0 },
    result: Number(obj.result || 0),
  }
}


export function HalbschriftlichMultCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: HalbschriftlichMultItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  return (
    <div className="py-2 px-1 font-mono text-sm select-none">
      <div className="font-bold text-base text-slate-900 tracking-wider mb-1 flex items-baseline gap-2">
        <span className="font-semibold text-slate-700 text-sm">{data.prefix}</span>
        <span>{data.factor1} · {data.factor2}</span>
      </div>
      <hr className="border-slate-800 border-t-2 my-2 w-full max-w-[220px]" />
      {isSolution ? (
        <div className="space-y-2 py-1 text-slate-800 font-semibold">
          <div className="flex items-center gap-2">
            <span>{data.step1.term} =</span>
            <div className={`min-w-[64px] h-7 px-2 border-2 rounded flex items-center justify-center font-bold ${
              isBw
                ? 'border-black text-black bg-white'
                : 'border-emerald-500 bg-emerald-50 text-emerald-800'
            }`}>
              {data.step1.res}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span>{data.step2.term} =</span>
            <div className={`min-w-[64px] h-7 px-2 border-2 rounded flex items-center justify-center font-bold ${
              isBw
                ? 'border-black text-black bg-white'
                : 'border-emerald-500 bg-emerald-50 text-emerald-800'
            }`}>
              {data.step2.res}
            </div>
          </div>
        </div>
      ) : (
        <div className="space-y-2 py-1 text-slate-800">
          <div className="flex items-center gap-2">
            <span>{data.factor1} · {data.z2} =</span>
            <span className={`w-16 h-7 min-w-[64px] border-2 border-dashed rounded bg-white inline-block flex-shrink-0 ${
              isBw ? 'border-black' : 'border-slate-400'
            }`} />
          </div>
          <div className="flex items-center gap-2">
            <span>{data.factor1} · {data.e2} =</span>
            <span className={`w-16 h-7 min-w-[64px] border-2 border-dashed rounded bg-white inline-block flex-shrink-0 ${
              isBw ? 'border-black' : 'border-slate-400'
            }`} />
          </div>
        </div>
      )}
      <hr className="border-slate-800 border-t my-2 w-full max-w-[220px]" />
      <div className="flex items-center gap-2 font-bold text-slate-900 pt-0.5">
        <span>=</span>
        {isSolution ? (
          <div className={`min-w-[64px] h-7 px-2 border-2 rounded flex items-center justify-center font-bold ${
            isBw
              ? 'border-black text-black bg-white'
              : 'border-emerald-500 bg-emerald-50 text-emerald-800'
          }`}>
            {data.result}
          </div>
        ) : (
          <span className={`w-16 h-7 min-w-[64px] border-2 border-dashed rounded bg-white inline-block flex-shrink-0 ${
            isBw ? 'border-black' : 'border-slate-400'
          }`} />
        )}
      </div>
    </div>
  )
}


export interface HalbschriftlichDivisionItemData {
  prefix: string
  isRest: boolean
  dividend: number
  divisor: number
  zPart?: number
  ePart?: number
  res?: number
  resZ?: number
  resE?: number
  q?: number
  r?: number
}


export function parseHalbschriftlichDivisionItemData(
  item: unknown,
  solutionItem?: unknown,
  index = 0
): HalbschriftlichDivisionItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`
  const itemStr = typeof item === 'string' ? item.trim() : ''
  const solStr = typeof solutionItem === 'string' ? solutionItem.trim() : ''

  if (!itemStr && !solStr) return null

  // 1. Division mit Rest:
  if (/rest/i.test(itemStr) || /rest/i.test(solStr)) {
    const raw = itemStr || solStr
    const prefixMatch = raw.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix

    const divMatch = raw.match(/(\d+)\s*:\s*(\d+)/)
    if (!divMatch) return null
    const dividend = parseInt(divMatch[1], 10)
    const divisor = parseInt(divMatch[2], 10)

    let q = divisor > 0 ? Math.floor(dividend / divisor) : 0
    let r = divisor > 0 ? dividend % divisor : 0

    if (solStr) {
      const solRestMatch = solStr.match(/=\s*(\d+)\s*Rest\s*(\d+)/i)
      if (solRestMatch) {
        q = parseInt(solRestMatch[1], 10)
        r = parseInt(solRestMatch[2], 10)
      }
    }

    return {
      prefix,
      isRest: true,
      dividend,
      divisor,
      q,
      r,
    }
  }

  // 2. Glatte Division mit Zerlegung:
  const raw = itemStr || solStr
  const prefixMatch = raw.match(/^([a-z0-9]+[).])\s*/i)
  const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix

  const mainMatch = raw.match(/(\d+)\s*:\s*(\d+)/)
  if (!mainMatch) return null
  const dividend = parseInt(mainMatch[1], 10)
  const divisor = parseInt(mainMatch[2], 10)

  // Only inspect the decomposition in parentheses, not the leading full dividend.
  const decomposition = raw.slice(raw.indexOf('(') + 1)
  const partsMatch = raw.includes('(')
    ? decomposition.match(/(\d+)\s*:\s*\d+.*?und\s*(\d+)\s*:\s*\d+/i)
    : null
  let zPart = 0
  let ePart = 0
  if (partsMatch) {
    zPart = parseInt(partsMatch[1], 10)
    ePart = parseInt(partsMatch[2], 10)
  } else {
    const q = divisor > 0 ? Math.floor(dividend / divisor) : 0
    const qZ = Math.floor(q / 10) * 10
    const qE = q % 10
    zPart = qZ * divisor
    ePart = qE * divisor
  }

  let res = divisor > 0 ? dividend / divisor : 0
  let resZ = divisor > 0 ? zPart / divisor : 0
  let resE = divisor > 0 ? ePart / divisor : 0

  if (solStr) {
    const solResMatch = solStr.match(/=\s*(\d+)\s*\(/)
    if (solResMatch) {
      res = parseInt(solResMatch[1], 10)
    }
    const solPartsMatch = solStr.match(/=\s*(\d+)\s*und.*?=\s*(\d+)\s*\)/)
    if (solPartsMatch) {
      resZ = parseInt(solPartsMatch[1], 10)
      resE = parseInt(solPartsMatch[2], 10)
    }
  }

  return {
    prefix,
    isRest: false,
    dividend,
    divisor,
    zPart,
    ePart,
    res,
    resZ,
    resE,
  }
}


export function HalbschriftlichDivisionCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: HalbschriftlichDivisionItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'

  if (data.isRest) {
    return (
      <div className="py-2 px-1 font-mono text-sm select-none">
        <div className="flex items-center gap-2 flex-wrap">
          {data.prefix && (
            <span className="font-semibold text-slate-700 min-w-[20px]">{data.prefix}</span>
          )}
          <span className="font-bold text-base text-slate-900">
            {data.dividend} : {data.divisor} =
          </span>
          {isSolution ? (
            <div className={`min-w-[64px] h-7 px-2 border-2 rounded flex items-center justify-center font-bold ${
              isBw ? 'border-black text-black bg-white' : 'border-emerald-500 bg-emerald-50 text-emerald-800'
            }`}>
              {data.q}
            </div>
          ) : (
            <span className={`w-16 h-7 min-w-[64px] border-2 border-dashed rounded bg-white inline-block flex-shrink-0 ${
              isBw ? 'border-black' : 'border-slate-400'
            }`} />
          )}
          <span className="font-bold text-slate-800 text-base mx-1">R</span>
          {isSolution ? (
            <div className={`min-w-[64px] h-7 px-2 border-2 rounded flex items-center justify-center font-bold ${
              isBw ? 'border-black text-black bg-white' : 'border-emerald-500 bg-emerald-50 text-emerald-800'
            }`}>
              {data.r}
            </div>
          ) : (
            <span className={`w-16 h-7 min-w-[64px] border-2 border-dashed rounded bg-white inline-block flex-shrink-0 ${
              isBw ? 'border-black' : 'border-slate-400'
            }`} />
          )}
        </div>
      </div>
    )
  }

  // Glatte Division mit Zerlegung
  return (
    <div className="py-2 px-1 font-mono text-sm select-none">
      <div className="flex items-center gap-2 mb-1.5">
        {data.prefix && (
          <span className="font-semibold text-slate-700 min-w-[20px]">{data.prefix}</span>
        )}
        <span className="font-bold text-base text-slate-900">
          {data.dividend} : {data.divisor} =
        </span>
        {isSolution ? (
          <div className={`min-w-[64px] h-7 px-2 border-2 rounded flex items-center justify-center font-bold ${
            isBw ? 'border-black text-black bg-white' : 'border-emerald-500 bg-emerald-50 text-emerald-800'
          }`}>
            {data.res}
          </div>
        ) : (
          <span className={`w-16 h-7 min-w-[64px] border-2 border-dashed rounded bg-white inline-block flex-shrink-0 ${
            isBw ? 'border-black' : 'border-slate-400'
          }`} />
        )}
      </div>
      <hr className="border-slate-800 border-t my-1.5 w-full max-w-[220px]" />
      <div className="pl-6 space-y-2 text-slate-800">
        <div className="flex items-center gap-2">
          <span className="min-w-[80px] text-right font-medium">{data.zPart} : {data.divisor} =</span>
          {isSolution ? (
            <div className={`min-w-[64px] h-7 px-2 border-2 rounded flex items-center justify-center font-bold ${
              isBw ? 'border-black text-black bg-white' : 'border-emerald-500 bg-emerald-50 text-emerald-800'
            }`}>
              {data.resZ}
            </div>
          ) : (
            <span className={`w-16 h-7 min-w-[64px] border-2 border-dashed rounded bg-white inline-block flex-shrink-0 ${
              isBw ? 'border-black' : 'border-slate-400'
            }`} />
          )}
        </div>
        <div className="flex items-center gap-2">
          <span className="min-w-[80px] text-right font-medium">{data.ePart} : {data.divisor} =</span>
          {isSolution ? (
            <div className={`min-w-[64px] h-7 px-2 border-2 rounded flex items-center justify-center font-bold ${
              isBw ? 'border-black text-black bg-white' : 'border-emerald-500 bg-emerald-50 text-emerald-800'
            }`}>
              {data.resE}
            </div>
          ) : (
            <span className={`w-16 h-7 min-w-[64px] border-2 border-dashed rounded bg-white inline-block flex-shrink-0 ${
              isBw ? 'border-black' : 'border-slate-400'
            }`} />
          )}
        </div>
      </div>
    </div>
  )
}


// 10c. RechteWinkelParallelenCard
export function parseRechtWinkelItemData(item: unknown, index = 0): RechtWinkelItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)']
  return {
    prefix: typeof obj.prefix === 'string' ? obj.prefix : letters[index] || `${index + 1})`,
    type: (obj.type || 'parallel') as 'parallel' | 'senkrecht' | 'schief',
    label: String(obj.label || `Paar ${index + 1}`),
  }
}


export function RechteWinkelParallelenCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: RechtWinkelItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  return (
    <div className="p-1 space-y-1">
      <div className="flex items-center justify-between mb-1">
        <span className="font-bold text-xs text-gray-800">{data.prefix} {data.label}</span>
        <span className="text-[11px] font-mono text-gray-400">parallel (||) oder senkrecht (⊥)?</span>
      </div>

      <div className="flex justify-center py-1">
        <svg width={140} height={70} viewBox="0 0 140 70" className="block select-none">
          {data.type === 'parallel' ? (
            <g>
              <line x1={20} y1={25} x2={120} y2={25} stroke="#1e293b" strokeWidth={2} />
              <line x1={20} y1={45} x2={120} y2={45} stroke="#1e293b" strokeWidth={2} />
            </g>
          ) : (
            <g>
              <line x1={20} y1={50} x2={120} y2={50} stroke="#1e293b" strokeWidth={2} />
              <line x1={70} y1={10} x2={70} y2={60} stroke="#1e293b" strokeWidth={2} />
              {/* Rechter Winkel Bogen/Punkt: nur im Lösungsmodus anzeigen */}
              {isSolution && (
                <>
                  <path d="M 70,40 L 80,40 L 80,50" fill="none" stroke={isBw ? '#000000' : '#16a34a'} strokeWidth={1.5} />
                  <circle cx={75} cy={45} r={1.8} fill={isBw ? '#000000' : '#16a34a'} />
                </>
              )}
            </g>
          )}
        </svg>
      </div>

      <div className="flex items-center justify-center gap-5 pt-1 text-xs select-none">
        <div className="flex items-center gap-1.5">
          <span
            className={`w-4 h-4 rounded inline-flex items-center justify-center text-[11px] leading-none ${
              isSolution && data.type === 'parallel'
                ? (isBw ? 'border-2 border-black font-bold text-black' : 'border-2 border-emerald-600 bg-emerald-50 text-emerald-700 font-bold')
                : 'border border-slate-400 bg-white'
            }`}
          >
            {isSolution && data.type === 'parallel' ? '✓' : ''}
          </span>
          <span className={isSolution && data.type === 'parallel' ? (isBw ? 'font-bold text-black' : 'font-bold text-emerald-700') : 'text-slate-700'}>
            parallel ( || )
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <span
            className={`w-4 h-4 rounded inline-flex items-center justify-center text-[11px] leading-none ${
              isSolution && data.type === 'senkrecht'
                ? (isBw ? 'border-2 border-black font-bold text-black' : 'border-2 border-emerald-600 bg-emerald-50 text-emerald-700 font-bold')
                : 'border border-slate-400 bg-white'
            }`}
          >
            {isSolution && data.type === 'senkrecht' ? '✓' : ''}
          </span>
          <span className={isSolution && data.type === 'senkrecht' ? (isBw ? 'font-bold text-black' : 'font-bold text-emerald-700') : 'text-slate-700'}>
            senkrecht ( ⊥ )
          </span>
        </div>
      </div>
    </div>
  )
}


// 11. FahrplanCard (Zeitpunkt & Fahrtdauer)
export function parseFahrplanItemData(item: unknown, index = 0): FahrplanItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : letters[index] || `${index + 1})`,
    abfahrt: String(obj.abfahrt || '12:00 Uhr'),
    dauerMin: Number(obj.dauerMin || 30),
    ankunft: String(obj.ankunft || '12:30 Uhr'),
  }
}


export function FahrplanCard({
  items,
  isSolution = false,
  colorMode = 'color',
}: {
  items: FahrplanItemData[]
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  return (
    <div className="w-full my-1">
      <div className="flex items-center justify-between mb-2">
        <span className="font-bold text-xs sm:text-sm text-gray-700">Fahrplantabelle: Abfahrt, Fahrtdauer & Ankunft</span>
        <span className="text-[11px] font-mono text-gray-400">Zeitspannen berechnen</span>
      </div>

      <div className="overflow-x-auto my-1">
        <table className="w-full text-center border-collapse border border-slate-300 text-xs sm:text-sm font-sans">
          <thead>
            <tr className="bg-slate-100 text-slate-800 font-bold">
              <th className="border border-slate-300 py-2 px-2.5">Aufgabe</th>
              <th className="border border-slate-300 py-2 px-2.5">Abfahrt</th>
              <th className="border border-slate-300 py-2 px-2.5">Fahrtdauer</th>
              <th className="border border-slate-300 py-2 px-2.5">Ankunft</th>
            </tr>
          </thead>
          <tbody>
            {items.map((row, idx) => (
              <tr key={idx} className="bg-white">
                <td className="border border-slate-300 py-2.5 px-3 font-bold text-gray-900">{row.prefix}</td>
                <td className="border border-slate-300 py-2.5 px-3 font-mono">{row.abfahrt}</td>
                <td className="border border-slate-300 py-2.5 px-3 font-medium">{row.dauerMin} min</td>
                <td className="border border-slate-300 py-2.5 px-3 font-bold">
                  {isSolution ? (
                    <span className={`font-bold font-mono whitespace-nowrap text-xs sm:text-sm ${isBw ? 'text-black' : 'text-emerald-700'}`}>
                      {row.ankunft.includes('Uhr') ? row.ankunft : `${row.ankunft} Uhr`}
                    </span>
                  ) : (
                    <div className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap">
                      <div className="w-20 min-w-[80px] h-7 min-h-[28px] border-2 border-dashed border-slate-400 rounded bg-white print:border-black flex-shrink-0" />
                      <span className="text-gray-700 font-medium text-xs sm:text-sm">Uhr</span>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}


// ── KLASSE 3 & 4 CARDS & PARSER ──────────────────────────────────
export function parseSchriftlichItemData(item: unknown, index = 0): SchriftlichItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (!item) return null

  if (typeof item === 'string') {
    const s = item.trim()
    const prefixMatch = s.match(/^([a-z0-9]+[).])\s*/i)
    const prefix = prefixMatch ? prefixMatch[1] : defaultPrefix
    const clean = prefixMatch ? s.slice(prefixMatch[0].length).trim() : s
    const m = clean.match(/^(\d+)\s*([+\-*:/·])\s*(\d+)/)
    if (m) {
      const n1 = parseInt(m[1], 10)
      const opRaw = m[2]
      const op: '+' | '-' | '*' | ':' = opRaw === '·' ? '*' : opRaw === '/' ? ':' : (opRaw as '+' | '-' | '*' | ':')
      const n2 = parseInt(m[3], 10)
      const res = op === '+' ? n1 + n2 : op === '-' ? n1 - n2 : op === '*' ? n1 * n2 : Math.floor(n1 / (n2 || 1))
      const rest = op === ':' && n2 > 0 && n1 % n2 > 0 ? n1 % n2 : undefined
      const divSteps = op === ':' && n2 > 0 ? computeWrittenDivisionSteps(n1, n2).steps : undefined
      return {
        prefix,
        operation: op,
        num1: n1,
        num2: n2,
        result: res,
        rest,
        num1Str: String(n1),
        num2Str: String(n2),
        resultStr: String(res),
        divSteps,
      }
    }
    return null
  }

  if (typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  const n1 = Number(obj.num1 || 0)
  const n2 = Number(obj.num2 || 0)
  const op = (obj.operation || '+') as '+' | '-' | '*' | ':'
  const res = Number(obj.result || (op === '+' ? n1 + n2 : op === '-' ? n1 - n2 : op === '*' ? n1 * n2 : Math.floor(n1 / (n2 || 1))))
  let entbuendeln = obj.entbuendeln as WrittenCalcGridItemData['entbuendeln']
  if (!entbuendeln && op === '-' && n1 > n2) {
    const s1 = String(n1)
    const s2 = String(n2)
    const len = Math.max(s1.length, s2.length)
    const d1 = s1.padStart(len, '0').split('').map(Number)
    const d2 = s2.padStart(len, '0').split('').map(Number)
    entbuendeln = calculateEntbuendelnGeneral(d1, d2)
  }
  const divSteps = (Array.isArray(obj.divSteps) && obj.divSteps.length > 0
    ? obj.divSteps
    : (op === ':' && n2 > 0 ? computeWrittenDivisionSteps(n1, n2).steps : undefined)) as SchriftlichItemData['divSteps']
  const restVal = obj.rest !== undefined ? Number(obj.rest) : (op === ':' && n2 > 0 && n1 % n2 > 0 ? n1 % n2 : undefined)

  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
    operation: op,
    num1: n1,
    num2: n2,
    result: res,
    rest: restVal,
    num1Str: String(obj.num1Str || obj.num1 || ''),
    num2Str: String(obj.num2Str || obj.num2 || ''),
    resultStr: String(obj.resultStr || obj.result || res),
    carries: Array.isArray(obj.carries) ? obj.carries.map(Number) : undefined,
    carryDigits: Array.isArray(obj.carryDigits) ? obj.carryDigits.map(Number) : undefined,
    entbuendeln,
    ueberschlag: obj.ueberschlag as WrittenCalcGridItemData['ueberschlag'],
    isTwoDigitMultiplier: Boolean(obj.isTwoDigitMultiplier),
    multSteps: obj.multSteps as SchriftlichItemData['multSteps'],
    divSteps,
    divGridLines: obj.divGridLines as string[],
  }
}


export function SchriftlichCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: SchriftlichItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, operation, num1, num2, result, rest } = data

  if (operation === '+' || operation === '-') {
    return (
      <WrittenCalcGridCard
        data={{
          prefix,
          operation,
          num1,
          num2,
          result,
          num1Str: data.num1Str || String(num1),
          num2Str: data.num2Str || String(num2),
          resultStr: data.resultStr || String(result),
          carries: data.carries ?? [],
          entbuendeln: data.entbuendeln,
          ueberschlag: data.ueberschlag,
        }}
        isSolution={isSolution}
        colorMode={colorMode}
      />
    )
  }

  if (operation === '*') {
    const num1Str = String(num1)
    const num2Str = String(num2)
    const resultStr = String(result)
    const rawSteps = data.multSteps && data.multSteps.length > 0
      ? data.multSteps
      : (num2 >= 10 ? computeWrittenMultiplicationSteps(num1, num2).steps : [])
    const hasSteps = rawSteps.length > 0

    // Operanden & Zeichen der Problemzeile: z.B. ['3', '4', '2', '·', '1', '4']
    const problemChars = [...num1Str.split(''), '·', ...num2Str.split('')]
    const problemLen = problemChars.length
    const resLen = resultStr.length
    const stepLens = hasSteps ? rawSteps.map((s) => String(s.product).length) : []
    const maxDigits = Math.max(problemLen, resLen, ...stepLens)
    const cols = maxDigits + 1
    const rightCol = cols - 1

    // Zeile 0: Problem
    const problemStartCol = rightCol - problemChars.length + 1

    return (
      <div className="flex flex-col items-start justify-start py-1 px-1 w-full break-inside-avoid font-sans">
        <div className="flex items-center mb-1">
          <span className="font-bold text-sm text-gray-900">{prefix}</span>
        </div>
        <div className="overflow-x-auto my-0.5">
          <table className="border-collapse border border-slate-300 font-mono text-xs select-none">
            <tbody>
              {/* Zeile 1: Aufgabe */}
              <tr className="border-b-2 border-slate-800">
                {Array.from({ length: cols }).map((_, c) => {
                  const ch = c >= problemStartCol ? problemChars[c - problemStartCol] : ''
                  return (
                    <td
                      key={`prob-${c}`}
                      className="w-5 h-5 min-w-[20px] min-h-[20px] max-w-[20px] max-h-[20px] text-center align-middle border border-slate-300 p-0 font-bold text-gray-900 bg-white"
                    >
                      {ch}
                    </td>
                  )
                })}
              </tr>

              {/* Zwischenschritte bei mehrstelligem Multiplikator */}
              {hasSteps &&
                rawSteps.map((step, sIdx) => {
                  const prodStr = String(step.product)
                  const startCol = rightCol - prodStr.length + 1
                  const isLastStep = sIdx === rawSteps.length - 1
                  return (
                    <tr
                      key={`step-${sIdx}`}
                      className={isLastStep ? 'border-b-2 border-slate-800' : ''}
                    >
                      {Array.from({ length: cols }).map((_, c) => {
                        let ch = ''
                        if (isSolution) {
                          if (c >= startCol) {
                            ch = prodStr[c - startCol]
                          } else if (sIdx > 0 && c === startCol - 1) {
                            ch = '+'
                          }
                        }
                        return (
                          <td
                            key={`step-${sIdx}-${c}`}
                            className={`w-5 h-5 min-w-[20px] min-h-[20px] max-w-[20px] max-h-[20px] text-center align-middle border border-slate-300 p-0 font-bold bg-white ${
                              isBw ? 'text-black' : 'text-emerald-700'
                            }`}
                          >
                            {ch}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}

              {/* Ergebniszeile */}
              <tr className="border-b-2 border-slate-800">
                {Array.from({ length: cols }).map((_, c) => {
                  const startCol = rightCol - resultStr.length + 1
                  const ch = isSolution && c >= startCol ? resultStr[c - startCol] : ''
                  return (
                    <td
                      key={`res-${c}`}
                      className={`w-5 h-5 min-w-[20px] min-h-[20px] max-w-[20px] max-h-[20px] text-center align-middle border border-slate-300 p-0 font-bold bg-white ${
                        isBw ? 'text-black' : 'text-emerald-700'
                      }`}
                    >
                      {ch}
                    </td>
                  )
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    )
  }

  // Division
  const num1Str = String(num1)
  const num2Str = String(num2)
  const resultStr = String(result)
  const restVal = rest !== undefined && rest > 0 ? rest : (num2 > 0 && num1 % num2 > 0 ? num1 % num2 : 0)

  const rawSteps = data.divSteps && data.divSteps.length > 0
    ? data.divSteps
    : (num2 > 0 ? computeWrittenDivisionSteps(num1, num2).steps : [])

  const divColStart = 1
  const colonCol = divColStart + num1Str.length
  const num2ColStart = colonCol + 1
  const equalsCol = num2ColStart + num2Str.length
  const resultColStart = equalsCol + 1
  const resEndCol = resultColStart + resultStr.length
  const minRequiredCols = restVal > 0 ? resEndCol + 6 + String(restVal).length : resEndCol + 1
  const totalCols = Math.max(18, minRequiredCols)
  const totalRows = Math.max(8, 1 + rawSteps.length * 2 + 1)

  // 2D-Gitter für das Kästchenraster
  const grid: { char: string; isSolution: boolean; hasUnderline: boolean }[][] = Array.from(
    { length: totalRows },
    () => Array.from({ length: totalCols }, () => ({ char: '', isSolution: false, hasUnderline: false }))
  )

  // Zeile 0: Aufgabenstellung (Operanden und Zeichen)
  for (let k = 0; k < num1Str.length; k++) {
    grid[0][divColStart + k] = { char: num1Str[k], isSolution: false, hasUnderline: false }
  }
  grid[0][colonCol] = { char: ':', isSolution: false, hasUnderline: false }
  for (let k = 0; k < num2Str.length; k++) {
    grid[0][num2ColStart + k] = { char: num2Str[k], isSolution: false, hasUnderline: false }
  }
  grid[0][equalsCol] = { char: '=', isSolution: false, hasUnderline: false }

  // Lösungsschritte nur bei isSolution eintragen
  if (isSolution) {
    // Ergebnis in Zeile 0
    for (let k = 0; k < resultStr.length; k++) {
      grid[0][resultColStart + k] = { char: resultStr[k], isSolution: true, hasUnderline: false }
    }
    if (restVal > 0) {
      grid[0][resEndCol] = { char: '', isSolution: true, hasUnderline: false }
      grid[0][resEndCol + 1] = { char: 'R', isSolution: true, hasUnderline: false }
      grid[0][resEndCol + 2] = { char: 'e', isSolution: true, hasUnderline: false }
      grid[0][resEndCol + 3] = { char: 's', isSolution: true, hasUnderline: false }
      grid[0][resEndCol + 4] = { char: 't', isSolution: true, hasUnderline: false }
      grid[0][resEndCol + 5] = { char: '', isSolution: true, hasUnderline: false }
      const restStr = String(restVal)
      for (let k = 0; k < restStr.length; k++) {
        grid[0][resEndCol + 6 + k] = { char: restStr[k], isSolution: true, hasUnderline: false }
      }
    }

    // Schritte in Treppenform
    for (let sIdx = 0; sIdx < rawSteps.length; sIdx++) {
      const step = rawSteps[sIdx]
      const charIndex = num1Str.length - rawSteps.length + sIdx
      const endCol = divColStart + charIndex

      // Subtrahend-Zeile
      const subRow = 1 + sIdx * 2
      const subStr = String(step.subtrahend)
      const subStartCol = endCol - subStr.length + 1
      const minusCol = subStartCol - 1

      if (minusCol >= 0 && subRow < totalRows) {
        grid[subRow][minusCol] = { char: '-', isSolution: true, hasUnderline: true }
      }
      for (let k = 0; k < subStr.length; k++) {
        const col = subStartCol + k
        if (col < totalCols && subRow < totalRows) {
          grid[subRow][col] = { char: subStr[k], isSolution: true, hasUnderline: true }
        }
      }

      // Rest-Zeile (mit heruntergeholter nächster Ziffer)
      const remRow = subRow + 1
      if (remRow < totalRows) {
        const remStr = String(step.remainder)
        const remStartCol = endCol - remStr.length + 1
        for (let k = 0; k < remStr.length; k++) {
          const col = remStartCol + k
          if (col >= 0 && col < totalCols) {
            grid[remRow][col] = { char: remStr[k], isSolution: true, hasUnderline: false }
          }
        }

        if (sIdx < rawSteps.length - 1) {
          const nextChar = num1Str[charIndex + 1]
          if (nextChar !== undefined && endCol + 1 < totalCols) {
            grid[remRow][endCol + 1] = { char: nextChar, isSolution: true, hasUnderline: false }
          }
        }
      }
    }
  }

  return (
    <div className="flex flex-col items-start justify-start py-1 px-1 w-full break-inside-avoid font-sans">
      <div className="flex items-center mb-1">
        <span className="font-bold text-sm text-gray-900">{prefix}</span>
      </div>
      <div className="overflow-x-auto my-0.5">
        <table className="border-collapse border border-slate-300 font-mono text-xs select-none">
          <tbody>
            {grid.map((rowCells, rIdx) => (
              <tr key={`r-${rIdx}`}>
                {rowCells.map((cell, cIdx) => {
                  const borderClass = cell.hasUnderline
                    ? 'border border-slate-300 border-b-2 border-b-slate-800'
                    : 'border border-slate-300'
                  const textClass = cell.isSolution
                    ? (isBw ? 'text-black' : 'text-emerald-700')
                    : 'text-gray-900'

                  return (
                    <td
                      key={`c-${rIdx}-${cIdx}`}
                      className={`w-5 h-5 min-w-[20px] min-h-[20px] max-w-[20px] max-h-[20px] text-center align-middle p-0 font-bold bg-white ${borderClass} ${textClass}`}
                    >
                      {cell.char}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}


export function parseRundenItemData(item: unknown, index = 0): RundenItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
    number: Number(obj.number || 0),
    roundTo: (obj.roundTo || 'H') as 'Z' | 'H' | 'T' | 'ZT' | 'HT',
    roundToLabel: String(obj.roundToLabel || 'Hunderter (H)'),
    solution: Number(obj.solution || 0),
    ruleText: String(obj.ruleText || 'aufrunden'),
  }
}


export function RundenK3Card({ item, isSolution = false, colorMode = 'color' }: {
  item: unknown
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  // Grade 3 stores both rounding targets in one legacy string item.
  if (typeof item !== 'string') return null
  const match = item.match(/^\s*([a-z]\))\s*(\d+)\s*≈/i)
  if (!match) return null
  const number = Number(match[2])
  return <div className="space-y-2">
    {([{ roundTo: 'Z', label: 'Zehner (Z)', divisor: 10 }, { roundTo: 'H', label: 'Hunderter (H)', divisor: 100 }] as const).map(({roundTo, label, divisor}) => {
      const solution = Math.round(number / divisor) * divisor
      return <RundenCard key={roundTo} data={{prefix: match[1], number, roundTo, roundToLabel: label, solution, ruleText: solution > number ? 'aufrunden' : solution < number ? 'abrunden' : 'unverändert'}} isSolution={isSolution} colorMode={colorMode} />
    })}
  </div>
}


export function RundenCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: RundenItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, number, roundToLabel, solution, ruleText } = data

  return (
    <div className="py-2 border-b border-gray-100 last:border-b-0 space-y-1.5">
      <div className="text-xs text-gray-600 flex items-center gap-1.5">
        <span className="font-bold font-mono text-sm text-gray-800 min-w-[20px]">{prefix}</span>
        <span>Runde auf <strong className="text-gray-900">{roundToLabel}</strong>:</span>
      </div>
      <div className="flex items-center gap-2.5 font-mono text-base pl-6 flex-wrap">
        <span className="font-bold text-gray-900">{number.toLocaleString('de-DE')}</span>
        <span className="text-gray-500 font-bold">≈</span>
        {isSolution ? (
          <div
            className={`min-h-[28px] h-8 px-3 rounded font-bold font-mono text-base inline-flex items-center gap-2 ${
              isBw
                ? 'border border-black bg-white text-black'
                : 'border border-emerald-300 bg-emerald-50/60 text-emerald-700'
            }`}
          >
            <span>{solution.toLocaleString('de-DE')}</span>
            <span className="text-xs font-normal text-emerald-600">({ruleText})</span>
          </div>
        ) : (
          <div className="min-w-[160px] min-h-[28px] h-8 border-2 border-dashed border-gray-400 rounded bg-white inline-block" />
        )}
      </div>
    </div>
  )
}


export function parseStellenwertMillionItemData(
  item: unknown,
  index = 0
): StellenwertMillionItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (!item) return null

  let obj = item as Record<string, unknown>
  if (typeof item === 'string') {
    try {
      obj = JSON.parse(item)
    } catch {
      return null
    }
  }

  if (typeof obj !== 'object' || obj === null) return null

  const prefix = typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix
  const num = Number(obj.num ?? 0)
  const m = Number(obj.m ?? Math.floor(num / 1000000))
  const ht = Number(obj.ht ?? Math.floor((num % 1000000) / 100000))
  const zt = Number(obj.zt ?? Math.floor((num % 100000) / 10000))
  const t = Number(obj.t ?? Math.floor((num % 10000) / 1000))
  const h = Number(obj.h ?? Math.floor((num % 1000) / 100))
  const z = Number(obj.z ?? Math.floor((num % 100) / 10))
  const e = Number(obj.e ?? (num % 10))

  const parts: string[] = []
  const sumParts: string[] = []
  if (m > 0) {
    parts.push(`${m} M`)
    sumParts.push((m * 1000000).toLocaleString('de-DE'))
  }
  if (ht > 0) {
    parts.push(`${ht} HT`)
    sumParts.push((ht * 100000).toLocaleString('de-DE'))
  }
  if (zt > 0) {
    parts.push(`${zt} ZT`)
    sumParts.push((zt * 10000).toLocaleString('de-DE'))
  }
  if (t > 0) {
    parts.push(`${t} T`)
    sumParts.push((t * 1000).toLocaleString('de-DE'))
  }
  if (h > 0) {
    parts.push(`${h} H`)
    sumParts.push((h * 100).toLocaleString('de-DE'))
  }
  if (z > 0) {
    parts.push(`${z} Z`)
    sumParts.push((z * 10).toLocaleString('de-DE'))
  }
  if (e > 0) {
    parts.push(`${e} E`)
    sumParts.push(`${e}`)
  }

  const zerlegung = typeof obj.zerlegung === 'string' && obj.zerlegung ? obj.zerlegung : parts.join(' + ') || '0 E'
  const sumZerlegung = typeof obj.sumZerlegung === 'string' && obj.sumZerlegung ? obj.sumZerlegung : sumParts.join(' + ') || '0'

  return {
    prefix,
    num,
    m,
    ht,
    zt,
    t,
    h,
    z,
    e,
    zerlegung,
    sumZerlegung,
  }
}


export function StellenwertMillionCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: StellenwertMillionItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, num, m, ht, zt, t, h, z, e, sumZerlegung } = data
  const digits = [m, ht, zt, t, h, z, e]
  const columns = ['M', 'HT', 'ZT', 'T', 'H', 'Z', 'E']

  return (
    <div className="py-2 border-b border-gray-100 last:border-b-0 space-y-2">
      <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
        {/* Zahl-Präfix und Ausgangszahl */}
        <div className="flex items-center gap-2 font-mono text-base font-bold min-w-[130px]">
          <span className="font-semibold text-gray-500 text-sm min-w-[20px]">{prefix}</span>
          <span className="text-gray-900">{num.toLocaleString('de-DE')}</span>
        </div>

        {/* Echte Stellenwerttafel M | HT | ZT | T | H | Z | E */}
        <div className="inline-block border-2 border-gray-700 rounded overflow-hidden select-none">
          <div className="grid grid-cols-7 text-center bg-gray-100 text-xs font-bold text-gray-800 border-b border-gray-400">
            {columns.map((col, idx) => (
              <div
                key={col}
                className={`w-8 h-6 flex items-center justify-center ${
                  idx < 6 ? 'border-r border-gray-400' : ''
                }`}
              >
                {col}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 text-center font-mono font-bold text-base bg-white">
            {digits.map((digit, idx) => (
              <div
                key={idx}
                className={`w-8 h-8 flex items-center justify-center ${
                  idx < 6 ? 'border-r border-gray-300' : ''
                } ${
                  isSolution
                    ? isBw
                      ? 'text-black font-bold'
                      : 'text-emerald-700 font-bold bg-emerald-50/40'
                    : 'text-transparent bg-white'
                }`}
              >
                {isSolution ? digit : ''}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Additive Zerlegung */}
      <div className="flex items-center gap-2 font-mono text-sm sm:text-base pl-6 flex-wrap">
        <span className="font-semibold text-gray-700 whitespace-nowrap">Zerlegung:</span>
        <span className="font-bold text-gray-800 whitespace-nowrap">{num.toLocaleString('de-DE')} =</span>
        {isSolution ? (
          <div
            className={`min-h-[28px] py-1 px-2.5 rounded font-bold font-mono text-sm sm:text-base flex items-center ${
              isBw
                ? 'border border-black bg-white text-black'
                : 'border border-emerald-300 bg-emerald-50/60 text-emerald-700'
            }`}
          >
            {sumZerlegung}
          </div>
        ) : (
          <div className="min-h-[28px] h-8 border-2 border-dashed border-gray-400 rounded bg-white flex-1 min-w-[280px] max-w-lg" />
        )}
      </div>
    </div>
  )
}


export function parseFlaecheUmfangItemData(item: unknown, index = 0): FlaecheUmfangItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
    shape: (obj.shape || 'Rechteck') as 'Rechteck' | 'Quadrat',
    a: Number(obj.a || 6),
    b: Number(obj.b || 4),
    unit: (obj.unit || 'cm') as 'cm' | 'm',
    umfang: Number(obj.umfang || 20),
    flaeche: Number(obj.flaeche || 24),
  }
}


export function FlaecheUmfangCard({
  data,
  isSolution = false,
  colorMode = 'color',
  part = 'both',
}: {
  part?: 'both' | 'area' | 'perimeter'
  data: FlaecheUmfangItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { prefix, shape, a, b, unit, umfang, flaeche } = data
  const isQuadrat = shape === 'Quadrat' || a === b

  const maxDim = Math.max(a, b)
  const scale = maxDim > 8 ? 7 : maxDim > 6 ? 8 : 9
  const rectW = Math.max(30, Math.round(a * scale))
  const rectH = Math.max(26, Math.round(b * scale))
  const rectX = 14
  const rectY = 22
  const svgW = 180
  const svgH = 95

  return (
    <div className="py-2.5 border-b border-gray-200 last:border-b-0 space-y-2">
      <div className="flex items-center gap-3 font-mono text-sm">
        <span className="font-bold text-gray-900">{prefix}</span>
        <span className="font-semibold text-gray-700">{shape}</span>
        <span className="text-gray-500 text-xs">
          (a = {a} {unit}, b = {b} {unit})
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-6 sm:gap-8">
        <svg width={svgW} height={svgH} className="select-none flex-shrink-0">
          <rect
            x={rectX}
            y={rectY}
            width={rectW}
            height={rectH}
            fill={isBw ? '#ffffff' : '#ccfbf1'}
            stroke={isBw ? '#000000' : '#0f766e'}
            strokeWidth="1.8"
            rx="2"
          />
          <text
            x={rectX + rectW / 2}
            y={rectY - 6}
            textAnchor="middle"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
            fill={isBw ? '#000000' : '#134e4a'}
          >
            a = {a} {unit}
          </text>
          <text
            x={rectX + rectW + 8}
            y={rectY + rectH / 2 + 4}
            textAnchor="start"
            fontSize="10"
            fontFamily="monospace"
            fontWeight="bold"
            fill={isBw ? '#000000' : '#134e4a'}
          >
            b = {b} {unit}
          </text>
        </svg>

        <div className="space-y-2.5 text-sm font-mono">
          {part !== 'area' && <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-gray-800 min-w-[70px]">Umfang:</span>
            {isSolution ? (
              <span className={isBw ? 'font-bold text-black' : 'font-bold text-emerald-700'}>
                {isQuadrat
                  ? `u = 4 · ${a} ${unit} = ${umfang} ${unit}`
                  : `u = 2 · ${a} ${unit} + 2 · ${b} ${unit} = ${umfang} ${unit}`}
              </span>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-gray-700 font-medium">u =</span>
                <span className="w-28 h-7 border-2 border-dashed border-gray-400 rounded bg-white inline-block" />
                <span className="text-gray-400 text-xs">{isQuadrat ? '(4 · a)' : '(2 · a + 2 · b)'}</span>
              </div>
            )}
          </div>}
          {part !== 'perimeter' && <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-gray-800 min-w-[70px]">Fläche:</span>
            {isSolution ? (
              <span className={isBw ? 'font-bold text-black' : 'font-bold text-emerald-700'}>
                {isQuadrat
                  ? `A = ${a} ${unit} · ${a} ${unit} = ${flaeche} ${unit}²`
                  : `A = ${a} ${unit} · ${b} ${unit} = ${flaeche} ${unit}²`}
              </span>
            ) : (
              <div className="flex items-center gap-2">
                <span className="text-gray-700 font-medium">A =</span>
                <span className="w-28 h-7 border-2 border-dashed border-gray-400 rounded bg-white inline-block" />
                <span className="text-gray-400 text-xs">{isQuadrat ? '(a · a)' : '(a · b)'}</span>
              </div>
            )}
          </div>}
        </div>
      </div>
    </div>
  )
}


export function parseGewichteHohlmasseItemData(item: unknown, index = 0, solution?: unknown): GewichteHohlmasseItemData | null {
  const letters = ['a)', 'b)', 'c)', 'd)', 'e)', 'f)']
  const defaultPrefix = letters[index] || `${index + 1})`
  if (!item) return null
  if (typeof item === 'string') {
    const solStr = typeof solution === 'string' && solution.trim() ? solution.trim() : item
    return {
      prefix: defaultPrefix,
      category: item.includes('l') || item.includes('ml') ? 'hohlmass' : 'gewicht',
      prompt: item,
      solution: solStr,
    }
  }
  const obj = item as Record<string, unknown>
  const solStr = typeof solution === 'string' && solution.trim() ? solution.trim() : String(obj.solution || '')
  return {
    prefix: typeof obj.prefix === 'string' && obj.prefix.trim() ? obj.prefix.trim() : defaultPrefix,
    category: (obj.category || 'gewicht') as 'gewicht' | 'hohlmass',
    prompt: String(obj.prompt || ''),
    solution: solStr,
  }
}


export function GewichteHohlmasseCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: GewichteHohlmasseItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const { prompt, solution } = data

  return (
    <div className="py-1">
      <div className="font-mono text-sm sm:text-base text-gray-800 my-1">
        {isSolution ? (
          <span className="font-bold text-emerald-800">
            {solution}
          </span>
        ) : (
          <span>{renderWorksheetItem(prompt)}</span>
        )}
      </div>
    </div>
  )
}


export function parseDiagrammItemData(item: unknown): DiagrammItemData | null {
  if (!item || typeof item !== 'object') return null
  const obj = item as Record<string, unknown>
  if (!Array.isArray(obj.categories) || !Array.isArray(obj.questions)) return null
  return {
    title: String(obj.title || 'Diagramm'),
    categories: obj.categories as Array<{ label: string; value: number }>,
    maxValue: Number(obj.maxValue || 14),
    unit: String(obj.unit || 'Anzahl'),
    questions: obj.questions as Array<{ id: string; question: string; answer: string }>,
    stepY: obj.stepY ? Number(obj.stepY) : undefined,
  }
}


export function DiagrammCard({
  data,
  isSolution = false,
  colorMode = 'color',
}: {
  data: DiagrammItemData
  isSolution?: boolean
  colorMode?: 'color' | 'bw'
}) {
  const isBw = colorMode === 'bw'
  const { title, categories, maxValue, questions } = data

  const svgW = 420
  const svgH = 150
  const chartPadLeft = 40
  const chartPadBottom = 25
  const chartPadTop = 15
  const chartPadRight = 15

  const chartW = svgW - chartPadLeft - chartPadRight
  const chartH = svgH - chartPadTop - chartPadBottom

  const barW = chartW / categories.length - 12
  let stepY = data.stepY || 2
  if (!data.stepY || Math.ceil(maxValue / stepY) > 10) {
    if (maxValue > 500) {
      stepY = 100
    } else if (maxValue > 200) {
      stepY = 50
    } else if (maxValue > 50) {
      stepY = 20
    } else if (maxValue > 20) {
      stepY = 5
    } else if (maxValue > 10) {
      stepY = 2
    } else {
      stepY = 1
    }
    while (Math.ceil(maxValue / stepY) > 10) {
      stepY *= 2
    }
  }
  const effectiveMax = Math.ceil(maxValue / stepY) * stepY || stepY
  const numSteps = Math.round(effectiveMax / stepY)

  return (
    <div className="py-1 space-y-3">
      <div className="font-bold text-xs text-gray-800 text-center">{title}</div>

      <div className="flex justify-center">
        <svg width={svgW} height={svgH} className="select-none overflow-visible">
          {Array.from({ length: numSteps + 1 }).map((_, i) => {
            const val = i * stepY
            const y = chartPadTop + chartH - (val / effectiveMax) * chartH
            return (
              <g key={val}>
                <line
                  x1={chartPadLeft}
                  y1={y}
                  x2={svgW - chartPadRight}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeWidth="0.8"
                />
                <text
                  x={chartPadLeft - 6}
                  y={y + 3}
                  textAnchor="end"
                  fontSize="8.5"
                  fontFamily="monospace"
                  fill="#64748b"
                >
                  {val}
                </text>
              </g>
            )
          })}

          <line
            x1={chartPadLeft}
            y1={chartPadTop}
            x2={chartPadLeft}
            y2={chartPadTop + chartH}
            stroke="#334155"
            strokeWidth="1.5"
          />
          <line
            x1={chartPadLeft}
            y1={chartPadTop + chartH}
            x2={svgW - chartPadRight}
            y2={chartPadTop + chartH}
            stroke="#334155"
            strokeWidth="1.5"
          />

          {categories.map((cat, idx) => {
            const barH = (cat.value / effectiveMax) * chartH
            const x = chartPadLeft + 6 + idx * (chartW / categories.length)
            const y = chartPadTop + chartH - barH

            return (
              <g key={cat.label}>
                <rect
                  x={x}
                  y={y}
                  width={barW}
                  height={barH}
                  fill={isBw ? '#e2e8f0' : '#3b82f6'}
                  stroke={isBw ? '#000000' : '#1d4ed8'}
                  strokeWidth="1.2"
                  rx="2"
                />
                <text
                  x={x + barW / 2}
                  y={y - 3}
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="monospace"
                  fontWeight="bold"
                  fill="#1e293b"
                >
                  {cat.value}
                </text>
                <text
                  x={x + barW / 2}
                  y={chartPadTop + chartH + 14}
                  textAnchor="middle"
                  fontSize="9"
                  fontFamily="sans-serif"
                  fill="#334155"
                >
                  {cat.label}
                </text>
              </g>
            )
          })}
        </svg>
      </div>

      <div className="space-y-2.5 pt-2 border-t border-gray-200">
        {questions.map((q) => (
          <div key={q.id} className="text-xs space-y-1">
            <p className="font-medium text-gray-800">
              <span className="font-bold mr-1">{q.id}</span>
              {q.question}
            </p>
            {isSolution ? (
              <div className="min-h-[28px] py-1 text-xs font-bold text-emerald-700 font-mono flex items-center w-full max-w-md">
                Antwort: {q.answer}
              </div>
            ) : (
              <div className="h-7 min-h-[28px] border-2 border-dashed border-gray-300 rounded bg-white w-full max-w-md print:border-black" />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
