import type { GeneratedTask } from '@/types/tools'
export interface DeutschRenderOptions {
  useLineatur?: boolean
  silbenschriftAktiv?: boolean
}
export type ImagePosition =
  | 'header'
  | 'task1'
  | 'betweenTask1And2'
  | 'bottom'
  | 'hidden'
export interface ArbeitsblattPreviewProps {
  worksheetVersion?: number
  rawContent: string
  toolName?: string
  formValues?: Record<string, string>
  taskCounts?: Record<string, number>
  selectedTaskTypes?: string[]
  isGenerating?: boolean
  illustrationUrl?: string | null
  imageUrl?: string | null
  isGeneratingImage?: boolean
  onRegenerateIllustration?: () => void
  onToggleIllustrationPosition?: (pos: ImagePosition) => void
  onSwitchToMultiPage?: () => void
}
export interface ParsedWorksheetState {
  title: string
  tasks: GeneratedTask[]
  isFallback: boolean
  rawFallback: string
}
