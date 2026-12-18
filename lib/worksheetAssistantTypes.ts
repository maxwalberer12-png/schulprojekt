import type { MathTaskDemandLevel, MathTaskDemandPlans } from './mathTaskDemandPlan'

export type AssistantSubject = 'Mathematik' | 'Deutsch' | 'Sachunterricht (HSU)' | 'Englisch'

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
}

export interface WorksheetAssistantResponse {
  reply: string
  plan: WorksheetAssistantActionPlan
  source: 'local' | 'mistral' | 'local-fallback'
  /** True when the plan makes at least one actionable change */
  hasChanges: boolean
}
