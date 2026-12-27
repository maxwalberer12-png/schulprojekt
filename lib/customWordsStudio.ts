import { generateSuchsel, type SuchselResult } from './generators/raetsel/suchsel'
import type { LiveQuizDeck, LiveQuizQuestion } from './liveRoom/worksheetToQuiz'

export type CustomStudioMode = 'words_de' | 'vocab_pairs' | 'cloze_text'

export type CustomOutputKind =
  | 'lineatur_copy'
  | 'syllables'
  | 'word_scramble'
  | 'suchsel'
  | 'matching'
  | 'vocab_write'
  | 'cloze'

export interface VocabPair {
  id: string
  left: string
  right: string
}

export interface ClozeToken {
  index: number
  text: string
  isWord: boolean
}

export interface CustomWordEntry {
  id: string
  word: string
  syllables: string[]
  scrambled: string
  vowelBlanked: string
}

export interface CustomStudioPreset {
  id: string
  label: string
  mode: CustomStudioMode
  grade: 1 | 2 | 3 | 4
  rawInput: string
}

export const CUSTOM_STUDIO_PRESETS: CustomStudioPreset[] = [
  {
    id: 'herbst-k2',
    label: 'Lernwörter Kl. 2 (Herbst)',
    mode: 'words_de',
    grade: 2,
    rawInput: [
      'A·horn·blatt',
      'I·gel',
      'Kas·ta·ni·e',
      'Re·gen·schirm',
      'Eich·hörn·chen',
      'Kür·bis',
      'Ne·bel',
      'Sturm·wind',
    ].join('\n'),
  },
  {
    id: 'en-tiere-k3',
    label: 'Englisch-Vokabeln Kl. 3 (Tiere)',
    mode: 'vocab_pairs',
    grade: 3,
    rawInput: [
      'rabbit = Kaninchen',
      'hedgehog = Igel',
      'squirrel = Eichhörnchen',
      'duck = Ente',
      'frog = Frosch',
      'horse = Pferd',
      'mouse = Maus',
      'bird = Vogel',
    ].join('\n'),
  },
  {
    id: 'igel-text-k3',
    label: 'Lesetext (Der Igel im Garten)',
    mode: 'cloze_text',
    grade: 3,
    rawInput:
      'Im Herbst sucht der Igel im Garten einen ruhigen Platz für den Winter. Er sammelt trockene Blätter, Moos und kleine Zweige unter einer Hecke. Dort baut er sich ein warmes Nest für seinen Winterschlaf. Wenn es kalt wird, rollt er sich zu einer Kugel zusammen. Im Frühling wacht der Igel hungrig wieder auf.',
  },
]

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffleDeterministic<T>(items: T[], rng: () => number): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = arr[i]
    arr[i] = arr[j]
    arr[j] = tmp
  }
  return arr
}

const VOWEL_RE = /[aeiouäöüAEIOUÄÖÜ]/

/**
 * Splits a German primary-school word into syllables.
 * If the teacher explicitly marked syllables using "·" or "-", those marks win verbatim.
 */
export function splitGermanSyllables(rawWord: string): string[] {
  const trimmed = rawWord.trim()
  if (!trimmed) return []
  if (trimmed.includes('·') || trimmed.includes('-')) {
    return trimmed
      .split(/[·\-]+/)
      .map(s => s.trim())
      .filter(Boolean)
  }

  // Lightweight deterministic vowel-cluster heuristic suitable as a teacher preview
  const chars = Array.from(trimmed)
  const vowelPositions: number[] = []
  for (let i = 0; i < chars.length; i++) {
    const isV = VOWEL_RE.test(chars[i])
    const prevIsV = i > 0 && VOWEL_RE.test(chars[i - 1])
    if (isV && !prevIsV) {
      vowelPositions.push(i)
    }
  }
  if (vowelPositions.length <= 1) return [trimmed]

  const cuts: number[] = []
  for (let i = 0; i < vowelPositions.length - 1; i++) {
    const endOfV = (() => {
      let idx = vowelPositions[i]
      while (idx + 1 < chars.length && VOWEL_RE.test(chars[idx + 1])) idx++
      return idx
    })()
    const nextV = vowelPositions[i + 1]
    const consonantsBetween = nextV - endOfV - 1
    if (consonantsBetween <= 0) {
      cuts.push(nextV)
    } else if (consonantsBetween === 1) {
      cuts.push(nextV - 1)
    } else {
      const pair = chars.slice(nextV - 2, nextV).join('').toLowerCase()
      if (pair === 'ch' || pair === 'ck' || pair === 'ph' || pair === 'th' || pair === 'st' || pair === 'sp') {
        cuts.push(nextV - 2)
      } else {
        cuts.push(nextV - 1)
      }
    }
  }

  const parts: string[] = []
  let start = 0
  for (const cut of cuts) {
    if (cut > start && cut < chars.length) {
      parts.push(chars.slice(start, cut).join(''))
      start = cut
    }
  }
  parts.push(chars.slice(start).join(''))
  return parts.filter(Boolean)
}

