import type { GeneratedTask } from '@/types/tools'

export type WorksheetPrintFormat = 'a4' | 'a5_half' | 'a6_cards'

export interface WorksheetFormatMeta {
  id: WorksheetPrintFormat
  label: string
  shortLabel: string
  description: string
  paperNote: string
}

export const WORKSHEET_FORMAT_META: Record<WorksheetPrintFormat, WorksheetFormatMeta> = {
  a4: {
    id: 'a4',
    label: 'DIN A4 Standard',
    shortLabel: 'A4',
    description: 'Klassisches Arbeitsblatt auf einer vollen DIN-A4-Seite.',
    paperNote: '1 Seite pro Blatt',
  },
  a5_half: {
    id: 'a5_half',
    label: '2× DIN A5 fürs Heft',
    shortLabel: '2× A5',
    description: 'Zwei identische DIN-A5-Hälften mit Schnittlinie auf einem A4-Blatt.',
    paperNote: 'Halbiert den Papierverbrauch',
  },
  a6_cards: {
    id: 'a6_cards',
    label: '4× DIN A6 Freiarbeit',
    shortLabel: '4× A6',
    description: 'Vier Karteikarten im 2×2-Raster mit Duplex-Schnittmarken für die Freiarbeit.',
    paperNote: 'Duplexdruck über die lange Kante',
  },
}

export interface FlashcardPair {
  number: number
  title: string
  prompt: string
  answer: string
}

const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)

function cleanText(raw: string): string {
  return raw.replace(/\[object Object\]/g, '').replace(/\s+/g, ' ').trim()
}

function safePrimitive(val: unknown): string {
  if (typeof val === 'string') return cleanText(val)
  if (typeof val === 'number' && Number.isFinite(val)) return String(val)
  if (typeof val === 'boolean') return val ? 'Ja' : 'Nein'
  return ''
}

function extractMatchingPairText(item: Record<string, unknown>): { prompt: string; answer: string } | null {
  if (!Array.isArray(item.pairs) || item.pairs.length === 0) return null

  const prompts: string[] = []
  const answers: string[] = []

  for (const rawPair of item.pairs) {
    if (!isRecord(rawPair)) continue
    const left =
      safePrimitive(rawPair.en) ||
      safePrimitive(rawPair.left) ||
      safePrimitive(rawPair.term) ||
      safePrimitive(rawPair.prompt) ||
      safePrimitive(rawPair.question)
    const right =
      safePrimitive(rawPair.de) ||
      safePrimitive(rawPair.right) ||
      safePrimitive(rawPair.match) ||
      safePrimitive(rawPair.answer) ||
      safePrimitive(rawPair.definition)

    if (left && right) {
      prompts.push(left)
      answers.push(`${left} = ${right}`)
    } else if (left) {
      prompts.push(left)
    } else if (right) {
      answers.push(right)
    }
  }

  if (prompts.length === 0 && answers.length === 0) return null
  return {
    prompt: prompts.length > 0 ? `Zuordnen: ${prompts.join(' · ')}` : 'Paare zuordnen',
    answer: answers.join(' · ') || 'siehe Lösungsblatt',
  }
}

function extractGapText(item: Record<string, unknown>): { prompt: string; answer: string } | null {
  const hasBefore = typeof item.before === 'string'
  const hasAfter = typeof item.after === 'string'
  if (!hasBefore && !hasAfter) return null

  const before = safePrimitive(item.before)
  const after = safePrimitive(item.after)
  const answer =
    safePrimitive(item.answer) ||
    safePrimitive(item.solution) ||
    safePrimitive(item.loesung) ||
    safePrimitive(item.correctAnswer)

  const prompt = [before, '_____', after].filter(Boolean).join(' ')
  return {
    prompt: cleanText(prompt),
    answer: answer || 'siehe Lösungsblatt',
  }
}

