import type { GeneratedTask } from '@/types/tools'

export type ProbearbeitGroup = 'A' | 'B'

const MEASUREMENT_SCALE_TYPES = new Set([
  'laengen_messen',
  'flaecheninhalt_einzeln',
  'umfang_einzeln',
  'rechte_winkel_parallelen',
  'achsensymmetrie',
  'achsensymmetrie_k3',
  'geometrie_punktgitter',
  'flaechen_rand_entdecken_k2',
])

/**
 * Returns true if any task on the page relies on true-to-scale physical printout
 * (rulers, cm-grids, symmetry grids, right angles) so a 5-cm copier calibration bar helps teachers.
 */
export function hasMeasurementScaleTask(tasks: GeneratedTask[]): boolean {
  return (tasks || []).some(task => MEASUREMENT_SCALE_TYPES.has((task.type || '').toLowerCase()))
}

export interface CompactTaskAnswerGroup {
  taskNumber: number
  label: string
  answers: string[]
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

function shorten(text: string, maxLen = 44): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLen) return clean
  return clean.slice(0, maxLen - 1).trimEnd() + '…'
}

function extractItemShortAnswer(item: unknown): string | null {
  if (typeof item === 'string' || typeof item === 'number') {
    const s = String(item).trim()
    return s ? shorten(s) : null
  }
  if (!isRecord(item)) return null

  // Wortarten: show target word + class concisely
  if (typeof item.wortart === 'string' && item.wortart.trim()) {
    return typeof item.zielwort === 'string' && item.zielwort.trim()
      ? shorten(`${item.zielwort}: ${item.wortart}`)
      : shorten(item.wortart)
  }

  // Boolean / Richtig-Falsch items (HSU & Englisch)
  if (typeof item.isTrue === 'boolean') {
    const label = item.isTrue ? 'Richtig' : 'Falsch'
    return typeof item.statement === 'string' && item.statement.trim()
      ? shorten(`${label}`)
      : label
  }

  // Multiple-choice correctId / correctIndex resolved against options
  if (Array.isArray(item.options) && item.options.length > 0) {
    if (typeof item.correctIndex === 'number' && Number.isInteger(item.correctIndex) && item.options[item.correctIndex] !== undefined) {
      const opt = item.options[item.correctIndex]
      const text = typeof opt === 'string' ? opt : isRecord(opt) ? String(opt.label ?? opt.text ?? opt.value ?? '') : ''
      if (text.trim()) return shorten(text)
    }
    if (typeof item.correctId === 'string' && item.correctId.trim()) {
      const found = item.options.find(opt => isRecord(opt) && String(opt.id ?? '') === item.correctId)
      if (found) {
        const text = isRecord(found) ? String(found.label ?? found.text ?? found.value ?? '') : String(found)
        if (text.trim()) return shorten(text)
      }
    }
  }

  // Labeling / matching solution objects
  if (typeof item.label === 'string' && item.label.trim()) {
    return shorten(item.label)
  }
  if (typeof item.wordId === 'string' && typeof item.meaningId === 'string') {
    return shorten(`${item.wordId} = ${item.meaningId}`)
  }

  // Direct common answer fields across Mathe, Deutsch, HSU, Englisch
  for (const key of [
    'solution',
    'loesung',
    'answer',
    'ergebnis',
    'result',
    'correctAnswer',
    'richtigeAntwort',
    'ganzerSatz',
    'zielwort',
  ]) {
    const val = item[key]
    if (typeof val === 'string' && val.trim()) return shorten(val)
    if (typeof val === 'number' && Number.isFinite(val)) return String(val)
  }

  // English dialogue / HSU Lückentext / gap fills
  if (Array.isArray(item.answers) && item.answers.length > 0) {
    const parts = item.answers
      .map(a => {
        if (typeof a === 'string' || typeof a === 'number') return String(a)
        if (isRecord(a)) {
          return (
            (typeof a.answer === 'string' && a.answer) ||
            (typeof a.label === 'string' && a.label) ||
            (typeof a.word === 'string' && a.word) ||
            (typeof a.de === 'string' && a.de) ||
            ''
          )
        }
        return ''
      })
      .filter(Boolean)
    if (parts.length > 0) return shorten(parts.join(', '))
  }

  // Vocabulary matching pairs
  if (Array.isArray(item.pairs) && item.pairs.length > 0) {
    const parts = item.pairs
      .slice(0, 4)
      .map(p => (isRecord(p) && typeof p.en === 'string' && typeof p.de === 'string' ? `${p.en}=${p.de}` : ''))
      .filter(Boolean)
    if (parts.length > 0) return shorten(parts.join('; '))
  }

  // Equation / arithmetic fallback
  if (typeof item.aufgabe === 'string' && typeof item.loesung === 'number') {
    return String(item.loesung)
  }

  return null
}

