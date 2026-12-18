import type { GeneratedTask, GeneratedWorksheet } from '@/types/tools'

export type DeutschNiveau = 'all' | 'AB I' | 'AB II' | 'AB III'

export const DEUTSCH_NIVEAU_OPTIONS: Array<{
  value: DeutschNiveau
  shortLabel: string
  badge: string
  description: string
  silbenschrift: 'true' | 'false'
  lineatur: 'true' | 'false'
}> = [
  {
    value: 'all',
    shortLabel: 'Alle (AB I–III)',
    badge: '',
    description: 'Gemischtes Anforderungsniveau für die ganze Klasse',
    silbenschrift: 'false',
    lineatur: 'false',
  },
  {
    value: 'AB I',
    shortLabel: '★ AB I',
    badge: '★ AB I · Basis',
    description: 'Grundlagen mit Silbenhilfe & Schreiblineatur',
    silbenschrift: 'true',
    lineatur: 'true',
  },
  {
    value: 'AB II',
    shortLabel: '★★ AB II',
    badge: '★★ AB II · Sicher anwenden',
    description: 'Regelgeleitetes Üben im Kernniveau',
    silbenschrift: 'false',
    lineatur: 'true',
  },
  {
    value: 'AB III',
    shortLabel: '★★★ AB III',
    badge: '★★★ AB III · Profi',
    description: 'Selbstständiges Arbeiten & Transfer ohne Lesehilfe',
    silbenschrift: 'false',
    lineatur: 'false',
  },
]

export function normalizeDeutschNiveau(value?: string): DeutschNiveau {
  if (value === 'AB I' || value === 'AB II' || value === 'AB III') return value
  return 'all'
}

export function getDeutschNiveauMeta(value?: string) {
  const norm = normalizeDeutschNiveau(value)
  return DEUTSCH_NIVEAU_OPTIONS.find(o => o.value === norm) || DEUTSCH_NIVEAU_OPTIONS[0]
}

/**
 * Applies the selected AB I / AB II / AB III differentiation level cleanly across
 * all 48 Deutsch task types without breaking any existing generator contract.
 */
export function applyDeutschDifferentiation(
  worksheet: GeneratedWorksheet,
  niveauRaw?: string
): GeneratedWorksheet {
  const niveau = normalizeDeutschNiveau(niveauRaw)
  if (niveau === 'all') return worksheet

  const meta = getDeutschNiveauMeta(niveau)
  const suffix = ` (${meta.badge})`
  const titel = worksheet.titel.includes(meta.badge) ? worksheet.titel : `${worksheet.titel}${suffix}`

  const tasks: GeneratedTask[] = (worksheet.tasks || []).map(task => {
    const items = Array.isArray(task.items) ? task.items : []
    const solutions = Array.isArray(task.solutionItems) ? task.solutionItems : undefined
    const hasDemandLevels = items.some(
      (it): it is { demandLevel?: string } => typeof it === 'object' && it !== null && 'demandLevel' in it
    )

    let nextItems = items
    let nextSolutions = solutions

    if (hasDemandLevels) {
      const indexed = items.map((item, idx) => ({
        item,
        sol: solutions?.[idx],
        match: (item as { demandLevel?: string })?.demandLevel === niveau,
      }))
      const matching = indexed.filter(x => x.match)
      const rest = indexed.filter(x => !x.match)
      if (matching.length > 0) {
        // Put exact-level items first; if teacher requested more items than exist in that level, keep total count intact
        const ordered = [...matching, ...rest].slice(0, items.length)
        nextItems = ordered.map(x => x.item)
        if (solutions) nextSolutions = ordered.map(x => x.sol)
      }
    }

    const extraHint =
      niveau === 'AB I'
        ? ' (Basis-Stufe: Arbeite Schritt für Schritt mit den Hilfen.)'
        : niveau === 'AB III'
        ? ' (Profi-Stufe: Prüfe deine Lösung anschließend selbstständig.)'
        : ''

    const baseInstruction = task.instruction || ''
    const instruction =
      extraHint && !baseInstruction.includes('Stufe:')
        ? `${baseInstruction}${extraHint}`.trim()
        : baseInstruction

    return {
      ...task,
      items: nextItems,
      ...(nextSolutions !== undefined ? { solutionItems: nextSolutions } : {}),
      instruction,
    }
  })

  return {
    ...worksheet,
    titel,
    tasks,
  }
}
