'use client'
import React from 'react'


// ── Hilfsfunktionen für didaktische Grundschul-Formatierung ────────
export const COMP_PLACEHOLDER_REGEX = /\[\s*[\?\_]?\s*\]|\(\s*\)/


export function parseNeighborItem(item: string) {
  const prefixMatch = item.match(/^([a-z0-9]+[).])\s*/i)
  const prefix = prefixMatch ? prefixMatch[1] : ''
  const rest = prefixMatch ? item.slice(prefixMatch[0].length) : item

  // Typische Muster: "___ , 4 , ___" oder "___ 14 ___" oder "Vorgänger und Nachfolger: ___ , 8 , ___"
  const underMatch =
    rest.match(/_+\s*[,|\s]\s*(\d+)\s*[,|\s]\s*_+/) ||
    rest.match(/_+\s*(\d+)\s*_+/) ||
    rest.match(/^[^0-9]*_+\s*(\d+)\s*_+[^0-9]*$/) ||
    rest.match(/.*?(\d+).*?_+/) ||
    rest.match(/^(\d+)$/)

  if (underMatch) {
    return { prefix, mitte: underMatch[1] }
  }

  const numMatch = rest.match(/(\d+)/)
  if (numMatch) {
    return { prefix, mitte: numMatch[1] }
  }

  return null
}


