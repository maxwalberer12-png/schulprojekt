'use client'
import { requireWorksheetExportLogin } from '@/lib/worksheetExportAccess'
import { inspectDocumentLayout } from '@/lib/worksheetDocument'
import { useState, useMemo, useEffect, useRef } from 'react'
import { useWorksheetHistoryParticipant } from './WorksheetHistory'
import { canAddWorkGrid, normalizeWorkGridRows, hasWorkGrid, workGridSingleTask } from '@/lib/mathWorkGrid'
import { mathTaskDemandLevel, splitPlannedTasksByDemandLevel } from '@/lib/mathTaskDemandPlan'
import { Sparkles } from 'lucide-react'
import { GeneratedTask } from '@/types/tools'
import { useTaskIllustrations } from '@/components/TaskIllustrations'
import { isLocalLanguageType } from '../lib/generators/englisch/localTaskContract'
import { isMathWorksheet, usesMeasuredWorksheetLayout, isCompositeSingleMathTask, estimateMathTaskHeight, paginateMathTasks, inspectMathWorksheetLayout, updateMathMeasurementSafetyBuffer, getMathTaskGridCols, MATH_A4_INNER_WIDTH_PX, MATH_A4_PRINTABLE_HEIGHT_PX, type MathDomMeasurementSnapshot, type TaskDomMeasurement } from '@/lib/mathWorksheetPagination'
import type { ImagePosition, ArbeitsblattPreviewProps, ParsedWorksheetState } from './ArbeitsblattPreviewTypes'