export function scrambleWord(word: string, seed: number): string {
  const chars = Array.from(word)
  if (chars.length <= 2) return word
  const rng = mulberry32(seed)
  for (let attempt = 0; attempt < 8; attempt++) {
    const mixed = shuffleDeterministic(chars, rng).join('')
    if (mixed.toLowerCase() !== word.toLowerCase()) return mixed
  }
  return chars.slice().reverse().join('')
}

export function blankVowels(word: string): string {
  return Array.from(word)
    .map(ch => (VOWEL_RE.test(ch) ? '_' : ch))
    .join('')
}

export function parseCustomGermanWords(rawInput: string, seed = 1): CustomWordEntry[] {
  const rawTokens = rawInput
    .split(/[\n,;]+/)
    .map(t => t.trim())
    .filter(t => t.length > 0)
    .slice(0, 20)

  const seen = new Set<string>()
  const entries: CustomWordEntry[] = []

  rawTokens.forEach((rawToken, idx) => {
    const syllables = splitGermanSyllables(rawToken)
    const cleanWord = syllables.join('')
    if (!cleanWord) return
    const key = cleanWord.toLowerCase()
    if (seen.has(key)) return
    seen.add(key)
    entries.push({
      id: `cw-${idx + 1}`,
      word: cleanWord,
      syllables,
      scrambled: scrambleWord(cleanWord, seed * 101 + idx * 31),
      vowelBlanked: blankVowels(cleanWord),
    })
  })
  return entries
}

export function parseVocabPairs(rawInput: string): VocabPair[] {
  const lines = rawInput
    .split(/\n+/)
    .map(l => l.trim())
    .filter(Boolean)
    .slice(0, 16)

  const pairs: VocabPair[] = []
  const seen = new Set<string>()
  lines.forEach((line, idx) => {
    const parts = line.split(/\s*[=:;–—]\s*/)
    if (parts.length < 2) return
    const left = parts[0].trim()
    const right = parts.slice(1).join(' ').trim()
    if (!left || !right) return
    const key = `${left.toLowerCase()}=${right.toLowerCase()}`
    if (seen.has(key)) return
    seen.add(key)
    pairs.push({ id: `vp-${idx + 1}`, left, right })
  })
  return pairs
}

export function buildDerangedRightColumn(
  pairs: VocabPair[],
  seed = 1
): { letter: string; pairId: string; text: string }[] {
  if (pairs.length === 0) return []
  const rng = mulberry32(seed * 7919 + pairs.length * 41)
  let order = pairs.map((p, i) => i)
  if (pairs.length > 1) {
    for (let attempt = 0; attempt < 20; attempt++) {
      const candidate = shuffleDeterministic(order, rng)
      if (candidate.every((origIdx, pos) => origIdx !== pos)) {
        order = candidate
        break
      }
    }
    if (order.every((origIdx, pos) => origIdx === pos)) {
      order = [...order.slice(1), order[0]]
    }
  }
  return order.map((origIdx, pos) => ({
    letter: String.fromCharCode(65 + pos),
    pairId: pairs[origIdx].id,
    text: pairs[origIdx].right,
  }))
}

export function tokenizeClozeText(text: string): ClozeToken[] {
  const matches = text.match(/[A-Za-zÀ-ÖØ-öø-ÿß0-9]+|[^A-Za-zÀ-ÖØ-öø-ÿß0-9]+/g) || []
  return matches.map((chunk, index) => ({
    index,
    text: chunk,
    isWord: /^[A-Za-zÀ-ÖØ-öø-ÿß]+$/.test(chunk),
  }))
}

