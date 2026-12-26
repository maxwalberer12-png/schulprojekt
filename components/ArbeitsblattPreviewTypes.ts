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
  probearbeitGroup?: 'A' | 'B'
  onProbearbeitGroupChange?: (group: 'A' | 'B') => void
  onShareWorksheet?: () => void
  shareCopied?: boolean
  tripletTier?: 'basis' | 'regel' | 'profi' | null
  onTripletTierChange?: (tier: 'basis' | 'regel' | 'profi' | null) => void
  onBuildBatchPacket?: (kind: 'triplet' | 'probearbeit_ab', includeSolutions: boolean) => import('@/lib/batchPrintPacket').BatchPacketSpec | null
  onMoveTask?: (taskId: number | string, direction: 'up' | 'down') => void
  onRemoveTask?: (taskId: number | string) => void
  onRerollWorksheet?: () => void
  onOpenEvaluator?: () => void
  onOpenCorrection?: () => void
  onOpenLiveRoom?: () => void
  regionId?: 'BY' | 'BW' | 'NRW' | 'NI' | 'HE' | 'BE' | 'DE_ALL' | 'AT' | 'CH'
  inclusionMode?: 'none' | 'lrs' | 'large_print'
  showSelfCheckSmiley?: boolean
  parentFooterLang?: 'none' | 'de' | 'tr' | 'ar' | 'uk' | 'ru' | 'pl' | 'en'
  printFormat?: 'a4' | 'a5_half' | 'a6_cards'
  onPrintFormatChange?: (format: 'a4' | 'a5_half' | 'a6_cards') => void
  smartboardOpen?: boolean
  onSmartboardOpenChange?: (open: boolean) => void
  preferredFont?: 'standard' | 'andika' | 'nunito' | 'lexend' | 'atkinson'
  preferredColorMode?: 'color' | 'bw'
}
export interface ParsedWorksheetState {
  documentPages?: string[]
  title: string
  tasks: GeneratedTask[]
  inlineTextOverrides?: Record<string, string>
  isFallback: boolean
  rawFallback: string
}