export function useArbeitsblattPreview({
  printAreaId = 'arbeitsblatt-print-area',
  worksheetVersion = 0,
  rawContent,
  formValues = {},
  taskCounts,
  illustrationUrl = null,
  imageUrl = null,
  isGeneratingImage = false,
  onRegenerateIllustration,
  onToggleIllustrationPosition,
  onSwitchToMultiPage,
  identityFields: controlledIdentityFields,
  onIdentityFieldsChange,
  onStudentHeaderChange,
  onNotenrasterChange,
  probearbeitGroup = 'A',
  onProbearbeitGroupChange,
  onShareWorksheet,
  shareCopied = false,
  tripletTier = null,
  onTripletTierChange,
  onBuildBatchPacket,
  onOpenEvaluator,
  onOpenCorrection,
  onOpenLiveRoom,
  printFormat: controlledPrintFormat,
  onPrintFormatChange,
  smartboardOpen: controlledSmartboardOpen,
  onSmartboardOpenChange,
  preferredFont,
  preferredColorMode,
  regionId,
  parentFooterLang,
  inclusionMode,
  customizationSource,
}: ArbeitsblattPreviewProps) {
  // ── Umschalter: [ 📝 Schülerblatt (Standard) | 🔑 Lösungsblatt ] ──
  // Document-only header settings: deliberately excluded from generation/cache inputs.
  const [localIdentityFields, setLocalIdentityFields] = useState(() => ({
    name: { visible: formValues.show_student_header !== 'false', text: '' },
    klasse: { visible: formValues.show_student_header !== 'false', text: '' },
    datum: { visible: formValues.show_student_header !== 'false', text: '' },
  }))
  const identityFields = controlledIdentityFields ?? localIdentityFields
  const setIdentityFields = (fields: typeof identityFields) => {
    setLocalIdentityFields(fields)
    onIdentityFieldsChange?.(fields)
  }
  const showStudentHeader = Object.values(identityFields).some(field => field.visible)
  useEffect(() => {
    if (controlledIdentityFields) return
    setLocalIdentityFields(fields => Object.fromEntries(Object.entries(fields).map(([key, field]) =>
      [key, { ...field, visible: formValues.show_student_header !== 'false' }])) as typeof fields)
  }, [formValues.show_student_header, controlledIdentityFields])
  const changeIdentityField = (key: keyof typeof identityFields, change: Partial<{ visible: boolean; text: string }>) => {
    setIdentityFields({ ...identityFields, [key]: { ...identityFields[key], ...change } })
  }
  const changeStudentHeader = (show: boolean) => {
    setIdentityFields(Object.fromEntries(Object.entries(identityFields).map(([key, field]) =>
      [key, { ...field, visible: show }])) as typeof identityFields)
    onStudentHeaderChange?.(show)
  }
  const [viewTab, setViewTab] = useState<'student' | 'solution'>('student')
  const [printBoth, setPrintBoth] = useState(false)
  const [colorMode, setColorMode] = useState<'color' | 'bw'>('color')
  const [worksheetFont, setWorksheetFont] = useState<'standard' | 'andika' | 'nunito' | 'lexend' | 'atkinson'>('standard')
  const [fontReady, setFontReady] = useState(true)
  const [fontError, setFontError] = useState('')
  const changeWorksheetFont = (font: 'standard' | 'andika' | 'nunito' | 'lexend' | 'atkinson') => {
    if (font === worksheetFont) return
    setFontReady(font === 'standard')
    setFontError('')
    setWorksheetFont(font)
  }
  useEffect(() => {
    if (worksheetFont === 'standard') { setFontReady(true); return }
    let cancelled = false
    const family = { andika: 'WorksheetAndika', nunito: 'WorksheetNunito', lexend: 'WorksheetLexend', atkinson: 'WorksheetAtkinson' }[worksheetFont]
    const loads = [400, 500, 600, 700].flatMap(weight => ['normal', 'italic'].map(style =>
      document.fonts.load(`${style} ${weight} 16px ${family}`, 'ÄÖÜäöüß 0123456789 a g')))
    Promise.all(loads).then(faces => {
      if (faces.some(face => face.length === 0)) throw new Error('Schriftdatei nicht verfügbar')
      if (!cancelled) setFontReady(true)
    }).catch(() => { if (!cancelled) setFontError('Die gewählte Schrift konnte nicht geladen werden. Bitte Standard wählen oder erneut versuchen.') })
    return () => { cancelled = true }
  }, [worksheetFont])
  const printAreaRef = useRef<HTMLDivElement | null>(null)
  const [measureBothMathViews, setMeasureBothMathViews] = useState(false)
  const measurePassRef = useRef<number>(0)
  const [mathPrintCheck, setMathPrintCheck] = useState({ ready: false, errors: [] as string[] })
  const [mathDomSnapshotState, setMathDomSnapshotState] = useState<{
    key: string
    snapshot: MathDomMeasurementSnapshot
  } | null>(null)
  const mathDomSnapshotStateRef = useRef<{
    key: string
    snapshot: MathDomMeasurementSnapshot
  } | null>(null)
  mathDomSnapshotStateRef.current = mathDomSnapshotState

  // ── Vorschau-Skalierung (DIN-A4 Responsive Fit) ───────────────────
  const [zoomMode, setZoomMode] = useState<'fit-width' | 'fit-page' | 'custom'>('fit-page')
  const [customScale, setCustomScale] = useState<number>(1)
  const [containerSize, setContainerSize] = useState<{ width: number; height: number }>({ width: 0, height: 0 })
  const containerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    const el = containerRef.current
    if (!el || typeof ResizeObserver === 'undefined') return
    const updateSize = () => {
      setContainerSize({
        width: el.clientWidth,
        height: el.clientHeight,
      })
    }
    updateSize()
    const ro = new ResizeObserver(updateSize)
    ro.observe(el)
    return () => ro.disconnect()
  }, [])

  const zoomScale = useMemo(() => {
    if (typeof window !== 'undefined' && ((window as any).__isAuditMode || (window as any).__disablePreviewScaling)) {
      return 1
    }
    if (zoomMode === 'custom') {
      return customScale
    }
    if (!containerSize.width) return 1

    const availW = Math.max(1, containerSize.width - 32)
    const fitWScale = Math.min(1.0, availW / 794)

    if (zoomMode === 'fit-page' && containerSize.height) {
      const availH = Math.max(1, containerSize.height - 32)
      const fitHScale = availH / 1122
      return Math.min(fitWScale, fitHScale)
    }

    return fitWScale
  }, [zoomMode, customScale, containerSize])

  const zoomIn = () => {
    const next = Math.min(1.5, Math.round((zoomScale + 0.1) * 10) / 10)
    setZoomMode('custom')
    setCustomScale(next)
  }

  const zoomOut = () => {
    const next = Math.max(0.4, Math.round((zoomScale - 0.1) * 10) / 10)
    setZoomMode('custom')
    setCustomScale(next)
  }

  // Aktive Bild-URL
  const activeImageUrl = formValues.show_illustration === 'false' ? null : imageUrl || illustrationUrl

  // Initiale Bildposition
  const initialPosition = ((): ImagePosition => {
    if (formValues.show_illustration === 'false') return 'hidden'
    const pos = formValues.illustration_position as ImagePosition
    if (
      pos === 'task1' ||
      pos === 'betweenTask1And2' ||
      pos === 'bottom' ||
      pos === 'hidden' ||
      pos === 'header'
    ) {
      return pos
    }
    return 'header'
  })()

  const [imagePosition, setImagePosition] = useState<ImagePosition>(initialPosition)

  useEffect(() => {
    if (formValues.illustration_position) {
      const pos = formValues.illustration_position as ImagePosition
      if (
        pos === 'task1' ||
        pos === 'betweenTask1And2' ||
        pos === 'bottom' ||
        pos === 'hidden' ||
        pos === 'header'
      ) {
        setImagePosition(pos)
      }
    }
  }, [formValues.illustration_position])

  const handleSetPosition = (pos: ImagePosition) => {
    setImagePosition(pos)
    onToggleIllustrationPosition?.(pos)
  }

  const showNotenraster = formValues.show_notenraster === 'true'
  const [foldSolutionStrip, setFoldSolutionStrip] = useState<boolean>(false)
  const effectiveFoldSolutionStrip = !showNotenraster && foldSolutionStrip
  const [qrSelfCheck, setQrSelfCheck] = useState<boolean>(false)
  const effectiveQrSelfCheck = !showNotenraster && qrSelfCheck
  const [localPrintFormat, setLocalPrintFormat] = useState<'a4' | 'a5_half' | 'a6_cards'>('a4')
  const printFormat = controlledPrintFormat ?? localPrintFormat
  const setPrintFormat = (fmt: 'a4' | 'a5_half' | 'a6_cards') => {
    setLocalPrintFormat(fmt)
    onPrintFormatChange?.(fmt)
  }
  const [localSmartboardOpen, setLocalSmartboardOpen] = useState(false)
  const smartboardOpen = controlledSmartboardOpen ?? localSmartboardOpen
  const setSmartboardOpen = (open: boolean) => {
    setLocalSmartboardOpen(open)
    onSmartboardOpenChange?.(open)
  }

  useEffect(() => {
    if (preferredFont && preferredFont !== worksheetFont) {
      changeWorksheetFont(preferredFont)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferredFont])

  useEffect(() => {
    if (preferredColorMode && preferredColorMode !== colorMode) {
      setColorMode(preferredColorMode)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [preferredColorMode])

  const taskCountsKey = useMemo(() => JSON.stringify(taskCounts || {}), [taskCounts])
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const stableTaskCounts = useMemo(() => taskCounts, [taskCountsKey])

  // ── Parser: Zerlegt Output strikt in GeneratedWorksheet ──────────
  const parsed: ParsedWorksheetState = useMemo(() => {
    const defaultTitle = formValues.thema || formValues.titel || 'Mathematik-Arbeitsblatt'
    const rawKlasse = formValues.klasse || ''
    const matchKlasse = String(rawKlasse).match(/\d+/)
    const normGrade = matchKlasse ? parseInt(matchKlasse[0], 10) : 1

    if (!rawContent || rawContent.trim() === '') {
      return {
        title: defaultTitle,
        tasks: [],
        isFallback: false,
        rawFallback: '',
      }
    }

    const trimmedRaw = rawContent.trim()

    // 1. Versuch: Strukturiertes JSON
    if (trimmedRaw.startsWith('{') || trimmedRaw.startsWith('[') || trimmedRaw.startsWith('```')) {
      const cleanJson = trimmedRaw
        .replace(/^```(?:json)?\s*/i, '')
        .replace(/```\s*$/i, '')
        .trim()

      try {
        let parsedObj: unknown = null
        try {
          parsedObj = JSON.parse(cleanJson)
        } catch {
          const match = cleanJson.match(/\{[\s\S]*\}|\[[\s\S]*\]/)
          if (match) {
            parsedObj = JSON.parse(match[0])
          }
        }

        if (parsedObj && typeof parsedObj === 'object') {
          const rec = parsedObj as Record<string, unknown>
          const title =
            typeof rec.titel === 'string' && rec.titel.trim()
              ? rec.titel.trim()
              : typeof rec.title === 'string' && rec.title.trim()
              ? rec.title.trim()
              : defaultTitle

          let rawTaskList: unknown[] = []
          if (Array.isArray(rec.tasks)) rawTaskList = rec.tasks
          else if (Array.isArray(rec.aufgaben)) rawTaskList = rec.aufgaben
          else if (Array.isArray(rec.items)) rawTaskList = rec.items
          else if (Array.isArray(parsedObj)) rawTaskList = parsedObj
          else {
            const arr = Object.values(rec).find((v) => Array.isArray(v))
            if (Array.isArray(arr)) rawTaskList = arr
            else rawTaskList = [rec]
          }

          const parsedTasks: GeneratedTask[] = rawTaskList.map((t, idx) => {
            const tRec = (t && typeof t === 'object' ? t : {}) as Record<string, unknown>
            const id = typeof tRec.id === 'number' ? tRec.id : idx + 1
            const rawType = typeof tRec.type === 'string' ? tRec.type.trim().toLowerCase() : ''
            let taskTitle =
              typeof tRec.title === 'string' && tRec.title.trim()
                ? tRec.title.trim()
                : typeof tRec.titel === 'string' && tRec.titel.trim()
                ? tRec.titel.trim()
                : `Aufgabe ${idx + 1}`

            // Doppelungen und führende Nummerierungen bereinigen ("Aufgabe 1: Kopfrechnen" -> "Kopfrechnen", "1. Wie viel Geld ist es?" -> "Wie viel Geld ist es?")
            taskTitle = taskTitle.replace(/^(?:Aufgabe\s+\d+\b\s*[:\-.)]?\s*|\d+\s*[:\-.)]\s+)/i, '').trim()
            if (!taskTitle) taskTitle = `Aufgabe ${idx + 1}`

            const instruction =
              typeof tRec.instruction === 'string'
                ? tRec.instruction.trim()
                : typeof tRec.anweisung === 'string'
                ? tRec.anweisung.trim()
                : ''

            const isRechenhaus =
              rawType === 'rechenhaeuser' ||
              rawType === 'rechenhaus' ||
              /rechenhaus|rechenhäuser|zahlenhaus|zahlenhäuser/i.test(taskTitle) ||
              /rechenhaus|rechenhäuser|zahlenhaus|zahlenhäuser/i.test(instruction)

            const isRechendreieck =
              !isRechenhaus &&
              rawType !== 'zahlenmauern_k3' &&
              rawType !== 'zahlenmauern' &&
              (rawType === 'rechendreiecke' ||
                rawType === 'rechendreieck' ||
                /rechendreieck/i.test(taskTitle) ||
                /rechendreieck/i.test(instruction))

            const isZahlenmauer =
              !isRechenhaus &&
              !isRechendreieck &&
              (rawType === 'zahlenmauern' ||
                rawType === 'zahlenmauern_k3' ||
                rawType === 'zahlenmauer' ||
                /zahlenmauer|rechenmauer/i.test(taskTitle) ||
                /zahlenmauer|rechenmauer/i.test(instruction))

            const isGeldZaehlen =
              rawType === 'geld_zaehlen' ||
              rawType === 'geld' ||
              /wie viel geld|münzen und scheine|münzen zählen|scheine zählen/i.test(taskTitle) ||
              /wie viel geld|münzen und scheine|münzen zählen|scheine zählen/i.test(instruction)

            const isGeldRechnen =
              rawType === 'geld_rechnen' ||
              /rechnen mit euro|rechnen mit geld/i.test(taskTitle) ||
              /rechnen mit euro|rechnen mit geld/i.test(instruction)

            const isGeldVergleich =
              rawType === 'geld_vergleich' ||
              rawType === 'geld_vergleich_k2' ||
              ((/vergleich|größer.*kleiner|< > =/i.test(taskTitle) ||
                /vergleich|größer.*kleiner|< > =/i.test(instruction)) &&
                /€|cent|ct|euro|geld/i.test(`${taskTitle} ${instruction} ${JSON.stringify(tRec.items || '')}`))

            const isUhrzeitAblesen =
              rawType === 'uhrzeit_ablesen' ||
              /wie spät ist es|uhrzeiten ablesen/i.test(taskTitle) ||
              /wie spät ist es|uhrzeiten ablesen/i.test(instruction)

            const isUhrzeitZeichnen =
              rawType === 'uhrzeit_zeichnen' ||
              /zeiger einzeichnen|stundenzeiger ein/i.test(taskTitle) ||
              /zeiger einzeichnen|stundenzeiger ein/i.test(instruction)

            const isUhrzeitRechnen =
              rawType === 'uhrzeit_rechnen' ||
              /rechnen mit stunden|zeitspannen/i.test(taskTitle) ||
              /rechnen mit stunden|zeitspannen/i.test(instruction)

            const isStrichlisteAblesen =
              rawType === 'strichliste_ablesen' ||
              /strichlisten? ablesen/i.test(taskTitle) ||
              /strichlisten? ablesen/i.test(instruction)

            const isStrichlisteZeichnen =
              rawType === 'strichliste_zeichnen' ||
              /strichlisten? zeichnen/i.test(taskTitle) ||
              /strichlisten? zeichnen/i.test(instruction)

            const isStrichlisteZaehlen =
              rawType === 'strichliste_zaehlen' ||
              /zählen und häufigkeiten|formen im kasten/i.test(taskTitle) ||
              /zählen und häufigkeiten|formen im kasten/i.test(instruction)

            const isGeometrieFormenZaehlen =
              rawType === 'geometrie_formen_zaehlen' ||
              /formen (erkennen und )?zählen/i.test(taskTitle) ||
              /formen (erkennen und )?zählen/i.test(instruction)

            const isGeometrieMuster =
              rawType === 'geometrie_muster_fortsetzen' ||
              /muster (fortsetzen|fortführen)/i.test(taskTitle) ||
              /muster (fortsetzen|fortführen)/i.test(instruction)

            const isGeometriePunktgitter =
              rawType === 'geometrie_punktgitter' ||
              /punktgitter|geobrett/i.test(taskTitle) ||
              /punktgitter|geobrett/i.test(instruction)

            const isRaumGitterOrientierung =
              rawType === 'raum_gitter_orientierung' ||
              /wo befinden sich die formen|3x3-gitter/i.test(taskTitle) ||
              /wo befinden sich die formen|3x3-gitter/i.test(instruction)

            const isRaumPfeileZaehlen =
              rawType === 'raum_pfeile_zaehlen' ||
              /links oder rechts|pfeile (zählen|erkennen)|richtungen erkennen/i.test(taskTitle) ||
              /links oder rechts|pfeile (zählen|erkennen)|richtungen erkennen/i.test(instruction)

            const isRaumGitterZeichnen =
              rawType === 'raum_gitter_zeichnen' ||
              /zeichne an die richtige stelle|an die richtige stelle/i.test(taskTitle) ||
              /zeichne an die richtige stelle|an die richtige stelle/i.test(instruction)

            const isRechengeschichten =
              rawType === 'rechengeschichten' ||
              (normGrade === 1 && (
                rawType === 'sachaufgaben' ||
                rawType === 'textaufgaben' ||
                /rechengeschichte|text-?\/sachaufgabe|sachaufgabe|textaufgabe/i.test(taskTitle) ||
                /rechengeschichte|text-?\/sachaufgabe|sachaufgabe|textaufgabe/i.test(instruction)
              ))

            const isZwanzigerfeld =
              (rawType === 'zwanzigerfeld' ||
               (rawType === 'punktefeld' && normGrade === 1) ||
               rawType === 'zehnerfeld' ||
               /zwanzigerfeld|zehnerfeld|wendeplättchen/i.test(taskTitle) ||
               /zwanzigerfeld|zehnerfeld|wendeplättchen/i.test(instruction)) &&
              rawType !== 'hunderterfeld_punkte' &&
              rawType !== 'einmaleins_punktefeld' &&
              !/hunderterfeld|hundertertafel|10x10|einmaleins/i.test(taskTitle) &&
              !/hunderterfeld|hundertertafel|10x10|einmaleins/i.test(instruction)

            const isSchuettelboxen =
              rawType === 'schuettelboxen' ||
              rawType === 'schuettelbox' ||
              /schüttelbox|schuettelbox/i.test(taskTitle) ||
              /schüttelbox|schuettelbox/i.test(instruction)

            const isZehnerstopp =
              rawType === 'zehnerstopp' ||
              /zehnerstopp|stopp bei der 10/i.test(taskTitle) ||
              /zehnerstopp|stopp bei der 10/i.test(instruction)

            const isAufgabenfamilien =
              rawType === 'aufgabenfamilien' ||
              rawType === 'aufgabenfamilie' ||
              rawType === 'tausch_umkehraufgaben' ||
              /aufgabenfamilie|tausch-?\s*und\s*umkehraufgabe|tausch-?\s*&\s*umkehraufgabe/i.test(taskTitle) ||
              /aufgabenfamilie|tausch-?\s*und\s*umkehraufgabe|tausch-?\s*&\s*umkehraufgabe/i.test(instruction)

            const isWochentage =
              rawType === 'wochentage' ||
              rawType === 'wochentag' ||
              /wochentag|gestern.*heute.*morgen/i.test(taskTitle) ||
              /wochentag|gestern.*heute.*morgen/i.test(instruction)

            const isHundertertafel =
              !/schriftlich/i.test(`${taskTitle} ${instruction}`) &&
              (rawType === 'hundertertafel' ||
                rawType === 'hunderterfeld_punkte' ||
                rawType === 'stellenwert_ze' ||
                (!rawType && (/hundertertafel|hunderterfeld|stellenwert/i.test(taskTitle) || /hundertertafel|hunderterfeld|stellenwert/i.test(instruction))))

            const isHalbschriftlich =
              rawType === 'halbschriftlich' ||
              /halbschriftlich|in zwei schritten|in 2 schritten.*zehner/i.test(taskTitle) ||
              /halbschriftlich|in zwei schritten|in 2 schritten.*zehner/i.test(instruction)

            const isEinmaleins =
              rawType === 'einmaleins' ||
              rawType === 'einmaleins_kernaufgaben' ||
              rawType === 'einmaleins_quadratzahlen' ||
              /einmaleins|malreihen|punktefeld & malfamilie|tauschaufgabe.*umkehraufgabe/i.test(taskTitle) ||
              /einmaleins|malreihen|punktefeld & malfamilie|tauschaufgabe.*umkehraufgabe/i.test(instruction)

            const isGeldKomma =
              rawType !== 'laengen_komma_k3' &&
              rawType !== 'laengen_komma_k4' &&
              (rawType === 'geld_komma' ||
                /geld.*komma|kommaschreibweise|euro und cent mit komma/i.test(taskTitle) ||
                /geld.*komma|kommaschreibweise|euro und cent mit komma/i.test(instruction))

            const isLaengenMessen =
              rawType === 'laengen_messen' ||
              /längen messen|strecken.*messen|meter und zentimeter/i.test(taskTitle) ||
              /längen messen|strecken.*messen|meter und zentimeter/i.test(instruction)

            const isGeometrieKoerper =
              rawType === 'geometrie_koerper' ||
              /körper.*symmetrie|geometrische körper|körper & symmetrie/i.test(taskTitle) ||
              /körper.*symmetrie|geometrische körper|körper & symmetrie/i.test(instruction)

            const type =
              rawType ||
              (isRechenhaus
                ? 'rechenhaeuser'
                : isRechendreieck
                ? 'rechendreiecke'
                : isZahlenmauer
                ? 'zahlenmauern'
                : isGeldZaehlen
                ? 'geld_zaehlen'
                : isGeldRechnen
                ? 'geld_rechnen'
                : isGeldVergleich
                ? 'geld_vergleich'
                : isUhrzeitAblesen
                ? 'uhrzeit_ablesen'
                : isUhrzeitZeichnen
                ? 'uhrzeit_zeichnen'
                : isUhrzeitRechnen
                ? 'uhrzeit_rechnen'
                : isStrichlisteAblesen
                ? 'strichliste_ablesen'
                : isStrichlisteZeichnen
                ? 'strichliste_zeichnen'
                : isStrichlisteZaehlen
                ? 'strichliste_zaehlen'
                : isGeometrieFormenZaehlen
                ? 'geometrie_formen_zaehlen'
                : isGeometrieMuster
                ? 'geometrie_muster_fortsetzen'
                : isGeometriePunktgitter
                ? 'geometrie_punktgitter'
                : isRaumGitterOrientierung
                ? 'raum_gitter_orientierung'
                : isRaumPfeileZaehlen
                ? 'raum_pfeile_zaehlen'
                : isRaumGitterZeichnen
                ? 'raum_gitter_zeichnen'
                : isRechengeschichten
                ? 'rechengeschichten'
                : isZwanzigerfeld
                ? 'zwanzigerfeld'
                : isSchuettelboxen
                ? 'schuettelboxen'
                : isZehnerstopp
                ? 'zehnerstopp'
                : isAufgabenfamilien
                ? 'aufgabenfamilien'
                : isWochentage
                ? 'wochentage'
                : isHundertertafel
                ? 'hundertertafel'
                : isHalbschriftlich
                ? 'halbschriftlich'
                : isEinmaleins
                ? 'einmaleins'
                : isGeldKomma
                ? 'geld_komma'
                : isLaengenMessen
                ? 'laengen_messen'
                : isGeometrieKoerper
                ? 'geometrie_koerper'
                : undefined)

            let items: unknown[] = []
            if (Array.isArray(tRec.items)) {
              items = tRec.items
            } else if (Array.isArray(tRec.teilaufgaben)) {
              items = tRec.teilaufgaben
            }

            const tasksPerLevel = (() => {
              const match = (formValues.anzahl_aufgaben || '').match(/\d+/)
              return match ? parseInt(match[0], 10) : undefined
            })()

            const isMathSubjectSheet = isMathWorksheet(formValues) || /^hsu_/.test(rawType) || isLocalLanguageType(rawType)
            const specificCount = (() => {
              if (typeof tRec.sourceTopicId === 'string' || typeof tRec.documentPageId === 'string') return undefined
              if (!stableTaskCounts || Object.keys(stableTaskCounts).length === 0) {
                return isMathSubjectSheet ? undefined : tasksPerLevel
              }
              if (typeof stableTaskCounts[rawType] === 'number') return stableTaskCounts[rawType]
              if (type && typeof stableTaskCounts[type] === 'number') return stableTaskCounts[type]
              if (typeof stableTaskCounts[taskTitle] === 'number') return stableTaskCounts[taskTitle]
              for (const [key, val] of Object.entries(stableTaskCounts)) {
                const kLow = key.toLowerCase()
                if (taskTitle.toLowerCase().includes(kLow) || (type && type.toLowerCase().includes(kLow)) || (rawType && rawType.toLowerCase().includes(kLow))) {
                  return val
                }
              }
              return isMathSubjectSheet ? undefined : tasksPerLevel
            })()

            const isSingleCompositeTask =
              isStrichlisteZaehlen ||
              isGeometrieFormenZaehlen ||
              isRaumGitterOrientierung ||
              isRaumPfeileZaehlen ||
              isRaumGitterZeichnen ||
              (isMathSubjectSheet && isCompositeSingleMathTask({ id, type, title: taskTitle, instruction, items }))

            if (!isSingleCompositeTask && specificCount && items.length > specificCount) {
              items = items.slice(0, specificCount)
            }

            let solutionItems: unknown[] | undefined = undefined
            if (Array.isArray(tRec.solutionItems)) {
              solutionItems = isSingleCompositeTask
                ? tRec.solutionItems
                : specificCount && tRec.solutionItems.length > specificCount
                ? tRec.solutionItems.slice(0, specificCount)
                : tRec.solutionItems
            } else if (Array.isArray(tRec.loesungen)) {
              solutionItems = isSingleCompositeTask
                ? tRec.loesungen
                : specificCount && tRec.loesungen.length > specificCount
                ? tRec.loesungen.slice(0, specificCount)
                : tRec.loesungen
            }

            return {
              id,
              type,
              title: taskTitle,
              ...(typeof tRec.sourceTopicId === 'string' ? { sourceTopicId: tRec.sourceTopicId } : {}),
              ...(typeof tRec.sourceTopicTitle === 'string' ? { sourceTopicTitle: tRec.sourceTopicTitle } : {}),
              ...(typeof tRec.documentPageId === 'string' ? { documentPageId: tRec.documentPageId } : {}),
              ...(Array.isArray(tRec.workGridRows) ? { workGridRows: tRec.workGridRows.map(value => typeof value === 'number' ? Math.max(0, Math.min(40, Math.floor(value))) : 0) } : {}),
              ...(typeof tRec.workGridItemOffset === 'number' ? { workGridItemOffset: tRec.workGridItemOffset } : {}),
              ...(typeof tRec.rowDensity === 'number' ? { rowDensity: tRec.rowDensity } : {}),
              ...(tRec.graphicSize === 'small' || tRec.graphicSize === 'normal' || tRec.graphicSize === 'large' ? { graphicSize: tRec.graphicSize as GeneratedTask['graphicSize'] } : {}),
              ...(Array.isArray(tRec.graphicStyleKeys) ? { graphicStyleKeys: tRec.graphicStyleKeys.map(String) } : {}),
              ...(typeof tRec.paginationGridCols === 'number' ? { paginationGridCols: tRec.paginationGridCols } : {}),
              ...(type === 'english_dialogue' && Array.isArray(tRec.dialogueWordBank)
                && tRec.dialogueWordBank.every(word => typeof word === 'string') ? { dialogueWordBank: tRec.dialogueWordBank } : {}),
              instruction,
              items,
              ...(solutionItems ? { solutionItems } : {}),
            }
          })

          if (parsedTasks.length > 0 || Array.isArray(rec.documentPages)) {
            const rawOverrides = rec.inlineTextOverrides
            const inlineTextOverrides =
              rawOverrides && typeof rawOverrides === 'object' && !Array.isArray(rawOverrides)
                ? Object.fromEntries(
                    Object.entries(rawOverrides as Record<string, unknown>).filter(
                      (entry): entry is [string, string] => typeof entry[1] === 'string'
                    )
                  )
                : undefined
            return {
              title,
              tasks: splitPlannedTasksByDemandLevel(parsedTasks),
              ...(Array.isArray(rec.documentPages) ? { documentPages: rec.documentPages.filter((id): id is string => typeof id === 'string') } : {}),
              ...(inlineTextOverrides && Object.keys(inlineTextOverrides).length > 0 ? { inlineTextOverrides } : {}),
              isFallback: false,
              rawFallback: '',
            }
          }
        }
      } catch (err) {
        console.warn('JSON-Parsing fehlgeschlagen in ArbeitsblattPreview:', err)
      }
    }

    // 2. Fallback: Inhalt lesbar als Fallback anzeigen
    console.warn('Nutze Fallback-Darstellung für ArbeitsblattPreview.')
    return {
      title: defaultTitle,
      tasks: [],
      isFallback: true,
      rawFallback: trimmedRaw,
    }
  }, [rawContent, formValues, stableTaskCounts])

  const [isExportingDocx, setIsExportingDocx] = useState(false)
  const [isExportingPdf, setIsExportingPdf] = useState(false)

  const collectActiveStylesCss = (): string => {
    const chunks: string[] = []
    if (typeof document === 'undefined') return ''
    for (let i = 0; i < document.styleSheets.length; i++) {
      const sheet = document.styleSheets[i]
      try {
        const rules = sheet.cssRules
        for (let j = 0; j < rules.length; j++) {
          chunks.push(rules[j].cssText)
        }
      } catch {
        // Cross-origin stylesheet skipped intentionally
      }
    }
    return chunks.join('\n')
  }

  const handleExportServerPdf = async () => {
    if (!await requireWorksheetExportLogin()) return
    if (isExportingPdf || !fontReady) return
    const area = printAreaRef.current
    if (!area) return
    setIsExportingPdf(true)
    try {
      await document.fonts.ready
      const css = collectActiveStylesCss()
      const clone = area.cloneNode(true) as HTMLElement
      clone.setAttribute('data-color-mode', colorMode)
      const html = clone.outerHTML
      const safeTitle = (parsed.title || 'arbeitsblatt').replace(/[^a-zA-Z0-9_-]+/g, '-').replace(/^-+|-+$/g, '') || 'arbeitsblatt'
      const res = await fetch('/api/export-pdf', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          html,
          css,
          title: parsed.title || 'Arbeitsblatt',
          filename: `${safeTitle}.pdf`,
        }),
      })
      if (res.status === 503) {
        // Graceful fallback to browser print dialog if Chromium or Supabase PDF route is unavailable
        await handlePrint()
        return
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}))
        window.alert(errData?.error || 'PDF-Export fehlgeschlagen. Nutze alternativ „Drucken / PDF“.')
        return
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${safeTitle}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch {
      await handlePrint()
    } finally {
      setIsExportingPdf(false)
    }
  }

  const handleExportDocx = async () => {
    if (!await requireWorksheetExportLogin()) return
    if (isExportingDocx || !allTasks.length) return
    setIsExportingDocx(true)
    try {
      const [
        { captureWorksheetGraphicsFromDom, fetchImageAsPngBytes },
        { buildDocxFilename, buildWorksheetDocxBlob },
      ] = await Promise.all([
        import('@/lib/docx/domGraphicCapture'),
        import('@/lib/docx/worksheetDocxBuilder'),
      ])
      const targetView: 'student' | 'solution' | 'both' = printBoth ? 'both' : viewTab
      const area = printAreaRef.current
      const studentGraphics =
        targetView === 'student' || targetView === 'both'
          ? await captureWorksheetGraphicsFromDom(area, 'student')
          : undefined
      const solutionGraphics =
        targetView === 'solution' || targetView === 'both'
          ? await captureWorksheetGraphicsFromDom(area, 'solution')
          : undefined
      const headerIllustration =
        activeImageUrl && imagePosition !== 'hidden'
          ? await fetchImageAsPngBytes(activeImageUrl)
          : null

      const blob = await buildWorksheetDocxBlob({
        title: parsed.title || 'Arbeitsblatt',
        tasks: allTasks,
        fach: formValues.fach,
        klasse: formValues.klasse,
        view: targetView,
        showStudentHeader,
        identityFields,
        showNotenraster,
        colorMode,
        regionId,
        probearbeitGroup: showNotenraster ? probearbeitGroup : undefined,
        tripletTier,
        parentFooterLang,
        studentGraphics,
        solutionGraphics,
        headerIllustration,
      })

      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = buildDocxFilename(parsed.title || 'Arbeitsblatt', targetView)
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err) {
      console.error('[docx-export] Fehler beim Word-Export:', err)
      window.alert('Der Word-Export ist fehlgeschlagen. Bitte versuche es erneut.')
    } finally {
      setIsExportingDocx(false)
    }
  }

  const handlePrint = async () => {
    if (!await requireWorksheetExportLogin()) return
    if (!fontReady) return
    await document.fonts.ready
    const area = printAreaRef.current
    const images = Array.from(area?.querySelectorAll<HTMLImageElement>('img') || [])
    await Promise.all(images.map(image => image.decode().catch(() => undefined)))
    if (images.some(image => !image.naturalWidth)) {
      window.alert('Ein Bild konnte nicht geladen werden. Bitte entferne es oder füge es erneut ein, bevor du druckst.')
      return
    }
    if (area?.dataset.mathSheet === 'true' && area.dataset.mathPrintReady !== 'true') return
    window.print()
  }

  // ── Render-Funktion für die Schulbuch-Illustration ────────────────
  const renderImage = (pos: ImagePosition) => {
    if (!activeImageUrl && !isGeneratingImage) return null

    return (
      <div className="relative group inline-block flex-shrink-0">
        {activeImageUrl ? (
          <img
            src={activeImageUrl}
            alt="Schulbuch-Illustration"
            className={`object-contain filter drop-shadow-xs transition-transform ${
              pos === 'betweenTask1And2' || pos === 'bottom'
                ? 'max-h-[85px] max-w-[160px]'
                : 'w-[85px] h-[85px] max-w-[90px] max-h-[90px]'
            }`}
            style={{ mixBlendMode: 'multiply', filter: colorMode === 'bw' ? 'grayscale(1)' : undefined }}
          />
        ) : isGeneratingImage ? (
          <div className="w-[85px] h-[85px] rounded-lg border border-dashed border-gray-300 bg-gray-50 flex flex-col items-center justify-center text-[10px] text-gray-500 animate-pulse no-print">
            <Sparkles className="w-4 h-4 text-gray-400 animate-spin mb-1" />
            <span>Illustration...</span>
          </div>
        ) : null}
      </div>
    )
  }

  // ── A4-Layout-Steuerung & 2-Seiten-Unterstützung ─────────────────
  const isTwoPageMode = Boolean(
    formValues.seitenumfang?.includes('2') || 
    formValues.seitenumfang?.toLowerCase().includes('ausführlich')
  )
  const isSinglePageMode = !isTwoPageMode
  const workGridSource = customizationSource || JSON.stringify([worksheetVersion, formValues.fach, formValues.klasse, formValues.thema])
  const [workGridState, setWorkGridState] = useState<{ source: string; rows: Record<string, { values: number[]; signatures: string[] }> }>({ source: '', rows: {} })
  useWorksheetHistoryParticipant('preview-options', { worksheetFont, colorMode, printBoth, imagePosition, workGridState }, saved => {
    changeWorksheetFont(saved.worksheetFont)
    setColorMode(saved.colorMode); setPrintBoth(saved.printBoth)
    setImagePosition(saved.imagePosition); setWorkGridState(saved.workGridState)
  })
  const workGridRevision = workGridState.source === workGridSource ? JSON.stringify(workGridState.rows) : ''
  const allTasks = useMemo(() => parsed.tasks.map(task => {
    const saved = workGridState.source === workGridSource ? workGridState.rows[String(task.id)] : undefined
    if (!saved) return task
    const edited = { ...task, workGridRows: task.items.map((item, index) => canAddWorkGrid(task, index) && saved.signatures[index] === `${task.type}:${JSON.stringify(item)}` ? normalizeWorkGridRows(saved.values[index] || 0) : 0) }
    return hasWorkGrid(edited) ? { ...edited, items: task.items.map((_, index) => workGridSingleTask(task, index).items[0]) } : edited
  }), [parsed.tasks, workGridState, workGridSource])
  const editWorkGrid = (taskId: number, index: number | 'all', rows: number) => {
    const task = parsed.tasks.find(task => task.id === taskId)
    if (!task) return
    setWorkGridState(previous => {
      const entries = previous.source === workGridSource ? previous.rows : {}
      const signatures = task.items.map(item => `${task.type}:${JSON.stringify(item)}`)
      const saved = entries[String(taskId)]
      const values = task.items.map((_, itemIndex) => canAddWorkGrid(task, itemIndex) ? normalizeWorkGridRows(index === 'all' || itemIndex === index ? rows : saved?.signatures[itemIndex] === signatures[itemIndex] ? saved.values[itemIndex] || 0 : 0) : 0)
      return { source: workGridSource, rows: { ...entries, [String(taskId)]: { values, signatures } } }
    })
  }
  const taskIllustrations = useTaskIllustrations(
    customizationSource || JSON.stringify([formValues.fach, formValues.klasse, formValues.thema, worksheetVersion]),
    formValues.fach || '', formValues.thema || '', formValues.bild_stil || 'vektor', allTasks
  )
  const renderTaskIllustration = (task: GeneratedTask) => {
    const image = taskIllustrations.entries[String(task.id)]
    if (!image?.enabled || !image.url || /\(Fortsetzung\)/i.test(task.title || '')) return null
    return <img src={image.url} alt={`Illustration zu Aufgabe ${task.id}`} data-task-illustration={String(task.id)}
      className="float-right ml-3 mb-1 h-[84px] w-[96px] object-contain"
      style={{ filter: colorMode === 'bw' ? 'grayscale(1)' : undefined }} />
  }
  // Historical name: physical layout only; subject-specific parsing still uses isMathWorksheet.
  const isMathSheet = useMemo(
    () => Boolean(parsed.documentPages?.length) || usesMeasuredWorksheetLayout(formValues, allTasks),
    [formValues, allTasks, parsed.documentPages]
  )

  // ── Didaktische Höhenschätzung für dynamische Inhalts-Budgetierung ──
  const estimateTaskHeight = (task: GeneratedTask, countOverride?: number): number => {
    if (isMathSheet) {
      return estimateMathTaskHeight(task, countOverride)
    }

    const itemCount = countOverride !== undefined
      ? countOverride
      : (Array.isArray(task.items) ? task.items.length : 3)
    const tType = (task.type || '').toLowerCase()
    const tTitle = (task.title || '').toLowerCase()
    const tInstr = (task.instruction || '').toLowerCase()
    const meta = `${tType} ${tTitle} ${tInstr}`

    let h = 24
    if (task.instruction && task.instruction.trim().length > 0) {
      h += 14
    }

    if (/stellenwert_hze|hze|h-z-e/i.test(meta)) {
      if (itemCount <= 3) h += 130
      else h += 240
    } else if (/dienes_tausender|tausenderbuch|hunderterplatten/i.test(meta)) {
      if (itemCount <= 3) h += 140
      else h += 250
    } else if (/nachbarzahlen_k3|nachbarhunderter/i.test(meta)) {
      if (itemCount <= 3) h += 130
      else h += 230
    } else if (/runden/i.test(meta)) {
      if (itemCount <= 3) h += 110
      else h += 200
    } else if (/hundertertafel|hunderterfeld|stellenwert_ze|zehnerstangen/i.test(meta)) {
      if (itemCount <= 3) h += 135
      else h += 240
    } else if (/halbschriftlich/i.test(meta)) {
      if (itemCount <= 2) h += 135
      else h += 250
    } else if (/schriftlich|ueberschlag/i.test(meta)) {
      const hasUeberschlag =
        /ueberschlag/i.test(meta) ||
        (Array.isArray(task.items) &&
          task.items.some(
            (it) => typeof it === 'object' && it !== null && Boolean((it as Record<string, unknown>).ueberschlag)
          ))
      const isDivision =
        /division/i.test(meta) ||
        (Array.isArray(task.items) &&
          task.items.some(
            (it) => (typeof it === 'object' && it !== null && (it as Record<string, unknown>).operation === ':') ||
              (typeof it === 'string' && it.includes(':'))
          ))
      const cols = (hasUeberschlag || isDivision) ? 2 : 3
      const rows = Math.ceil(itemCount / cols)
      const rowHeight = hasUeberschlag ? 155 : isDivision ? 170 : /subtraktion/i.test(meta) ? 140 : 125
      h += rows * rowHeight
    } else if (/einmaleins_punktefeld|multiplicationarray/i.test(meta)) {
      if (itemCount <= 3) h += 130
      else h += 230
    } else if (/laengen_messen|lineal/i.test(meta)) {
      if (itemCount <= 2) h += 130
      else h += 230
    } else if (/diagramm_k2|säulendiagramm/i.test(meta)) {
      h += 210
    } else if (/tabelle_k2/i.test(meta)) {
      h += 190
    } else if (/kombinatorik_k2/i.test(meta)) {
      h += 240
    } else if (/wuerfelgebaeude|bauplan/i.test(meta)) {
      const rows = Math.ceil(itemCount / 2)
      h += rows * 120
    } else if (/wuerfelnetz/i.test(meta)) {
      if (itemCount <= 2) h += 80
      else h += 115
    } else if (/rechte_winkel|parallelen/i.test(meta)) {
      const rows = Math.ceil(itemCount / 2)
      h += rows * 95
    } else if (/messbecher|waage|waagen/i.test(meta)) {
      const rows = Math.ceil(itemCount / 2)
      h += rows * 150
    } else if (/achsensymmetrie/i.test(meta)) {
      const rows = Math.ceil(itemCount / 2)
      h += rows * 135
    } else if (/flaeche_umfang|flächeninhalt|umfang/i.test(meta)) {
      h += itemCount * 95
    } else if (/geometrie_koerper|koerpernetz/i.test(meta)) {
      if (itemCount <= 3) h += 120
      else h += 210
    } else if (/geld_komma|geld_rueckgeld|rückgeld/i.test(meta)) {
      if (itemCount <= 3) h += 125
      else h += 220
    } else if (/kopfrechnen|grundrechenart/i.test(meta)) {
      h += itemCount <= 4 ? 45 : itemCount <= 8 ? 85 : 120
    } else if (/nachbarzahl|vorgänger|nachfolger/i.test(meta)) {
      h += itemCount <= 3 ? 50 : 95
    } else if (/größer|kleiner|gleich|< > =/i.test(meta)) {
      h += itemCount <= 4 ? 45 : 80
    } else if (/zahlenfolge/i.test(meta)) {
      if (itemCount <= 2) h += 85
      else if (itemCount <= 4) h += 145
      else h += 210
    } else if (/zahlenstrahl/i.test(meta)) {
      h += 160
    } else if (/kalender|datum/i.test(meta)) {
      if (itemCount <= 2) h += 100
      else if (itemCount <= 4) h += 170
      else h += 240
    } else if (/geld|euro|cent/i.test(meta)) {
      h += itemCount <= 3 ? 50 : 95
    } else if (/strichliste/i.test(meta)) {
      h += itemCount <= 3 ? 60 : 110
    } else if (/rechendreieck/i.test(meta)) {
      if (itemCount <= 3) h += 110
      else h += 165
    } else if (/zahlenmauer/i.test(meta)) {
      if (itemCount <= 3) h += 105
      else h += 160
    } else if (/rechenhaus|rechenhäuser/i.test(meta)) {
      if (itemCount <= 3) h += 130
      else h += 165
    } else if (/schüttelbox|schuettelbox/i.test(meta)) {
      if (itemCount <= 5) h += 115
      else h += 155
    } else if (/zwanzigerfeld|zehnerfeld|punktefeld/i.test(meta)) {
      if (itemCount <= 3) h += 110
      else h += 195
    } else if (/zehnerstopp|stopp bei der 10|in zwei schritten/i.test(meta)) {
      if (itemCount <= 3) h += 115
      else h += 195
    } else if (/rechengeschicht|sachaufgabe|textaufgabe/i.test(meta)) {
      h += 175
    } else if (/tausch|umkehr|aufgabenfamilie/i.test(meta)) {
      if (itemCount <= 3) h += 120
      else h += 210
    } else if (/uhrzeit|uhr/i.test(meta)) {
      if (itemCount <= 3) h += 140
      else h += 240
    } else if (/zeitspanne|dauer/i.test(meta)) {
      if (itemCount <= 2) h += 140
      else h += 240
    } else if (/form|geometrie/i.test(meta)) {
      h += 220
    } else if (/links|rechts|richtung/i.test(meta)) {
      if (itemCount <= 3) h += 120
      else h += 210
    } else if (/silbenboegen|silbenbogen|silbenbögen|silbe/i.test(meta)) {
      if (itemCount <= 3) h += 140
      else h += 240
    } else if (/anlaute|anlaut/i.test(meta)) {
      if (itemCount <= 3) h += 220
      else h += 340
    } else if (/purzelwort|purzelwörter|purzelwoerter/i.test(meta)) {
      if (itemCount <= 3) h += 130
      else h += 220
    } else if (/lueckenwoerter|königsbuchstabe|koenigsbuchstabe/i.test(meta)) {
      if (itemCount <= 3) h += 150
      else h += 260
    } else if (/lesespur|erstlesen/i.test(meta)) {
      if (itemCount <= 3) h += 120
      else h += 210
    } else if (/schlangensatz|schlangensätze/i.test(meta)) {
      if (itemCount <= 3) h += 130
      else h += 220
    } else {
      h += Math.max(1, Math.ceil(itemCount / 3)) * 50
    }

    return h
  }

  // ── Dynamische Paginierung mit voller DIN-A4-Raumausnutzung (ohne Zerschneiden von Aufgabenblöcken) ──
  const layoutSnapshotKey = useMemo(
    () =>
      JSON.stringify([
        rawContent,
        showStudentHeader,
        identityFields,
        showNotenraster,
        probearbeitGroup,
        inclusionMode,
        effectiveFoldSolutionStrip,
        effectiveQrSelfCheck,
        tripletTier,
        parentFooterLang,
        formValues.thema,
        formValues.klasse,
        formValues.seitenumfang,
        formValues.fach,
        taskCountsKey,
        taskIllustrations.revision,
        workGridRevision,
        worksheetFont,
        fontReady,
        activeImageUrl,
        imagePosition,
      ]),
    [
      rawContent,
      showStudentHeader,
      identityFields,
      showNotenraster,
      probearbeitGroup,
      inclusionMode,
      effectiveFoldSolutionStrip,
      effectiveQrSelfCheck,
      tripletTier,
      parentFooterLang,
      formValues.thema,
      formValues.klasse,
      formValues.seitenumfang,
      formValues.fach,
      taskCountsKey,
      taskIllustrations.revision,
      workGridRevision,
      worksheetFont,
      fontReady,
      activeImageUrl,
      imagePosition,
    ]
  )
  const mathDomSnapshot =
    mathDomSnapshotState?.key === layoutSnapshotKey ? mathDomSnapshotState.snapshot : null

  useEffect(() => {
    measurePassRef.current = 0
    setMeasureBothMathViews(true)
    setMathDomSnapshotState(null)
    setMathPrintCheck({ ready: false, errors: [] })
  }, [layoutSnapshotKey])

  const mathLayout = useMemo(() => {
    if (!isMathSheet || (allTasks.length === 0 && !parsed.documentPages?.length)) return null
    return inspectDocumentLayout(allTasks, parsed.documentPages, { isTwoPageMode, fillPagesSequentially: true }, mathDomSnapshot)
  }, [isMathSheet, allTasks, parsed.documentPages, isTwoPageMode, mathDomSnapshot])

  const pages = useMemo(() => {
    if (allTasks.length === 0) return mathLayout?.pages || [[]]

    if (isMathSheet) {
      return mathLayout ? mathLayout.pages : paginateMathTasks(allTasks, { isTwoPageMode, fillPagesSequentially: true })
    }

    // Verbindliche Druckhöhen-Budgets (in CSS-Pixeln bei 96 DPI):
    // Gesamthöhe DIN A4 printable: 277mm ≈ 1047px.
    // Seite 1: mindestens 900px nutzbare Höhe dank flacher Kopfzeile (~35mm ab Papierkante).
    // Folgeseiten: 960px nutzbare Höhe.
    const PAGE1_BUDGET = 900
    const SUBSEQUENT_BUDGET = 960

    const resultPages: GeneratedTask[][] = []
    let currentPage: GeneratedTask[] = []
    let currentHeight = 0
    let isFirstPage = true

    const getBudget = () => isFirstPage ? PAGE1_BUDGET : SUBSEQUENT_BUDGET

    for (let i = 0; i < allTasks.length; i++) {
      const task = allTasks[i]
      const items = Array.isArray(task.items) ? task.items : []
      const solItems = Array.isArray(task.solutionItems) ? task.solutionItems : []
      const taskH = estimateTaskHeight(task)
      const gap = currentPage.length > 0 ? 12 : 0
      const budget = getBudget()

      // Fall 1: Passt komplett als zusammengehöriger Aufgabenblock auf die aktuelle Seite
      if (currentHeight + gap + taskH <= budget) {
        currentPage.push(task)
        currentHeight += gap + taskH
        continue
      }

      // Fall 2: Passt nicht komplett auf die aktuelle Seite -> Zusammengehörige Teilaufgaben
      // (z. B. 6 Rechenhäuser / 6 Rechendreiecke) NICHT nach Teilaufgabe c zerreißen, sondern als Block zusammenhalten
      if (currentPage.length > 0) {
        resultPages.push(currentPage)
        currentPage = []
        currentHeight = 0
        isFirstPage = false
      }

      // Auf der neuen Seite prüfen
      const newBudget = getBudget()
      if (taskH <= newBudget) {
        currentPage.push(task)
        currentHeight = taskH
      } else if (items.length >= 6) {
        // Nur falls eine einzelne Aufgabe selbst größer als eine komplette A4-Seite (960px) wäre
        const half = Math.ceil(items.length / 2)
        const part1: GeneratedTask = {
          ...task,
          items: items.slice(0, half),
          solutionItems: solItems.slice(0, half),
        }
        currentPage.push(part1)
        resultPages.push(currentPage)

        currentPage = []
        currentHeight = 0
        isFirstPage = false

        const part2: GeneratedTask = {
          ...task,
          title: `${task.title} (Fortsetzung)`,
          instruction: '',
          items: items.slice(half),
          solutionItems: solItems.slice(half),
        }
        currentPage.push(part2)
        currentHeight = estimateTaskHeight(part2)
      } else {
        // Einzelner hoher Block
        currentPage.push(task)
        currentHeight = taskH
      }
    }

    if (currentPage.length > 0) {
      resultPages.push(currentPage)
    }


    return resultPages
  }, [allTasks, isTwoPageMode, isMathSheet, mathLayout])

  // ── Nachgelagerte DOM-Messung im echten DIN-A4-Druckmaßstab (Mathematik) ──
  useEffect(() => {
    if (typeof window === 'undefined' || !isMathSheet || allTasks.length === 0 || !fontReady) return
    // Bound reflow; unresolved layouts stay visibly blocked instead of printing unchecked.
    // Geometry is checked on every change, even when the reflow limit was reached.

    let cancelled = false
    let rafId = 0
    const runMeasurement = () => {
      if (cancelled) return
      const container = printAreaRef.current
      if (!container) return

      const scale = Number(container.getAttribute('data-preview-scale')) || (container.getBoundingClientRect().width / 794) || 1
      const outerHeight = (el: HTMLElement) => {
        const css = getComputedStyle(el)
        const unscaledH = el.getBoundingClientRect().height / scale
        return unscaledH + (parseFloat(css.marginTop) || 0) + (parseFloat(css.marginBottom) || 0)
      }

      const pageElements = Array.from(
        container.querySelectorAll<HTMLElement>('.arbeitsblatt-page')
      ).filter((el) => el.getBoundingClientRect().height > 0)

      if (pageElements.length === 0 || new Set(pageElements.map(el => el.dataset.mathView)).size < 2) return

      let measuredP1Chrome = 0
      let measuredSubChrome = 0
      let measuredFooter = 0

      for (const pageEl of pageElements) {
        const firstChrome = pageEl.querySelector<HTMLElement>('[data-math-page-chrome="first"]')
        if (firstChrome) {
          measuredP1Chrome = Math.max(
            measuredP1Chrome,
            Math.ceil(outerHeight(firstChrome))
          )
        }
        const subChrome = pageEl.querySelector<HTMLElement>('[data-math-page-chrome="subsequent"]')
        if (subChrome) {
          measuredSubChrome = Math.max(
            measuredSubChrome,
            Math.ceil(outerHeight(subChrome))
          )
        }
        const footerEl = pageEl.querySelector<HTMLElement>('.arbeitsblatt-footer')
        if (footerEl) {
          measuredFooter = Math.max(
            measuredFooter,
            Math.ceil(outerHeight(footerEl))
          )
        }
      }

      const taskMapByView: Record<
        string,
        Record<
          string,
          {
            headerH: number
            contHeaderH: number
            bodyH: number
            itemCount: number
            gridCols: number
            rowHeights: number[]
            itemHeights: Record<string, number>
          }
        >
      > = { student: {}, solution: {} }

      for (const pageEl of pageElements) {
        const viewKey = pageEl.getAttribute('data-math-view') === 'solution' ? 'solution' : 'student'
        const blockEls = Array.from(
          pageEl.querySelectorAll<HTMLElement>('.task-block[data-task-id]')
        )
        for (const blockEl of blockEls) {
          const taskId = blockEl.getAttribute('data-task-id') || ''
          if (!taskId) continue
          const chunkItems = Number.parseInt(
            blockEl.getAttribute('data-task-item-count') || '0',
            10
          )
          const gridCols = Number.parseInt(
            blockEl.getAttribute('data-task-grid-cols') || '0',
            10
          )
          const isCont = blockEl.getAttribute('data-task-continuation') === 'true'
          const blockRect = blockEl.getBoundingClientRect()
          if (blockRect.height <= 0) continue

          const headerEl = blockEl.querySelector<HTMLElement>('[data-task-header="true"]')
          const headerH = headerEl
            ? Math.ceil(outerHeight(headerEl))
            : isCont
            ? 22
            : 36
          const blockH = blockRect.height / scale
          const bodyH = Math.max(16, Math.ceil(blockH - headerH))

          const prev = taskMapByView[viewKey][taskId] || {
            headerH: 0,
            contHeaderH: 0,
            bodyH: 0,
            itemCount: 0,
            gridCols: gridCols > 0 ? gridCols : 1,
            rowHeights: [],
            itemHeights: {},
          }

          if (isCont) {
            prev.contHeaderH = Math.max(prev.contHeaderH, headerH)
          } else {
            prev.headerH = Math.max(prev.headerH, headerH)
          }
          prev.bodyH += bodyH
          const plannedBlock = allTasks.find(task => String(task.id) === taskId)?.items.some(mathTaskDemandLevel)
          for (const itemEl of Array.from(blockEl.querySelectorAll<HTMLElement>('[data-math-measure-item], [data-hsu-exercise], [data-local-exercise]'))) {
            const prefix = itemEl.getAttribute('data-math-measure-item') || itemEl.getAttribute('data-hsu-exercise') || itemEl.getAttribute('data-local-exercise')
            const height = itemEl.getBoundingClientRect().height / scale
            // Reserve the 16px sibling gap even for a chunk's first item. Never average a calendar with a short question.
            // Planned blocks account for their row gaps when assembling a page.
            if (prefix && height > 0) prev.itemHeights[prefix] = Math.max(prev.itemHeights[prefix] || 0, Math.ceil(height) + (plannedBlock ? 0 : 16))
          }
          const grid = blockEl.querySelector<HTMLElement>(':scope > .grid')
          if (grid) {
            const rows = new Map<number, number>()
            for (const child of Array.from(grid.children)) {
              const rect = child.getBoundingClientRect()
              if (rect.height > 0) {
                const unscaledTop = Math.round(rect.top / scale)
                const unscaledH = rect.height / scale
                rows.set(unscaledTop, Math.max(rows.get(unscaledTop) || 0, unscaledH))
              }
            }
            prev.rowHeights.push(...Array.from(rows.entries()).sort((a, b) => a[0] - b[0]).map(row => row[1]))
          }
          prev.itemCount += chunkItems > 0 ? chunkItems : 1
          if (gridCols > 0) prev.gridCols = gridCols
          taskMapByView[viewKey][taskId] = prev
        }
      }

      const geometryErrors: string[] = []
      let measuredOverrunPx = 0
      for (const page of pageElements) {
        const main = page.querySelector<HTMLElement>(':scope > .math-page-main')
        const footer = page.querySelector<HTMLElement>(':scope > .arbeitsblatt-footer')
        if (!main || !footer) continue
        const label = `${page.dataset.mathView} Seite ${page.dataset.mathPageIndex}`
        const occupied = outerHeight(main) + outerHeight(footer)
        measuredOverrunPx = Math.max(measuredOverrunPx, occupied - MATH_A4_PRINTABLE_HEIGHT_PX)
        if (occupied > MATH_A4_PRINTABLE_HEIGHT_PX + 1) geometryErrors.push(`${label}: Inhalt ${Math.ceil(occupied)}px statt maximal ${MATH_A4_PRINTABLE_HEIGHT_PX}px`)
        if (main.scrollWidth > main.clientWidth + 2) geometryErrors.push(`${label}: Inhalt ragt seitlich über die A4-Seite`)
        const mainRect = main.getBoundingClientRect()
        const left = mainRect.left
        const right = left + mainRect.width
        for (const block of Array.from(main.querySelectorAll<HTMLElement>('.task-block, .task-block svg, .task-block input, .task-block table'))) {
          const rect = block.getBoundingClientRect()
          if (rect.width > 0 && (rect.left < left - 2 * scale || rect.right > right + 2 * scale)) {
            geometryErrors.push(`${label}: Aufgabe überschreitet den seitlichen Druckrand`)
            break
          }
        }
      }
      if (mathLayout && !mathLayout.integrity.valid) geometryErrors.push('Aufgaben-/Lösungszuordnung ist nicht vollständig.')
      if (mathLayout?.singlePageOverflow) geometryErrors.push('Für diesen Umfang bitte Mehrblatt wählen oder Aufgaben reduzieren.')
      if (mathLayout?.oversizedTasks.length) geometryErrors.push('Ein Aufgabenblock ist höher als eine A4-Seite.')

      const prevState = mathDomSnapshotStateRef.current
      const prevSnap = prevState?.key === layoutSnapshotKey ? prevState.snapshot : null
      const nextTasks: Record<string, TaskDomMeasurement> = {}

      const validTaskIds = new Set<string>(allTasks.map((t) => String(t.id ?? '')))
      const allSeenIds = new Set<string>([
        ...Object.keys(taskMapByView.student),
        ...Object.keys(taskMapByView.solution),
      ])

      for (const taskId of Array.from(allSeenIds)) {
        if (!validTaskIds.has(taskId)) continue
        const s = taskMapByView.student[taskId]
        const l = taskMapByView.solution[taskId]
        const existing = prevSnap?.tasks?.[taskId]
        const origTask = allTasks.find((t) => String(t.id ?? '') === taskId)
        const expectedItems = Array.isArray(origTask?.items) ? origTask!.items.length : 1

        const currentHeaderH = Math.max(s?.headerH || 0, l?.headerH || 0)
        const headerHeightPx =
          currentHeaderH > 0 ? currentHeaderH : existing?.headerHeightPx || 22
        const currentContHeaderH = Math.max(s?.contHeaderH || 0, l?.contHeaderH || 0)
        const continuationHeaderHeightPx =
          currentContHeaderH > 0 ? currentContHeaderH : existing?.continuationHeaderHeightPx || 20
        const completeBodies = [s, l].filter(view => view?.itemCount === expectedItems)
        const bodyHeightPx = completeBodies.length
          ? Math.max(16, ...completeBodies.map(view => view!.bodyH))
          : Math.max(s?.bodyH || 0, l?.bodyH || 0, existing?.bodyHeightPx || 0, 16)
        const itemCount = expectedItems
        const gridCols =
          s?.gridCols ||
          l?.gridCols ||
          (origTask ? getMathTaskGridCols(origTask, expectedItems) : 1)

        const individualPrefixes = new Set([
          ...Object.keys(existing?.itemHeightsByPrefixPx || {}),
          ...Object.keys(s?.itemHeights || {}),
          ...Object.keys(l?.itemHeights || {}),
        ])
        const itemHeightsByPrefixPx = individualPrefixes.size
          ? Object.fromEntries(
              Array.from(individualPrefixes).map(prefix => {
                const currentItemH = Math.max(s?.itemHeights[prefix] || 0, l?.itemHeights[prefix] || 0)
                return [
                  prefix,
                  currentItemH > 0 ? currentItemH : existing?.itemHeightsByPrefixPx?.[prefix] || 0,
                ]
              })
            )
          : undefined
        const currentSystematicExtra = Math.max(
          ...[s, l].map(view =>
            view && view.rowHeights.length > 1
              ? Math.max(0, view.rowHeights[0] - Math.max(...view.rowHeights.slice(1)))
              : 0
          )
        )
        nextTasks[taskId] = {
          taskId,
          totalHeightPx: headerHeightPx + bodyHeightPx,
          headerHeightPx,
          continuationHeaderHeightPx,
          bodyHeightPx,
          itemCount,
          gridCols,
          itemHeightsByPrefixPx,
          systematicRowExtraPx: origTask?.items.some(item => typeof item === 'object' && item !== null && (item as Record<string, unknown>).systematic === true)
            ? currentSystematicExtra > 0
              ? currentSystematicExtra
              : existing?.systematicRowExtraPx || 0
            : undefined,
        }
      }

      const nextSnap: MathDomMeasurementSnapshot = {
        innerWidthPx: MATH_A4_INNER_WIDTH_PX,
        printableHeightPx: MATH_A4_PRINTABLE_HEIGHT_PX,
        safetyBufferPx: prevSnap?.safetyBufferPx ?? 8,
        page1ChromeHeightPx:
          measuredP1Chrome > 0 ? measuredP1Chrome : prevSnap?.page1ChromeHeightPx,
        subsequentChromeHeightPx:
          measuredSubChrome > 0 ? measuredSubChrome : prevSnap?.subsequentChromeHeightPx,
        footerHeightPx:
          measuredFooter > 0 ? measuredFooter : prevSnap?.footerHeightPx,
        compactionStage: mathLayout?.compactionStage ?? 0,
        tasks: nextTasks,
      }

      let isConverged = false
      if (prevSnap) {
        const chromeDiff =
          Math.abs((nextSnap.page1ChromeHeightPx || 0) - (prevSnap.page1ChromeHeightPx || 0)) +
          Math.abs(
            (nextSnap.subsequentChromeHeightPx || 0) - (prevSnap.subsequentChromeHeightPx || 0)
          ) +
          Math.abs((nextSnap.footerHeightPx || 0) - (prevSnap.footerHeightPx || 0))

        let maxTaskDiff = 0
        for (const id of Object.keys(nextTasks)) {
          const prevT = prevSnap.tasks[id]
          const nextT = nextTasks[id]
          if (!prevT) {
            maxTaskDiff = 999
            break
          }
          maxTaskDiff = Math.max(
            maxTaskDiff,
            Math.abs(nextT.totalHeightPx - prevT.totalHeightPx),
            Math.abs((nextT.systematicRowExtraPx || 0) - (prevT.systematicRowExtraPx || 0))
          )
        }

        nextSnap.safetyBufferPx = updateMathMeasurementSafetyBuffer(prevSnap.safetyBufferPx, measuredOverrunPx, chromeDiff <= 2 && maxTaskDiff <= 2)
        const safetyDiff = Math.abs((nextSnap.safetyBufferPx ?? 8) - (prevSnap.safetyBufferPx ?? 8))
        isConverged = chromeDiff <= 2 && maxTaskDiff <= 2 && safetyDiff === 0
      }

      const willPublishCheck = isConverged || geometryErrors.length === 0 || measurePassRef.current >= 12
      if (willPublishCheck) {
        setMathPrintCheck(prev =>
          prev.ready === true &&
          prev.errors.length === geometryErrors.length &&
          prev.errors.every((e, i) => e === geometryErrors[i])
            ? prev
            : { ready: true, errors: geometryErrors }
        )
      } else {
        setMathPrintCheck(prev => (!prev.ready && prev.errors.length === 0 ? prev : { ready: false, errors: [] }))
      }

      if (!isConverged && measurePassRef.current < 12) {
        measurePassRef.current += 1
        setMathDomSnapshotState({ key: layoutSnapshotKey, snapshot: nextSnap })
      }
    }

    const scheduleAfterAssets = () => {
      if (cancelled) return
      window.cancelAnimationFrame(rafId)
      rafId = window.requestAnimationFrame(runMeasurement)
    }
    const onExternalChange = () => {
      measurePassRef.current = 0
      setMathDomSnapshotState(null)
      setMathPrintCheck({ ready: false, errors: [] })
      scheduleAfterAssets()
    }
    const onExternalLoad = (event: Event) => {
      if (event.target instanceof HTMLImageElement) onExternalChange()
    }
    const container = printAreaRef.current
    container?.addEventListener('load', onExternalLoad, true)
    container?.addEventListener('input', onExternalChange)
    document.fonts?.addEventListener('loadingdone', onExternalChange)
    const resizeObserver = new ResizeObserver(scheduleAfterAssets)
    container?.querySelectorAll('.math-page-main').forEach(el => resizeObserver.observe(el))

    const fallbackTimer = window.setTimeout(scheduleAfterAssets, 50)
    if (typeof document !== 'undefined' && 'fonts' in document && document.fonts?.ready) {
      document.fonts.ready.then(scheduleAfterAssets).catch(scheduleAfterAssets)
    } else {
      scheduleAfterAssets()
    }

    return () => {
      cancelled = true
      window.clearTimeout(fallbackTimer)
      if (rafId) window.cancelAnimationFrame(rafId)
      resizeObserver.disconnect()
      container?.removeEventListener('load', onExternalLoad, true)
      container?.removeEventListener('input', onExternalChange)
      document.fonts?.removeEventListener('loadingdone', onExternalChange)
    }
  }, [
    isMathSheet,
    measureBothMathViews,
    allTasks,
    pages,
    viewTab,
    printBoth,
    activeImageUrl,
    imagePosition,
    mathLayout,
    taskIllustrations.revision,
    workGridRevision,
    worksheetFont,
    fontReady,
    layoutSnapshotKey,
  ])

  const totalPagesCount = pages.length
  const hasMultiplePages = totalPagesCount > 1
  return { pageOwners: mathLayout && 'pageOwners' in mathLayout ? mathLayout.pageOwners : undefined, fontControlId: `${printAreaId}-font`, identityFields, changeIdentityField, showStudentHeader, changeStudentHeader, worksheetFont, changeWorksheetFont, fontReady, fontError, totalPagesCount, setViewTab, viewTab, setColorMode, colorMode, activeImageUrl, isGeneratingImage, imagePosition, handleSetPosition, onRegenerateIllustration, printBoth, setPrintBoth, handlePrint, handleExportDocx, isExportingDocx, handleExportServerPdf, isExportingPdf, isMathSheet, mathPrintCheck, mathLayout, onSwitchToMultiPage, allTasks, editWorkGrid, taskIllustrations, printAreaRef, measureBothMathViews, pages, showNotenraster, onNotenrasterChange, probearbeitGroup, onProbearbeitGroupChange, foldSolutionStrip: effectiveFoldSolutionStrip, setFoldSolutionStrip, qrSelfCheck: effectiveQrSelfCheck, setQrSelfCheck, onShareWorksheet, shareCopied, tripletTier, onTripletTierChange, onBuildBatchPacket, onOpenEvaluator, onOpenCorrection, onOpenLiveRoom, printFormat, setPrintFormat, smartboardOpen, setSmartboardOpen, parsed, renderImage, renderTaskIllustration, hasMultiplePages, containerRef, zoomMode, setZoomMode, zoomScale, customScale, setCustomScale, zoomIn, zoomOut }
}
