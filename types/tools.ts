// Typen für das Tool-System des Schul-Assistenten

export type ToolCategory =
  | 'zeugnisse'
  | 'eltern'
  | 'unterricht'
  | 'differenzierung'
  | 'verwaltung'
  | 'foerderung'

export type ToolInputType =
  | 'text'       // Freitext-Eingabe
  | 'textarea'   // Mehrzeiliger Text
  | 'select'     // Dropdown-Auswahl
  | 'number'     // Zahl
  | 'checkbox'   // Boolean

export interface ToolInputField {
  id: string
  label: string
  type: ToolInputType
  placeholder?: string
  required: boolean
  options?: string[]          // Nur für type: 'select'
  min?: number                // Nur für type: 'number'
  max?: number
  rows?: number               // Nur für type: 'textarea'
  helperText?: string         // Hinweistext unter dem Feld
  piiSensitive?: boolean      // Wenn true → PII-Filter anwenden
}

export interface Tool {
  id: string
  name: string
  shortDescription: string    // Kachel-Beschreibung (max. 80 Zeichen)
  fullDescription: string     // Detailansicht
  category: ToolCategory
  icon: string                // Name des Lucide-Icons
  color: string               // Tailwind-Farbklasse (bg-xxx-100, text-xxx-700)
  badge?: string              // z.B. "Neu", "Beliebt"
  estimatedTime: string       // z.B. "ca. 2 Min."
  inputs: ToolInputField[]
  promptTemplate: string      // Template mit {{variablen}}
  outputLabel: string         // Label über dem Output-Feld
  tags: string[]              // Für Suche/Filter
  isPremium: false            // Immer false (Free-only Projekt)
}

export interface ToolCategoryMeta {
  id: ToolCategory
  label: string
  icon: string
  color: string
  description: string
}

export interface GeneratedTask {
  documentPageId?: string
  /** Original topic for same-grade mixed worksheets; quantities stay topic-local. */
  sourceTopicId?: string
  sourceTopicTitle?: string
  /** Keep the original row layout when a task continues on another page. */
  rowDensity?: number
  /** Independent preferred size for number walls and arithmetic houses. */
  graphicSize?: 'small' | 'normal' | 'large'
  /** Explicit arithmetic-house floor count; part of generation/cache identity. */
  houseFloors?: number
  /** Stable per-diagram identities, sliced with items across physical pages. */
  graphicStyleKeys?: string[]
  paginationGridCols?: number
  /** Shared word bank for continued English dialogue sections. */
  dialogueWordBank?: string[]
  /** Per-card Deutsch differentiation level (AB I / AB II / AB III). */
  deutschNiveau?: 'all' | 'AB I' | 'AB II' | 'AB III'
  id: number
  title: string
  type?: string
  instruction: string
  items: unknown[]
  workGridRows?: number[]
  workGridItemOffset?: number
  solutionItems?: unknown[]
}

export interface GeneratedWorksheet {
  documentPages?: string[]
  titel: string
  tasks: GeneratedTask[]
  inlineTextOverrides?: Record<string, string>
}

