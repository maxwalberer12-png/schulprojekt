import type { LiveQuizQuestion } from './worksheetToQuiz'

export type LiveRoomMode = 'coop' | 'duel' | 'station'

export type LiveRoomPhase = 'lobby' | 'question' | 'reveal' | 'podium'

export interface ShapeOptionStyle {
  index: 0 | 1 | 2 | 3
  symbol: string
  label: string
  bgClass: string
  borderClass: string
  patternClass: string
}

/**
 * 4 colorblind- & grayscale-safe answer card tokens (shape + label + distinct tone).
 */
export const ANSWER_SHAPES: [ShapeOptionStyle, ShapeOptionStyle, ShapeOptionStyle, ShapeOptionStyle] = [
  {
    index: 0,
    symbol: '●',
    label: 'Kreis',
    bgClass: 'bg-[#1d3c6a] text-white',
    borderClass: 'border-[#142a4a]',
    patternClass: 'bg-[#1d3c6a]',
  },
  {
    index: 1,
    symbol: '▲',
    label: 'Dreieck',
    bgClass: 'bg-[#b83724] text-white',
    borderClass: 'border-[#8f291a]',
    patternClass: 'bg-[#b83724]',
  },
  {
    index: 2,
    symbol: '■',
    label: 'Quadrat',
    bgClass: 'bg-[#216144] text-white',
    borderClass: 'border-[#16422e]',
    patternClass: 'bg-[#216144]',
  },
  {
    index: 3,
    symbol: '◆',
    label: 'Raute',
    bgClass: 'bg-[#8f5d14] text-white',
    borderClass: 'border-[#6b450e]',
    patternClass: 'bg-[#8f5d14]',
  },
]

/**
 * 16 positive, privacy-safe animal avatars (Zero-PII: children never enter real names!).
 */
export const ANIMAL_AVATARS = [
  'Schlauer Fuchs',
  'Mutiger Igel',
  'Kluge Eule',
  'Fleißiger Biber',
  'Ruhiger Dachs',
  'Schneller Luchs',
  'Fröhlicher Otter',
  'Lieber Panda',
  'Sanfter Koala',
  'Starker Falke',
  'Lustige Robbe',
  'Treuer Hirsch',
  'Wacher Specht',
  'Flinker Hase',
  'Tapferer Bär',
  'Neugieriges Eichhörnchen',
] as const

export const ANIMAL_AVATAR_ICONS: Record<(typeof ANIMAL_AVATARS)[number], string> = {
  'Schlauer Fuchs': '🦊',
  'Mutiger Igel': '🦔',
  'Kluge Eule': '🦉',
  'Fleißiger Biber': '🦫',
  'Ruhiger Dachs': '🦡',
  'Schneller Luchs': '🐱',
  'Fröhlicher Otter': '🦦',
  'Lieber Panda': '🐼',
  'Sanfter Koala': '🐨',
  'Starker Falke': '🦅',
  'Lustige Robbe': '🦭',
  'Treuer Hirsch': '🦌',
  'Wacher Specht': '🐦',
  'Flinker Hase': '🐰',
  'Tapferer Bär': '🐻',
  'Neugieriges Eichhörnchen': '🐿️',
}

const ANIMAL_AVATAR_SET: ReadonlySet<string> = new Set(ANIMAL_AVATARS)

export function isAllowedAnimalAvatar(name: string): boolean {
  return ANIMAL_AVATAR_SET.has(name.trim())
}

export interface LiveRoomPlayer {
  playerId: string
  avatar: string
  score: number
  correctCount: number
}

export interface LiveRoomMessage {
  type: 'join' | 'answer' | 'state'
  pin: string
  senderId: string
  payload: Record<string, unknown>
}

export interface LiveRoomPublicState {
  pin: string
  mode: LiveRoomMode
  phase: LiveRoomPhase
  title: string
  roundIndex: number
  totalRounds: number
  questionPrompt: string | null
  options: [string, string, string, string] | null
  correctIndex: 0 | 1 | 2 | 3 | null
  explanation: string | null
  choiceCounts: [number, number, number, number]
  answeredCount: number
  playerCount: number
  classStars: number
  classGoal: number
  timerSeconds: number
  accuracyFirst: boolean
}

export function generateRoomPin(seed?: number): string {
  if (typeof seed === 'number' && Number.isFinite(seed)) {
    const n = (Math.abs(Math.floor(seed * 2654435761)) % 900000) + 100000
    return String(n)
  }
  const n = Math.floor(100000 + Math.random() * 900000)
  return String(n)
}

export function formatPinDisplay(pin: string): string {
  const digits = pin.replace(/\D/g, '').slice(0, 6)
  if (digits.length <= 3) return digits
  return `${digits.slice(0, 3)} ${digits.slice(3)}`
}

export function makeAnonymousAvatar(baseIndex: number, existingCount = 0): string {
  const safeIdx = Math.abs(Math.floor(baseIndex)) % ANIMAL_AVATARS.length
  const label = ANIMAL_AVATARS[safeIdx]
  return existingCount > 0 ? `${label} ${existingCount + 1}` : label
}

export function calculateRoundScore(params: {
  isCorrect: boolean
  accuracyFirst: boolean
  elapsedRatio: number
}): number {
  if (!params.isCorrect) return 0
  if (params.accuracyFirst) return 100
  const clamped = Math.max(0, Math.min(1, params.elapsedRatio))
  const speedBonus = Math.round((1 - clamped) * 50)
  return 100 + speedBonus
}

export interface HardestQuestionSummary {
  question: LiveQuizQuestion
  correctCount: number
  totalAnswers: number
  errorRatePercent: number
}

export function computeHardestQuestions(
  questions: LiveQuizQuestion[],
  roundStats: Array<{ choiceCounts: [number, number, number, number] }>,
  limit = 2
): HardestQuestionSummary[] {
  const rows: HardestQuestionSummary[] = questions.map((question, idx) => {
    const counts = roundStats[idx]?.choiceCounts ?? [0, 0, 0, 0]
    const total = counts[0] + counts[1] + counts[2] + counts[3]
    const correct = counts[question.correctIndex] || 0
    const errorRatePercent = total > 0 ? Math.round(((total - correct) / total) * 100) : 0
    return { question, correctCount: correct, totalAnswers: total, errorRatePercent }
  })
  return rows
    .filter(r => r.totalAnswers > 0)
    .sort((a, b) => b.errorRatePercent - a.errorRatePercent)
    .slice(0, limit)
}
