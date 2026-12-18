import type { MathTaskDemandLevel, MathTaskDemandPlans } from './mathTaskDemandPlan'

export type AssistantSubject = 'Mathematik' | 'Deutsch' | 'Sachunterricht (HSU)' | 'Englisch'
export type CardNiveauLevel = 'all' | 'AB I' | 'AB II' | 'AB III'

export interface WorksheetAssistantCurrentState {
  subject?: AssistantSubject
  grade: 1 | 2 | 3 | 4
  topicId?: string
  topicTitle?: string
  activeCardKeys: string[]
  demandPlans: MathTaskDemandPlans
  graphicStyle?: 'classic' | 'illustrated'
  rowDensity?: number
  documentTitle?: string
  showNotenraster?: boolean
  deutschCardLevels?: Record<string, CardNiveauLevel>
  taskCounts?: Record<string, number>
}

export interface WorksheetAssistantActionPlan {
  subject?: AssistantSubject
  grade?: 1 | 2 | 3 | 4
  topicId?: string
  topicTitle?: string
  /** Registry card keys or UI labels to activate (replaces selection if provided) */
  cardKeys?: string[]
  /** Per-card AB I / AB II / AB III demand plan (Mathe) */
  demandPlans?: Record<string, MathTaskDemandLevel[]>
  /** Per-card AB I / AB II / AB III differentiation level (Deutsch / Englisch) */
  cardLevels?: Record<string, CardNiveauLevel>
  /** Per-card task count (Deutsch / HSU / Englisch) */
  taskCounts?: Record<string, number>
  /** Optional Probearbeit / Lernzielkontrolle mode (points + Bavarian grade scale) */
  showNotenraster?: boolean
  /** Optional page extent ('1 Seite (Kompakt)' | '2 Seiten (Ausführlich)') */
  seitenumfang?: '1 Seite (Kompakt)' | '2 Seiten (Ausführlich)'
  /** Optional uniform row density 1..4 for active cards */
  rowDensity?: 1 | 2 | 3 | 4
  /** Optional worksheet graphic style */
  graphicStyle?: 'classic' | 'illustrated'
  /** Optional custom worksheet title */
  documentTitle?: string
  /** Optional inline text override for first task instruction */
  customInstruction?: string
}

export interface WorksheetAssistantRequest {
  message: string
  currentState: WorksheetAssistantCurrentState
  /** When true, prefers the direct LLM (local Qwen via Ollama or Mistral) over the rule-based fast planner */
  preferAi?: boolean
}

export interface WorksheetAssistantResponse {
  reply: string
  plan: WorksheetAssistantActionPlan
  source: 'local' | 'ollama' | 'mistral' | 'local-fallback'
  /** Optional model label when an LLM answered (e.g. "qwen2.5:7b") */
  model?: string
  /** True when the plan makes at least one actionable change */
  hasChanges: boolean
  /** True when the request was too ambiguous and the assistant asks a clarifying question */
  needsClarification?: boolean
}