function extractAnswerArray(val: unknown): string {
  if (!Array.isArray(val) || val.length === 0) return ''
  const parts: string[] = []
  for (const entry of val) {
    const prim = safePrimitive(entry)
    if (prim) {
      parts.push(prim)
    } else if (isRecord(entry)) {
      const text =
        safePrimitive(entry.answer) ||
        safePrimitive(entry.solution) ||
        safePrimitive(entry.label) ||
        safePrimitive(entry.word) ||
        safePrimitive(entry.de)
      if (text) parts.push(text)
    }
  }
  return cleanText(parts.join(', '))
}

function extractObjectCard(
  item: Record<string, unknown>,
  fallbackAnswer: string
): { prompt: string; answer: string } | null {
  // 1. Matching pairs (Englisch / HSU Zuordnung)
  const matching = extractMatchingPairText(item)
  if (matching) return matching

  // 2. Lückentext (before / after / answer)
  const gap = extractGapText(item)
  if (gap) return gap

  // 3. Mathe (aufgabe / loesung)
  const aufgabe = safePrimitive(item.aufgabe)
  if (aufgabe) {
    const loesung =
      safePrimitive(item.loesung) ||
      safePrimitive(item.solution) ||
      safePrimitive(item.ergebnis) ||
      safePrimitive(item.result) ||
      safePrimitive(item.answer) ||
      fallbackAnswer
    return {
      prompt: aufgabe,
      answer: loesung || '—',
    }
  }

  // 4. HSU / Quiz (question / correctAnswer)
  const question = safePrimitive(item.question) || safePrimitive(item.frage)
  if (question) {
    const correct =
      safePrimitive(item.correctAnswer) ||
      safePrimitive(item.richtigeAntwort) ||
      safePrimitive(item.answer) ||
      safePrimitive(item.solution) ||
      safePrimitive(item.loesung) ||
      extractAnswerArray(item.answers) ||
      fallbackAnswer
    return {
      prompt: question,
      answer: correct || '—',
    }
  }

  // 5. Deutsch Wortarten (zielwort / wortart)
  const zielwort = safePrimitive(item.zielwort)
  const wortart = safePrimitive(item.wortart)
  if (zielwort && wortart) {
    return {
      prompt: `Wortart bestimmen: ${zielwort}`,
      answer: wortart,
    }
  }

  // 6. Deutsch Sätze / Umstellprobe (satz / ganzerSatz)
  const satz = safePrimitive(item.satz) || safePrimitive(item.sentence)
  const ganzerSatz = safePrimitive(item.ganzerSatz)
  if (satz || ganzerSatz) {
    return {
      prompt: satz || 'Satz ordnen oder ergänzen',
      answer: ganzerSatz || safePrimitive(item.solution) || safePrimitive(item.answer) || fallbackAnswer || '—',
    }
  }

  // 7. Englisch / Vokabel (word / answer oder en / de)
  const word = safePrimitive(item.word)
  if (word) {
    const answer =
      safePrimitive(item.answer) ||
      safePrimitive(item.solution) ||
      safePrimitive(item.translation) ||
      safePrimitive(item.de) ||
      safePrimitive(item.correctAnswer) ||
      fallbackAnswer
    return {
      prompt: word,
      answer: answer || '—',
    }
  }

  const en = safePrimitive(item.en)
  const de = safePrimitive(item.de)
  if (en && de) {
    return {
      prompt: en,
      answer: de,
    }
  }

  // 8. Generic object fields (never stringify raw objects)
  const genericPrompt =
    safePrimitive(item.prompt) ||
    safePrimitive(item.text) ||
    safePrimitive(item.statement) ||
    safePrimitive(item.label) ||
    safePrimitive(item.task) ||
    zielwort
  const genericAnswer =
    safePrimitive(item.solution) ||
    safePrimitive(item.loesung) ||
    safePrimitive(item.answer) ||
    safePrimitive(item.ergebnis) ||
    safePrimitive(item.result) ||
    safePrimitive(item.correctAnswer) ||
    safePrimitive(item.richtigeAntwort) ||
    wortart ||
    extractAnswerArray(item.answers) ||
    fallbackAnswer

  if (genericPrompt) {
    return {
      prompt: genericPrompt,
      answer: genericAnswer || '—',
    }
  }

  return null
}