export function renderWorksheetItem(item: string, taskTitle = '', taskInstruction = '', taskType = '') {
  const metaText = `${taskTitle} ${taskInstruction}`
  const isNeighbor =
    /nachbar|vorgänger|nachfolger|zahlenstrahl/i.test(metaText) ||
    /_+\s*[,|\s]\s*\d+\s*[,|\s]\s*_+/.test(item)

  // 1. Nachbarzahlen: Dreiteiliges Band mit Schreibkästchen
  if (isNeighbor) {
    const parsed = parseNeighborItem(item)
    if (parsed) {
      return (
        <div className="flex items-center gap-2">
          {parsed.prefix && (
            <span className="font-semibold text-gray-500 text-sm min-w-[20px] flex-shrink-0">
              {parsed.prefix}
            </span>
          )}
          <div className="flex items-center gap-2 font-mono text-xl">
            <span className="w-10 h-9 border-2 border-dashed border-gray-400 rounded flex items-center justify-center print:border-black" />
            <span className="w-10 h-9 border-2 border-gray-800 rounded bg-gray-50 font-bold flex items-center justify-center">
              {parsed.mitte}
            </span>
            <span className="w-10 h-9 border-2 border-dashed border-gray-400 rounded flex items-center justify-center print:border-black" />
          </div>
        </div>
      )
    }
  }

  // 2. Größer / Kleiner / Gleich: Schreibkreis statt [ ]
  // Gilt NUR für echte Vergleichsaufgaben (nicht für Gleichungen, Rechenaufgaben oder Längen/Gewichte)
  const isComparisonTaskType =
    taskType === 'groesser_kleiner_gleich' ||
    taskType === 'vergleich' ||
    taskType === 'geld_vergleich' ||
    taskType === 'groesser_kleiner_ordnen_k3'
  const isExcludedFromComparison =
    taskType === 'bruchteile_groessen_k4' ||
    taskType === 'gewichte_umrechnen_k4' ||
    taskType === 'rechnen_gewichte_k4' ||
    taskType === 'laengen_komma_k4' ||
    taskType === 'laengen_umrechnen_k4' ||
    taskType === 'rechnen_laengen_k4' ||
    /rechnen|kopfrechnen|plus|minus|aufgabenfamilie|mauer|dreieck|laengen|längen|einheiten|komma|groessen|größen|gewichte|bruchteile/i.test(metaText)

  const isExplicitComparisonTopic =
    (isComparisonTaskType || /groesser|größer|kleiner|< > =|vergleich/i.test(metaText)) &&
    !isExcludedFromComparison
  const hasComparisonSymbol = (/[<>]/.test(item) || /< > =/.test(item)) && !isExcludedFromComparison
  const isComparison = !isExcludedFromComparison && (isExplicitComparisonTopic || hasComparisonSymbol)

  if (isComparison) {
    const prefixMatch = item.match(/^([a-z0-9]+[).])\s*(.*)$/i)
    const prefix = prefixMatch ? prefixMatch[1] : ''
    const content = prefixMatch ? prefixMatch[2] : item

    if (COMP_PLACEHOLDER_REGEX.test(content)) {
      const parts = content.split(COMP_PLACEHOLDER_REGEX)
      return (
        <div className="flex items-center font-mono text-lg flex-wrap">
          {prefix && (
            <span className="font-semibold text-gray-500 text-sm mr-2 flex-shrink-0">
              {prefix}
            </span>
          )}
          {parts.map((p, pIdx) => (
            <React.Fragment key={pIdx}>
              {pIdx > 0 && (
                <span className="inline-flex items-center justify-center w-7 h-7 rounded-full border-2 border-gray-500 mx-2 text-transparent select-none print:border-black flex-shrink-0" />
              )}
              <span>{p.trim()}</span>
            </React.Fragment>
          ))}
        </div>
      )
    }

    // Fallback: Falls LLM stattdessen ___ verwendet hat
    if (content.includes('___')) {
      const parts = content.split(/_{2,}/)
      if (parts.length >= 2) {
        return (
          <div className="flex items-center font-mono text-lg flex-wrap">
            {prefix && (
              <span className="font-semibold text-gray-500 text-sm mr-2 flex-shrink-0">
                {prefix}
              </span>
            )}
            {parts.map((p, pIdx) => (
              <React.Fragment key={pIdx}>
                {pIdx > 0 && (
                  <span className="inline-flex items-center justify-center w-7 h-7 rounded-full border-2 border-gray-500 mx-2 text-transparent select-none print:border-black flex-shrink-0" />
                )}
                <span>{p.trim()}</span>
              </React.Fragment>
            ))}
          </div>
        )
      }
    }
  }

  // 3. Echte beschreibbare Antwortkästchen für Lücken / Platzhalter (z.B. Längen-Umrechnung, Kommaschreibweise, Rechnen)
  const PLACEHOLDER_SPLIT_REGEX = /(?:\[\s*_{1,}\s*\]|\[\s*\]|_{2,}|\[gestricheltes\s*Feld\])/
  const prefixMatch = item.match(/^([a-z0-9]+[).])\s*(.*)$/i)
  const prefix = prefixMatch ? prefixMatch[1] : ''
  const content = prefixMatch ? prefixMatch[2] : item

  if (PLACEHOLDER_SPLIT_REGEX.test(content)) {
    const parts = content.split(PLACEHOLDER_SPLIT_REGEX)
    const eqIdx = parts[0].indexOf('=')
    const hasEqBeforePlaceholder = eqIdx !== -1

    const renderSlotItem = (p: string, pIdx: number) => {
      const unitMatch = p.match(
        /^(\s*(?:mm|cm|dm|km|m|kg|g|t|ml|l|ct|cent|Cent|Euro|€|s|min|h)(?![a-zA-ZäöüÄÖÜ]))([\s\S]*)$/
      )

      const box = (
        <div className="inline-flex h-7 min-w-[64px] border-2 border-dashed border-slate-400 rounded bg-white print:border-black flex-shrink-0 mx-1.5 align-middle" />
      )

      if (unitMatch) {
        const unitText = unitMatch[1]
        const restText = unitMatch[2]
        return (
          <React.Fragment key={pIdx}>
            <div className="inline-flex items-center flex-shrink-0 whitespace-nowrap">
              {box}
              <span className="font-bold text-slate-800 whitespace-pre">{unitText}</span>
            </div>
            {restText ? (
              <span className="font-bold text-slate-800 whitespace-pre">{restText}</span>
            ) : null}
          </React.Fragment>
        )
      }

      return (
        <React.Fragment key={pIdx}>
          {box}
          <span className="font-bold text-slate-800 whitespace-pre">{p}</span>
        </React.Fragment>
      )
    }

    if (hasEqBeforePlaceholder) {
      const beforeEq = parts[0].slice(0, eqIdx + 1)
      const afterEq = parts[0].slice(eqIdx + 1)
      return (
        <div className="flex items-center font-mono text-base sm:text-lg flex-wrap">
          {prefix && (
            <span className="font-semibold text-gray-500 text-sm mr-2 flex-shrink-0 min-w-[20px]">
              {prefix}
            </span>
          )}
          <span className="font-bold text-slate-800 whitespace-pre">{beforeEq}</span>
          <div className="inline-flex items-center flex-shrink-0 whitespace-nowrap flex-wrap">
            {afterEq ? <span className="font-bold text-slate-800 whitespace-pre">{afterEq}</span> : null}
            {parts.slice(1).map((p, idx) => renderSlotItem(p, idx + 1))}
          </div>
        </div>
      )
    }

    return (
      <div className="flex items-center font-mono text-base sm:text-lg flex-wrap">
        {prefix && (
          <span className="font-semibold text-gray-500 text-sm mr-2 flex-shrink-0 min-w-[20px]">
            {prefix}
          </span>
        )}
        {parts.map((p, pIdx) => {
          if (pIdx === 0) {
            return (
              <span key={pIdx} className="font-bold text-slate-800 whitespace-pre">
                {p}
              </span>
            )
          }
          return renderSlotItem(p, pIdx)
        })}
      </div>
    )
  }

  // 4. Kopfrechnen / Grundrechenarten: Gestrichelte Lösungsboxen statt Text-Unterstrichen ____
  const eqMatch = item.match(/^([a-z0-9]+[).])?\s*(.*?)=\s*(?:\[\s*\]|_{2,}|\[gestricheltes\s*Feld\]|\s*)$/i)
  if (eqMatch) {
    const eqPrefix = eqMatch[1] || ''
    const term = eqMatch[2].trim()
    return (
      <div className="flex items-center font-mono text-base sm:text-lg flex-wrap">
        {eqPrefix && (
          <span className="font-semibold text-gray-500 text-sm mr-2 flex-shrink-0 min-w-[20px]">
            {eqPrefix}
          </span>
        )}
        <span className="font-bold text-slate-800">{term}</span>
        <span className="font-bold text-gray-400 mx-1.5">=</span>
        <div className="h-7 min-w-[64px] border-2 border-slate-400 border-dashed rounded bg-white inline-flex items-center justify-center print:border-black flex-shrink-0 mx-1.5 align-middle" />
      </div>
    )
  }

  // 4. Standard-Darstellung
  return <span>{item}</span>
}


