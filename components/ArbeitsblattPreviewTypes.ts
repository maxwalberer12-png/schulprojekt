import type { GeneratedTask } from '@/types/tools'
import type { WorksheetIdentityFields } from './WorksheetStudentHeader'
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
  printAreaId?: string
  activeDocumentPage?: string
  onDocumentTitleChange?: (title: string) => void
  onTaskTextChange?: (id: number, field: 'title' | 'instruction', value: string) => void
  onInlineTextOverrideChange?: (key: string, value: string) => void
  customizationSource?: string
  onSelectDocumentPage?: (id: string, physicalIndex?: number) => void
  onDocumentLayout?: (pages: GeneratedTask[][], owners: string[], ready: boolean) => void
  onCopy?: () => void
  copied?: boolean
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
  identityFields?: WorksheetIdentityFields
  onIdentityFieldsChange?: (fields: WorksheetIdentityFields) => void
  onStudentHeaderChange?: (show: boolean) => void
  onNotenrasterChange?: (show: boolean) => void
}
export interface ParsedWorksheetState {
  documentPages?: string[]
  title: string
  tasks: GeneratedTask[]
  inlineTextOverrides?: Record<string, string>
  isFallback: boolean
  rawFallback: string
}