/**
 * Extrahiert deterministisch bis zu `maxCards` lesbare Karteikarten-Paare
 * aus strukturierten Aufgabenblöcken aller 4 Fächer (Mathe, Deutsch, HSU, Englisch).
 * Verhindert garantiert `[object Object]`-Ausgaben.
 */
export function extractCardPairsFromTasks(tasks: GeneratedTask[], maxCards = 8): FlashcardPair[] {
  const limit = Number.isFinite(maxCards) ? Math.max(0, Math.floor(maxCards)) : 8
  if (limit === 0 || !Array.isArray(tasks) || tasks.length === 0) return []

  const pairs: FlashcardPair[] = []

  for (const task of tasks) {
    if (pairs.length >= limit) break
    if (!task) continue

    const taskRec = task as unknown as Record<string, unknown>
    const title = cleanText(safePrimitive(task.title) || `Aufgabe ${pairs.length + 1}`)
    const taskSolutionList = Array.isArray(task.solutionItems)
      ? task.solutionItems
      : Array.isArray(taskRec.solutions)
        ? (taskRec.solutions as unknown[])
        : []
    const taskLevelSolution =
      safePrimitive(taskRec.solution) ||
      safePrimitive(taskRec.loesung) ||
      safePrimitive(taskRec.answer)

    const items = Array.isArray(task.items) ? task.items : []
    let extractedForTask = 0

    for (let i = 0; i < items.length && pairs.length < limit; i++) {
      const item = items[i]
      const solRaw = taskSolutionList[i]
      const fallbackAnswer =
        safePrimitive(solRaw) ||
        (isRecord(solRaw)
          ? safePrimitive(solRaw.solution) ||
            safePrimitive(solRaw.loesung) ||
            safePrimitive(solRaw.answer) ||
            safePrimitive(solRaw.ergebnis) ||
            safePrimitive(solRaw.result) ||
            safePrimitive(solRaw.correctAnswer) ||
            safePrimitive(solRaw.ganzerSatz)
          : '') ||
        taskLevelSolution

      let card: { prompt: string; answer: string } | null = null

      if (typeof item === 'string' || typeof item === 'number') {
        const text = safePrimitive(item)
        if (text) {
          card = {
            prompt: text,
            answer: fallbackAnswer || '—',
          }
        }
      } else if (isRecord(item)) {
        card = extractObjectCard(item, fallbackAnswer)
      }

      if (card && card.prompt) {
        const safePrompt = cleanText(card.prompt)
        const safeAnswer = cleanText(card.answer || '—')
        if (safePrompt) {
          pairs.push({
            number: pairs.length + 1,
            title,
            prompt: safePrompt,
            answer: safeAnswer || '—',
          })
          extractedForTask++
        }
      }
    }

    if (extractedForTask === 0 && pairs.length < limit) {
      const fallbackPrompt = cleanText(safePrimitive(task.instruction) || title)
      if (fallbackPrompt) {
        const solFromList =
          taskSolutionList.length > 0
            ? taskSolutionList
                .map(entry =>
                  safePrimitive(entry) ||
                  (isRecord(entry)
                    ? safePrimitive(entry.solution) ||
                      safePrimitive(entry.loesung) ||
                      safePrimitive(entry.answer) ||
                      safePrimitive(entry.correctAnswer)
                    : '')
                )
                .filter(Boolean)
                .join(' · ')
            : ''
        pairs.push({
          number: pairs.length + 1,
          title,
          prompt: fallbackPrompt,
          answer: cleanText(taskLevelSolution || solFromList || '—') || '—',
        })
      }
    }
  }

  return pairs
}

/**
 * Spiegelt eine 2×2-Karten-Seite horizontal für exakten Duplexdruck über die lange Kante.
 * Input [a0, a1, a2, a3] → Output [a1, a0, a3, a2] (auf 4 Plätze mit null aufgefüllt).
 */
export function mirrorDuplexGridPage<T>(pageOfFour: T[]): (T | null)[] {
  const slots: (T | null)[] = [
    pageOfFour[0] ?? null,
    pageOfFour[1] ?? null,
    pageOfFour[2] ?? null,
    pageOfFour[3] ?? null,
  ]
  return [slots[1], slots[0], slots[3], slots[2]]
}