export function renderSolutionItem(
  sol: string,
  originalItem = '',
  taskTitle = '',
  taskInstruction = '',
  taskType = '',
  colorMode: 'color' | 'bw' = 'color'
) {
  const metaText = `${taskTitle} ${taskInstruction}`
  const isK4Groessen =
    taskType === 'laengen_komma_k4' ||
    taskType === 'laengen_umrechnen_k4' ||
    taskType === 'rechnen_laengen_k4' ||
    taskType === 'gewichte_umrechnen_k4' ||
    taskType === 'bruchteile_groessen_k4' ||
    taskType === 'rechnen_gewichte_k4' ||
    /laengen_komma_k4|laengen_umrechnen_k4|rechnen_laengen_k4|gewichte_umrechnen_k4|bruchteile_groessen_k4|rechnen_gewichte_k4/.test(taskType) ||
    /laengen_komma_k4|laengen_umrechnen_k4|rechnen_laengen_k4|gewichte_umrechnen_k4|bruchteile_groessen_k4|rechnen_gewichte_k4/.test(taskTitle)

  const isBW = colorMode === 'bw'
  const textColor = isK4Groessen
    ? (isBW ? 'text-black print:text-black' : 'text-emerald-700')
    : 'text-slate-800'
  const resultTextColor = isBW ? 'text-black print:text-black' : 'text-emerald-700'

  const isNeighbor =
    /nachbar|vorgänger|nachfolger|zahlenstrahl/i.test(metaText) ||
    /_+\s*[,|\s]\s*\d+\s*[,|\s]\s*_+/.test(originalItem) ||
    /_+\s*[,|\s]\s*\d+\s*[,|\s]\s*_+/.test(sol)

  // 1. Nachbarzahlen: Dreiteiliges Band mit Musterlösung
  if (isNeighbor) {
    const origParsed = parseNeighborItem(originalItem)
    const solParsed = parseNeighborItem(sol)
    const mitte = origParsed?.mitte || solParsed?.mitte
    const prefix = origParsed?.prefix || solParsed?.prefix || ''

    if (mitte) {
      const num = parseInt(mitte, 10)
      const vor = !isNaN(num) ? Math.max(0, num - 1) : '?'
      const nach = !isNaN(num) ? num + 1 : '?'

      return (
        <div className="flex items-center gap-2">
          {prefix && (
            <span className="font-semibold text-emerald-700 text-sm min-w-[20px] flex-shrink-0">
              {prefix}
            </span>
          )}
          <div className="flex items-center gap-2 font-mono text-xl">
            <span className="w-10 h-9 border-2 border-dashed border-emerald-500 bg-emerald-50 text-emerald-800 font-bold rounded flex items-center justify-center print:border-black">
              {vor}
            </span>
            <span className="w-10 h-9 border-2 border-gray-800 rounded bg-gray-50 font-bold text-gray-900 flex items-center justify-center">
              {mitte}
            </span>
            <span className="w-10 h-9 border-2 border-dashed border-emerald-500 bg-emerald-50 text-emerald-800 font-bold rounded flex items-center justify-center print:border-black">
              {nach}
            </span>
          </div>
        </div>
      )
    }
  }

  // 2. Größer / Kleiner / Gleich: Musterlösung im grünen Kreis
  // Gilt NUR für echte Vergleichsaufgaben (nicht für Gleichungen oder Rechenaufgaben)
  const isComparisonTaskType =
    taskType === 'groesser_kleiner_gleich' ||
    taskType === 'vergleich' ||
    taskType === 'geld_vergleich' ||
    taskType === 'groesser_kleiner_ordnen_k3'
  const isExcludedFromComparison =
    taskType === 'bruchteile_groessen_k4' ||
    taskType === 'gewichte_umrechnen_k4' ||
    taskType === 'rechnen_gewichte_k4' ||
    taskType === 'laengen_komma_k4' ||
    taskType === 'laengen_umrechnen_k4' ||
    taskType === 'rechnen_laengen_k4' ||
    /rechnen|kopfrechnen|plus|minus|aufgabenfamilie|mauer|dreieck|laengen|längen|einheiten|komma|groessen|größen|gewichte|bruchteile/i.test(metaText)

  const isExplicitComparisonTopic =
    (isComparisonTaskType || /groesser|größer|kleiner|< > =|vergleich/i.test(metaText)) &&
    !isExcludedFromComparison
  const hasComparisonSymbol = (/[<>]/.test(sol) || /[<>]/.test(originalItem)) && !isExcludedFromComparison
  const isComparison = !isExcludedFromComparison && (isExplicitComparisonTopic || hasComparisonSymbol)

  if (isComparison) {
    const prefixMatch = sol.match(/^([a-z0-9]+[).])\s*(.*)$/i)
    const prefix = prefixMatch ? prefixMatch[1] : ''
    const rest = prefixMatch ? prefixMatch[2] : sol

    const symMatch = rest.match(/([<>]=?|=)/)
    if (symMatch) {
      const sym = symMatch[1]
      const symParts = rest.split(sym)
      let left = symParts[0]?.trim() || ''
      let right = symParts.slice(1).join(sym)?.trim() || ''

      // Falls nur der Operator geliefert wurde (z.B. "a) <"), Terme aus dem Aufgaben-Item holen
      if ((!left || !right) && originalItem) {
        const origPrefixMatch = originalItem.match(/^([a-z0-9]+[).])\s*(.*)$/i)
        const origContent = origPrefixMatch ? origPrefixMatch[2] : originalItem
        const origParts = origContent.split(COMP_PLACEHOLDER_REGEX)
        if (origParts.length >= 2) {
          left = origParts[0].trim()
          right = origParts.slice(1).join('').trim()
        }
      }

      return (
        <div className="flex items-center font-mono text-lg text-emerald-800 flex-wrap">
          {prefix && (
            <span className="font-semibold text-emerald-700 text-sm mr-2 flex-shrink-0">
              {prefix}
            </span>
          )}
          {left && <span>{left}</span>}
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full border-2 border-emerald-600 bg-emerald-50 text-emerald-800 font-bold mx-2 select-none print:border-black flex-shrink-0">
            {sym}
          </span>
          {right && <span>{right}</span>}
        </div>
      )
    }
  }

  // 3. Kopfrechnen: Rechnungen mit hervorgehobenem gesuchten Wert im Kästchen
  // Prüfe, ob im Original-Item eine Lücke vor dem Gleichheitszeichen war (z.B. "___ + 5 = 10" oder "8 + ___ = 10")
  const GAP_CHARS_PATTERN = '(?:\\[\\s*\\]|_{2,}|\\.{3,}|\\[\\.\\.\\.\\]|\\[gestricheltes\\s*Feld\\]|[□◻\\?])'
  const GAP_REGEX = new RegExp(GAP_CHARS_PATTERN, 'g')
  if (originalItem && GAP_REGEX.test(originalItem)) {
    const origPrefixMatch = originalItem.match(/^([a-z0-9]+[).])\s*(.*)$/i)
    const prefix = origPrefixMatch ? origPrefixMatch[1] : (sol.match(/^([a-z0-9]+[).])\s*/i)?.[1] || '')
    const origContent = origPrefixMatch ? origPrefixMatch[2].trim() : originalItem.trim()
    const solContent = sol.replace(/^([a-z0-9]+[).])\s*/i, '').trim()

    // Fall A: Lücke am Anfang (z.B. "___ + 5 = 10" oder "___ - 4 = 6")
    const leadingGapRegex = new RegExp(`^${GAP_CHARS_PATTERN}\\s*([+\\-\\u2013\\u2212])\\s*(\\d+)\\s*=\\s*(\\d+)`)
    const leadingGapMatch = origContent.match(leadingGapRegex)
    if (leadingGapMatch) {
      const op = leadingGapMatch[1]
      const b = leadingGapMatch[2]
      const c = leadingGapMatch[3]
      const solLeadingMatch = solContent.match(/^(\d+)\s*[+\-\\u2013\\u2212]/)
      const missingVal = solLeadingMatch ? solLeadingMatch[1] : (op === '+' ? Number(c) - Number(b) : Number(c) + Number(b))
      return (
        <div className="flex items-center font-mono text-base sm:text-lg">
          {prefix && (
            <span className={`font-semibold ${resultTextColor} text-sm mr-2 flex-shrink-0 min-w-[20px]`}>
              {prefix}
            </span>
          )}
          {isK4Groessen ? (
            <span className={`font-bold ${resultTextColor} mr-1.5`}>
              {missingVal}
            </span>
          ) : (
            <div className="w-8 h-8 sm:w-9 sm:h-9 border-2 border-emerald-600 bg-emerald-50 text-emerald-800 rounded-lg inline-flex items-center justify-center font-bold print:border-black flex-shrink-0 mr-1.5">
              {missingVal}
            </div>
          )}
          <span className={`font-bold ${textColor}`}>{op} {b} = {c}</span>
        </div>
      )
    }

    // Fall B: Lücke in der Mitte (z.B. "8 + ___ = 10" oder "15 - ___ = 10")
    const midGapRegex = new RegExp(`^(\\d+)\\s*([+\\-\\u2013\\u2212])\\s*${GAP_CHARS_PATTERN}\\s*=\\s*(\\d+)`)
    const midGapMatch = origContent.match(midGapRegex)
    if (midGapMatch) {
      const a = midGapMatch[1]
      const op = midGapMatch[2]
      const c = midGapMatch[3]
      const solMidMatch = solContent.match(/[+\-\\u2013\\u2212]\s*(\\d+)\s*=/)
      const missingVal = solMidMatch ? solMidMatch[1] : (op === '+' ? Number(c) - Number(a) : Number(a) - Number(c))
      return (
        <div className="flex items-center font-mono text-base sm:text-lg">
          {prefix && (
            <span className={`font-semibold ${resultTextColor} text-sm mr-2 flex-shrink-0 min-w-[20px]`}>
              {prefix}
            </span>
          )}
          <span className={`font-bold ${textColor}`}>{a} {op}</span>
          {isK4Groessen ? (
            <span className={`font-bold ${resultTextColor} mx-1.5`}>
              {missingVal}
            </span>
          ) : (
            <div className="w-8 h-8 sm:w-9 sm:h-9 border-2 border-emerald-600 bg-emerald-50 text-emerald-800 rounded-lg inline-flex items-center justify-center font-bold print:border-black flex-shrink-0 mx-1.5">
              {missingVal}
            </div>
          )}
          <span className={`font-bold ${textColor}`}>= {c}</span>
        </div>
      )
    }
  }

  // 4. Aufgaben mit Lücken/Platzhaltern (z.B. Längen-Umrechnung, Kommaschreibweise, Rechnen)
  const PLACEHOLDER_SPLIT_REGEX = /(?:\[\s*_{1,}\s*\]|\[\s*\]|_{2,}|\[gestricheltes\s*Feld\])/
  if (originalItem && PLACEHOLDER_SPLIT_REGEX.test(originalItem)) {
    const origPrefixMatch = originalItem.match(/^([a-z0-9]+[).])\s*(.*)$/i)
    const prefix = origPrefixMatch ? origPrefixMatch[1] : (sol.match(/^([a-z0-9]+[).])\s*/i)?.[1] || '')
    const origContent = origPrefixMatch ? origPrefixMatch[2] : originalItem
    const solContent = sol.replace(/^([a-z0-9]+[).])\s*/i, '').trim()

    const textParts = origContent.split(PLACEHOLDER_SPLIT_REGEX)
    let rest = solContent
    if (textParts[0] && rest.startsWith(textParts[0].trim())) {
      rest = rest.slice(textParts[0].trim().length).trim()
      if (rest.startsWith('=')) {
        rest = rest.slice(1).trim()
      }
    }

    const slotValues: string[] = []
    for (let pIdx = 1; pIdx < textParts.length; pIdx++) {
      const sep = textParts[pIdx].trim()
      if (sep && rest.includes(sep)) {
        const sepIdx = rest.indexOf(sep)
        const val = rest.slice(0, sepIdx).trim()
        slotValues.push(val)
        rest = rest.slice(sepIdx + sep.length).trim()
        if (rest.startsWith('=')) {
          rest = rest.slice(1).trim()
        }
      } else {
        slotValues.push(rest.trim())
        rest = ''
      }
    }

    const eqIdx = textParts[0].indexOf('=')
    const hasEqBeforePlaceholder = eqIdx !== -1

    const renderSlotItem = (part: string, pIdx: number) => {
      const unitMatch = part.match(
        /^(\s*(?:mm|cm|dm|km|m|kg|g|t|ml|l|ct|cent|Cent|Euro|€|s|min|h)(?![a-zA-ZäöüÄÖÜ]))([\s\S]*)$/
      )

      const box = isK4Groessen ? (
        <span className={`font-bold ${resultTextColor}`}>
          {slotValues[pIdx - 1] || ''}
        </span>
      ) : (
        <div className="inline-flex h-7 min-w-[56px] px-2 border-2 border-emerald-600 bg-emerald-50 text-emerald-800 rounded font-bold items-center justify-center whitespace-nowrap print:border-black flex-shrink-0 mx-1 align-middle">
          {slotValues[pIdx - 1] || ''}
        </div>
      )

      if (unitMatch) {
        const unitText = unitMatch[1]
        const restText = unitMatch[2]
        const formattedUnit = isK4Groessen && !unitText.startsWith(' ') ? ` ${unitText}` : unitText
        return (
          <React.Fragment key={pIdx}>
            <div className="inline-flex items-center flex-shrink-0 whitespace-nowrap">
              {box}
              <span className={`font-bold ${textColor} whitespace-pre`}>{formattedUnit}</span>
            </div>
            {restText ? (
              <span className={`font-bold ${textColor} whitespace-pre`}>{restText}</span>
            ) : null}
          </React.Fragment>
        )
      }

      const formattedPart = isK4Groessen && part && !part.startsWith(' ') ? ` ${part}` : part

      return (
        <React.Fragment key={pIdx}>
          {box}
          <span className={`font-bold ${textColor} whitespace-pre`}>{formattedPart}</span>
        </React.Fragment>
      )
    }

    if (hasEqBeforePlaceholder) {
      const beforeEq = textParts[0].slice(0, eqIdx + 1)
      const afterEq = textParts[0].slice(eqIdx + 1)
      return (
        <div className="flex items-center font-mono text-base sm:text-lg flex-wrap">
          {prefix && (
            <span className={`font-semibold ${resultTextColor} text-sm mr-2 flex-shrink-0 min-w-[20px]`}>
              {prefix}
            </span>
          )}
          <span className={`font-bold ${textColor} whitespace-pre`}>{beforeEq}</span>
          <div className="inline-flex items-center flex-shrink-0 whitespace-nowrap flex-wrap">
            {afterEq ? <span className={`font-bold ${textColor} whitespace-pre`}>{afterEq}</span> : null}
            {textParts.slice(1).map((part, idx) => renderSlotItem(part, idx + 1))}
          </div>
        </div>
      )
    }

    return (
      <div className="flex items-center font-mono text-base sm:text-lg flex-wrap">
        {prefix && (
          <span className={`font-semibold ${resultTextColor} text-sm mr-2 flex-shrink-0 min-w-[20px]`}>
            {prefix}
          </span>
        )}
        {textParts.map((part, pIdx) => {
          if (pIdx === 0) {
            return (
              <span key={pIdx} className={`font-bold ${textColor} whitespace-pre`}>
                {part}
              </span>
            )
          }
          return renderSlotItem(part, pIdx)
        })}
      </div>
    )
  }

  // Fall C (Standard): Lücke am Ende ("a + b = ___")
  const eqSolMatch = sol.match(/^([a-z0-9]+[).])?\s*(.*?)=\s*(.*?)$/i)
  if (eqSolMatch) {
    const prefix = eqSolMatch[1] || ''
    const term = eqSolMatch[2].trim()
    const res = eqSolMatch[3].trim()
    return (
      <div className="flex items-center font-mono text-base sm:text-lg flex-wrap">
        {prefix && (
          <span className={`font-semibold ${resultTextColor} text-sm mr-2 flex-shrink-0 min-w-[20px]`}>
            {prefix}
          </span>
        )}
        <span className={`font-bold ${textColor}`}>{term}</span>
        <span className={`font-bold ${textColor} mx-1.5`}>=</span>
        {isK4Groessen ? (
          <span className={`font-bold ${resultTextColor}`}>
            {res}
          </span>
        ) : (
          <div className="h-7 min-w-[56px] px-2 border-2 border-emerald-600 bg-emerald-50 text-emerald-800 rounded-lg inline-flex items-center justify-center font-bold print:border-black flex-shrink-0 whitespace-nowrap">
            {res}
          </div>
        )}
      </div>
    )
  }

  // 4. Standard
  return <span>{sol}</span>
}