export function autoSelectClozeIndices(tokens: ClozeToken[], maxGaps = 8): number[] {
  const chosen: number[] = []
  let wordCounter = 0
  for (const tok of tokens) {
    if (!tok.isWord) continue
    wordCounter += 1
    if (tok.text.length >= 4 && wordCounter % 4 === 0 && chosen.length < maxGaps) {
      chosen.push(tok.index)
    }
  }
  if (chosen.length === 0) {
    for (const tok of tokens) {
      if (tok.isWord && tok.text.length >= 4 && chosen.length < maxGaps) {
        chosen.push(tok.index)
        if (chosen.length >= 4) break
      }
    }
  }
  return chosen
}

export function buildClozeWordBank(tokens: ClozeToken[], gapIndices: number[]): string[] {
  const set = new Set(gapIndices)
  const words = tokens
    .filter(t => t.isWord && set.has(t.index))
    .map(t => t.text)
  return words.sort((a, b) => a.localeCompare(b, 'de'))
}

export interface CustomSuchselOutput {
  result: SuchselResult | null
  error: string | null
  skippedWords: string[]
}

export function buildCustomSuchsel(
  words: string[],
  language: 'de' | 'en-GB',
  seed = 1
): CustomSuchselOutput {
  const validWords: string[] = []
  const skippedWords: string[] = []

  const allowedRe = language === 'de' ? /^[A-Za-zÄÖÜäöüß]+$/ : /^[A-Za-z]+$/
  const seen = new Set<string>()
  for (const w of words) {
    const clean = w.replace(/[·\-]/g, '').trim()
    if (!clean || clean.length < 2 || !allowedRe.test(clean)) {
      if (clean) skippedWords.push(w)
      continue
    }
    const norm = language === 'de' ? clean.toUpperCase().replace(/ß/g, 'SS') : clean.toUpperCase()
    if (seen.has(norm)) continue
    seen.add(norm)
    validWords.push(clean)
  }

  if (validWords.length < 2) {
    return {
      result: null,
      error: 'Bitte mindestens 2 gültige Wörter (ohne Leer- oder Sonderzeichen) eingeben.',
      skippedWords,
    }
  }

  const maxLen = Math.max(
    ...validWords.map(w => (language === 'de' ? w.replace(/ß/gi, 'ss').length : w.length))
  )
  const size = Math.min(18, Math.max(10, maxLen + 2))
  if (maxLen > size) {
    return {
      result: null,
      error: `Mindestens ein Wort ist länger als ${size} Buchstaben. Bitte kürzen.`,
      skippedWords,
    }
  }

  try {
    const result = generateSuchsel({
      words: validWords.slice(0, 14),
      size,
      language,
      directions: ['E', 'S'],
      seed,
      maxNodes: 20000,
    })
    return { result, error: null, skippedWords }
  } catch (err) {
    return {
      result: null,
      error:
        err instanceof Error
          ? err.message
          : 'Das Suchsel konnte mit dieser Wortkombination nicht erzeugt werden. Bitte Seed mischen oder Wortanzahl leicht reduzieren.',
      skippedWords,
    }
  }
}