/**
 * Extracts concise, S/W-printable self-check answers for the right-hand Knick-Kontrollstreifen
 * on student worksheets. Never exposes internal object structures.
 */
export function extractCompactAnswersForTasks(
  pageTasks: GeneratedTask[],
  allTasks?: GeneratedTask[]
): CompactTaskAnswerGroup[] {
  const source = allTasks && allTasks.length > 0 ? allTasks : pageTasks
  return (pageTasks || []).map((task, idx) => {
    const globalIdx = source.findIndex(t => t.id === task.id)
    const taskNumber = globalIdx >= 0 ? globalIdx + 1 : idx + 1
    const answers: string[] = []

    // 1. Prefer structured task-level solutionItems (used by HSU & Englisch) then legacy solutions
    const taskRec = task as unknown as Record<string, unknown>
    const structuredSolutions =
      Array.isArray(task.solutionItems) && task.solutionItems.length > 0
        ? task.solutionItems
        : Array.isArray(taskRec.solutions) && taskRec.solutions.length > 0
          ? taskRec.solutions
          : null
    if (structuredSolutions) {
      for (const sol of structuredSolutions) {
        const extracted = extractItemShortAnswer(sol)
        if (extracted) answers.push(extracted)
      }
    }

    // 2. Fallback to item-level answers
    if (answers.length === 0 && Array.isArray(task.items)) {
      for (const item of task.items) {
        const extracted = extractItemShortAnswer(item)
        if (extracted) answers.push(extracted)
      }
    }

    // 3. Fallback to task-level solution string
    if (answers.length === 0 && typeof taskRec.solution === 'string' && taskRec.solution.trim()) {
      answers.push(shorten(taskRec.solution, 64))
    }

    return {
      taskNumber,
      label: shorten(task.title || `Aufgabe ${taskNumber}`, 26),
      answers: answers.slice(0, 12),
    }
  })
}

export interface WorksheetSharePayload {
  fach: string
  klasse: string
  topic?: string
  cards?: string[]
  counts?: Record<string, number>
  mode?: 'probearbeit' | 'uebungsblatt'
  lineatur?: boolean
}

/**
 * Encodes a worksheet recipe into a zero-PII, zero-database share URL for colleagues.
 */
export function buildWorksheetShareUrl(origin: string, payload: WorksheetSharePayload): string {
  const params = new URLSearchParams()
  if (payload.fach) params.set('fach', payload.fach)
  if (payload.klasse) params.set('klasse', payload.klasse)
  if (payload.topic) params.set('topic', payload.topic)
  if (payload.cards && payload.cards.length > 0) {
    params.set('cards', payload.cards.join(','))
  }
  if (payload.counts && Object.keys(payload.counts).length > 0) {
    const encoded = Object.entries(payload.counts)
      .filter(([, count]) => Number.isFinite(count) && count > 0)
      .map(([key, count]) => `${key}:${Math.floor(count)}`)
      .join(',')
    if (encoded) params.set('counts', encoded)
  }
  if (payload.mode === 'probearbeit') {
    params.set('mode', 'probearbeit')
  }
  if (payload.lineatur) {
    params.set('lineatur', '1')
  }
  const cleanOrigin = origin.replace(/\/+$/, '')
  return `${cleanOrigin}/dashboard/tool/aufgaben-differenziert?${params.toString()}`
}

export function parseWorksheetShareCounts(raw: string | null): Record<string, number> {
  if (!raw) return {}
  const result: Record<string, number> = {}
  for (const entry of raw.split(',')) {
    const sep = entry.lastIndexOf(':')
    if (sep <= 0) continue
    const key = entry.slice(0, sep).trim()
    const num = Number.parseInt(entry.slice(sep + 1).trim(), 10)
    if (key && Number.isFinite(num) && num >= 1 && num <= 24) {
      result[key] = num
    }
  }
  return result
}
