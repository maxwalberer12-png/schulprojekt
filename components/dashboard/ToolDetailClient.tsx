'use client'
import { requireWorksheetExportLogin } from '@/lib/worksheetExportAccess'
import { BasicTablesControls } from './BasicTablesControls'
import { isBasicTablesTopic, type BasicTablesSettings } from '@/lib/generators/mathe/basicTimesTables'
import { applyTaskRowDensity, taskDensityValue, rowDensityTypeKey } from '@/lib/taskRowDensity'
import { applyTaskGraphicSize, normalizeTaskGraphicSize, type TaskGraphicSize } from '@/lib/taskGraphicSize'
import { composeWorksheetDocument } from '@/lib/worksheetDocument'
import { buildWorksheetShareUrl, parseWorksheetShareCounts, type ProbearbeitGroup } from '@/lib/worksheetEnhancements'

import { useState, useRef, useMemo, useEffect, useCallback } from 'react'
import dynamic from 'next/dynamic'
import { WorksheetHistoryProvider, WorksheetHistoryControls, useWorksheetHistory, useWorksheetHistoryParticipant } from '../WorksheetHistory'
import { mathCard } from '@/lib/curriculum/mathe/mathTaskRegistry'
const UnifiedWorksheetArchive = dynamic(() => import('../UnifiedWorksheetArchive'), { ssr: false })
const ProbearbeitEvaluator = dynamic(() => import('../ProbearbeitEvaluator'), { ssr: false })
const MarkdownOutput = dynamic(() => import('./MarkdownOutput'), { ssr: false })
import { CLASS_DNA_UPDATED_EVENT, DEFAULT_CLASS_DNA, loadClassDna, type TeacherClassDna } from '@/lib/teacherProfile'
import { buildTripletFormPatch, type TripletTier } from '@/lib/differentiationTriplet'
import {
  buildProbearbeitAbBatchPacket,
  buildTripletBatchPacket,
  type BatchPacketSpec,
} from '@/lib/batchPrintPacket'
import type { WorksheetPrintFormat } from '@/lib/worksheetFormats'
import { computeWorksheetTotalPoints } from '@/lib/probearbeitScoring'
import {
  CORRECTION_TRANSFER_KEY,
  encodeCorrectionTransferPayload,
  extractCorrectionSpecFromWorksheet,
  type CorrectionSubject,
} from '@/lib/correctionAssistant'
import {
  LIVEROOM_TRANSFER_KEY,
  buildQuizFromWorksheet,
  type LiveQuizSubject,
} from '@/lib/liveRoom/worksheetToQuiz'
import { WorksheetAssistantPanel } from './WorksheetAssistantPanel'
import type { WorksheetAssistantActionPlan } from '@/lib/worksheetAssistantTypes'
import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import {
  ArrowLeft, Clock, Sparkles, FileText, Mail, BookOpen, Layers,
  TrendingUp, ClipboardList, ClipboardCheck, CalendarDays, Target,
  LayoutGrid, BookMarked, Search, FileSignature, Stamp, ChevronDown,
  Info, Wand2, Copy, Check, Square, RotateCcw, AlertCircle,
  Printer, Layout, Sliders, X
} from 'lucide-react'
import type { Tool, ToolInputField, GeneratedTask, GeneratedWorksheet } from '@/types/tools'
import { updateWorksheet } from '@/lib/worksheetUpdate'
import { mathTaskDemandLevel, readMathTaskDemandPlans, type MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'
import { generateMixedMathWorksheet, mathTopicIdentity, primeMathTopicCache, upsertMathTopicSelection, type MathTopicSelection, type MathTopicCache } from '@/lib/mathTopicWorksheet'
import { MATH_DEMAND_TASK_LABELS, MATH_DEMAND_OPTIONS, parseMathDemandMode } from '@/lib/curriculum/mathe/mathDemand'
import { getCategoryMeta } from '@/config/tools.config'
import { getMathTaskMaxCount } from '@/lib/mathTaskCountPolicy'
import { TaskTypeCards } from './TaskTypeCards'
import { SubjectTaskTypeCards } from './SubjectTaskTypeCards'
import { normalizeRechenhausFloors } from '@/lib/rechenhaeuser'
import { WorksheetGraphicStyleProvider, useWorksheetSheetGraphicStyle } from '@/components/WorksheetGraphicStyle'
import { TopicSelect } from './TopicSelect'

import { parseTaskTypeSelection } from '@/lib/taskTypeSelection'
import { getLocalLanguageTopics, generateLocalLanguageArbeitsblatt, resolveLocalLanguageSelection, LOCAL_TYPE_LABELS } from '@/lib/generators/englisch/localLanguageGenerator'
import { getHsuTopics, HSU_LABELS } from '@/lib/curriculum/sachunterricht/hsu'
import { generateHsuArbeitsblatt, resolveHsuTopic } from '@/lib/generators/sachunterricht/hsuGenerator'
import { resolveDeutschTaskSelection } from '@/lib/curriculum/deutsch/deutsch'
import { applyDeutschDifferentiation, readDeutschCardLevels } from '@/lib/deutschDifferentiation'
import { BlankWorksheet, GeneratorWorkspaceStyles } from '@/components/GeneratorWorkspace'
import ArbeitsblattPreview from '@/components/ArbeitsblattPreview'
import type { WorksheetIdentityFields } from '@/components/WorksheetStudentHeader'
import type { LehrplanEintrag } from '@/lib/curriculum/mathe/lehrplanplus_mathe'
import { MATHE_KEY_TO_LABEL, MATHE_LABEL_TO_KEY } from '@/lib/curriculum/mathe/mathTaskLabels'
import { MATH_UI_TOPICS } from '@/lib/curriculum/mathe/mathUiTopics'
import { mathTopicModule } from '@/lib/curriculum/mathe/mathTaskRegistry'
import { resolveMathTopicRoute } from '@/lib/curriculum/mathe/mathTopicRoutes'
import {
  generateUniversalMathArbeitsblatt,
  getTopicConfig,
  maxZahlenmauerRows,
  normalizeUniversalTaskType,
} from '@/lib/generators/mathe/universalMathGenerator'
import {
  LEHRPLAN_DEUTSCH_KLASSE_1,
  LEHRPLAN_DEUTSCH_KLASSE_2,
  LEHRPLAN_DEUTSCH_KLASSE_3,
  LEHRPLAN_DEUTSCH_KLASSE_4,
  findDeutschThema,
  DEUTSCH_KEY_TO_LABEL_MAP,
  DEUTSCH_TASK_TYPES_KLASSE_1,
  DEUTSCH_TASK_TYPES_KLASSE_2,
  DEUTSCH_TASK_TYPES_KLASSE_3,
  DEUTSCH_TASK_TYPES_KLASSE_4,
} from '@/lib/curriculum/deutsch/deutsch'

export {
  LEHRPLAN_DEUTSCH_KLASSE_1,
  LEHRPLAN_DEUTSCH_KLASSE_2,
  LEHRPLAN_DEUTSCH_KLASSE_3,
  LEHRPLAN_DEUTSCH_KLASSE_4,
  findDeutschThema,
  DEUTSCH_KEY_TO_LABEL_MAP,
  DEUTSCH_TASK_TYPES_KLASSE_1,
  DEUTSCH_TASK_TYPES_KLASSE_2,
  DEUTSCH_TASK_TYPES_KLASSE_3,
  DEUTSCH_TASK_TYPES_KLASSE_4,
  getMathTaskMaxCount,
  MATH_UI_TOPICS,
}
import { generateDeutschArbeitsblatt } from '@/lib/generators/deutsch/deutschGenerator1Klasse'
import { generateDeutsch2Arbeitsblatt } from '@/lib/generators/deutsch/deutschGenerator2Klasse'
import { generateDeutsch3Arbeitsblatt } from '@/lib/generators/deutsch/deutschGenerator3Klasse'
import { generateDeutsch4Arbeitsblatt } from '@/lib/generators/deutsch/deutschGenerator4Klasse'

export const GRADE_TASK_TYPES: Record<1 | 2 | 3 | 4, string[]> = {
  1: [
    'Kopfrechnen / Grundrechenarten',
    'Text-/Sachaufgaben (Rechengeschichten)',
    'Zahlenmauern',
    'Rechendreiecke',
    'Rechenhäuser',
    'Zwanzigerfeld / Punktefeld',
    'Schüttelboxen (Zahlzerlegung)',
    'Zehnerstopp (Rechnen in 2 Schritten)',
    'Tausch- & Umkehraufgaben',
    'Nachbarzahlen & Zahlenstrahl',
    'Größer/Kleiner/Gleich (< > =)',
    'Geld (Euro & Cent)',
    'Uhrzeiten (volle Stunden)',
    'Strichlisten & Häufigkeiten',
    'Geometrie & Formen',
    'Raumorientierung (Lagebeziehungen)',
  ],
  2: [
    'Kopfrechnen / Grundrechenarten',
    'Halbschriftliches Rechnen',
    'Malreihen & Division (Einmaleins)',
    'Kernaufgaben (1x, 2x, 5x, 10x)',
    'Quadratzahlen (1x1)',
    'Hundertertafel & Zahlenrätsel',
    'Geld mit Komma (€ & ct)',
    'Längen messen (cm & m)',
    'Geometrische Körper & Symmetrie',
    'Zahlenmauern',
    'Rechendreiecke',
    'Rechenhäuser',
    'Tausch- & Umkehraufgaben',
    'Nachbarzahlen & Zahlenstrahl',
    'Größer/Kleiner/Gleich (< > =)',
    'Text-/Sachaufgaben (Frage, Rechnung, Antwort)',
    'Uhrzeiten & Zeitspannen',
    'Tabellen & Diagramme',
  ],
  3: [
    'Stellenwerttafel (H | Z | E) & Zahlwörter',
    'Tausenderbuch & Hunderterplatten (Dienes)',
    'Nachbarzahlen (Vorgänger, Nachbarzehner, Nachbarhunderter)',
    'Zahlenstrahl bis 1.000',
    'Runden auf Zehner und Hunderter',
    'Größer/Kleiner/Gleich & Zahlen ordnen',
    'Halbschriftliche Addition & Subtraktion (ZR 1.000)',
    'Kopfrechnen mit Hundertern & Zehnern',
    'Zahlenmauern & Rechendreiecke (ZR 1.000)',
    'Schriftliche Addition (im Kästchenraster)',
    'Schriftliche Subtraktion (im Kästchenraster)',
    'Fehlende Ziffern in schriftlichen Aufgaben',
    'Überschlagsrechnung & Kontrolle',
    'Zehner-Einmaleins (z.B. 4 · 60, 240 : 6)',
    'Halbschriftliche Multiplikation (in Schritten)',
    'Halbschriftliche Division (mit und ohne Rest)',
    'Würfelnetze & Quadernetze erkennen',
    'Würfelgebäude & Baupläne (Wie viele Würfel?)',
    'Achsensymmetrie (am Gitternetz)',
    'Rechte Winkel & Parallele Linien',
    'Einheiten umrechnen (mm, cm, m, km)',
    'Kommaschreibweise bei Längen (z.B. 1,45 m)',
    'Rechnen mit Längen',
    'Gewichte umrechnen & bis 1 kg ergänzen (g, kg, t)',
    'Waagen ablesen & Gewichte vergleichen',
    'Hohlmaße umrechnen & Messbecher ablesen (ml, l)',
    'Zeitpunkt & Zeitdauer berechnen',
    'Zeiteinheiten umrechnen (s, min, h)',
    'Schriftliches Rechnen mit Geldbeträgen (€ mit Komma)',
    'Balken- & Säulendiagramme auswerten',
    'Wahrscheinlichkeit (sicher, möglich, unmöglich)',
    'Kombinatorik (Baumdiagramm / Möglichkeiten)',
    'Text-/Sachaufgaben',
  ],
  4: [
    'Kopfrechnen / Grundrechenarten',
    'Stellenwerttafel (M bis E)',
    'Schriftliche Addition & Subtraktion',
    'Schriftliche Multiplikation (im Kästchenraster)',
    'Schriftliche Division (im Kästchenraster)',
    'Runden & Stellenwerte',
    'Flächeninhalt & Umfang (Rechteck & Quadrat)',
    'Zahlenmauern',
    'Nachbarzahlen & Zahlenstrahl',
    'Größer/Kleiner/Gleich (< > =)',
    'Geld mit Komma (€ & ct)',
    'Einheiten umrechnen',
    'Gewichte & Hohlmaße (g, kg, t / l, ml)',
    'Text-/Sachaufgaben (Frage, Rechnung, Antwort)',
    'Geometrische Körper & Symmetrie',
    'Tabellen & Diagramme',
  ],
}

export { MATHE_KEY_TO_LABEL, MATHE_LABEL_TO_KEY } from '@/lib/curriculum/mathe/mathTaskLabels'

export function filterOrFallbackTaskTypes(
  selectedLabelsOrKeys: string[],
  aktivesThema: LehrplanEintrag | null | undefined,
  grade?: number
): string[] {
  const normGrade = (Math.min(Math.max(grade ?? aktivesThema?.klasse ?? 1, 1), 4) as 1 | 2 | 3 | 4)
  const topicTitle = aktivesThema?.titel || ''
  const topicConfig = getTopicConfig(normGrade, topicTitle)

  const allowedKeys =
    topicConfig.availableTaskTypes && topicConfig.availableTaskTypes.length > 0
      ? new Set(topicConfig.availableTaskTypes)
      : new Set((GRADE_TASK_TYPES[normGrade] || []).map((l) => MATHE_LABEL_TO_KEY[l] || l))

  const validSelection = selectedLabelsOrKeys
    .map((item) => {
      const key = MATHE_LABEL_TO_KEY[item] || item
      return allowedKeys.has(key) ? (MATHE_KEY_TO_LABEL[key] || item) : null
    })
    .filter((x): x is string => Boolean(x))

  if (validSelection.length > 0) {
    return validSelection
  }

  return topicConfig.defaultTaskTypes.map((k) => MATHE_KEY_TO_LABEL[k] || k)
}

const ICON_MAP: Record<string, React.ElementType> = {
  FileText, Mail, BookOpen, Layers, TrendingUp, ClipboardList,
  ClipboardCheck, CalendarDays, Target, LayoutGrid, BookMarked,
  Search, FileSignature, Stamp,
}

const CATEGORY_STYLES: Record<string, { headerBg: string; badge: string }> = {
  zeugnisse: { headerBg: 'from-violet-50 to-white', badge: 'bg-violet-100 text-violet-700' },
  eltern: { headerBg: 'from-blue-50 to-white', badge: 'bg-blue-100 text-blue-700' },
  unterricht: { headerBg: 'from-green-50 to-white', badge: 'bg-green-100 text-green-700' },
  differenzierung: { headerBg: 'from-orange-50 to-white', badge: 'bg-orange-100 text-orange-700' },
  foerderung: { headerBg: 'from-pink-50 to-white', badge: 'bg-pink-100 text-pink-700' },
  verwaltung: { headerBg: 'from-gray-50 to-white', badge: 'bg-gray-100 text-gray-700' },
}

export function normalizeSubjectKey(
  rawSubject?: string
): 'Mathematik' | 'Sachunterricht' | 'Deutsch' | 'Englisch' {
  const lower = (rawSubject || '').toLowerCase().trim()
  if (lower.includes('mathe') || lower.includes('rechnen')) return 'Mathematik'
  if (
    lower.includes('sach') ||
    lower.includes('hsu') ||
    lower.includes('heimat') ||
    lower.includes('natur')
  ) {
    return 'Sachunterricht'
  }
  if (lower.includes('engl')) return 'Englisch'
  return 'Deutsch'
}

export const SUBJECT_CONFIGS: Record<
  'Mathematik' | 'Sachunterricht' | 'Deutsch' | 'Englisch',
  {
    taskTypes: string[]
    defaultTaskTypes: string[]
    extraOptionLabel: string
    extraOptionKey: string
  }
> = {
  Mathematik: {
    taskTypes: [
      'Kopfrechnen / Grundrechenarten',
      'Text-/Sachaufgaben (Frage, Rechnung, Antwort)',
      'Zahlenmauern',
      'Größer/Kleiner/Gleich (< > =)',
      'Einheiten umrechnen',
      'Nachbarzahlen & Zahlenstrahl',
      'Tabellen & Diagramme',
      'Rechendreiecke',
      'Rechenhäuser',
      'Zwanzigerfeld / Punktefeld',
      'Tausch- & Umkehraufgaben',
      'Schüttelboxen (Zahlzerlegung)',
      'Zehnerstopp (Rechnen in 2 Schritten)',
      'Hundertertafel & Zahlenrätsel',
      'Halbschriftliches Rechnen',
      'Malreihen & Division (Einmaleins)',
      'Geld mit Komma (€ & ct)',
      'Längen messen (cm & m)',
      'Geometrische Körper & Symmetrie',
      'Geometrie & Formen',
    ],
    defaultTaskTypes: [
      'Kopfrechnen / Grundrechenarten',
      'Text-/Sachaufgaben (Frage, Rechnung, Antwort)',
      'Zahlenmauern',
    ],
    extraOptionLabel: 'Kariertes Rechenkästchen-Feld anzeigen',
    extraOptionKey: 'show_rechenkaestchen',
  },
  Sachunterricht: {
    taskTypes: Object.values(HSU_LABELS),
    defaultTaskTypes: [HSU_LABELS.hsu_zuordnung],
    extraOptionLabel: 'Wortspeicher-Box oben anzeigen',
    extraOptionKey: 'show_wortspeicher',
  },
  Deutsch: {
    taskTypes: [
      'Schüttelsätze',
      'Wortarten bestimmen',
      'Satzzeichen setzen',
      'Leseverständnis',
      'Freies Schreiben',
      'Lückentext',
    ],
    defaultTaskTypes: [
      'Schüttelsätze',
      'Wortarten bestimmen',
      'Satzzeichen setzen',
    ],
    extraOptionLabel: 'Wortspeicher-Box oben anzeigen',
    extraOptionKey: 'show_wortspeicher',
  },
  Englisch: {
    taskTypes: Object.values(LOCAL_TYPE_LABELS),
    defaultTaskTypes: [LOCAL_TYPE_LABELS.english_matching],
    extraOptionLabel: 'Wortspeicher-Box oben anzeigen',
    extraOptionKey: 'show_wortspeicher',
  },
}

export function getSubjectConfig(subject?: string) {
  const key = normalizeSubjectKey(subject)
  return SUBJECT_CONFIGS[key]
}

export function getRecommendedTaskTypesForTopic(
  fach?: string,
  thema?: string
): string[] | null {
  const normFach = normalizeSubjectKey(fach)
  const normThema = (thema || '').toLowerCase().trim()
  if (!normThema) return null

  if (normFach === 'Mathematik') {
    // 1. Division / Multiplikation / Einmaleins
    if (
      /divid|teil|geteilt|multipli|mal\b|einmaleins|1x1|malnehmen|produkt|quotient|faktor/i.test(
        normThema
      )
    ) {
      return [
        'Kopfrechnen / Grundrechenarten',
        'Text-/Sachaufgaben (Frage, Rechnung, Antwort)',
        'Größer/Kleiner/Gleich (< > =)',
      ]
    }
    // 2. Geometrie / Formen / Körper
    if (
      /geometrie|form|körper|würfel|quader|kugel|dreieck|rechteck|quadrat|symmetrie|spiegel/i.test(
        normThema
      )
    ) {
      return [
        'Geometrie & Formen',
        'Text-/Sachaufgaben (Frage, Rechnung, Antwort)',
      ]
    }
    // 3. Größen / Einheiten / Geld / Längen
    if (
      /einheit|größ|geld|euro|cent|ct|€|läng|meter|cm|km|gewicht|kilo|gramm|zeit|uhr/i.test(
        normThema
      )
    ) {
      if (/k1_|klasse 1|1\. klasse|bis 20\s*€|volle stunden/i.test(normThema)) {
        return [
          'Text-/Sachaufgaben (Frage, Rechnung, Antwort)',
          'Größer/Kleiner/Gleich (< > =)',
          'Kopfrechnen / Grundrechenarten',
        ]
      }
      return [
        'Einheiten umrechnen',
        'Text-/Sachaufgaben (Frage, Rechnung, Antwort)',
        'Größer/Kleiner/Gleich (< > =)',
      ]
    }
    // 4. Nachbarzahlen / Zahlenstrahl / Orientierung
    if (
      /nachbar|zahlenstrahl|orientier|stellenwert|vorgänger|nachfolger|zehner|hunderter/i.test(
        normThema
      )
    ) {
      return [
        'Nachbarzahlen & Zahlenstrahl',
        'Größer/Kleiner/Gleich (< > =)',
        'Kopfrechnen / Grundrechenarten',
      ]
    }
    // 5. Addition / Subtraktion / Zahlenmauern / Rechendreiecke / Rechenhäuser
    if (/addit|subtra|plus|minus|zahlenmauer|rechendreieck|rechenhaus|zerleg/i.test(normThema)) {
      return [
        'Kopfrechnen / Grundrechenarten',
        'Zahlenmauern',
        'Text-/Sachaufgaben (Frage, Rechnung, Antwort)',
      ]
    }
    // 6. Tabellen & Diagramme
    if (/tabelle|diagramm|daten|strichliste|säulendiagramm/i.test(normThema)) {
      return [
        'Tabellen & Diagramme',
        'Text-/Sachaufgaben (Frage, Rechnung, Antwort)',
      ]
    }
  }

  if (normFach === 'Deutsch') {
    if (/lese|text|verständnis|geschichte/i.test(normThema)) {
      return ['Leseverständnis', 'Lückentext']
    }
    if (/wortart|nomen|verb|adjektiv/i.test(normThema)) {
      return ['Wortarten bestimmen', 'Lückentext']
    }
    if (/satz|schüttelsatz|zeichen|punkt|komma/i.test(normThema)) {
      return ['Schüttelsätze', 'Satzzeichen setzen']
    }
  }

  return null
}

interface ToolDetailClientProps {
  tool: Tool
}

export default function ToolDetailClient({ tool }: ToolDetailClientProps) {
  return <WorksheetEditor tool={tool} />
}

export function WorksheetEditor({ tool }: ToolDetailClientProps) {
  return <WorksheetHistoryProvider><WorksheetGraphicStyleProvider><StyledWorksheetEditor tool={tool} /></WorksheetGraphicStyleProvider></WorksheetHistoryProvider>
}

function StyledWorksheetEditor({ tool }: ToolDetailClientProps) {
  const undoHistory = useWorksheetHistory()
  const fieldIdFor = (id: string) => id
  const isWorksheet = tool.id === 'aufgaben-differenziert' || tool.category === 'differenzierung'

  const [formValues, setFormValues] = useState<Record<string, string>>({
    fach: 'Mathematik',
    klasse: '1. Klasse',
    thema: MATH_UI_TOPICS.find(topic => topic.klasse === 1)!.titel,
    seitenumfang: '2 Seiten (Ausführlich)',
    diff_modus: 'Alle Niveaustufen auf einem Blatt (Stern-System)',
    math_demand_mode: 'mixed',
    anzahl_aufgaben: '3',
    show_wortspeicher: 'false',
    show_rechenkaestchen: 'false',
    show_loesung: 'false',
    show_notenraster: 'false',
    show_student_header: 'false',
    show_illustration: 'false',
    illustration_position: 'header',
    bild_motiv: '',
    bild_stil: 'vektor',
    aufgabentypen: '',
    silbenschrift_aktiv: 'false',
    use_lineatur: 'false',
    deutsch_niveau: 'all',

  })


  const [taskCounts, setTaskCounts] = useState<Record<string, number>>({})
  const [savedMathTopics, setSavedMathTopics] = useState<MathTopicSelection[]>([])
  const mixedMathCache = useRef<MathTopicCache>(new Map())
  const [output, setOutput] = useState<string>('')
  const [documentPageIds, setDocumentPageIds] = useState(['0'])
  const [activeDocumentPage, setActiveDocumentPage] = useState('0')
  const [documentTitle, setDocumentTitle] = useState<string>()
  const nextDocumentPage = useRef(1)
  const [physicalPageOwners, setPhysicalPageOwners] = useState(['0'])
  const [documentLayoutReady, setDocumentLayoutReady] = useState(true)
  const physicalLayout = useRef<{ pages: GeneratedTask[][]; owners: string[] }>({ pages: [], owners: ['0'] })
  const receiveDocumentLayout = useCallback((pages: GeneratedTask[][], owners: string[], ready: boolean) => {
    setDocumentLayoutReady(ready)
    if (!ready) return
    physicalLayout.current = { pages, owners }
    setPhysicalPageOwners(previous => JSON.stringify(previous) === JSON.stringify(owners) ? previous : owners)
  }, [])
  const switchingDocumentPage = useRef(false)
  const [worksheetVersion, setWorksheetVersion] = useState(0)
  const worksheetCache = useRef({ context: '', tasks: new Map<string, GeneratedTask>() })
  const [illustrationUrl, setIllustrationUrl] = useState<string | null>(null)
  const [isGeneratingImage, setIsGeneratingImage] = useState<boolean>(false)
  const [_illustrationError, setIllustrationError] = useState<string | null>(null)
  const illustrationRequestRef = useRef<AbortController | null>(null)
  const illustrationVersionRef = useRef(0)
  useEffect(() => {
    illustrationVersionRef.current++
    illustrationRequestRef.current?.abort()
    setIllustrationUrl(null)
    setIllustrationError(null)
    setIsGeneratingImage(false)
    return () => { illustrationRequestRef.current?.abort() }
  }, [formValues.fach, formValues.klasse, formValues.thema, formValues.bild_motiv, formValues.bild_stil])
  useEffect(() => {
    if (formValues.show_illustration === 'false') {
      illustrationVersionRef.current++
      illustrationRequestRef.current?.abort()
      setIsGeneratingImage(false)
      setIllustrationError(null)
    }
  }, [formValues.show_illustration])
  const [isGenerating, setIsGenerating] = useState<boolean>(false)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)
  const [copied, setCopied] = useState<boolean>(false)
  const [viewMode, setViewMode] = useState<'worksheet' | 'markdown'>(isWorksheet ? 'worksheet' : 'markdown')
  const abortControllerRef = useRef<AbortController | null>(null)

  // ── Entwickler-Modus & Schnellauswahl aller Aufgabentypen ─────────
  const isDev = process.env.NODE_ENV !== 'production'
  const [isDevAllTypesActive, setIsDevAllTypesActive] = useState<boolean>(false)

  useEffect(() => {
    if (typeof window !== 'undefined' && isDev) {
      ;(window as any).__setWorksheetOutput = (data: any) => {
        const obj = typeof data === 'string' ? JSON.parse(data) : data
        setOutput(JSON.stringify(obj, null, 2))
        setLastGeneratedChips([])
        setFormValues((prev) => ({
          ...prev,
          aufgabentypen: '',
          thema: obj.titel || prev.thema,
          seitenumfang: '2 Seiten (Ausführlich)',
        }))
        setHasGenerated(true)
      }

      ;(window as any).__generateAuditWorksheet = ({
        grade,
        fach,
        thema,
        taskTypes,
        taskCounts,
        pageMode,
        tasksPerLevel = 2,
        demandMode,
        wallRows,
      }: {
        grade: number
        fach: string
        thema: string
        taskTypes?: string[]
        taskCounts?: Record<string, number>
        pageMode?: string
        tasksPerLevel?: number
        demandMode?: string
        wallRows?: number
      }) => {
        ;(window as any).__isAuditMode = true
        const isDeutsch = /deutsch/i.test(fach || '')
        let generated: any = null

        if (isDeutsch) {
          if (grade === 1) {
            generated = generateDeutschArbeitsblatt({
              thema,
              selectedTaskTypes: taskTypes || [],
              taskCounts,
              cardLevels: deutschCardLevels,
            })
          } else if (grade === 2) {
            generated = generateDeutsch2Arbeitsblatt({
              thema,
              selectedTaskTypes: taskTypes || [],
              taskCounts,
              cardLevels: deutschCardLevels,
            })
          } else if (grade === 3) {
            generated = generateDeutsch3Arbeitsblatt({
              thema,
              selectedTaskTypes: taskTypes || [],
              taskCounts,
              cardLevels: deutschCardLevels,
            })
          } else {
            generated = generateDeutsch4Arbeitsblatt({
              thema,
              selectedTaskTypes: taskTypes || [],
              taskCounts,
              cardLevels: deutschCardLevels,
            })
          }
          generated = applyDeutschDifferentiation(generated, deutschCardLevels, DEUTSCH_KEY_TO_LABEL_MAP)
        } else {
          // Standard: Mathematik (LehrplanPLUS 1–4)
          const validGrade = (grade >= 1 && grade <= 4 ? grade : 1) as 1 | 2 | 3 | 4
          generated = generateUniversalMathArbeitsblatt({
            grade: validGrade,
            thema,
            demandMode: parseMathDemandMode(demandMode),
            selectedTaskTypes: taskTypes,
            tasksPerLevel,
            taskCounts,
            wallRows,
          })
        }

        if (generated) {
          ;(window as any).__setWorksheetOutput(generated)
          // Audit the requested class and complete data, not stale UI defaults.
          setTaskCounts(taskCounts || {})
          setFormValues(prev => ({
            ...prev,
            klasse: String(grade),
            fach,
            thema,
            anzahl_aufgaben: '',
            math_demand_mode: parseMathDemandMode(demandMode),
            seitenumfang: pageMode || '2 Seiten (Ausführlich)',
          }))
        }
        return generated
      }
    }
  }, [isDev])

  // ── LehrplanPLUS-Berechnung & strikte aktive Chips ───────────────
  const currentFach = formValues.fach || 'Mathematik'
  const isMath = normalizeSubjectKey(currentFach) === 'Mathematik'
  const isDeutsch = normalizeSubjectKey(currentFach) === 'Deutsch'
  const isHsu = normalizeSubjectKey(currentFach) === 'Sachunterricht'
  const isEnglish = normalizeSubjectKey(currentFach) === 'Englisch'
  const parsedGrade = parseInt((formValues.klasse || '1').match(/\d+/)?.[0] || '1', 10)
  const normGrade = Math.min(Math.max(parsedGrade, 1), 4) as 1 | 2 | 3 | 4
  const activeHsuTopic = isHsu ? resolveHsuTopic(normGrade, formValues.thema) : null
  const activeLocalLanguageTopic = getLocalLanguageTopics(normalizeSubjectKey(currentFach),normGrade).find(t=>t.label===formValues.thema||t.id===formValues.thema)
  const isLocalEnglishPuzzle = isEnglish || !!activeLocalLanguageTopic
  const isDeutschKlasse1 = isDeutsch && normGrade === 1
  const isDeutschKlasse2 = isDeutsch && normGrade === 2
  const isDeutschKlasse3 = isDeutsch && normGrade === 3
  const isDeutschKlasse4 = isDeutsch && normGrade === 4
  const activeDeutschThema = isDeutschKlasse1
    ? findDeutschThema(formValues.thema, 1) || LEHRPLAN_DEUTSCH_KLASSE_1[0]
    : isDeutschKlasse2
    ? findDeutschThema(formValues.thema, 2) || LEHRPLAN_DEUTSCH_KLASSE_2[0]
    : isDeutschKlasse3
    ? findDeutschThema(formValues.thema, 3) || LEHRPLAN_DEUTSCH_KLASSE_3[0]
    : isDeutschKlasse4
    ? findDeutschThema(formValues.thema, 4) || LEHRPLAN_DEUTSCH_KLASSE_4[0]
    : null

  const subjectCfg = getSubjectConfig(currentFach)
  const topicCfg = isMath ? getTopicConfig(normGrade, formValues.thema) : null
  const moduleId = topicCfg && resolveMathTopicRoute(normGrade, formValues.thema)?.id
  const demandCard = moduleId ? mathTopicModule(moduleId)?.cards.find(card =>
    card.blockLabel && topicCfg?.availableTaskTypes?.includes(card.type)) : undefined
  const demandTaskType = demandCard?.type ?? topicCfg?.availableTaskTypes?.find(type => MATH_DEMAND_TASK_LABELS[type])
  const demandBlockLabel = demandCard?.blockLabel ?? (demandTaskType ? MATH_DEMAND_TASK_LABELS[demandTaskType] : undefined)
  const topicChips = topicCfg?.availableTaskTypes && topicCfg.availableTaskTypes.length > 0
    ? topicCfg.availableTaskTypes.map((k) => MATHE_KEY_TO_LABEL[k] || k)
    : GRADE_TASK_TYPES[normGrade]

  const availableTaskTypes = useMemo(() => {
    if (isLocalEnglishPuzzle) return (activeLocalLanguageTopic?.types || []).map(k=>LOCAL_TYPE_LABELS[k])
    if (isHsu) return (activeHsuTopic?.types || []).map(k => HSU_LABELS[k])
    if (isDevAllTypesActive) {
      if (isDeutschKlasse1) {
        return DEUTSCH_TASK_TYPES_KLASSE_1.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k)
      }
      if (isDeutschKlasse2) {
        return DEUTSCH_TASK_TYPES_KLASSE_2.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k)
      }
      if (isDeutschKlasse3) {
        return DEUTSCH_TASK_TYPES_KLASSE_3.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k)
      }
      if (isDeutschKlasse4) {
        return DEUTSCH_TASK_TYPES_KLASSE_4.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k)
      }
      if (isMath) {
        return GRADE_TASK_TYPES[normGrade] || GRADE_TASK_TYPES[1]
      }
      return subjectCfg.taskTypes
    }
    return isMath
      ? topicChips
      : (isDeutschKlasse1 || isDeutschKlasse2 || isDeutschKlasse3 || isDeutschKlasse4) && activeDeutschThema
      ? activeDeutschThema.erlaubteAufgabentypen.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k)
      : subjectCfg.taskTypes
  }, [isLocalEnglishPuzzle, activeLocalLanguageTopic, isHsu, activeHsuTopic, isDevAllTypesActive, isDeutschKlasse1, isDeutschKlasse2, isDeutschKlasse3, isDeutschKlasse4, isMath, normGrade, topicChips, activeDeutschThema, subjectCfg.taskTypes])

  const allowedTaskTypesSet = useMemo(() => new Set(availableTaskTypes), [availableTaskTypes])

  const subjectActiveTypes = useMemo(() => {
    return parseTaskTypeSelection(formValues.aufgabentypen || '', allowedTaskTypesSet)
  }, [formValues.aufgabentypen, allowedTaskTypesSet])

  const houseFloors = normalizeRechenhausFloors(formValues.house_floors, getTopicConfig(normGrade, formValues.thema).maxNumber)
  const taskRowDensities: Record<string, number> = JSON.parse(formValues.task_row_densities || '{}')
  const taskGraphicSizes: Record<string, TaskGraphicSize> = JSON.parse(formValues.task_graphic_sizes || '{}')
  const changeTaskGraphicSize = (type: string, value: string) => {
    const key = rowDensityTypeKey(type), size = normalizeTaskGraphicSize(value)
    setFormValues(prev => ({ ...prev, task_graphic_sizes: JSON.stringify({ ...taskGraphicSizes, [key]: size }) }))
    setOutput(raw => { try { const doc = JSON.parse(raw); return JSON.stringify({ ...doc, tasks: doc.tasks.map((task: GeneratedTask) => (task.type === key && (!task.sourceTopicId || task.sourceTopicId === mathTopicIdentity(currentMathSelection).id)) ? applyTaskGraphicSize(task, size) : task) }) } catch { return raw } })
  }
  const changeTaskDensity = (type: string, value: string) => {
    const key = rowDensityTypeKey(type)
    const settings = { ...taskRowDensities }; if (value === 'auto') delete settings[key]; else settings[key] = Number(value)
    setFormValues(prev => ({ ...prev, task_row_densities: JSON.stringify(settings) }))
    setOutput(raw => { try { const doc = JSON.parse(raw); return JSON.stringify({ ...doc, tasks: doc.tasks.map((task: GeneratedTask) => (task.type === key && (!task.sourceTopicId || task.sourceTopicId === mathTopicIdentity(currentMathSelection).id)) ? applyTaskRowDensity(task, settings[key]) : task) }) } catch { return raw } })
  }
  const basicTables: BasicTablesSettings = JSON.parse(formValues.basic_tables || '{"rows":[],"factorMax":9,"order":"mixed"}')
  const taskDemandPlans = readMathTaskDemandPlans(formValues.task_demand_plans)
  const deutschCardLevels = readDeutschCardLevels(formValues.deutsch_card_levels)
  const changeTaskDemandPlan = (type: string, plan?: MathTaskDemandLevel[]) => {
    setFormValues(prev => {
      const next = readMathTaskDemandPlans(prev.task_demand_plans)
      if (plan) next[type] = plan
      else delete next[type]
      return { ...prev, task_demand_plans: JSON.stringify(next) }
    })
    if (plan) setTaskCounts(prev => ({ ...prev, [MATHE_KEY_TO_LABEL[type] || type]: plan.length }))
  }
  const basicTopic = isMath && isBasicTablesTopic(formValues.thema || '')
  const basicTopicHistory = useRef(new Map<string, MathTopicSelection>())
  const changeBasicTables = (next: Partial<BasicTablesSettings>) => setFormValues(prev => ({ ...prev, basic_tables: JSON.stringify({ ...basicTables, ...next }) }))
  const currentMathSelection: MathTopicSelection = {
    grade: normGrade, thema: formValues.thema, houseFloors, basicTables, selectedTaskTypes: [...subjectActiveTypes], taskCounts: { ...taskCounts }, taskRowDensities: { ...taskRowDensities }, taskGraphicSizes: { ...taskGraphicSizes },
    tasksPerLevel: Number.parseInt(formValues.anzahl_aufgaben || '3', 10), taskDemandPlans,
    demandMode: parseMathDemandMode(formValues.math_demand_mode), wallRows: Number(formValues.wall_rows || 3),
  }
  const mathTopicsForGeneration = isMath && savedMathTopics.length
    ? upsertMathTopicSelection(savedMathTopics, currentMathSelection) : []
  const activateMathTopic = (selection: MathTopicSelection) => {
    setTaskCounts(selection.taskCounts || {})
    setFormValues(prev => ({ ...prev, basic_tables: JSON.stringify(selection.basicTables || { rows: [], factorMax: 9, order: 'mixed' }), task_row_densities: JSON.stringify(selection.taskRowDensities || {}), task_graphic_sizes: JSON.stringify(selection.taskGraphicSizes || {}), thema: mathTopicIdentity(selection).title,
      aufgabentypen: (selection.selectedTaskTypes || []).map(type => MATHE_KEY_TO_LABEL[type] || type).join(', '),
      math_demand_mode: selection.demandMode || 'mixed', task_demand_plans: JSON.stringify(selection.taskDemandPlans || {}), wall_rows: String(selection.wallRows || 3), house_floors: String(selection.houseFloors ?? 'auto'),
    }))
  }
  const addMathTopic = () => {
    if (isGenerating || !subjectActiveTypes.length) return
    if (!savedMathTopics.length && output) {
      try { primeMathTopicCache(currentMathSelection, JSON.parse(output), mixedMathCache.current) } catch { /* New generation handles empty/non-structured output. */ }
    }
    setSavedMathTopics(upsertMathTopicSelection(savedMathTopics, currentMathSelection))
  }
  const removeMathTopic = (topicId: string) => {
    const remaining = mathTopicsForGeneration.filter(selection => mathTopicIdentity(selection).id !== topicId)
    if (!remaining.length) return
    if (mathTopicIdentity(currentMathSelection).id === topicId) activateMathTopic(remaining[0])
    setSavedMathTopics(remaining)
  }

  // ── Generierungs-Status (Kein Dauer-Rerendering von Zufallszahlen) ──
  const [identityFields, setIdentityFields] = useState<WorksheetIdentityFields>({
    name: { visible: false, text: '' }, klasse: { visible: false, text: '' }, datum: { visible: false, text: '' },
  })
  const [hasGenerated, setHasGenerated] = useState<boolean>(false)
  const [lastGeneratedChips, setLastGeneratedChips] = useState<string[] | null>(null)

  // Erkennt, ob der Nutzer seit der letzten Generierung Chips verändert hat
  const hasParamsChangedSinceLastGen = useMemo(() => {
    if (!hasGenerated || !lastGeneratedChips) return false
    if (isMath && worksheetCache.current.context && worksheetCache.current.context !== JSON.stringify([formValues.fach, formValues.klasse, formValues.thema, formValues.math_demand_mode, formValues.wall_rows, formValues.basic_tables])) return true
    if (lastGeneratedChips.length !== subjectActiveTypes.length) return true
    return lastGeneratedChips.some((chip, idx) => chip !== subjectActiveTypes[idx])
  }, [hasGenerated, lastGeneratedChips, subjectActiveTypes, isMath, formValues.fach, formValues.klasse, formValues.thema, formValues.math_demand_mode, formValues.wall_rows, formValues.basic_tables])

  const Icon = ICON_MAP[tool.icon] ?? FileText
  const catMeta = getCategoryMeta(tool.category)
  const styles = CATEGORY_STYLES[tool.category] ?? CATEGORY_STYLES.verwaltung

  const handleChange = (fieldId: string, value: string) => {
    if ((fieldId === 'fach' || fieldId === 'klasse') && formValues[fieldId] !== value) {
      setSavedMathTopics([])
      basicTopicHistory.current.clear()
      mixedMathCache.current.clear()
    }
    if (fieldId === 'fach' || fieldId === 'klasse' || fieldId === 'thema') {
      setIsDevAllTypesActive(false)
    }

    if (isWorksheet && ['fach','klasse','thema'].includes(fieldId)) {
      const subject = normalizeSubjectKey(fieldId==='fach'?value:formValues.fach)
      const parsed = Number.parseInt(fieldId==='klasse'?value:formValues.klasse||'1',10)||1
      const grade = subject==='Englisch'?Math.max(3,parsed):parsed
      const topics = getLocalLanguageTopics(subject,grade)
      const topic = fieldId==='thema'?topics.find(t=>t.id===value||t.label===value):subject==='Englisch'?topics[0]:fieldId==='klasse'&&activeLocalLanguageTopic?topics.find(t=>t.id===activeLocalLanguageTopic.id)||topics[0]:undefined
      if (topic) {
        const labels=topic.defaultTypes.map(k=>LOCAL_TYPE_LABELS[k])
        setOutput('');setHasGenerated(false);setLastGeneratedChips(null);setErrorMessage(null)
        illustrationRequestRef.current?.abort();illustrationVersionRef.current++;setIllustrationUrl(null);setIsGeneratingImage(false)
        setTaskCounts({})
        setFormValues(prev=>({...prev,[fieldId]:value,klasse:`${grade}. Klasse`,thema:topic.label,aufgabentypen:'',show_illustration:'false',show_rechenkaestchen:'false',show_wortspeicher:'false',use_lineatur:'false',silbenschrift_aktiv:'false'}))
        return
      }
    }
    // HSU changes share one grade/topic-safe local path; other subjects are untouched.
    if (isWorksheet && ['fach','klasse','thema'].includes(fieldId) && normalizeSubjectKey(fieldId==='fach'?value:formValues.fach)==='Sachunterricht') {
      const grade = Number.parseInt(fieldId==='klasse'?value:formValues.klasse || '1',10) || 1
      const topic = fieldId==='thema' ? resolveHsuTopic(grade,value) : resolveHsuTopic(grade)
      const labels = topic.types.map(k=>HSU_LABELS[k])
      setOutput('');setHasGenerated(false);setLastGeneratedChips(null);setErrorMessage(null)
      setTaskCounts({})
      setFormValues(prev=>({...prev,[fieldId]:value,thema:topic.label,aufgabentypen:'',show_illustration:'false',show_rechenkaestchen:'false',show_wortspeicher:'false'}))
      return
    }
    if (fieldId === 'fach' && isWorksheet) {
      setOutput('')
      setHasGenerated(false)
      setLastGeneratedChips(null)
      setErrorMessage(null)

      const subjectKey = normalizeSubjectKey(value)
      const isNewMath = subjectKey === 'Mathematik'
      const isNewDeutsch = subjectKey === 'Deutsch'
      const cfg = SUBJECT_CONFIGS[subjectKey]

      if (isNewMath) {
        const parsedGrade = parseInt((formValues.klasse || '1').match(/\d+/)?.[0] || '1', 10)
        const normGrade = (Math.min(Math.max(parsedGrade, 1), 4) as 1 | 2 | 3 | 4)
        const gradeEntries = MATH_UI_TOPICS.filter(e => e.klasse === normGrade)
        const defaultThema = gradeEntries[0]?.titel || 'Zahlenraum bis 10: Zahlzerlegung & Verliebte Zahlen'
        const topicCfg = getTopicConfig(normGrade, defaultThema)

        setTaskCounts({})

        setFormValues((prev) => ({
          ...prev,
          fach: value,
          thema: defaultThema,
          aufgabentypen: '',
          show_wortspeicher: 'false',
          show_rechenkaestchen: 'false',
        }))
        return
      }

      if (isNewDeutsch) {
        const parsedGrade = parseInt((formValues.klasse || '1').match(/\d+/)?.[0] || '1', 10)
        const normGrade = (Math.min(Math.max(parsedGrade, 1), 4) as 1 | 2 | 3 | 4)
        const deThemen = normGrade === 4 ? LEHRPLAN_DEUTSCH_KLASSE_4 : normGrade === 3 ? LEHRPLAN_DEUTSCH_KLASSE_3 : normGrade === 2 ? LEHRPLAN_DEUTSCH_KLASSE_2 : LEHRPLAN_DEUTSCH_KLASSE_1
        const defaultThema = deThemen[0].label

        setTaskCounts({})

        setFormValues((prev) => ({
          ...prev,
          fach: value,
          thema: defaultThema,
          aufgabentypen: '',
          silbenschrift_aktiv: 'false',
          use_lineatur: 'false',
          show_wortspeicher: 'false',
          show_rechenkaestchen: 'false',
        }))
        return
      }


      setTaskCounts({})

      setFormValues((prev) => ({
        ...prev,
        fach: value,
        thema: 'Leseverständnis & Wortarten',
        aufgabentypen: '',
        show_wortspeicher: 'false',
        show_rechenkaestchen: 'false',
      }))
      return
    }

    if (fieldId === 'klasse' && isWorksheet) {
      setOutput('')
      setHasGenerated(false)
      setLastGeneratedChips(null)
      setErrorMessage(null)

      const parsedGrade = parseInt(value.match(/\d+/)?.[0] || '1', 10)
      const normGrade = (Math.min(Math.max(parsedGrade, 1), 4) as 1 | 2 | 3 | 4)
      const isMath = normalizeSubjectKey(formValues.fach) === 'Mathematik'
      const isDeutsch = normalizeSubjectKey(formValues.fach) === 'Deutsch'

      if (isMath) {
        const gradeEntries = MATH_UI_TOPICS.filter(e => e.klasse === normGrade)
        const currentMatches = gradeEntries.some(e => e.titel === formValues.thema || e.id === formValues.thema)
        const newThema = currentMatches ? formValues.thema : (gradeEntries[0]?.titel || '')
        const topicCfg = getTopicConfig(normGrade, newThema)

        setTaskCounts({})

        setFormValues((prev) => ({
          ...prev,
          klasse: value,
          thema: newThema,
          basic_tables: JSON.stringify({ rows: [], factorMax: 9, order: 'mixed' }),
          house_floors: 'auto',
          aufgabentypen: '',
        }))
        return
      }

      if (isDeutsch) {
        const deThemen = normGrade === 4 ? LEHRPLAN_DEUTSCH_KLASSE_4 : normGrade === 3 ? LEHRPLAN_DEUTSCH_KLASSE_3 : normGrade === 2 ? LEHRPLAN_DEUTSCH_KLASSE_2 : LEHRPLAN_DEUTSCH_KLASSE_1
        const defaultThema = deThemen[0].label

        setTaskCounts({})

        setFormValues((prev) => ({
          ...prev,
          klasse: value,
          thema: defaultThema,
          aufgabentypen: '',
          silbenschrift_aktiv: 'false',
          use_lineatur: 'false',
        }))
        return
      }

      setFormValues((prev) => ({
        ...prev,
        klasse: value,
      }))
      return
    }

    if (fieldId === 'thema' && isWorksheet) {
      if (!(normalizeSubjectKey(formValues.fach) === 'Mathematik' && savedMathTopics.length)) {
        setOutput('')
        setHasGenerated(false)
        setLastGeneratedChips(null)
      }
      setErrorMessage(null)

      const isMath = normalizeSubjectKey(formValues.fach) === 'Mathematik'
      const isDeutsch = normalizeSubjectKey(formValues.fach) === 'Deutsch'
      const parsedGrade = parseInt((formValues.klasse || '1').match(/\d+/)?.[0] || '1', 10)
      const normGrade = (Math.min(Math.max(parsedGrade, 1), 4) as 1 | 2 | 3 | 4)

      if (isMath) {
        if (basicTopic) basicTopicHistory.current.set(activeDocumentPage + mathTopicIdentity(currentMathSelection).id, currentMathSelection)
        const remembered = isBasicTablesTopic(value) ? basicTopicHistory.current.get(activeDocumentPage + mathTopicIdentity({ ...currentMathSelection, thema: value }).id) : undefined
        if (!savedMathTopics.length && remembered) { activateMathTopic(remembered); return }
        if (savedMathTopics.length) {
          const targetId = mathTopicIdentity({ ...currentMathSelection, thema: value }).id
          const saved = savedMathTopics.find(selection => mathTopicIdentity(selection).id === targetId)
          setSavedMathTopics(upsertMathTopicSelection(savedMathTopics, currentMathSelection))
          if (saved || remembered) { activateMathTopic((saved || remembered)!); return }
        }
        const topicCfg = getTopicConfig(normGrade, value)

        setTaskCounts({})

        setFormValues((prev) => ({
          ...prev,
          thema: value,
          basic_tables: JSON.stringify({ rows: [], factorMax: 9, order: 'mixed' }),
          task_row_densities: '{}',
          task_graphic_sizes: '{}',
          task_demand_plans: '{}',
          house_floors: 'auto',
          aufgabentypen: '',
        }))
        return
      }

      if (isDeutsch && (normGrade === 1 || normGrade === 2 || normGrade === 3 || normGrade === 4)) {
        const fallbackThema = normGrade === 4 ? LEHRPLAN_DEUTSCH_KLASSE_4[0] : normGrade === 3 ? LEHRPLAN_DEUTSCH_KLASSE_3[0] : normGrade === 2 ? LEHRPLAN_DEUTSCH_KLASSE_2[0] : LEHRPLAN_DEUTSCH_KLASSE_1[0]
        const deThema = findDeutschThema(value, normGrade) || fallbackThema

        setTaskCounts({})

        setFormValues((prev) => ({
          ...prev,
          thema: value,
          aufgabentypen: '',
        }))
        return
      }

      setFormValues((prev) => ({
        ...prev,
        thema: value,
      }))
      return
    }

    if (fieldId === 'seitenumfang') {
      setFormValues((prev) => ({
        ...prev,
        seitenumfang: value,
      }))
      return
    }

    setFormValues((prev) => ({ ...prev, [fieldId]: value }))
  }

  // Umschalten von Aufgabentypen (Chips)
  const handleToggleTaskType = (type: string) => {
    const isMath = normalizeSubjectKey(formValues.fach) === 'Mathematik'
    const isDeutsch = normalizeSubjectKey(formValues.fach) === 'Deutsch'
    const parsedGrade = parseInt((formValues.klasse || '1').match(/\d+/)?.[0] || '1', 10)
    const normGrade = (Math.min(Math.max(parsedGrade, 1), 4) as 1 | 2 | 3 | 4)
    let allowedTypes: Set<string>

    if (isHsu || isLocalEnglishPuzzle) {
      allowedTypes = new Set(availableTaskTypes)
    } else if (isDevAllTypesActive) {
      if (isDeutsch && normGrade === 1) {
        allowedTypes = new Set(DEUTSCH_TASK_TYPES_KLASSE_1.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k))
      } else if (isDeutsch && normGrade === 2) {
        allowedTypes = new Set(DEUTSCH_TASK_TYPES_KLASSE_2.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k))
      } else if (isDeutsch && normGrade === 3) {
        allowedTypes = new Set(DEUTSCH_TASK_TYPES_KLASSE_3.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k))
      } else if (isDeutsch && normGrade === 4) {
        allowedTypes = new Set(DEUTSCH_TASK_TYPES_KLASSE_4.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k))
      } else if (isMath) {
        allowedTypes = new Set(GRADE_TASK_TYPES[normGrade] || GRADE_TASK_TYPES[1])
      } else {
        allowedTypes = new Set(getSubjectConfig(formValues.fach).taskTypes)
      }
    } else if (isMath) {
      const topicCfg = getTopicConfig(normGrade, formValues.thema)
      const topicChips = topicCfg.availableTaskTypes && topicCfg.availableTaskTypes.length > 0
        ? topicCfg.availableTaskTypes.map((k) => MATHE_KEY_TO_LABEL[k] || k)
        : GRADE_TASK_TYPES[normGrade]
      allowedTypes = new Set(topicChips)
    } else if (isDeutsch && (normGrade === 1 || normGrade === 2 || normGrade === 3 || normGrade === 4)) {
      const fallbackThema = normGrade === 4 ? LEHRPLAN_DEUTSCH_KLASSE_4[0] : normGrade === 3 ? LEHRPLAN_DEUTSCH_KLASSE_3[0] : normGrade === 2 ? LEHRPLAN_DEUTSCH_KLASSE_2[0] : LEHRPLAN_DEUTSCH_KLASSE_1[0]
      const deThema = findDeutschThema(formValues.thema, normGrade) || fallbackThema
      const deChips = deThema.erlaubteAufgabentypen.map(
        (k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k
      )
      allowedTypes = new Set(deChips)
    } else {
      const subjectCfg = getSubjectConfig(formValues.fach)
      allowedTypes = new Set(subjectCfg.taskTypes)
    }

    if (!allowedTypes.has(type)) return

    const currentList = parseTaskTypeSelection(formValues.aufgabentypen || '', allowedTypes)

    let newList: string[]
    if (currentList.includes(type)) {
      newList = currentList.filter((t) => t !== type)
      setTaskCounts((prev) => {
        const next = { ...prev }
        delete next[type]
        return next
      })
    } else {
      newList = [...currentList, type]
      // Beim Anwählen Standardwert setzen (3 Aufgaben):
      setTaskCounts((prev) => ({
        ...prev,
        [type]: prev[type] ?? (isLocalEnglishPuzzle
          ? (type === LOCAL_TYPE_LABELS.english_matching ? 3 : type === LOCAL_TYPE_LABELS.english_sentences || type === LOCAL_TYPE_LABELS.english_reading || type === LOCAL_TYPE_LABELS.english_dialogue || type === LOCAL_TYPE_LABELS.english_listening ? 4 : 1)
          : 3),
      }))
    }

    setFormValues((prev) => ({
      ...prev,
      aufgabentypen: newList.join(', '),
    }))
  }

  const taskCountMaximum = (type: string) => normalizeSubjectKey(formValues.fach) === 'Mathematik'
    ? getMathTaskMaxCount(Number.parseInt(formValues.klasse || '1', 10) || 1, MATHE_LABEL_TO_KEY[type] || normalizeUniversalTaskType(type), 'ui', formValues.thema)
    : 6

  const handleUpdateTaskCount = (type: string, delta: number) => {
    setTaskCounts((prev) => {
      const cur = prev[type] ?? 3
      const nextVal = Math.max(1, Math.min(cur + delta, taskCountMaximum(type)))
      return {
        ...prev,
        [type]: nextVal,
      }
    })
  }

  const isMathForValidation = normalizeSubjectKey(formValues.fach || 'Deutsch') === 'Mathematik'
  const isDeutschForValidation = normalizeSubjectKey(formValues.fach || 'Deutsch') === 'Deutsch'
  const parsedGradeForValidation = parseInt((formValues.klasse || '1').match(/\d+/)?.[0] || '1', 10)
  const normGradeForValidation = (Math.min(Math.max(parsedGradeForValidation, 1), 4) as 1 | 2 | 3 | 4)
  const topicCfgForValidation = isMathForValidation ? getTopicConfig(normGradeForValidation, formValues.thema) : null
  const topicChipsForValidation = topicCfgForValidation?.availableTaskTypes && topicCfgForValidation.availableTaskTypes.length > 0
    ? topicCfgForValidation.availableTaskTypes.map((k) => MATHE_KEY_TO_LABEL[k] || k)
    : GRADE_TASK_TYPES[normGradeForValidation]

  const deThemaForValidation = isDeutschForValidation && (normGradeForValidation === 1 || normGradeForValidation === 2 || normGradeForValidation === 3 || normGradeForValidation === 4)
    ? (findDeutschThema(formValues.thema, normGradeForValidation) || (normGradeForValidation === 4 ? LEHRPLAN_DEUTSCH_KLASSE_4[0] : normGradeForValidation === 3 ? LEHRPLAN_DEUTSCH_KLASSE_3[0] : normGradeForValidation === 2 ? LEHRPLAN_DEUTSCH_KLASSE_2[0] : LEHRPLAN_DEUTSCH_KLASSE_1[0]))
    : null

  const allowedTypesForValidation = isHsu ? new Set(availableTaskTypes) : isLocalEnglishPuzzle ? new Set(availableTaskTypes) : isDevAllTypesActive
    ? isDeutschForValidation && normGradeForValidation === 1
      ? new Set(DEUTSCH_TASK_TYPES_KLASSE_1.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k))
      : isDeutschForValidation && normGradeForValidation === 2
      ? new Set(DEUTSCH_TASK_TYPES_KLASSE_2.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k))
      : isDeutschForValidation && normGradeForValidation === 3
      ? new Set(DEUTSCH_TASK_TYPES_KLASSE_3.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k))
      : isDeutschForValidation && normGradeForValidation === 4
      ? new Set(DEUTSCH_TASK_TYPES_KLASSE_4.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k))
      : isMathForValidation
      ? new Set(GRADE_TASK_TYPES[normGradeForValidation] || GRADE_TASK_TYPES[1])
      : new Set(getSubjectConfig(formValues.fach || 'Deutsch').taskTypes)
    : isMathForValidation
    ? new Set(topicChipsForValidation)
    : deThemaForValidation
    ? new Set(deThemaForValidation.erlaubteAufgabentypen.map((k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k))
    : new Set(getSubjectConfig(formValues.fach || 'Deutsch').taskTypes)

  const currentSelectedTaskTypes = parseTaskTypeSelection(formValues.aufgabentypen || '', allowedTypesForValidation)

  const isFormValid = (() => {
    // 1. Jahrgangsstufe (klasse) ist ein striktes Pflichtfeld (1. bis 4. Klasse)
    const klasseVal = (formValues.klasse ?? '').trim()
    if (!klasseVal) return false

    // 2. Für Arbeitsblätter: Mindestens 1 Aufgabentyp muss aktiv sein
    if (isWorksheet && currentSelectedTaskTypes.length === 0) return false
    if (basicTopic && !basicTables.rows.length) return false

    // 3. Alle im Tool als required deklarierten Felder prüfen
    return tool.inputs
      .filter((f) => f.required)
      .every((f) => (formValues[f.id] ?? '').trim() !== '')
  })()

  // ── Illustration generieren (lokaler Bilddienst) ──────
  const generateIllustration = async (customThema?: string, customPosition?: string) => {
    if (!isWorksheet) return
    illustrationRequestRef.current?.abort()
    const controller = new AbortController()
    illustrationRequestRef.current = controller
    const version = ++illustrationVersionRef.current
    const thema =
      customThema || formValues.thema || formValues.titel || formValues.fach || 'Grundschulunterricht'
    setIsGeneratingImage(true)
    setIllustrationError(null)
    setIllustrationUrl(null)
    try {
      const res = await fetch('/api/generate-image', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          thema,
          fach: formValues.fach,
          position: customPosition || formValues.illustration_position || 'header',
          motiv: formValues.bild_motiv || '',
          stil: formValues.bild_stil || 'vektor',
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.error || 'Das Bild konnte nicht erstellt werden. Bitte versuche es erneut.')
      }
      if (typeof data.imageUrl !== 'string' || !data.imageUrl.startsWith('data:image/')) {
        throw new Error('Der Bilddienst hat kein gültiges Bild zurückgegeben.')
      }
      if (version === illustrationVersionRef.current && !controller.signal.aborted) {
        setIllustrationUrl(data.imageUrl)
      }
    } catch (err) {
      if (version === illustrationVersionRef.current && !controller.signal.aborted) {
        setIllustrationError(err instanceof Error ? err.message : 'Das Bild konnte nicht geladen werden.')
      }
    } finally {
      if (version === illustrationVersionRef.current) setIsGeneratingImage(false)
    }
  }

  // ── Entwickler-Schnellansicht ("Master-Preview" Button im Dev-Mode) ──
  const handleDevLoadAllTaskTypes = () => {
    if (!isWorksheet) return

    setErrorMessage(null)
    setIsGenerating(false)
    setIsDevAllTypesActive(true)

    if (isDeutsch && normGrade === 1) {
      const allLabels = DEUTSCH_TASK_TYPES_KLASSE_1.map(
        (k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k
      )
      const counts: Record<string, number> = {}
      allLabels.forEach((lbl) => {
        counts[lbl] = 2
      })
      setTaskCounts(counts)
      setFormValues((prev) => ({
        ...prev,
        seitenumfang: '2 Seiten (Ausführlich)',
        aufgabentypen: allLabels.join(', '),
      }))
      setLastGeneratedChips(allLabels)

      // Sofort komplett durchgenerieren
      const generated = generateDeutschArbeitsblatt({
        thema: formValues.thema || LEHRPLAN_DEUTSCH_KLASSE_1[0].label,
        selectedTaskTypes: allLabels,
        taskCounts: counts,
      })
      setOutput(JSON.stringify(generated, null, 2))
      setHasGenerated(true)
      return
    }

    if (isDeutsch && normGrade === 2) {
      const allLabels = DEUTSCH_TASK_TYPES_KLASSE_2.map(
        (k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k
      )
      const counts: Record<string, number> = {}
      allLabels.forEach((lbl) => {
        counts[lbl] = 2
      })
      setTaskCounts(counts)
      setFormValues((prev) => ({
        ...prev,
        seitenumfang: '2 Seiten (Ausführlich)',
        aufgabentypen: allLabels.join(', '),
      }))
      setLastGeneratedChips(allLabels)

      // Sofort komplett durchgenerieren
      const generated = generateDeutsch2Arbeitsblatt({
        thema: formValues.thema || LEHRPLAN_DEUTSCH_KLASSE_2[0].label,
        selectedTaskTypes: allLabels,
        taskCounts: counts,
      })
      setOutput(JSON.stringify(generated, null, 2))
      setHasGenerated(true)
      return
    }

    if (isDeutsch && normGrade === 3) {
      const allLabels = DEUTSCH_TASK_TYPES_KLASSE_3.map(
        (k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k
      )
      const counts: Record<string, number> = {}
      allLabels.forEach((lbl) => {
        counts[lbl] = lbl.includes('Lesetext') ? 1 : 2
      })
      setTaskCounts(counts)
      setFormValues((prev) => ({
        ...prev,
        seitenumfang: '2 Seiten (Ausführlich)',
        aufgabentypen: allLabels.join(', '),
      }))
      setLastGeneratedChips(allLabels)

      // Sofort komplett durchgenerieren
      const generated = generateDeutsch3Arbeitsblatt({
        thema: formValues.thema || LEHRPLAN_DEUTSCH_KLASSE_3[0].label,
        selectedTaskTypes: allLabels,
        taskCounts: counts,
      })
      setOutput(JSON.stringify(generated, null, 2))
      setHasGenerated(true)
      return
    }

    if (isDeutsch && normGrade === 4) {
      const allLabels = DEUTSCH_TASK_TYPES_KLASSE_4.map(
        (k) => DEUTSCH_KEY_TO_LABEL_MAP[k] || k
      )
      const counts: Record<string, number> = {}
      allLabels.forEach((lbl) => {
        counts[lbl] = lbl.includes('Lesetext') ? 1 : 2
      })
      setTaskCounts(counts)
      setFormValues((prev) => ({
        ...prev,
        seitenumfang: '2 Seiten (Ausführlich)',
        aufgabentypen: allLabels.join(', '),
      }))
      setLastGeneratedChips(allLabels)

      // Sofort komplett durchgenerieren
      const generated = generateDeutsch4Arbeitsblatt({
        thema: formValues.thema || LEHRPLAN_DEUTSCH_KLASSE_4[0].label,
        selectedTaskTypes: allLabels,
        taskCounts: counts,
      })
      setOutput(JSON.stringify(generated, null, 2))
      setHasGenerated(true)
      return
    }

    if (isMath) {
      const allLabels = GRADE_TASK_TYPES[normGrade] || GRADE_TASK_TYPES[1]
      const counts: Record<string, number> = {}
      allLabels.forEach((lbl) => {
        counts[lbl] = 2
      })
      setTaskCounts(counts)
      setFormValues((prev) => ({
        ...prev,
        seitenumfang: '2 Seiten (Ausführlich)',
        aufgabentypen: allLabels.join(', '),
      }))
      setLastGeneratedChips(allLabels)

      // Sofort komplett durchgenerieren mit neutralem Titel für die Prüfübersicht
      const devTitle = normGrade === 1
        ? 'Mathe Klasse 1 – Prüfübersicht der Aufgabentypen'
        : `Mathe Klasse ${normGrade} – Prüfübersicht der Aufgabentypen`
      const generated = generateUniversalMathArbeitsblatt({
        grade: normGrade,
        thema: formValues.thema,
        selectedTaskTypes: allLabels,
        tasksPerLevel: 2,
        taskCounts: counts,
      })
      generated.titel = devTitle
      setOutput(JSON.stringify(generated, null, 2))
      setHasGenerated(true)
      return
    }

    const allLabels = subjectCfg.taskTypes
    const counts: Record<string, number> = {}
    allLabels.forEach((lbl) => {
      counts[lbl] = 2
    })
    setTaskCounts(counts)
    setFormValues((prev) => ({
      ...prev,
      seitenumfang: '2 Seiten (Ausführlich)',
      aufgabentypen: allLabels.join(', '),
    }))
  }

  // ── Generierung (Strikter Button-Trigger) ─────────────────────────
  const handleGenerate = async (restart = false, live = false) => {
    if (live && !(isWorksheet && (isMath || isDeutsch || isHsu || isLocalEnglishPuzzle))) return
    // The active topic is only an editing context; an empty new topic must
    // not invalidate the other topics already present in the document.
    const readyMathTopics = isMath && savedMathTopics.length
      ? mathTopicsForGeneration.filter(selection => selection.selectedTaskTypes?.length && (!isBasicTablesTopic(selection.thema) || selection.basicTables?.rows.length))
      : []
    const canPublishMixedTopics = live && readyMathTopics.length > 0
    if (live && !isFormValid && !canPublishMixedTopics) { setOutput(''); setHasGenerated(false); return }
    if ((!isFormValid && !canPublishMixedTopics) || isGenerating) return


    const context = JSON.stringify([formValues.fach, formValues.klasse, formValues.thema, formValues.math_demand_mode, formValues.wall_rows, formValues.basic_tables])
    if (restart || worksheetCache.current.context !== context) {
      worksheetCache.current = { context, tasks: new Map() }
    }
    if (restart) setWorksheetVersion(value => value + 1)
    const publishWorksheet = (generated: GeneratedWorksheet) => {
      setOutput(JSON.stringify({ ...generated, tasks: updateWorksheet(generated, worksheetCache.current.tasks).tasks.map(task => applyTaskGraphicSize(applyTaskRowDensity(task, taskDensityValue(taskRowDensities, task.type || '')), taskGraphicSizes[rowDensityTypeKey(task.type || '')])) }, null, 2))
    }

    setErrorMessage(null)
    setIsGenerating(true)

    const finalSelectedTaskTypes = [...subjectActiveTypes]
    setLastGeneratedChips(finalSelectedTaskTypes)

    if (isLocalEnglishPuzzle && isWorksheet) {
      try {
        let generated = generateLocalLanguageArbeitsblatt({subject:normalizeSubjectKey(currentFach),grade:normGrade,thema:formValues.thema,selectedTaskTypes:finalSelectedTaskTypes,taskCounts,seed:worksheetVersion+(restart?1:0)})
        if (isEnglish) generated = applyDeutschDifferentiation(generated, deutschCardLevels, LOCAL_TYPE_LABELS)
        publishWorksheet(generated)
        setHasGenerated(true)
      } catch(error) { setOutput('');setHasGenerated(false);setErrorMessage(error instanceof Error?error.message:'Lokales Rätsel konnte nicht erstellt werden.') }
      finally { setIsGenerating(false) }
      return
    }
    // TASK-040: local structured HSU generation, before image or server calls.
    if (isHsu && isWorksheet) {
      try {
        const generated = generateHsuArbeitsblatt({grade:normGrade,thema:formValues.thema,selectedTaskTypes:finalSelectedTaskTypes,taskCounts,seed:worksheetVersion+(restart?1:0)})
        publishWorksheet(generated)
        setHasGenerated(true)
      } catch (error) {
        setErrorMessage(error instanceof Error?error.message:'HSU-Aufgaben konnten nicht erstellt werden.')
      } finally { setIsGenerating(false) }
      return
    }
    // Parallel die passende Schulbuch-Illustration generieren
    if (!live && isWorksheet && formValues.show_illustration !== 'false' && (!output || restart || !illustrationUrl)) {
      generateIllustration()
    }

    // 1. Für Mathematik-Arbeitsblätter: Sofortige deterministische Generierung ohne Latenz
    if (isMath && isWorksheet) {
      if (savedMathTopics.length) {
        try {
          const generated = generateMixedMathWorksheet(readyMathTopics, mixedMathCache.current, restart)
          setOutput(JSON.stringify(generated, null, 2))
          setHasGenerated(true)
        } catch (error) {
          setErrorMessage(error instanceof Error ? error.message : 'Themen konnten nicht zusammengestellt werden.')
        } finally { setIsGenerating(false) }
        return
      }
      const curTasksPerLevel = parseInt((formValues.anzahl_aufgaben || '3').match(/\d+/)?.[0] || '3', 10)
      const generated = generateUniversalMathArbeitsblatt({
        grade: normGrade,
        thema: formValues.thema,
        selectedTaskTypes: finalSelectedTaskTypes,
        tasksPerLevel: curTasksPerLevel,
        taskCounts,
        basicTables,
        wallRows: Number(formValues.wall_rows || 3),
        houseFloors,
        demandMode: parseMathDemandMode(formValues.math_demand_mode),
        taskDemandPlans,
      })
      publishWorksheet(generated)
      setIsGenerating(false)
      setHasGenerated(true)
      return
    }

    // 1b. Für Deutsch-Arbeitsblätter (1. Klasse): Sofortige deterministische Generierung ohne Latenz
    const deutschSelection = resolveDeutschTaskSelection(finalSelectedTaskTypes, taskCounts)
    if (isDeutsch && isWorksheet && normGrade === 1) {
      const k1Levels: Record<string, string> = { ...deutschCardLevels }
      for (const [k, label] of Object.entries(DEUTSCH_KEY_TO_LABEL_MAP)) {
        if (deutschCardLevels[label]) k1Levels[k] = deutschCardLevels[label]
      }
      const generated = applyDeutschDifferentiation(generateDeutschArbeitsblatt({
        thema: formValues.thema || LEHRPLAN_DEUTSCH_KLASSE_1[0].label,
        ...deutschSelection,
        cardLevels: k1Levels,
      }), deutschCardLevels, DEUTSCH_KEY_TO_LABEL_MAP)
      publishWorksheet(generated)
      setIsGenerating(false)
      setHasGenerated(true)
      return
    }

    // 1b-2. Für Deutsch-Arbeitsblätter (2. Klasse): Sofortige deterministische Generierung ohne Latenz
    if (isDeutsch && isWorksheet && normGrade === 2) {
      const generated = applyDeutschDifferentiation(generateDeutsch2Arbeitsblatt({
        thema: formValues.thema || LEHRPLAN_DEUTSCH_KLASSE_2[0].label,
        ...deutschSelection,
        cardLevels: deutschCardLevels,
      }), deutschCardLevels, DEUTSCH_KEY_TO_LABEL_MAP)
      publishWorksheet(generated)
      setIsGenerating(false)
      setHasGenerated(true)
      return
    }

    // 1c. Für Deutsch-Arbeitsblätter (3. Klasse): Sofortige deterministische Generierung ohne Latenz
    if (isDeutsch && isWorksheet && normGrade === 3) {
      const generated = applyDeutschDifferentiation(generateDeutsch3Arbeitsblatt({
        thema: formValues.thema || LEHRPLAN_DEUTSCH_KLASSE_3[0].label,
        ...deutschSelection,
        cardLevels: deutschCardLevels,
      }), deutschCardLevels, DEUTSCH_KEY_TO_LABEL_MAP)
      publishWorksheet(generated)
      setIsGenerating(false)
      setHasGenerated(true)
      return
    }

    // 1d. Für Deutsch-Arbeitsblätter (4. Klasse): Sofortige deterministische Generierung ohne Latenz
    if (isDeutsch && isWorksheet && normGrade === 4) {
      const generated = applyDeutschDifferentiation(generateDeutsch4Arbeitsblatt({
        thema: formValues.thema || LEHRPLAN_DEUTSCH_KLASSE_4[0].label,
        ...deutschSelection,
        cardLevels: deutschCardLevels,
      }), deutschCardLevels, DEUTSCH_KEY_TO_LABEL_MAP)
      publishWorksheet(generated)
      setIsGenerating(false)
      setHasGenerated(true)
      return
    }

    // 2. Für andere Tools: Server-Streaming-Generierung
    setHasGenerated(true)
    setOutput('')

    const effectiveFields: Record<string, string> = {
      ...formValues,
      aufgabentypen: finalSelectedTaskTypes.join(', '),
    }

    const abortController = new AbortController()
    abortControllerRef.current = abortController

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toolId: tool.id,
          fach: formValues.fach,
          klasse: formValues.klasse,
          thema: formValues.thema,
          seitenumfang: formValues.seitenumfang,
          diff_modus: formValues.diff_modus,
          anzahl_aufgaben: formValues.anzahl_aufgaben || '3',
          tasksPerLevel: parseInt((formValues.anzahl_aufgaben || '3').match(/\d+/)?.[0] || '3', 10),
          taskCounts,
          aufgabentypen: finalSelectedTaskTypes.join(', '),
          selectedTaskTypes: finalSelectedTaskTypes,
          fields: {
            ...effectiveFields,
            anzahl_aufgaben: formValues.anzahl_aufgaben || '3',
            tasksPerLevel: String(parseInt((formValues.anzahl_aufgaben || '3').match(/\d+/)?.[0] || '3', 10)),
            taskCounts: JSON.stringify(taskCounts),
            aufgabentypen: finalSelectedTaskTypes.join(', '),
          },
        }),
        signal: abortController.signal,
      })

      if (!res.ok) {
        let errText = 'Generierung fehlgeschlagen.'
        try {
          const json = await res.json()
          if (json.error) errText = json.error
        } catch {
          // Fallback to generic message
        }
        throw new Error(errText)
      }

      if (!res.body) {
        throw new Error('Kein Datenstrom vom Server empfangen.')
      }

      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let accumulated = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        const chunk = decoder.decode(value, { stream: true })
        accumulated += chunk
        setOutput(accumulated)
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        return
      }
      const message = err instanceof Error ? err.message : 'Unerwarteter Fehler'
      setErrorMessage(message)
    } finally {
      setIsGenerating(false)
      abortControllerRef.current = null
    }
  }

  // ── Generierung abbrechen ─────────────────────────────────────────
  const handleCancel = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
      setIsGenerating(false)
    }
  }

  // ── In die Zwischenablage kopieren ────────────────────────────────
  const { show_student_header: _identityOption, task_row_densities: _rowDensity, task_graphic_sizes: _graphicSize, ...generationFormValues } = formValues
  const liveSettings = JSON.stringify([generationFormValues, taskCounts, subjectActiveTypes, savedMathTopics.map(({ taskRowDensities: _density, taskGraphicSizes: _size, ...selection }) => selection)])
  const previousLiveSettings = useRef(liveSettings)
  const liveGenerateRef = useRef(handleGenerate)
  liveGenerateRef.current = handleGenerate
  useEffect(() => {
    if (undoHistory?.history.restoring || switchingDocumentPage.current) { switchingDocumentPage.current = false; previousLiveSettings.current = liveSettings; return }
    if (previousLiveSettings.current === liveSettings) return
    previousLiveSettings.current = liveSettings
    if (!isWorksheet) return
    const timer = setTimeout(() => void liveGenerateRef.current(false, true), 220)
    return () => clearTimeout(timer)
  }, [liveSettings, isWorksheet, activeDocumentPage])

  type PageDraft = {
    raw: string; form: Record<string, string>; counts: Record<string, number>;
    topics: MathTopicSelection[]; mixedCache: MathTopicCache;
    cache: typeof worksheetCache.current; version: number; chips: typeof lastGeneratedChips;
  }
  const pageDrafts = useRef<Record<string, PageDraft>>({})
  useWorksheetHistoryParticipant('document', {
    formValues, taskCounts, savedMathTopics, output, documentPageIds, activeDocumentPage,
    documentTitle, worksheetVersion, identityFields, hasGenerated, lastGeneratedChips,
    drafts: pageDrafts.current, mixedCache: mixedMathCache.current, cache: worksheetCache.current,
    basicHistory: basicTopicHistory.current, nextPage: nextDocumentPage.current,
  }, saved => {
    abortControllerRef.current?.abort()
    illustrationRequestRef.current?.abort()
    setIsGenerating(false); setIsGeneratingImage(false); setErrorMessage(null)
    switchingDocumentPage.current = false
    pageDrafts.current = saved.drafts
    mixedMathCache.current = saved.mixedCache
    worksheetCache.current = saved.cache
    basicTopicHistory.current = saved.basicHistory
    nextDocumentPage.current = saved.nextPage
    setFormValues(saved.formValues); setTaskCounts(saved.taskCounts)
    setSavedMathTopics(saved.savedMathTopics); setOutput(saved.output)
    setDocumentPageIds(saved.documentPageIds); setActiveDocumentPage(saved.activeDocumentPage)
    setDocumentTitle(saved.documentTitle); setWorksheetVersion(saved.worksheetVersion)
    setIdentityFields(saved.identityFields); setHasGenerated(saved.hasGenerated)
    setLastGeneratedChips(saved.lastGeneratedChips)
  }, isWorksheet)

  const saveCurrentPage = () => {
    pageDrafts.current[activeDocumentPage] = { raw: output, form: formValues, counts: taskCounts,
      topics: isMath && savedMathTopics.length ? mathTopicsForGeneration : savedMathTopics, mixedCache: mixedMathCache.current, cache: worksheetCache.current,
      version: worksheetVersion, chips: lastGeneratedChips }
  }
  const loadDocumentPage = (id: string, draft = pageDrafts.current[id]) => {
    switchingDocumentPage.current = true
    setActiveDocumentPage(id)
    // Display/document options are shared by the whole document, not page-local.
    const shared = Object.fromEntries(Object.entries(formValues).filter(([key]) => key.startsWith('show_') || ['use_lineatur', 'silbenschrift_aktiv', 'seitenumfang'].includes(key)))
    setFormValues(draft ? { ...draft.form, ...shared } : formValues)
    setTaskCounts(draft?.counts || taskCounts)
    setSavedMathTopics(draft?.topics || [])
    mixedMathCache.current = draft?.mixedCache || new Map()
    worksheetCache.current = draft?.cache || { context: '', tasks: new Map() }
    setWorksheetVersion(draft?.version || 0)
    setLastGeneratedChips(draft?.chips || null)
    setOutput(draft?.raw || '')
    setHasGenerated(true)
    setErrorMessage(null)
  }
  // Freeze automatic continuation pages only when the teacher explicitly selects,
  // adds or removes a page. No background rerolls and no second editor instance.
  const materializePhysicalPages = () => {
    saveCurrentPage()
    const layout = physicalLayout.current
    const ownerCounts = new Map(layout.owners.map(id => [id, layout.owners.filter(owner => owner === id).length]))
    if (!layout.pages.length || !documentPageIds.every(id => ownerCounts.has(id)) || !Array.from(ownerCounts.values()).some(count => count > 1)) {
      return { ids: documentPageIds, owners: documentPageIds }
    }
    const ids: string[] = []
    const originals = { ...pageDrafts.current }
    const seen = new Set<string>()
    layout.pages.forEach((pageTasks, index) => {
      const owner = layout.owners[index]
      const id = seen.has(owner) ? String(nextDocumentPage.current++) : owner
      seen.add(owner); ids.push(id)
      if (ownerCounts.get(owner) === 1) return
      const original = originals[owner]
      if (!original) return
      const tasks = pageTasks.map((task, taskIndex) => {
        const { documentPageId: _owner, ...rest } = task
        return { ...rest, id: taskIndex + 1, title: task.title.replace(/\s*\(Fortsetzung\)/gi, '') }
      })
      const doc: GeneratedWorksheet = { titel: documentTitle || JSON.parse(original.raw).titel, tasks }
      const labels = tasks.map(task => MATHE_KEY_TO_LABEL[task.type || ''] || DEUTSCH_KEY_TO_LABEL_MAP[task.type || ''] || task.title)
      const counts = Object.fromEntries(tasks.map((task, i) => [labels[i], task.items.length]))
      const plansForTasks = (blocks: GeneratedTask[]) => {
        const merged: Record<string, MathTaskDemandLevel[]> = {}
        for (const task of blocks) {
          const levels = task.items.map(mathTaskDemandLevel).filter((level): level is MathTaskDemandLevel => Boolean(level))
          if (task.type && levels.length) merged[task.type] = [...(merged[task.type] || []), ...levels]
        }
        return merged
      }
      const countsForTasks = (blocks: GeneratedTask[]) => {
        const merged: Record<string, number> = {}
        for (const task of blocks) {
          const key = task.type || ''
          if (key) merged[key] = (merged[key] || 0) + task.items.length
        }
        return merged
      }
      const topics = original.topics.flatMap(selection => {
        const matching = tasks.filter(task => task.sourceTopicId === mathTopicIdentity(selection).id)
        return matching.length ? [{ ...selection, selectedTaskTypes: Array.from(new Set(matching.map(task => task.type || ''))), taskDemandPlans: plansForTasks(matching), taskCounts: countsForTasks(matching) }] : []
      })
      const mixedCache: MathTopicCache = new Map()
      topics.forEach(topic => primeMathTopicCache(topic, doc, mixedCache))
      const cache = { context: original.cache.context, tasks: new Map<string, GeneratedTask>() }
      updateWorksheet(doc, cache.tasks)
      const activeTopic = topics[0]
      const activeLabels = activeTopic ? (activeTopic.selectedTaskTypes || []).map(type => MATHE_KEY_TO_LABEL[type] || type) : labels
      pageDrafts.current[id] = { ...original, raw: JSON.stringify(doc), form: { ...original.form,
        ...(activeTopic ? { thema: mathTopicIdentity(activeTopic).title, basic_tables: JSON.stringify(activeTopic.basicTables || { rows: [], factorMax: 9, order: 'mixed' }), task_row_densities: JSON.stringify(activeTopic.taskRowDensities || {}), task_graphic_sizes: JSON.stringify(activeTopic.taskGraphicSizes || {}), house_floors: String(activeTopic.houseFloors ?? 'auto') } : {}), task_demand_plans: JSON.stringify(activeTopic?.taskDemandPlans || plansForTasks(tasks)), aufgabentypen: activeLabels.join(', ') },
        counts: activeTopic?.taskCounts || counts, topics, mixedCache, cache, chips: activeLabels }
    })
    setDocumentPageIds(ids)
    setPhysicalPageOwners(ids)
    return { ids, owners: layout.owners }
  }
  const selectPhysicalPage = (index: number) => {
    if (isGenerating || !documentLayoutReady) return
    const { ids } = materializePhysicalPages()
    const id = ids[Math.min(index, ids.length - 1)]
    if (id === activeDocumentPage && ids.length === documentPageIds.length) return
    loadDocumentPage(id)
  }
  const addDocumentPage = () => {
    if (isGenerating || !documentLayoutReady) return
    const { ids } = materializePhysicalPages()
    const id = String(nextDocumentPage.current++)
    loadDocumentPage(id)
    setDocumentPageIds([...ids, id])
    setPhysicalPageOwners([...ids, id])
  }
  const removeDocumentPage = () => {
    if (activeDocumentPage === '0' || isGenerating || !documentLayoutReady) return
    const { ids, owners } = materializePhysicalPages()
    const index = owners.indexOf(activeDocumentPage)
    const removedId = ids[index]
    loadDocumentPage(ids[Math.max(0, index - 1)])
    delete pageDrafts.current[removedId]
    const next = ids.filter(id => id !== removedId)
    setDocumentPageIds(next)
    setPhysicalPageOwners(next)
  }
  const documentOutput = useMemo(() => composeWorksheetDocument(documentPageIds,
    { ...Object.fromEntries(Object.entries(pageDrafts.current).map(([id, draft]) => [id, draft.raw])), [activeDocumentPage]: output },
    formValues.thema || 'Arbeitsblatt', documentTitle, true), [documentPageIds, activeDocumentPage, output, formValues.thema, documentTitle])

  const editDocumentTaskText = (taskId: number, field: 'title' | 'instruction', value: string) => {
    try {
      const document = JSON.parse(documentOutput) as GeneratedWorksheet
      const task = document.tasks.find(task => task.id === taskId)
      if (!task) return
      const owner = task.documentPageId || '0'
      const tasks = document.tasks.filter(task => (task.documentPageId || '0') === owner)
      const index = tasks.findIndex(task => task.id === taskId)
      const source = JSON.parse(owner === activeDocumentPage ? output : pageDrafts.current[owner]?.raw || '{}') as GeneratedWorksheet
      if (!source.tasks?.[index]) return
      source.tasks[index] = { ...source.tasks[index], [field]: value }
      const raw = JSON.stringify(source)
      if (owner === activeDocumentPage) setOutput(raw)
      else { pageDrafts.current[owner].raw = raw; setDocumentPageIds(ids => [...ids]) }
    } catch { /* Unstructured streamed text has no editable structured tasks. */ }
  }
  const { style: sheetGraphicStyle, setStyle: setSheetGraphicStyle } = useWorksheetSheetGraphicStyle()
  const searchParams = useSearchParams()
  const queryString = searchParams?.toString() ?? ''
  const lastAppliedQueryRef = useRef<string | null>(null)
  useEffect(() => {
    if (!isWorksheet || typeof window === 'undefined') return
    if (lastAppliedQueryRef.current === queryString) return
    lastAppliedQueryRef.current = queryString

    const params = new URLSearchParams(queryString)
    // Wenn ein gespeichertes Arbeitsblatt direkt geöffnet wird, Query-Defaults nicht anwenden.
    if (params.get('openLocal') || params.get('openCloud')) return

    const qFach = params.get('fach')
    const qKlasse = params.get('klasse')
    const qTopic = params.get('topic')
    const qCards = params.get('cards')
    const qMode = params.get('mode')
    const qLineatur = params.get('lineatur')
    const qCounts = params.get('counts')

    if (!qFach && !qKlasse && !qTopic && !qCards && !qMode && !qLineatur && !qCounts) return

    // Wenn nur ?mode=probearbeit (z.B. aus Sidebar oder Übersicht) ohne neues Fach/Thema geklickt wurde:
    // Bestehendes Blatt direkt auf Probearbeit umschalten — oder bei leerem Blatt sofort 2 passende Aufgaben aktivieren.
    if (qMode === 'probearbeit' && !qFach && !qKlasse && !qTopic && !qCards && !qCounts) {
      setFormValues(prev => {
        const hasCards = Boolean(prev.aufgabentypen && prev.aufgabentypen.trim().length > 0)
        const autoCards = hasCards ? prev.aufgabentypen : availableTaskTypes.slice(0, 2).join(', ')
        return {
          ...prev,
          aufgabentypen: autoCards,
          show_notenraster: 'true',
          ...(qLineatur === '1' ? { use_lineatur: 'true' } : {}),
        }
      })
      return
    }

    const nextFach =
      qFach && ['Mathematik', 'Deutsch', 'Sachunterricht (HSU)', 'Englisch'].includes(qFach)
        ? qFach
        : formValues.fach || 'Mathematik'
    const normalizedSubject = normalizeSubjectKey(nextFach)

    const rawGradeNum = qKlasse
      ? Number.parseInt(qKlasse.match(/\d+/)?.[0] || '1', 10)
      : Number.parseInt((formValues.klasse || '1').match(/\d+/)?.[0] || '1', 10)
    const clampedGrade = (
      normalizedSubject === 'Englisch'
        ? Math.min(Math.max(rawGradeNum || 3, 3), 4)
        : Math.min(Math.max(rawGradeNum || 1, 1), 4)
    ) as 1 | 2 | 3 | 4
    const nextKlasse = `${clampedGrade}. Klasse`

    let resolvedThema: string | undefined
    let resolvedCards: string[] = []
    const requestedKeys = qCards
      ? qCards.split(',').map(s => s.trim()).filter(Boolean)
      : []

    if (normalizedSubject === 'Mathematik') {
      const gradeTopics = MATH_UI_TOPICS.filter(e => e.klasse === clampedGrade)
      const matched = qTopic
        ? gradeTopics.find(e => e.id === qTopic || e.titel === qTopic)
        : undefined
      resolvedThema = matched?.titel || gradeTopics[0]?.titel
      if (requestedKeys.length > 0) {
        resolvedCards = requestedKeys.map(k => MATHE_KEY_TO_LABEL[k] || k)
      } else if (qMode === 'probearbeit' && resolvedThema) {
        const cfg = getTopicConfig(clampedGrade, resolvedThema)
        resolvedCards = (cfg.availableTaskTypes || []).slice(0, 2).map(k => MATHE_KEY_TO_LABEL[k] || k)
      }
    } else if (normalizedSubject === 'Deutsch') {
      const deTopics =
        clampedGrade === 4
          ? LEHRPLAN_DEUTSCH_KLASSE_4
          : clampedGrade === 3
            ? LEHRPLAN_DEUTSCH_KLASSE_3
            : clampedGrade === 2
              ? LEHRPLAN_DEUTSCH_KLASSE_2
              : LEHRPLAN_DEUTSCH_KLASSE_1
      const langTopics = getLocalLanguageTopics('Deutsch', clampedGrade)
      const matchedDe = qTopic
        ? deTopics.find(t => t.id === qTopic || t.label === qTopic)
        : undefined
      const matchedLang = qTopic
        ? langTopics.find(t => t.id === qTopic || t.label === qTopic)
        : undefined
      resolvedThema = matchedDe?.label || matchedLang?.label || deTopics[0]?.label
      if (requestedKeys.length > 0) {
        resolvedCards = requestedKeys.map(
          k => DEUTSCH_KEY_TO_LABEL_MAP[k] || (LOCAL_TYPE_LABELS as Record<string, string>)[k] || k
        )
      }
    } else if (normalizedSubject === 'Sachunterricht') {
      const hsuTopic = qTopic ? resolveHsuTopic(clampedGrade, qTopic) : resolveHsuTopic(clampedGrade)
      resolvedThema = hsuTopic.label
      if (requestedKeys.length > 0) {
        resolvedCards = requestedKeys
          .map(k => (HSU_LABELS as Record<string, string>)[k] || k)
          .filter(label => hsuTopic.types.some(t => HSU_LABELS[t] === label))
      }
    } else if (normalizedSubject === 'Englisch') {
      const enTopics = getLocalLanguageTopics('Englisch', clampedGrade)
      const matchedEn = qTopic
        ? enTopics.find(t => t.id === qTopic || t.label === qTopic)
        : undefined
      const chosenEn = matchedEn || enTopics[0]
      resolvedThema = chosenEn?.label
      if (requestedKeys.length > 0 && chosenEn) {
        resolvedCards = requestedKeys
          .map(k => (LOCAL_TYPE_LABELS as Record<string, string>)[k] || k)
          .filter(label => chosenEn.types.some(t => LOCAL_TYPE_LABELS[t] === label))
      }
    }

    const parsedShareCounts = parseWorksheetShareCounts(qCounts)
    const hydratedCounts: Record<string, number> = {}
    for (const [k, count] of Object.entries(parsedShareCounts)) {
      const label =
        normalizedSubject === 'Mathematik'
          ? MATHE_KEY_TO_LABEL[k] || k
          : normalizedSubject === 'Deutsch'
            ? DEUTSCH_KEY_TO_LABEL_MAP[k] || (LOCAL_TYPE_LABELS as Record<string, string>)[k] || k
            : normalizedSubject === 'Sachunterricht'
              ? (HSU_LABELS as Record<string, string>)[k] || k
              : (LOCAL_TYPE_LABELS as Record<string, string>)[k] || k
      hydratedCounts[label] = count
    }

    setSavedMathTopics([])
    worksheetCache.current.tasks.clear()
    setTaskCounts(hydratedCounts)
    setFormValues(prev => ({
      ...prev,
      fach: nextFach,
      klasse: nextKlasse,
      ...(resolvedThema ? { thema: resolvedThema } : {}),
      aufgabentypen: resolvedCards.join(', '),
      show_notenraster: qMode === 'probearbeit' ? 'true' : prev.show_notenraster,
      use_lineatur: qLineatur === '1' ? 'true' : prev.use_lineatur,
    }))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isWorksheet, queryString])
  const [assistantUndoSnapshot, setAssistantUndoSnapshot] = useState<{
    formValues: Record<string, string>
    taskCounts: Record<string, number>
    documentTitle: string | undefined
    graphicStyle: 'classic' | 'illustrated'
  } | null>(null)
  const undoAssistantPlan = () => {
    if (!assistantUndoSnapshot) return
    const snap = assistantUndoSnapshot
    setAssistantUndoSnapshot(null)
    worksheetCache.current.tasks.clear()
    setFormValues(snap.formValues)
    setTaskCounts(snap.taskCounts)
    if (snap.documentTitle !== undefined) setDocumentTitle(snap.documentTitle)
    if (setSheetGraphicStyle) setSheetGraphicStyle(snap.graphicStyle)
  }
  const applyAssistantPlan = (plan: WorksheetAssistantActionPlan) => {
    setAssistantUndoSnapshot({
      formValues: { ...formValues },
      taskCounts: { ...taskCounts },
      documentTitle,
      graphicStyle: sheetGraphicStyle === 'illustrated' ? 'illustrated' : 'classic',
    })
    if (plan.graphicStyle && setSheetGraphicStyle) {
      setSheetGraphicStyle(plan.graphicStyle)
    }
    if (plan.documentTitle) {
      setDocumentTitle(plan.documentTitle)
    }
    if (plan.topicId) {
      setSavedMathTopics([])
    }
    if (plan.cardLevels && Object.keys(plan.cardLevels).length > 0) {
      worksheetCache.current.tasks.clear()
    }
    const targetFachForCounts = plan.subject || formValues.fach || 'Mathematik'
    const isDeutschForCounts = targetFachForCounts === 'Deutsch'
    if (plan.taskCounts && Object.keys(plan.taskCounts).length > 0) {
      const mappedCounts: Record<string, number> = {}
      for (const [k, v] of Object.entries(plan.taskCounts)) {
        mappedCounts[isDeutschForCounts ? DEUTSCH_KEY_TO_LABEL_MAP[k] || k : k] = v
      }
      setTaskCounts(prev => ({ ...prev, ...mappedCounts }))
    }
    setFormValues(prev => {
      const next = { ...prev }
      if (plan.subject) {
        next.fach = plan.subject
      } else if ((plan.grade || plan.topicTitle) && !prev.fach) {
        next.fach = 'Mathematik'
      }
      if (plan.grade) {
        next.klasse = `${plan.grade}. Klasse`
      }
      if (plan.topicTitle || plan.topicId) {
        const targetFachForTopic = plan.subject || prev.fach || 'Mathematik'
        const targetGradeForTopic = plan.grade || normGrade
        const resolvedMathTopic =
          targetFachForTopic === 'Mathematik'
            ? (plan.topicId && resolveMathTopicRoute(targetGradeForTopic, plan.topicId)) ||
              (plan.topicTitle && resolveMathTopicRoute(targetGradeForTopic, plan.topicTitle))
            : undefined
        if (resolvedMathTopic) {
          next.thema = resolvedMathTopic.title
          if (!plan.cardKeys || plan.cardKeys.length === 0) {
            const fallbackKeys =
              resolvedMathTopic.defaultSelectedTypes?.length
                ? resolvedMathTopic.defaultSelectedTypes
                : resolvedMathTopic.types.slice(0, 3)
            next.aufgabentypen = fallbackKeys
              .map(k => MATHE_KEY_TO_LABEL[k] || k)
              .join(', ')
          }
        } else if (targetFachForTopic === 'Sachunterricht (HSU)') {
          const hsuList = getHsuTopics(targetGradeForTopic)
          const hsuMatch =
            (plan.topicId && hsuList.find(t => t.id === plan.topicId)) ||
            (plan.topicTitle && hsuList.find(t => t.label.toLowerCase() === plan.topicTitle!.toLowerCase())) ||
            hsuList[0]
          if (hsuMatch) {
            next.thema = hsuMatch.label
            if (!plan.cardKeys || plan.cardKeys.length === 0) {
              next.aufgabentypen = (hsuMatch.types || []).slice(0, 2).map(k => (HSU_LABELS as Record<string, string>)[k] || k).join(', ')
            }
          }
        } else if (targetFachForTopic === 'Englisch') {
          const enList = getLocalLanguageTopics('Englisch', targetGradeForTopic)
          const enMatch =
            (plan.topicId && enList.find(t => t.id === plan.topicId)) ||
            (plan.topicTitle && enList.find(t => t.label.toLowerCase() === plan.topicTitle!.toLowerCase())) ||
            enList[0]
          if (enMatch) {
            next.thema = enMatch.label
            if (!plan.cardKeys || plan.cardKeys.length === 0) {
              next.aufgabentypen = (enMatch.types || []).slice(0, 2).map(k => (LOCAL_TYPE_LABELS as Record<string, string>)[k] || k).join(', ')
            }
          }
        } else if (plan.topicTitle) {
          next.thema = plan.topicTitle
        }
      }
      if (typeof plan.showNotenraster === 'boolean') {
        next.show_notenraster = plan.showNotenraster ? 'true' : 'false'
      }
      if (plan.seitenumfang) {
        next.seitenumfang = plan.seitenumfang
      }
      const targetFach = plan.subject || prev.fach || 'Mathematik'
      const isMathTarget = targetFach === 'Mathematik'
      const isDeutschTarget = targetFach === 'Deutsch'
      if (plan.cardKeys && plan.cardKeys.length > 0) {
        next.aufgabentypen = plan.cardKeys
          .map(k => (isMathTarget ? MATHE_KEY_TO_LABEL[k] || k : isDeutschTarget ? DEUTSCH_KEY_TO_LABEL_MAP[k] || k : k))
          .join(', ')
      }
      if (plan.demandPlans && Object.keys(plan.demandPlans).length > 0) {
        const merged = plan.cardKeys ? plan.demandPlans : { ...readMathTaskDemandPlans(prev.task_demand_plans), ...plan.demandPlans }
        next.task_demand_plans = JSON.stringify(merged)
      }
      if (plan.cardLevels && Object.keys(plan.cardLevels).length > 0) {
        const mappedLevels: Record<string, 'all' | 'AB I' | 'AB II' | 'AB III'> = {}
        for (const [k, v] of Object.entries(plan.cardLevels)) {
          mappedLevels[isDeutschTarget ? DEUTSCH_KEY_TO_LABEL_MAP[k] || k : k] = v
        }
        const currentLevels = readDeutschCardLevels(prev.deutsch_card_levels)
        const nextLevels = plan.cardKeys ? mappedLevels : { ...currentLevels, ...mappedLevels }
        next.deutsch_card_levels = JSON.stringify(nextLevels)
      }
      if (plan.rowDensity) {
        const currentDensities = JSON.parse(prev.task_row_densities || '{}') as Record<string, number>
        const targetKeys = plan.cardKeys?.length
          ? plan.cardKeys
          : subjectActiveTypes.map(t => rowDensityTypeKey(t))
        const updatedDensities = { ...currentDensities }
        for (const k of targetKeys) {
          updatedDensities[rowDensityTypeKey(k)] = plan.rowDensity
        }
        next.task_row_densities = JSON.stringify(updatedDensities)
      }
      return next
    })
  }
  const editDocumentInlineText = (key: string, value: string) => {
    try {
      const owner = key.split(':')[0] || activeDocumentPage
      const rawSource = owner === activeDocumentPage ? output : pageDrafts.current[owner]?.raw || output
      const source = JSON.parse(rawSource || '{}') as GeneratedWorksheet
      if (!Array.isArray(source.tasks)) return
      source.inlineTextOverrides = { ...(source.inlineTextOverrides || {}), [key]: value }
      const raw = JSON.stringify(source)
      if (owner === activeDocumentPage || !pageDrafts.current[owner]) setOutput(raw)
      else { pageDrafts.current[owner].raw = raw; setDocumentPageIds(ids => [...ids]) }
    } catch { /* Unstructured streamed text has no editable structured tasks. */ }
  }

  const [probearbeitGroup, setProbearbeitGroup] = useState<ProbearbeitGroup>('A')
  const probearbeitGroupOutputsRef = useRef<Partial<Record<ProbearbeitGroup, string>>>({})
  const [shareCopied, setShareCopied] = useState(false)
  const [classDna, setClassDna] = useState<TeacherClassDna>(DEFAULT_CLASS_DNA)
  const [classDnaCustomized, setClassDnaCustomized] = useState(false)
  const [tripletTier, setTripletTier] = useState<TripletTier | null>(null)
  const [printFormat, setPrintFormat] = useState<WorksheetPrintFormat>('a4')
  const [smartboardOpen, setSmartboardOpen] = useState(false)
  const [evaluatorOpen, setEvaluatorOpen] = useState(false)
  const [rightWorkbenchTab, setRightWorkbenchTab] = useState<'helfer' | 'format' | 'archiv'>('helfer')
  const [workbenchDrawerOpen, setWorkbenchDrawerOpen] = useState(false)
  const [archiveMounted, setArchiveMounted] = useState(false)
  const toggleWorkbenchDrawer = (tab: 'helfer' | 'format' | 'archiv') => {
    if (workbenchDrawerOpen && rightWorkbenchTab === tab) {
      setWorkbenchDrawerOpen(false)
    } else {
      setRightWorkbenchTab(tab)
      setWorkbenchDrawerOpen(true)
    }
  }
  useEffect(() => {
    if (!workbenchDrawerOpen) return
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWorkbenchDrawerOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [workbenchDrawerOpen])
  useEffect(() => {
    if (rightWorkbenchTab === 'archiv') {
      setArchiveMounted(true)
      return
    }
    if (typeof window !== 'undefined') {
      const sp = new URLSearchParams(window.location.search)
      if (sp.get('openLocal') || sp.get('openCloud')) {
        setArchiveMounted(true)
      }
    }
  }, [rightWorkbenchTab])

  useEffect(() => {
    const applyDna = (next: TeacherClassDna, explicitSave: boolean) => {
      setClassDna(next)
      const differsFromDefault =
        next.region !== DEFAULT_CLASS_DNA.region ||
        next.defaultFont !== DEFAULT_CLASS_DNA.defaultFont ||
        next.defaultColorMode !== DEFAULT_CLASS_DNA.defaultColorMode ||
        Boolean(next.classLabel) ||
        next.inclusionMode !== 'none' ||
        next.parentFooterLang !== 'none' ||
        next.showSelfCheckSmiley
      if (explicitSave || differsFromDefault) {
        setClassDnaCustomized(true)
      }
      if (next.classLabel) {
        setIdentityFields(prev => ({
          ...prev,
          klasse: { ...prev.klasse, text: next.classLabel },
        }))
      }
    }
    applyDna(loadClassDna(), false)
    const onUpdate = (event: Event) => {
      const detail = (event as CustomEvent<TeacherClassDna>).detail
      applyDna(detail ?? loadClassDna(), true)
    }
    window.addEventListener(CLASS_DNA_UPDATED_EVENT, onUpdate)
    return () => window.removeEventListener(CLASS_DNA_UPDATED_EVENT, onUpdate)
  }, [])

  useEffect(() => {
    if (!isWorksheet) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (!event.altKey || event.ctrlKey || event.metaKey) return
      const key = event.key.toLowerCase()
      if (key === 'p') {
        event.preventDefault()
        setFormValues(prev => ({
          ...prev,
          show_notenraster: prev.show_notenraster === 'true' ? 'false' : 'true',
        }))
      } else if (key === 's') {
        event.preventDefault()
        setSmartboardOpen(open => !open)
      } else if (key === 'r') {
        event.preventDefault()
        worksheetCache.current.tasks.clear()
        void liveGenerateRef.current?.(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isWorksheet])

  const parsedTasksForTools = useMemo<GeneratedTask[]>(() => {
    try {
      const parsed = JSON.parse(documentOutput || '{}') as GeneratedWorksheet
      return Array.isArray(parsed.tasks) ? parsed.tasks : []
    } catch {
      return []
    }
  }, [documentOutput])

  const handleTripletTierChange = (nextTier: TripletTier | null) => {
    setTripletTier(nextTier)
    if (!nextTier) return
    const { formPatch, countPatch } = buildTripletFormPatch(
      nextTier,
      formValues,
      taskCounts,
      subjectActiveTypes
    )
    worksheetCache.current.tasks.clear()
    setTaskCounts(prev => ({ ...prev, ...countPatch }))
    setFormValues(prev => ({ ...prev, ...formPatch }))
  }

  const handleMoveTask = (taskId: number | string, direction: 'up' | 'down') => {
    try {
      const doc = JSON.parse(documentOutput || '{}') as GeneratedWorksheet
      const found = Array.isArray(doc.tasks) ? doc.tasks.find(t => String(t.id) === String(taskId)) : undefined
      const owner = found?.documentPageId || activeDocumentPage
      const ownerTasks = Array.isArray(doc.tasks)
        ? doc.tasks.filter(t => (t.documentPageId || '0') === owner)
        : []
      const localIdx = found ? ownerTasks.findIndex(t => String(t.id) === String(taskId)) : -1
      const rawOwner = owner === activeDocumentPage ? output : pageDrafts.current[owner]?.raw || output
      const source = JSON.parse(rawOwner || '{}') as GeneratedWorksheet
      if (!Array.isArray(source.tasks)) return
      const idx = localIdx >= 0 ? localIdx : source.tasks.findIndex(t => String(t.id) === String(taskId))
      const targetIdx = direction === 'up' ? idx - 1 : idx + 1
      if (idx < 0 || targetIdx < 0 || targetIdx >= source.tasks.length) return
      const nextTasks = [...source.tasks]
      const [moved] = nextTasks.splice(idx, 1)
      nextTasks.splice(targetIdx, 0, moved)
      const nextRaw = JSON.stringify({ ...source, tasks: nextTasks })
      if (owner === activeDocumentPage || !pageDrafts.current[owner]) setOutput(nextRaw)
      else {
        pageDrafts.current[owner].raw = nextRaw
        setDocumentPageIds(ids => [...ids])
      }
    } catch { /* Ignore unstructured drafts */ }
  }

  const handleRemoveTask = (taskId: number | string) => {
    try {
      const doc = JSON.parse(documentOutput || '{}') as GeneratedWorksheet
      const found = Array.isArray(doc.tasks) ? doc.tasks.find(t => String(t.id) === String(taskId)) : undefined
      const owner = found?.documentPageId || activeDocumentPage
      const ownerTasks = Array.isArray(doc.tasks)
        ? doc.tasks.filter(t => (t.documentPageId || '0') === owner)
        : []
      const localIdx = found ? ownerTasks.findIndex(t => String(t.id) === String(taskId)) : -1
      const rawOwner = owner === activeDocumentPage ? output : pageDrafts.current[owner]?.raw || output
      const source = JSON.parse(rawOwner || '{}') as GeneratedWorksheet
      if (!Array.isArray(source.tasks) || source.tasks.length <= 1) return
      const nextTasks =
        localIdx >= 0
          ? source.tasks.filter((_, i) => i !== localIdx)
          : source.tasks.filter(t => String(t.id) !== String(taskId))
      if (nextTasks.length === source.tasks.length) return
      const nextRaw = JSON.stringify({ ...source, tasks: nextTasks })
      if (owner === activeDocumentPage || !pageDrafts.current[owner]) setOutput(nextRaw)
      else {
        pageDrafts.current[owner].raw = nextRaw
        setDocumentPageIds(ids => [...ids])
      }
    } catch { /* Ignore unstructured drafts */ }
  }

  const handleCreateRemedialSheet = (task: GeneratedTask) => {
    const taskType = task.type || ''
    const nextLabel =
      (isMath ? MATHE_KEY_TO_LABEL[taskType] : isDeutsch ? DEUTSCH_KEY_TO_LABEL_MAP[taskType] : isHsu ? (HSU_LABELS as Record<string, string>)[taskType] : (LOCAL_TYPE_LABELS as Record<string, string>)[taskType]) ||
      task.title ||
      subjectActiveTypes[0]
    worksheetCache.current.tasks.clear()
    setTripletTier('basis')
    setPrintFormat('a5_half')
    setDocumentTitle(`5-Minuten-Förderung: ${task.title || nextLabel}`)
    setFormValues(prev => ({
      ...prev,
      show_notenraster: 'false',
      show_wortspeicher: 'true',
      silbenschrift_aktiv: 'true',
      use_lineatur: 'true',
      math_demand_mode: 'AB I',
      ...(nextLabel ? { aufgabentypen: nextLabel } : {}),
    }))
    if (nextLabel) {
      setTaskCounts({ [nextLabel]: 3 })
    }
  }

  useEffect(() => {
    setProbearbeitGroup('A')
    probearbeitGroupOutputsRef.current = {}
  }, [formValues.fach, formValues.klasse, formValues.thema, formValues.show_notenraster])

  const handleProbearbeitGroupChange = (nextGroup: ProbearbeitGroup) => {
    if (nextGroup === probearbeitGroup) return
    if (output) {
      probearbeitGroupOutputsRef.current[probearbeitGroup] = output
    }
    setProbearbeitGroup(nextGroup)
    const cached = probearbeitGroupOutputsRef.current[nextGroup]
    if (cached) {
      setOutput(cached)
      return
    }
    worksheetCache.current.tasks.clear()
    void handleGenerate(true)
  }

  const generateWorksheetSnapshotForConfig = (
    overrideForm: Record<string, string>,
    overrideCounts: Record<string, number>,
    seedOffset: number
  ): string => {
    const selectedTypes = [...subjectActiveTypes]
    const grade = normGrade
    if (isLocalEnglishPuzzle) {
      let generated = generateLocalLanguageArbeitsblatt({
        subject: normalizeSubjectKey(currentFach),
        grade,
        thema: overrideForm.thema || formValues.thema,
        selectedTaskTypes: selectedTypes,
        taskCounts: overrideCounts,
        seed: worksheetVersion + seedOffset,
      })
      if (isEnglish) generated = applyDeutschDifferentiation(generated, deutschCardLevels, LOCAL_TYPE_LABELS)
      return JSON.stringify(generated)
    }
    if (isHsu) {
      return JSON.stringify(
        generateHsuArbeitsblatt({
          grade,
          thema: overrideForm.thema || formValues.thema,
          selectedTaskTypes: selectedTypes,
          taskCounts: overrideCounts,
          seed: worksheetVersion + seedOffset,
        })
      )
    }
    if (isMath) {
      const curTasksPerLevel = parseInt((overrideForm.anzahl_aufgaben || '3').match(/\d+/)?.[0] || '3', 10)
      return JSON.stringify(
        generateUniversalMathArbeitsblatt({
          grade,
          thema: overrideForm.thema || formValues.thema,
          selectedTaskTypes: selectedTypes,
          tasksPerLevel: curTasksPerLevel,
          taskCounts: overrideCounts,
          basicTables,
          wallRows: Number(overrideForm.wall_rows || 3),
          houseFloors,
          demandMode: parseMathDemandMode(overrideForm.math_demand_mode),
          taskDemandPlans,
        })
      )
    }
    if (isDeutsch) {
      const deSel = resolveDeutschTaskSelection(selectedTypes, overrideCounts)
      if (grade === 1) {
        const k1Levels: Record<string, string> = { ...deutschCardLevels }
        for (const [k, label] of Object.entries(DEUTSCH_KEY_TO_LABEL_MAP)) {
          if (deutschCardLevels[label]) k1Levels[k] = deutschCardLevels[label]
        }
        return JSON.stringify(
          applyDeutschDifferentiation(
            generateDeutschArbeitsblatt({
              thema: overrideForm.thema || LEHRPLAN_DEUTSCH_KLASSE_1[0].label,
              ...deSel,
              cardLevels: k1Levels,
            }),
            deutschCardLevels,
            DEUTSCH_KEY_TO_LABEL_MAP
          )
        )
      }
      if (grade === 2) {
        return JSON.stringify(
          applyDeutschDifferentiation(
            generateDeutsch2Arbeitsblatt({
              thema: overrideForm.thema || LEHRPLAN_DEUTSCH_KLASSE_2[0].label,
              ...deSel,
              cardLevels: deutschCardLevels,
            }),
            deutschCardLevels,
            DEUTSCH_KEY_TO_LABEL_MAP
          )
        )
      }
      if (grade === 3) {
        return JSON.stringify(
          applyDeutschDifferentiation(
            generateDeutsch3Arbeitsblatt({
              thema: overrideForm.thema || LEHRPLAN_DEUTSCH_KLASSE_3[0].label,
              ...deSel,
              cardLevels: deutschCardLevels,
            }),
            deutschCardLevels,
            DEUTSCH_KEY_TO_LABEL_MAP
          )
        )
      }
      return JSON.stringify(
        applyDeutschDifferentiation(
          generateDeutsch4Arbeitsblatt({
            thema: overrideForm.thema || LEHRPLAN_DEUTSCH_KLASSE_4[0].label,
            ...deSel,
            cardLevels: deutschCardLevels,
          }),
          deutschCardLevels,
          DEUTSCH_KEY_TO_LABEL_MAP
        )
      )
    }
    return output || ''
  }

  const handleBuildBatchPacket = (
    kind: 'triplet' | 'probearbeit_ab',
    includeSolutions: boolean
  ): BatchPacketSpec | null => {
    const baseTitle = (() => {
      try {
        const parsed = JSON.parse(documentOutput || output || '{}') as GeneratedWorksheet & { title?: string }
        return parsed.titel || parsed.title || formValues.thema || 'Arbeitsblatt'
      } catch {
        return formValues.thema || 'Arbeitsblatt'
      }
    })()

    if (kind === 'probearbeit_ab') {
      const groupAJson =
        probearbeitGroup === 'A' && output
          ? output
          : probearbeitGroupOutputsRef.current.A || generateWorksheetSnapshotForConfig(formValues, taskCounts, 11)
      const groupBJson =
        probearbeitGroup === 'B' && output
          ? output
          : probearbeitGroupOutputsRef.current.B || generateWorksheetSnapshotForConfig(formValues, taskCounts, 37)
      probearbeitGroupOutputsRef.current.A = groupAJson
      probearbeitGroupOutputsRef.current.B = groupBJson
      return buildProbearbeitAbBatchPacket(baseTitle, groupAJson, groupBJson, includeSolutions)
    }

    const tiers: TripletTier[] = ['basis', 'regel', 'profi']
    const payloads = {} as Record<TripletTier, string>
    tiers.forEach((tier, idx) => {
      const { formPatch, countPatch } = buildTripletFormPatch(
        tier,
        formValues,
        taskCounts,
        subjectActiveTypes
      )
      payloads[tier] = generateWorksheetSnapshotForConfig(
        { ...formValues, ...formPatch },
        { ...taskCounts, ...countPatch },
        (idx + 1) * 17
      )
    })
    return buildTripletBatchPacket(baseTitle, payloads, includeSolutions)
  }

  const handleShareWorksheet = async () => {
    if (typeof window === 'undefined') return
    const fach = formValues.fach || 'Mathematik'
    const normalizedSubject = normalizeSubjectKey(fach)
    let topicId: string | undefined = formValues.thema
    if (normalizedSubject === 'Mathematik') {
      topicId = resolveMathTopicRoute(normGrade, formValues.thema)?.id || formValues.thema
    } else if (normalizedSubject === 'Deutsch') {
      topicId = activeDeutschThema?.id || activeLocalLanguageTopic?.id || formValues.thema
    } else if (normalizedSubject === 'Sachunterricht') {
      topicId = activeHsuTopic?.id || formValues.thema
    } else if (normalizedSubject === 'Englisch') {
      topicId = activeLocalLanguageTopic?.id || formValues.thema
    }

    const toCanonicalKey = (label: string): string => {
      if (normalizedSubject === 'Mathematik') {
        const routeId = resolveMathTopicRoute(normGrade, formValues.thema)?.id
        return (routeId && mathCard(routeId, label)?.type) || MATHE_LABEL_TO_KEY[label] || label
      }
      if (normalizedSubject === 'Deutsch') {
        const deEntry = Object.entries(DEUTSCH_KEY_TO_LABEL_MAP).find(([, v]) => v === label)
        if (deEntry) return deEntry[0]
      }
      if (normalizedSubject === 'Sachunterricht') {
        const hsuEntry = Object.entries(HSU_LABELS).find(([, v]) => v === label)
        if (hsuEntry) return hsuEntry[0]
      }
      const langEntry = Object.entries(LOCAL_TYPE_LABELS).find(([, v]) => v === label)
      return langEntry ? langEntry[0] : label
    }

    const cards = subjectActiveTypes.map(toCanonicalKey)
    const counts: Record<string, number> = {}
    for (const label of subjectActiveTypes) {
      const c = taskCounts[label]
      if (typeof c === 'number' && Number.isFinite(c) && c > 0) {
        counts[toCanonicalKey(label)] = c
      }
    }

    const url = buildWorksheetShareUrl(window.location.origin, {
      fach,
      klasse: formValues.klasse || `${normGrade}. Klasse`,
      topic: topicId,
      cards,
      counts,
      mode: formValues.show_notenraster === 'true' ? 'probearbeit' : 'uebungsblatt',
      lineatur: formValues.use_lineatur === 'true',
    })
    try {
      await navigator.clipboard.writeText(url)
      setShareCopied(true)
      setTimeout(() => setShareCopied(false), 2500)
    } catch {
      console.error('Teilen-Link konnte nicht kopiert werden')
    }
  }

  const handleCopy = async () => {
    if (!documentOutput) return
    try {
      await navigator.clipboard.writeText(documentOutput)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      console.error('Kopieren fehlgeschlagen')
    }
  }

  // ── Drucken ───────────────────────────────────────────────────────
  const handlePrint = async () => {
    if (!await requireWorksheetExportLogin()) return
    window.print()
  }

  const wordCount = output.trim() ? output.trim().split(/\s+/).length : 0
  const charCount = output.length

  return (
    <div className={isWorksheet ? "generator-workspace" : "max-w-6xl mx-auto"}>
      {isWorksheet && <GeneratorWorkspaceStyles />}
      {/* Zurück-Link */}
      <div className="no-print mb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" />
          Zurück zur Übersicht
        </Link>
      </div>

      {/* ── Tool-Header ──────────────────────────────────── */}
      <div className={`no-print bg-gradient-to-b ${styles.headerBg} rounded-2xl border border-gray-200 p-6 mb-6 shadow-sm`}>
        <div className="flex items-start gap-4">
          <div className={`w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm ${tool.color}`}>
            <Icon className="w-7 h-7" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              {catMeta && (
                <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${styles.badge}`}>
                  {catMeta.label}
                </span>
              )}
              <span className="flex items-center gap-1 text-xs text-gray-400">
                <Clock className="w-3.5 h-3.5" />
                {tool.estimatedTime}
              </span>
            </div>
            <h1 className="text-xl font-bold text-gray-900">{tool.name}</h1>
            <p className="text-gray-500 text-sm mt-1 leading-relaxed">{tool.fullDescription}</p>
          </div>
        </div>
      </div>

      {/* ── Zwei-Spalten-Layout ──────────────────────────── */}
      <div className="generator-columns grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Linke Spalte – Formular (2/5) */}
        <div className="generator-settings no-print lg:col-span-2">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
            {!isWorksheet && (
              <div className="px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex items-center justify-between">
                <div>
                  <h2 className="font-semibold text-gray-900 text-sm">Angaben ausfüllen</h2>
                  <p className="text-xs text-gray-400 mt-0.5">
                    Pflichtfelder sind mit <span className="text-red-400">*</span> markiert.
                  </p>
                </div>
              </div>
            )}

            {/* Felder */}
            <div className={isWorksheet ? 'p-4 space-y-4' : 'p-6 space-y-5'}>
              {isWorksheet ? (
                <>
                  {/* Gruppe 1: Fach & Jahrgangsstufe */}
                  <div data-primary-decision-group="1" className="space-y-3">
                    {(() => {
                      const fachField = tool.inputs.find(f => f.id === 'fach')
                      const klasseField = tool.inputs.find(f => f.id === 'klasse')
                      const fachOptions = fachField?.options || ['Mathematik', 'Deutsch', 'Sachunterricht (HSU)', 'Englisch']
                      const klasseOptions = (klasseField?.options || ['1. Klasse', '2. Klasse', '3. Klasse', '4. Klasse'])
                      const shortFachLabel = (opt: string) =>
                        opt === 'Sachunterricht (HSU)' ? 'HSU' : opt === 'Mathematik' ? 'Mathe' : opt
                      return (
                        <>
                          <div>
                            <div className="flex items-center justify-between mb-1.5">
                              <label htmlFor={fieldIdFor('fach')} className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500">
                                {fachField?.label || 'Fach'}
                              </label>
                            </div>
                            <select
                              id={fieldIdFor('fach')}
                              data-field-id="fach"
                              disabled={isGenerating}
                              value={formValues.fach ?? ''}
                              onChange={(e) => handleChange('fach', e.target.value)}
                              required={fachField?.required}
                              className="sr-only"
                              tabIndex={-1}
                            >
                              <option value="" disabled>Bitte auswählen...</option>
                              {fachOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                            </select>
                            <div role="group" aria-label="Fach auswählen" className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-gray-100/90 border border-gray-200/80">
                              {fachOptions.map(opt => {
                                const active = (formValues.fach || 'Mathematik') === opt
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    disabled={isGenerating}
                                    aria-pressed={active}
                                    title={opt}
                                    onClick={() => handleChange('fach', opt)}
                                    className={`px-1.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--atelier-accent)] truncate ${
                                      active
                                        ? 'atelier-pill-active shadow-xs'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
                                    }`}
                                  >
                                    {shortFachLabel(opt)}
                                  </button>
                                )
                              })}
                            </div>
                          </div>

                          <div>
                            <label htmlFor={fieldIdFor('klasse')} className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                              {klasseField?.label || 'Klassenstufe'}
                            </label>
                            <select
                              id={fieldIdFor('klasse')}
                              data-field-id="klasse"
                              disabled={isGenerating}
                              value={formValues.klasse ?? ''}
                              onChange={(e) => handleChange('klasse', e.target.value)}
                              required={klasseField?.required}
                              className="sr-only"
                              tabIndex={-1}
                            >
                              <option value="" disabled>Bitte auswählen...</option>
                              {klasseOptions.filter(opt => !isEnglish || /^[34]/.test(opt)).map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                              ))}
                            </select>
                            <div role="group" aria-label="Klassenstufe auswählen" className="grid grid-cols-4 gap-1 p-1 rounded-xl bg-gray-100/90 border border-gray-200/80">
                              {klasseOptions.map(opt => {
                                const disabledForEnglish = isEnglish && !/^[34]/.test(opt)
                                const active = formValues.klasse === opt
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    disabled={isGenerating || disabledForEnglish}
                                    aria-pressed={active}
                                    onClick={() => handleChange('klasse', opt)}
                                    title={disabledForEnglish ? 'Englisch startet in Bayern ab der 3. Klasse' : opt}
                                    className={`px-2 py-1.5 rounded-lg text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
                                      disabledForEnglish
                                        ? 'text-gray-300 cursor-not-allowed'
                                        : active
                                        ? 'bg-slate-900 text-white shadow-xs cursor-pointer'
                                        : 'text-gray-600 hover:text-gray-900 hover:bg-white/60 cursor-pointer'
                                    }`}
                                  >
                                    {opt.replace('. Klasse', '. Kl.')}
                                  </button>
                                )
                              })}
                            </div>
                          </div>

                          {/* Blattmodus: Übungsblatt oder Probearbeit (immer 1-Klick sichtbar) */}
                          <div>
                            <span className="block text-[11px] font-semibold uppercase tracking-wider text-gray-500 mb-1.5">
                              Blattmodus
                            </span>
                            <div role="group" aria-label="Blattmodus auswählen" className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-gray-100/90 border border-gray-200/80">
                              <button
                                type="button"
                                disabled={isGenerating}
                                aria-pressed={formValues.show_notenraster !== 'true'}
                                onClick={() => handleChange('show_notenraster', 'false')}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--atelier-accent)] ${
                                  formValues.show_notenraster !== 'true'
                                    ? 'bg-white text-slate-900 shadow-xs border border-gray-200/80'
                                    : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
                                }`}
                              >
                                Übungsblatt
                              </button>
                              <button
                                type="button"
                                disabled={isGenerating}
                                aria-pressed={formValues.show_notenraster === 'true'}
                                onClick={() => {
                                  setFormValues(prev => {
                                    const hasCards = Boolean(prev.aufgabentypen && prev.aufgabentypen.trim().length > 0)
                                    return {
                                      ...prev,
                                      show_notenraster: 'true',
                                      aufgabentypen: hasCards ? prev.aufgabentypen : availableTaskTypes.slice(0, 2).join(', '),
                                    }
                                  })
                                }}
                                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#b83724] ${
                                  formValues.show_notenraster === 'true'
                                    ? 'bg-[#b83724] text-white shadow-xs'
                                    : 'text-gray-600 hover:text-gray-900 hover:bg-white/60'
                                }`}
                              >
                                Probearbeit
                              </button>
                            </div>
                            {formValues.show_notenraster === 'true' && (
                              <div className="mt-2 flex items-center justify-between gap-1.5 rounded-xl border border-[#b83724]/25 bg-[#b83724]/5 px-2.5 py-1.5 text-xs">
                                <div className="inline-flex items-center gap-1" role="group" aria-label="Probearbeit Gruppe A oder B">
                                  {(['A', 'B'] as const).map(grp => (
                                    <button
                                      key={grp}
                                      type="button"
                                      aria-pressed={probearbeitGroup === grp}
                                      onClick={() => handleProbearbeitGroupChange(grp)}
                                      className={`px-2 py-0.5 rounded-md text-[11px] font-semibold transition-colors cursor-pointer ${
                                        probearbeitGroup === grp
                                          ? 'bg-[#b83724] text-white'
                                          : 'bg-white text-gray-700 border border-gray-200 hover:bg-gray-50'
                                      }`}
                                    >
                                      Gruppe {grp}
                                    </button>
                                  ))}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setEvaluatorOpen(true)}
                                  className="text-[11px] font-semibold text-[#b83724] hover:underline cursor-pointer"
                                >
                                  Auswerten
                                </button>
                              </div>
                            )}
                          </div>
                        </>
                      )
                    })()}
                  </div>

                  {/* Gruppe 2: Thema / Lerninhalt */}
                  <div data-primary-decision-group="2" className="space-y-2">
                    {(() => {
                      const field = tool.inputs.find(f => f.id === 'thema')
                      if (!field) return null
                      return (
                        <div>
                          <label htmlFor={normalizeSubjectKey(formValues.fach) === 'Mathematik' ? `${fieldIdFor(field.id)}-trigger` : fieldIdFor(field.id)} className="block text-xs font-semibold text-gray-700 mb-1.5">
                            {field.label}
                            {field.required && <span className="text-red-400 ml-1">*</span>}
                          </label>
                          {normalizeSubjectKey(formValues.fach) === 'Mathematik' ? (
                            <div className="space-y-2">
                              <div className="relative">
                                <TopicSelect
                                  id={fieldIdFor(field.id)} data-field-id={field.id}
                                  disabled={isGenerating}
                                  value={formValues[field.id] ?? ''}
                                  onChange={(e) => handleChange(field.id, e.target.value)}
                                  required={field.required}
                                >
                                  <option value="" disabled>Lehrplan-Thema auswählen...</option>
                                  {(() => {
                                    const parsedGrade = parseInt((formValues.klasse || '1').match(/\d+/)?.[0] || '1', 10)
                                    const normGrade = Math.min(Math.max(parsedGrade, 1), 4) as 1 | 2 | 3 | 4
                                    const bereiche = [
                                      "Zahlen und Operationen",
                                      "Raum und Form",
                                      "Größen und Messen",
                                      "Daten und Zufall"
                                    ] as const
                                    const klassenEintraege = MATH_UI_TOPICS.filter(e => e.klasse === normGrade)

                                    return bereiche.map((bereich) => {
                                      const eintraege = klassenEintraege.filter(e => e.bereich === bereich)
                                      if (eintraege.length === 0) return null
                                      return (
                                        <optgroup key={bereich} label={`── ${bereich.toUpperCase()} ──`}>
                                          {eintraege.map((e) => (
                                            <option key={e.id} value={e.titel}>
                                              {e.titel}
                                            </option>
                                          ))}
                                        </optgroup>
                                      )
                                    })
                                  })()}
                                </TopicSelect>
                              </div>


                            </div>
                          ) : isEnglish ? (
                            <div className="space-y-2">
                              <select id={fieldIdFor(field.id)} data-field-id={field.id} required={field.required} value={formValues[field.id]??''} disabled={isGenerating} onChange={e=>handleChange(field.id,e.target.value)} className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm text-gray-900">
                                {getLocalLanguageTopics('Englisch',normGrade).map(t=><option key={t.id} value={t.label}>{t.label}</option>)}
                              </select>
                            </div>
                          ) : isHsu ? (
                            <div className="space-y-2">
                              <select id={fieldIdFor(field.id)} data-field-id={field.id} required={field.required} disabled={isGenerating} value={formValues[field.id] ?? ''} onChange={e=>handleChange(field.id,e.target.value)} className="w-full rounded-xl border border-gray-200 bg-white p-3 text-sm text-gray-900">
                                {getHsuTopics(normGrade).map(t=><option key={t.id} value={t.label}>{t.label}</option>)}
                              </select>
                            </div>
                          ) : normalizeSubjectKey(formValues.fach) === 'Deutsch' && (normGrade === 1 || normGrade === 2 || normGrade === 3 || normGrade === 4) ? (
                            <div className="space-y-2">
                              <div className="relative">
                                <select
                                  id={fieldIdFor(field.id)} data-field-id={field.id}
                                  disabled={isGenerating}
                                  value={formValues[field.id] ?? ''}
                                  onChange={(e) => handleChange(field.id, e.target.value)}
                                  required={field.required}
                                  className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow bg-white appearance-none cursor-pointer pr-10 disabled:bg-gray-50 disabled:text-gray-400 font-medium"
                                >
                                  <option value="" disabled>Lehrplan-Thema (Deutsch {normGrade}. Klasse) auswählen...</option>
                                  {(normGrade === 4 ? LEHRPLAN_DEUTSCH_KLASSE_4 : normGrade === 3 ? LEHRPLAN_DEUTSCH_KLASSE_3 : normGrade === 2 ? LEHRPLAN_DEUTSCH_KLASSE_2 : LEHRPLAN_DEUTSCH_KLASSE_1).map((e) => (
                                    <option key={e.id} value={e.label}>
                                      {e.label}
                                    </option>
                                  ))}
                                  {getLocalLanguageTopics('Deutsch',normGrade).map(t=><option key={t.id} value={t.label}>{t.label}</option>)}
                                </select>
                                <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                              </div>
                            </div>
                          ) : (
                            <>
                              <input
                                id={fieldIdFor(field.id)} data-field-id={field.id}
                                type="text"
                                disabled={isGenerating}
                                value={formValues[field.id] ?? ''}
                                onChange={(e) => handleChange(field.id, e.target.value)}
                                placeholder={field.placeholder}
                                required={field.required}
                                className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow bg-white disabled:bg-gray-50 disabled:text-gray-400"
                              />
                              <div className="flex flex-wrap items-center gap-1.5 mt-2">
                                <span className="text-[11px] text-gray-400 font-medium">Beispiele:</span>
                                {(normalizeSubjectKey(formValues.fach) === 'Mathematik'
                                  ? [
                                      'Zahlenraum bis 20: Plus und Minus (ohne Zehnerübergang)',
                                      'Zahlenraum bis 20: Verdoppeln und Halbieren',
                                      'Vorgänger, Nachfolger & Zahlenstrahl',
                                      'Verliebte Zahlen zur 10',
                                    ]
                                  : [
                                      'Leseverständnis',
                                      'Wortarten bestimmen',
                                      'Schüttelsätze & Satzzeichen',
                                    ]
                                ).map((preset) => (
                                  <button
                                    key={preset}
                                    type="button"
                                    onClick={() => handleChange('thema', preset)}
                                    className="px-2 py-0.5 rounded-md bg-gray-100 hover:bg-blue-50 hover:text-blue-700 text-gray-600 text-[11px] font-medium border border-gray-200 transition-colors"
                                  >
                                    {preset}
                                  </button>
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      )
                    })()}
                  </div>

                  {/* Gruppe 3: Aufgabenauswahl / Aufgabentypen mit lokalen Mengen */}
                  <div data-primary-decision-group="3">
                    <div className="flex items-center justify-between mb-1.5 flex-wrap gap-1">
                      <label className="text-xs font-semibold text-gray-700">
                        Aufgabentypen ({currentFach}):
                      </label>
                      <div className="flex items-center gap-2">
                        {subjectActiveTypes.length > 3 && formValues.seitenumfang === '1 DIN-A4-Seite (Kompakt)' && (
                          <span className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded">
                            Tipp: 3–4 für 1 Seite
                          </span>
                        )}
                        <span className="text-[11px] text-gray-400">
                          {subjectActiveTypes.length} aktiv
                        </span>
                      </div>
                    </div>
                    {basicTopic && <BasicTablesControls settings={basicTables} onChange={changeBasicTables} division={/Division|divide/.test(formValues.thema)} />}
                    {isMath ? (
                      <TaskTypeCards houseFloors={houseFloors} onHouseFloors={value => handleChange('house_floors', value)} densities={taskRowDensities} onDensity={changeTaskDensity} graphicSizes={taskGraphicSizes} onGraphicSize={changeTaskGraphicSize} grade={normGrade} topic={formValues.thema || ''} types={availableTaskTypes} activeTypes={subjectActiveTypes} counts={taskCounts}
                        maximum={taskCountMaximum} onToggle={handleToggleTaskType} onAdjust={handleUpdateTaskCount} demandPlans={taskDemandPlans} onDemandPlan={changeTaskDemandPlan}
                        onCount={(type, count) => setTaskCounts(prev => ({ ...prev, [type]: count }))} />
                    ) : (
                      <SubjectTaskTypeCards
                        types={availableTaskTypes}
                        activeTypes={subjectActiveTypes}
                        counts={taskCounts}
                        densities={taskRowDensities}
                        onDensity={changeTaskDensity}
                        maximum={taskCountMaximum}
                        onToggle={handleToggleTaskType}
                        onAdjust={handleUpdateTaskCount}
                        onCount={(type, count) => setTaskCounts(prev => ({ ...prev, [type]: count }))}
                        showDeutschNiveau={(isDeutsch && !isLocalEnglishPuzzle) || isEnglish}
                        cardLevels={deutschCardLevels}
                        onCardLevel={(type, level) => {
                          worksheetCache.current.tasks.clear()
                          setFormValues(prev => {
                            const nextLevels = readDeutschCardLevels(prev.deutsch_card_levels)
                            if (level === 'all') delete nextLevels[type]
                            else nextLevels[type] = level
                            return {
                              ...prev,
                              deutsch_card_levels: JSON.stringify(nextLevels),
                              ...(level === 'AB I' ? { silbenschrift_aktiv: 'true', use_lineatur: 'true' } : {}),
                              ...(level === 'AB III' ? { silbenschrift_aktiv: 'false' } : {}),
                            }
                          })
                        }}
                      />
                    )}
                  </div>

                  {isMath && <div className="space-y-2" data-math-topic-composer>
                    <button type="button" data-add-math-topic onClick={addMathTopic} disabled={isGenerating || !subjectActiveTypes.length}
                      className="w-full rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700 disabled:opacity-50">
                      Thema behalten &amp; weiteres hinzufügen
                    </button>
                    <p className="text-[11px] text-gray-500">Auswahl übernehmen, dann oben ein anderes Thema derselben Klasse wählen.</p>
                    {mathTopicsForGeneration.length > 0 && <div className="space-y-1.5" aria-label="Themen auf diesem Arbeitsblatt">
                      <p className="text-xs font-semibold text-gray-700">Themen auf diesem Blatt ({mathTopicsForGeneration.length})</p>
                      {mathTopicsForGeneration.map(selection => {
                        const topic = mathTopicIdentity(selection), active = topic.id === mathTopicIdentity(currentMathSelection).id
                        return <div key={topic.id} data-math-topic-id={topic.id} className="rounded-lg border border-gray-200 p-2 text-xs">
                          <p className="font-medium text-gray-800">{topic.title}</p>
                          <div className="mt-1 flex gap-3">
                            <button type="button" data-edit-math-topic disabled={active || isGenerating} onClick={() => handleChange('thema', topic.title)} className="text-blue-700 disabled:text-gray-400" aria-label={`${topic.title} bearbeiten`}>{active ? 'Wird bearbeitet' : 'Bearbeiten'}</button>
                            <button type="button" data-remove-math-topic disabled={mathTopicsForGeneration.length < 2 || isGenerating} onClick={() => removeMathTopic(topic.id)} className="text-red-700 disabled:text-gray-400" aria-label={`${topic.title} entfernen`}>Entfernen</button>
                          </div>
                        </div>
                      })}
                    </div>}
                  </div>}

                  <p className="text-[11px] text-gray-500">Dieses Blatt wird unabhängig bearbeitet. Bei vielen Aufgaben entstehen automatisch Fortsetzungsseiten.</p>


                </>
              ) : (
                tool.inputs
                  .filter((field) => field.id !== 'anzahl_aufgaben')
                  .map((field: ToolInputField) => (
                    <div key={field.id}>
                      <label
                        htmlFor={fieldIdFor(field.id)}
                        className="block text-sm font-medium text-gray-700 mb-1.5"
                      >
                        {field.label}
                        {field.required && (
                          <span className="text-red-400 ml-1" aria-hidden="true">*</span>
                        )}
                      </label>
                      {field.type === 'text' ? (
                        <input
                          id={fieldIdFor(field.id)} data-field-id={field.id}
                          type="text"
                          disabled={isGenerating}
                          value={formValues[field.id] ?? ''}
                          onChange={(e) => handleChange(field.id, e.target.value)}
                          placeholder={field.placeholder}
                          required={field.required}
                          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow bg-white disabled:bg-gray-50 disabled:text-gray-400"
                        />
                      ) : field.type === 'textarea' ? (
                        <textarea
                          id={fieldIdFor(field.id)} data-field-id={field.id}
                          disabled={isGenerating}
                          value={formValues[field.id] ?? ''}
                          onChange={(e) => handleChange(field.id, e.target.value)}
                          placeholder={field.placeholder}
                          required={field.required}
                          rows={field.rows ?? 3}
                          className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow bg-white resize-none disabled:bg-gray-50 disabled:text-gray-400"
                        />
                      ) : field.type === 'select' ? (
                        <div className="relative">
                          <select
                            id={fieldIdFor(field.id)} data-field-id={field.id}
                            disabled={isGenerating}
                            value={formValues[field.id] ?? ''}
                            onChange={(e) => handleChange(field.id, e.target.value)}
                            required={field.required}
                            className="w-full px-3.5 py-2.5 border border-gray-200 rounded-xl text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow bg-white appearance-none cursor-pointer pr-10 disabled:bg-gray-50 disabled:text-gray-400"
                          >
                            <option value="" disabled>Bitte auswählen...</option>
                            {field.options?.filter(opt=>field.id!=='klasse'||!isWorksheet||!isEnglish||/^[34]/.test(opt)).map((opt) => (
                              <option key={opt} value={opt}>{opt}</option>
                            ))}
                          </select>
                          <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                        </div>
                      ) : field.type === 'number' ? (
                        <input
                          id={fieldIdFor(field.id)} data-field-id={field.id}
                          type="number"
                          disabled={isGenerating}
                          min={field.min ?? 1}
                          max={field.max ?? 10}
                          value={formValues[field.id] ?? ''}
                          onChange={(e) => handleChange(field.id, e.target.value)}
                          required={field.required}
                          className="w-24 px-3 py-2 border rounded-lg text-center font-semibold text-gray-800"
                        />
                      ) : null}
                      {field.helperText && (
                        <p className="flex items-start gap-1.5 mt-1.5 text-xs text-gray-400">
                          <Info className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                          {field.helperText}
                        </p>
                      )}
                    </div>
                  ))
              )}
            </div>

            {/* Generate & Cancel Buttons */}
            <div className="px-6 pb-6 space-y-2">
              {isGenerating ? (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="w-full flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl font-semibold text-sm bg-red-50 hover:bg-red-100 text-red-600 border border-red-200 transition-colors"
                >
                  <Square className="w-4 h-4 fill-current" />
                  <span>Generierung stoppen</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => void handleGenerate(isWorksheet && Boolean(output))}
                  disabled={!isFormValid || isGenerating}
                  className={`
                    w-full flex items-center justify-center gap-2.5 py-3.5 px-4 rounded-xl font-semibold text-sm transition-all
                    ${isFormValid && !isGenerating
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow-md active:scale-[0.98]'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }
                  `}
                >
                  <Wand2 className="w-4 h-4" />
                  <span>
                    {isGenerating
                      ? 'Arbeitsblatt wird generiert...'
                      : isWorksheet
                      ? output
                        ? 'Neu würfeln'
                        : 'Arbeitsblatt generieren'
                      : output
                      ? 'Erneut generieren'
                      : 'KI-Text generieren'}
                  </span>
                  <Sparkles className="w-4 h-4 opacity-70" />
                </button>
              )}

              {!isFormValid && (
                <p className="text-xs text-center text-amber-600 mt-2 font-medium">
                  {!(formValues.klasse ?? '').trim()
                    ? '⚠️ Bitte wähle eine Jahrgangsstufe (1. bis 4. Klasse) aus.'
                    : isWorksheet && currentSelectedTaskTypes.length === 0
                    ? '⚠️ Bitte wähle mindestens einen Aufgabentyp aus.'
                    : basicTopic && !basicTables.rows.length ? 'Bitte wähle mindestens eine Reihe aus.'
                    : 'Bitte alle Pflichtfelder ausfüllen.'}
                </p>
              )}

            </div>
          </div>


        </div>

        {/* Rechte Spalte – Output (3/5) */}
        <div className="generator-output lg:col-span-3">
          <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden min-h-[550px] flex flex-col">
            {/* Output-Header */}
            <div className="no-print px-6 py-4 border-b border-gray-100 bg-gray-50/50 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="font-semibold text-gray-900 text-sm">{tool.outputLabel}</h2>
                <div className="flex items-center gap-2 mt-0.5">
                  {isGenerating ? (
                    <span className="flex items-center gap-1.5 text-xs text-blue-600 font-medium">
                      <span className="w-2 h-2 rounded-full bg-blue-600 animate-ping" />
                      Wird live generiert...
                    </span>
                  ) : output ? (
                    <span className="text-xs text-gray-400">
                      {wordCount} Wörter · {charCount} Zeichen
                    </span>
                  ) : (
                    <p className="text-xs text-gray-400">KI-generierter Text erscheint hier</p>
                  )}
                </div>
              </div>

              {/* View-Switcher & Action Buttons */}
              <div className="flex items-center gap-2 flex-wrap">
                {output && (
                  <div className="inline-flex rounded-lg bg-gray-100 p-0.5 border border-gray-200 text-xs">
                    <button
                      type="button"
                      onClick={() => setViewMode('worksheet')}
                      className={`
                        inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors
                        ${viewMode === 'worksheet' ? 'bg-white text-blue-700 shadow-xs' : 'text-gray-600 hover:text-gray-900'}
                      `}
                    >
                      <Layout className="w-3.5 h-3.5" />
                      <span>Arbeitsblatt (A4)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('markdown')}
                      className={`
                        inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors
                        ${viewMode === 'markdown' ? 'bg-white text-blue-700 shadow-xs' : 'text-gray-600 hover:text-gray-900'}
                      `}
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Text-Ansicht</span>
                    </button>
                  </div>
                )}

                {/* Kopieren */}
                {output && (
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-green-600" />
                        <span className="text-green-700">Kopiert!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-gray-500" />
                        <span>Kopieren</span>
                      </>
                    )}
                  </button>
                )}

                {/* Drucken */}
                {output && viewMode === 'markdown' && (
                  <button
                    type="button"
                    onClick={handlePrint}
                    title="Drucken / PDF"
                    className="p-1.5 rounded-lg text-gray-500 hover:text-gray-700 hover:bg-gray-100 transition-colors"
                  >
                    <Printer className="w-4 h-4" />
                  </button>
                )}

                {/* Zurücksetzen */}
                {output && (
                  <button
                    type="button"
                    onClick={() => setOutput('')}
                    disabled={isGenerating}
                    title="Ausgabe leeren"
                    className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors disabled:opacity-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Fehlermeldung */}
            {errorMessage && (
              <div className="no-print m-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-800">
                <div className="flex items-start gap-3">
                  <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
                  <div className="flex-1 text-sm">
                    <p className="font-semibold text-red-900">Fehler bei der Generierung</p>
                    <p className="mt-1 text-red-700 text-xs leading-relaxed">{errorMessage}</p>
                    {errorMessage.includes('Ollama') && (
                      <div className="mt-3 p-3 bg-white/70 rounded-lg border border-red-200 text-xs text-red-900 font-mono">
                        Terminal: <code className="bg-red-100 px-1.5 py-0.5 rounded">ollama run qwen2.5:14b</code>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* Output-Inhalt: Streng an hasGenerated gekoppelt */}
            {(hasGenerated || documentPageIds.length > 1) && (documentOutput || isGenerating) ? (
              viewMode === 'worksheet' ? (
                /* ── ARBEITSBLATT-ANSICHT (DIN A4) ──────────────── */
                <div className="flex-1 min-h-0 flex flex-col">
                  {hasParamsChangedSinceLastGen && !(isMath || isDeutsch || isHsu || isLocalEnglishPuzzle) && (
                    <div className="no-print bg-amber-50 border-b border-amber-200 px-4 py-2 flex items-center justify-between gap-3 text-xs text-amber-900 animate-fadeIn">
                      <div className="flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                        <span><strong>Parameter geändert:</strong> Die aktuellen Aufgaben bleiben stabil. Klicke auf &bdquo;Arbeitsblatt aktualisieren&ldquo;, um das Blatt mit den geänderten Einstellungen zu erstellen.</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleGenerate()}
                        disabled={isGenerating}
                        className="px-2.5 py-1 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold transition-colors cursor-pointer flex-shrink-0"
                      >
                        Arbeitsblatt aktualisieren
                      </button>
                    </div>
                  )}
                  <ArbeitsblattPreview
                    printAreaId={fieldIdFor('arbeitsblatt-print-area')}
                    onCopy={handleCopy}
                    copied={copied}
                    identityFields={identityFields}
                    onIdentityFieldsChange={setIdentityFields}
                    onStudentHeaderChange={show => setFormValues(prev => ({ ...prev, show_student_header: String(show) }))}
                    onNotenrasterChange={show => handleChange('show_notenraster', show ? 'true' : 'false')}
                    probearbeitGroup={probearbeitGroup}
                    onProbearbeitGroupChange={handleProbearbeitGroupChange}
                    onShareWorksheet={handleShareWorksheet}
                    shareCopied={shareCopied}
                    tripletTier={tripletTier}
                    onTripletTierChange={handleTripletTierChange}
                    onBuildBatchPacket={handleBuildBatchPacket}
                    onMoveTask={handleMoveTask}
                    onRemoveTask={handleRemoveTask}
                    onOpenEvaluator={() => setEvaluatorOpen(true)}
                    onOpenCorrection={() => {
                      const rawFach = formValues.fach || 'Mathematik'
                      const subj: CorrectionSubject =
                        rawFach === 'Deutsch' ||
                        rawFach === 'Sachunterricht (HSU)' ||
                        rawFach === 'Englisch'
                          ? rawFach
                          : 'Mathematik'
                      const gradeNum = Math.min(
                        4,
                        Math.max(1, Number.parseInt((formValues.klasse || '2').match(/\d+/)?.[0] || '2', 10))
                      ) as 1 | 2 | 3 | 4
                      const spec = extractCorrectionSpecFromWorksheet({
                        title: documentTitle || formValues.thema || `${subj}-Probe · ${gradeNum}. Klasse`,
                        subject: subj,
                        grade: gradeNum,
                        regionId: classDna.region,
                        tasks: parsedTasksForTools,
                      })
                      try {
                        sessionStorage.setItem(CORRECTION_TRANSFER_KEY, encodeCorrectionTransferPayload(spec))
                      } catch {
                        // Continue gracefully even if sessionStorage is unavailable
                      }
                      window.location.href = '/dashboard/werkzeug/korrektur?from=editor'
                    }}
                    onOpenLiveRoom={() => {
                      const rawFach = formValues.fach || 'Mathematik'
                      const subj: LiveQuizSubject =
                        rawFach === 'Deutsch' ||
                        rawFach === 'Sachunterricht (HSU)' ||
                        rawFach === 'Englisch'
                          ? rawFach
                          : 'Mathematik'
                      const gradeNum = Math.min(
                        4,
                        Math.max(1, Number.parseInt((formValues.klasse || '2').match(/\d+/)?.[0] || '2', 10))
                      ) as 1 | 2 | 3 | 4
                      const deck = buildQuizFromWorksheet({
                        title: documentTitle || formValues.thema || `${subj}-Quiz · ${gradeNum}. Klasse`,
                        subject: subj,
                        grade: gradeNum,
                        tasks: parsedTasksForTools,
                      })
                      try {
                        sessionStorage.setItem(LIVEROOM_TRANSFER_KEY, JSON.stringify(deck))
                      } catch {
                        // Continue gracefully even if sessionStorage is unavailable
                      }
                      window.location.href = '/dashboard/werkzeug/lernraum?from=editor'
                    }}
                    regionId={classDna.region}
                    inclusionMode={classDna.inclusionMode}
                    showSelfCheckSmiley={classDna.showSelfCheckSmiley}
                    parentFooterLang={classDna.parentFooterLang}
                    printFormat={printFormat}
                    onPrintFormatChange={setPrintFormat}
                    smartboardOpen={smartboardOpen}
                    onSmartboardOpenChange={setSmartboardOpen}
                    preferredFont={classDnaCustomized ? classDna.defaultFont : undefined}
                    preferredColorMode={classDnaCustomized ? classDna.defaultColorMode : undefined}
                    worksheetVersion={worksheetVersion}
                    rawContent={documentOutput}
                    activeDocumentPage={activeDocumentPage}
                    onSelectDocumentPage={(_id, index) => selectPhysicalPage(index || 0)}
                    onDocumentLayout={receiveDocumentLayout}
                    onDocumentTitleChange={setDocumentTitle}
                    onTaskTextChange={editDocumentTaskText}
                    onInlineTextOverrideChange={editDocumentInlineText}
                    customizationSource="shared-document"
                    toolName={tool.name}
                    formValues={formValues}
                    taskCounts={isLocalEnglishPuzzle ? resolveLocalLanguageSelection(subjectActiveTypes, taskCounts).taskCounts : isDeutsch ? resolveDeutschTaskSelection(subjectActiveTypes, taskCounts).taskCounts : taskCounts}
                    selectedTaskTypes={lastGeneratedChips || subjectActiveTypes}
                    onSwitchToMultiPage={() => handleChange('seitenumfang', '2 Seiten (Ausführlich)')}
                    isGenerating={isGenerating}
                    illustrationUrl={illustrationUrl}
                    isGeneratingImage={isGeneratingImage}
                    onRegenerateIllustration={() => generateIllustration()}
                    onToggleIllustrationPosition={(pos) =>
                      handleChange('illustration_position', pos)
                    }
                  />
                </div>
              ) : (
                /* ── REINE TEXT- / MARKDOWN-ANSICHT ──────────────── */
                <div className="flex-1 p-6 overflow-y-auto">
                  <div className="prose prose-sm max-w-none prose-headings:font-bold prose-headings:text-gray-900 prose-p:text-gray-700 prose-p:leading-relaxed prose-table:border prose-th:bg-gray-50 prose-th:border prose-td:border prose-th:p-2 prose-td:p-2">
                    <MarkdownOutput content={output} />
                    {isGenerating && (
                      <span className="inline-block w-2 h-4 bg-blue-600 animate-pulse ml-1 align-middle rounded-sm" />
                    )}
                  </div>
                </div>
              )
            ) : isWorksheet && !errorMessage ? <BlankWorksheet /> : !errorMessage ? (
              /* Platzhalter wenn noch nicht auf "Generieren" geklickt wurde */
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center bg-slate-50/50">
                <div className="w-20 h-20 bg-blue-100/70 text-blue-600 rounded-2xl flex items-center justify-center mb-5 shadow-xs">
                  <Wand2 className="w-9 h-9 text-blue-600" />
                </div>
                <h3 className="text-base font-bold text-gray-800 mb-2">
                  Bereit zur Generierung
                </h3>
                <p className="text-sm text-gray-500 max-w-md leading-relaxed mb-6">
                  Wähle links die Jahrgangsstufe, das Lehrplanthema und die gewünschten Aufgabentypen aus.
                  Klicke anschließend auf <strong>&bdquo;Arbeitsblatt generieren&ldquo;</strong>, um das druckfertige DIN-A4-Arbeitsblatt mit stabilen Zufallszahlen zu erstellen.
                </p>
                <button
                  type="button"
                  onClick={() => void handleGenerate()}
                  disabled={!isFormValid || isGenerating}
                  className={`
                    inline-flex items-center gap-2.5 px-6 py-3 rounded-xl font-semibold text-sm transition-all
                    ${isFormValid && !isGenerating
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm hover:shadow active:scale-[0.98] cursor-pointer'
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                    }
                  `}
                >
                  <Wand2 className="w-4 h-4" />
                  <span>Jetzt Arbeitsblatt generieren</span>
                  <Sparkles className="w-4 h-4 opacity-75" />
                </button>
                <div className="mt-6 flex items-center gap-2 px-3.5 py-1.5 bg-blue-50 border border-blue-100 rounded-full text-xs text-blue-700 font-medium">
                  <Sparkles className="w-3.5 h-3.5 text-blue-500 flex-shrink-0" />
                  <span>100 % deterministische Zufallszahlen & SVG-Grafiken (LehrplanPLUS Bayern)</span>
                </div>
              </div>
            ) : null}
          </div>
        </div>

        {isWorksheet && workbenchDrawerOpen && (
          <div
            aria-hidden="true"
            onClick={() => setWorkbenchDrawerOpen(false)}
            className="no-print absolute inset-0 z-30 bg-black/15 backdrop-blur-[1px]"
          />
        )}

        {isWorksheet && <aside data-worksheet-advanced data-drawer-open={workbenchDrawerOpen ? 'true' : 'false'} aria-hidden={!workbenchDrawerOpen} className="worksheet-advanced no-print" aria-label="Erweiterte Einstellungen">
                    <div className="flex items-center justify-between gap-2 pb-2.5 mb-3 border-b border-gray-200">
                      <span className="text-xs font-semibold text-gray-900 tracking-tight">
                        {rightWorkbenchTab === 'helfer' ? 'KI-Helfer & Verlauf' : rightWorkbenchTab === 'archiv' ? 'Gespeicherte Blätter' : 'Blatt-Optionen & Differenzierung'}
                      </span>
                      <button
                        type="button"
                        onClick={() => setWorkbenchDrawerOpen(false)}
                        aria-label="Seitenleiste schließen"
                        className="inline-flex h-7 w-7 items-center justify-center rounded-lg text-gray-400 hover:bg-gray-100 hover:text-gray-700 transition-colors"
                      >
                        <X className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                    <div
                      role="tablist"
                      aria-label="Werkbank-Bereiche"
                      className="grid grid-cols-3 gap-1 p-1 mb-3 rounded-xl bg-gray-100 border border-gray-200 text-[11px] font-semibold"
                    >
                      {([
                        ['helfer', 'KI-Helfer'],
                        ['format', 'Optionen'],
                        ['archiv', 'Archiv'],
                      ] as const).map(([tabId, label]) => (
                        <button
                          key={tabId}
                          type="button"
                          role="tab"
                          data-workbench-tab={tabId}
                          aria-selected={rightWorkbenchTab === tabId}
                          onClick={() => setRightWorkbenchTab(tabId)}
                          className={`min-h-[32px] rounded-lg transition-colors ${
                            rightWorkbenchTab === tabId
                              ? 'bg-white text-slate-900 shadow-sm border border-gray-200'
                              : 'text-gray-600 hover:text-gray-900 border border-transparent'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>

                    <div className={rightWorkbenchTab === 'format' ? 'block' : 'hidden'}>
                      <div id="worksheet-tools-slot" />
                    </div>

                    <div className={rightWorkbenchTab === 'helfer' ? 'space-y-2.5' : 'hidden'}>
                      <WorksheetAssistantPanel
                        currentState={{
                          subject: (formValues.fach as 'Mathematik' | 'Deutsch' | 'Sachunterricht (HSU)' | 'Englisch') || 'Mathematik',
                          grade: normGrade as 1 | 2 | 3 | 4,
                          topicId: isMath ? resolveMathTopicRoute(normGrade, formValues.thema)?.id : undefined,
                          topicTitle: formValues.thema,
                          activeCardKeys: subjectActiveTypes.map(t => {
                            if (!isMath) return t
                            const routeId = resolveMathTopicRoute(normGrade, formValues.thema)?.id
                            return (routeId && mathCard(routeId, t)?.type) || MATHE_LABEL_TO_KEY[t] || t
                          }),
                          demandPlans: taskDemandPlans,
                          graphicStyle: sheetGraphicStyle === 'illustrated' ? 'illustrated' : 'classic',
                          documentTitle,
                          showNotenraster: formValues.show_notenraster === 'true',
                          deutschCardLevels,
                          taskCounts,
                        }}
                        onApplyPlan={applyAssistantPlan}
                        onUndoLastPlan={undoAssistantPlan}
                        canUndoPlan={assistantUndoSnapshot !== null}
                      />
                      <WorksheetHistoryControls />
                    </div>

                    <div className={rightWorkbenchTab === 'archiv' ? 'space-y-2.5' : 'hidden'}>
                      {archiveMounted && <UnifiedWorksheetArchive />}
                    </div>

                    <div className={rightWorkbenchTab === 'format' ? 'space-y-2.5 text-xs text-slate-600' : 'hidden'}>
                      <p className="rounded-lg border border-gray-200 bg-gray-50 p-2.5 leading-relaxed">
                        Schaltflächen für <strong>Schüler/Lösung</strong>, <strong>Probearbeit A/B</strong>, <strong>3-fach-Differenzierung</strong>, <strong>A5/A6/Tafel</strong>, <strong>Word</strong> und <strong>Druck</strong> stehen oben immer griffbereit. Nutze das Menü unten für Lineatur, Rechenkästchen und Zahlenmauern.
                      </p>
                      <p className="rounded-lg border border-gray-200 bg-white p-2.5 text-[11px] leading-relaxed text-slate-500">
                        Tastenkürzel: <strong>Alt+P</strong> Probearbeit · <strong>Alt+S</strong> Tafelansicht · <strong>Alt+R</strong> Neue Zahlen
                      </p>
                    </div>
                    <details className="group rounded-xl border border-gray-200 bg-white transition-all overflow-hidden">
                      <summary className="flex items-center justify-between p-3.5 text-xs font-semibold text-gray-800 cursor-pointer select-none hover:bg-gray-50 list-none">
                        <div className="flex items-center gap-2">
                          <Sliders className="w-4 h-4 text-blue-600" />
                          <span>Differenzierung & erweiterte Einstellungen</span>
                        </div>
                        <ChevronDown className="w-4 h-4 text-gray-400 transition-transform group-open:rotate-180" />
                      </summary>
                      <div className="p-3.5 pt-0 border-t border-gray-100 space-y-4 text-xs mt-3">
                        {/* Thematischer Kontext */}
                        <div>
                          <label htmlFor={fieldIdFor('kontext')} className="block font-medium text-gray-700 mb-1">
                            Thematischer Kontext (optional):
                          </label>
                          <input
                            id={fieldIdFor('kontext')} data-field-id="kontext"
                            type="text"
                            disabled={isGenerating}
                            value={formValues.kontext ?? ''}
                            onChange={(e) => handleChange('kontext', e.target.value)}
                            placeholder="z.B. Schulkiosk, Bauernhof, Fußball – macht die Aufgaben lebensnaher"
                            className="w-full px-3 py-2 border border-gray-200 rounded-lg text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white disabled:bg-gray-50 disabled:text-gray-400"
                          />
                        </div>

                        {/* Differenzierungs-Modus / Anforderungsbereich */}
                        {isMath ? (
                          <div className="space-y-2">
                            <p className="text-gray-600 leading-relaxed">Anforderungsbereiche beschreiben die Denkaufgabe, unabhängig von Schwierigkeit und Hilfen.</p>
                            {demandBlockLabel && (!demandCard?.legacyOnly || subjectActiveTypes.includes(demandCard.label)) ? (
                              <>
                                <label htmlFor={fieldIdFor('math-demand-mode')} className="block font-medium text-gray-700">
                                  Anforderungsbereich für „{demandBlockLabel}“
                                </label>
                                <select
                                  id={fieldIdFor('math-demand-mode')} data-field-id="math-demand-mode"
                                  value={formValues.math_demand_mode || 'mixed'}
                                  onChange={event => handleChange('math_demand_mode', event.target.value)}
                                  className="w-full rounded-lg border border-gray-300 bg-white p-2 text-xs"
                                >
                                  {MATH_DEMAND_OPTIONS.map(option => (
                                    <option key={option.value} value={option.value}>{option.label}</option>
                                  ))}
                                </select>
                                <p className="text-gray-500 text-[11px]">
                                  Aktiviere dazu den Aufgabenblock „{demandBlockLabel}“. Gemischt enthält ab 3 Aufgaben alle drei Bereiche; bei 1 oder 2 Aufgaben AB I bzw. AB I und II.
                                </p>
                              </>
                            ) : (
                              <p className="text-gray-500">Für dieses Thema ist noch kein eigener Untersuchungsblock mit AB-Auswahl verfügbar.</p>
                            )}
                          </div>
                        ) : (
                          <div>
                            <label className="block font-medium text-gray-700 mb-1.5">
                              Differenzierungs-Modus:
                            </label>
                            <div className="space-y-1.5">
                              {[
                                'Alle Niveaustufen auf einem Blatt (Stern-System)',
                                '3 separate Blätter (Basis / Standard / Experte)',
                              ].map((opt) => {
                                const isSelected = formValues.diff_modus === opt
                                return (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => handleChange('diff_modus', opt)}
                                    className={`
                                      w-full py-2 px-3 rounded-lg border text-left font-medium transition-all
                                      ${
                                        isSelected
                                          ? 'bg-blue-50 border-blue-400 text-blue-700 shadow-2xs'
                                          : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                                      }
                                    `}
                                  >
                                    {opt}
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        )}

                        {/* Steine in der untersten Reihe bei Zahlenmauern */}
                        {isMath && subjectActiveTypes.some(type => /zahlenmauer/i.test(type)) && topicCfg && (
                          <div>
                            <label className="block font-medium text-gray-700 mb-1" htmlFor={fieldIdFor('wall-rows')}>
                              Steine in der untersten Reihe (Zahlenmauern)
                            </label>
                            <select
                              id={fieldIdFor('wall-rows')} data-field-id="wall-rows"
                              className="w-full rounded border border-gray-300 bg-white px-2 py-1.5 text-xs"
                              value={Math.min(Number(formValues.wall_rows || 3), maxZahlenmauerRows(topicCfg.maxNumber, topicCfg.allowCarry))}
                              onChange={event => handleChange('wall_rows', event.target.value)}
                            >
                              {Array.from({ length: maxZahlenmauerRows(topicCfg.maxNumber, topicCfg.allowCarry) - 2 }, (_, i) => (
                                <option key={i + 3} value={i + 3}>{i + 3} Steine</option>
                              ))}
                            </select>
                          </div>
                        )}

                        {/* Zusatzoptionen (Fachabhängige Checkboxen) */}
                        <div className="space-y-2 pt-2 border-t border-gray-100">
                          {(formValues.fach || 'Deutsch') === 'Mathematik' ? (
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={formValues.show_rechenkaestchen !== 'false'}
                                onChange={(e) =>
                                  handleChange(
                                    'show_rechenkaestchen',
                                    e.target.checked ? 'true' : 'false'
                                  )
                                }
                                className="w-4 h-4 text-blue-600 rounded focus:ring-0 cursor-pointer"
                              />
                              <span className="text-gray-700 font-medium">
                                Kariertes Rechenkästchen-Feld anzeigen
                              </span>
                            </label>
                          ) : isDeutsch && (normGrade === 1 || normGrade === 2 || normGrade === 3 || normGrade === 4) ? (
                            <>
                              <label className="flex items-center gap-2 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={formValues.silbenschrift_aktiv !== 'false'}
                                  onChange={(e) =>
                                    handleChange(
                                      'silbenschrift_aktiv',
                                      e.target.checked ? 'true' : 'false'
                                    )
                                  }
                                  className="w-4 h-4 text-blue-600 rounded focus:ring-0 cursor-pointer"
                                />
                                <span className="text-gray-700 font-medium">
                                  Zweifarbige Silbenschrift (Blau/Rot)
                                </span>
                              </label>
                              <label className="flex items-center gap-2 cursor-pointer select-none">
                                <input
                                  type="checkbox"
                                  checked={formValues.use_lineatur !== 'false'}
                                  onChange={(e) =>
                                    handleChange(
                                      'use_lineatur',
                                      e.target.checked ? 'true' : 'false'
                                    )
                                  }
                                  className="w-4 h-4 text-blue-600 rounded focus:ring-0 cursor-pointer"
                                />
                                <span className="text-gray-700 font-medium">
                                  {normGrade === 4
                                    ? 'Schreiblinien: Lineatur 4. Klasse (einzeilig)'
                                    : normGrade === 3
                                    ? 'Schreiblinien: Lineatur 3. Klasse (zweizeilig)'
                                    : normGrade === 2
                                    ? 'Schreiblinien: Lineatur 2. Klasse (dreizeilig mit Grundlinie)'
                                    : 'Schreiblinien: Lineatur 1. Klasse (mit Häuschen)'}
                                </span>
                              </label>
                            </>
                          ) : (
                            <label className="flex items-center gap-2 cursor-pointer select-none">
                              <input
                                type="checkbox"
                                checked={formValues.show_wortspeicher !== 'false'}
                                onChange={(e) =>
                                  handleChange(
                                    'show_wortspeicher',
                                    e.target.checked ? 'true' : 'false'
                                  )
                                }
                                className="w-4 h-4 text-blue-600 rounded focus:ring-0 cursor-pointer"
                              />
                              <span className="text-gray-700 font-medium">
                                Wortspeicher-Box oben anzeigen
                              </span>
                            </label>
                          )}

                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={formValues.show_loesung !== 'false'}
                              onChange={(e) =>
                                handleChange('show_loesung', e.target.checked ? 'true' : 'false')
                              }
                              className="w-4 h-4 text-blue-600 rounded focus:ring-0 cursor-pointer"
                            />
                            <span className="text-gray-700 font-medium">
                              Separates Lösungsblatt am Ende anhängen
                            </span>
                          </label>

                          <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input
                              type="checkbox"
                              checked={formValues.show_notenraster === 'true'}
                              onChange={(e) =>
                                handleChange('show_notenraster', e.target.checked ? 'true' : 'false')
                              }
                              className="w-4 h-4 text-blue-600 rounded focus:ring-0 cursor-pointer"
                            />
                            <span className="text-gray-700 font-medium">
                              Punkte-/Notenraster oben rechts (___ / 20 P. Note: ___)
                            </span>
                          </label>
                        </div>
                      </div>
                    </details>
        </aside>}
      </div>
      {isWorksheet && <footer data-page-footer className="worksheet-page-footer no-print" aria-label="Seiten des Arbeitsblatts">
        <nav aria-label="Seite bearbeiten">
          {physicalPageOwners.map((id, index) => <button key={`${id}-${index}`} type="button" data-select-page={index}
                      aria-pressed={physicalPageOwners.indexOf(activeDocumentPage) === index} disabled={isGenerating || !documentLayoutReady}
                      onClick={() => selectPhysicalPage(index)}>Seite {index + 1}</button>)}
        </nav>
        <button type="button" data-add-page onClick={addDocumentPage} disabled={isGenerating || !documentLayoutReady} aria-label="Seite hinzufügen">+ Seite</button>
        <button type="button" data-remove-page onClick={removeDocumentPage} disabled={activeDocumentPage === '0' || isGenerating || !documentLayoutReady}
          aria-label="Ausgewählte Seite entfernen" title={activeDocumentPage === '0' ? 'Seite 1 bleibt immer bestehen' : 'Ausgewählte Seite entfernen'}>− Seite</button>
        <span aria-live="polite" className="hidden sm:inline">Aufgaben für Seite {Math.max(0, physicalPageOwners.indexOf(activeDocumentPage)) + 1}</span>
        <div className="ml-auto flex items-center gap-1" role="group" aria-label="Werkbank öffnen">
          <button
            type="button"
            data-drawer-trigger="helfer"
            aria-expanded={workbenchDrawerOpen && rightWorkbenchTab === 'helfer'}
            onClick={() => toggleWorkbenchDrawer('helfer')}
            className={`!inline-flex items-center gap-1.5 !rounded-lg !border !px-2.5 !py-1 !text-xs font-medium ${
              workbenchDrawerOpen && rightWorkbenchTab === 'helfer'
                ? '!bg-slate-900 !text-white !border-slate-900'
                : '!border-gray-200 !bg-white !text-gray-700 hover:!bg-gray-50'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>KI-Helfer</span>
          </button>
          <button
            type="button"
            data-drawer-trigger="format"
            aria-expanded={workbenchDrawerOpen && rightWorkbenchTab === 'format'}
            onClick={() => toggleWorkbenchDrawer('format')}
            className={`!inline-flex items-center gap-1.5 !rounded-lg !border !px-2.5 !py-1 !text-xs font-medium ${
              workbenchDrawerOpen && rightWorkbenchTab === 'format'
                ? '!bg-slate-900 !text-white !border-slate-900'
                : '!border-gray-200 !bg-white !text-gray-700 hover:!bg-gray-50'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Optionen</span>
          </button>
          <button
            type="button"
            data-drawer-trigger="archiv"
            aria-expanded={workbenchDrawerOpen && rightWorkbenchTab === 'archiv'}
            onClick={() => toggleWorkbenchDrawer('archiv')}
            className={`!inline-flex items-center gap-1.5 !rounded-lg !border !px-2.5 !py-1 !text-xs font-medium ${
              workbenchDrawerOpen && rightWorkbenchTab === 'archiv'
                ? '!bg-slate-900 !text-white !border-slate-900'
                : '!border-gray-200 !bg-white !text-gray-700 hover:!bg-gray-50'
            }`}
          >
            <span>Archiv</span>
          </button>
        </div>
      </footer>}
      {isWorksheet && evaluatorOpen && (
        <ProbearbeitEvaluator
          open={true}
          onClose={() => setEvaluatorOpen(false)}
          totalPoints={computeWorksheetTotalPoints(parsedTasksForTools) || 20}
          regionId={classDna.region}
          tasks={parsedTasksForTools}
          onCreateRemedialSheet={handleCreateRemedialSheet}
        />
      )}
    </div>
  )
}