export function buildLiveQuizFromCustomStudio(params: {
  mode: CustomStudioMode
  title: string
  grade: 1 | 2 | 3 | 4
  rawInput: string
  gapIndices?: number[]
  seed?: number
}): LiveQuizDeck | null {
  const rng = mulberry32((params.seed ?? 1) * 3571 + params.grade * 19)
  const questions: LiveQuizQuestion[] = []

  if (params.mode === 'words_de') {
    const entries = parseCustomGermanWords(params.rawInput, params.seed ?? 1)
    if (entries.length === 0) return null
    for (const entry of entries.slice(0, 10)) {
      const sylCount = entry.syllables.length
      const choices = Array.from(new Set([sylCount, Math.max(1, sylCount - 1), sylCount + 1, sylCount + 2, sylCount + 3]))
        .slice(0, 4)
        .map(n => `${n} ${n === 1 ? 'Silbe' : 'Silben'}`)
      const correctLabel = `${sylCount} ${sylCount === 1 ? 'Silbe' : 'Silben'}`
      const shuffled = shuffleDeterministic(choices, rng)
      questions.push({
        id: `cw-q-${entry.id}`,
        prompt: `Wie viele Silben hat „${entry.word}“?`,
        options: [shuffled[0], shuffled[1], shuffled[2], shuffled[3]],
        correctIndex: Math.max(0, shuffled.indexOf(correctLabel)) as 0 | 1 | 2 | 3,
        explanation: `Silben: ${entry.syllables.join(' · ')} (${sylCount}).`,
        taskTypeLabel: 'Eigene Lernwörter',
        sourceDeepLink: '/dashboard/werkzeug/eigene-woerter',
      })
    }
  } else if (params.mode === 'vocab_pairs') {
    const pairs = parseVocabPairs(params.rawInput)
    if (pairs.length < 2) return null
    const seenRights = new Set<string>()
    const allRights: string[] = []
    for (const p of pairs) {
      const k = p.right.toLowerCase()
      if (!seenRights.has(k)) {
        seenRights.add(k)
        allRights.push(p.right)
      }
    }
    for (const pair of pairs.slice(0, 10)) {
      const distractors = shuffleDeterministic(
        allRights.filter(r => r.toLowerCase() !== pair.right.toLowerCase()),
        rng
      ).slice(0, 3)
      while (distractors.length < 3) distractors.push(`Option ${distractors.length + 1}`)
      const shuffled = shuffleDeterministic([pair.right, ...distractors], rng)
      questions.push({
        id: `vp-q-${pair.id}`,
        prompt: `Was bedeutet „${pair.left}“?`,
        options: [shuffled[0], shuffled[1], shuffled[2], shuffled[3]],
        correctIndex: Math.max(0, shuffled.indexOf(pair.right)) as 0 | 1 | 2 | 3,
        explanation: `${pair.left} = ${pair.right}.`,
        taskTypeLabel: 'Eigene Vokabeln',
        sourceDeepLink: '/dashboard/werkzeug/eigene-woerter',
      })
    }
  } else {
    const tokens = tokenizeClozeText(params.rawInput)
    const gaps = (params.gapIndices && params.gapIndices.length > 0)
      ? params.gapIndices
      : autoSelectClozeIndices(tokens, 8)
    const gapSet = new Set(gaps)
    const pool = tokens.filter(t => t.isWord && gapSet.has(t.index)).map(t => t.text)
    if (pool.length === 0) return null
    const allWords = Array.from(new Set(tokens.filter(t => t.isWord && t.text.length >= 3).map(t => t.text)))

    gaps.slice(0, 8).forEach((gapIdx, i) => {
      const target = tokens.find(t => t.index === gapIdx)
      if (!target) return
      const start = Math.max(0, gapIdx - 6)
      const end = Math.min(tokens.length, gapIdx + 7)
      const snippet = tokens
        .slice(start, end)
        .map(t => (t.index === gapIdx ? '_____' : t.text))
        .join('')
        .trim()
      const distractors = shuffleDeterministic(
        allWords.filter(w => w.toLowerCase() !== target.text.toLowerCase()),
        rng
      ).slice(0, 3)
      while (distractors.length < 3) distractors.push(`Wort ${distractors.length + 1}`)
      const shuffled = shuffleDeterministic([target.text, ...distractors], rng)
      questions.push({
        id: `cl-q-${i + 1}`,
        prompt: `Welches Wort passt in die Lücke? „… ${snippet} …“`,
        options: [shuffled[0], shuffled[1], shuffled[2], shuffled[3]],
        correctIndex: Math.max(0, shuffled.indexOf(target.text)) as 0 | 1 | 2 | 3,
        explanation: `Gesuchtes Wort: „${target.text}“.`,
        taskTypeLabel: 'Eigener Lückentext',
        sourceDeepLink: '/dashboard/werkzeug/eigene-woerter',
      })
    })
  }

  if (questions.length === 0) return null
  return {
    id: `custom-quiz-${params.mode}-${params.grade}`,
    title: params.title.trim() || 'Eigenes Lernwörter-Quiz',
    subject: params.mode === 'vocab_pairs' ? 'Englisch' : 'Deutsch',
    grade: params.grade,
    questions,
    sourceDeepLink: '/dashboard/werkzeug/eigene-woerter',
  }
}
