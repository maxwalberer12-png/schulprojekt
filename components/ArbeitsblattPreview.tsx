'use client'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import dynamic from 'next/dynamic'
import { requireWorksheetExportLogin } from '@/lib/worksheetExportAccess'
import { ArbeitsblattToolbar, WorksheetIdentitySettings } from './ArbeitsblattToolbar'
import { WorksheetHeaderPortal } from './WorksheetHeaderPortal'
import { WorksheetToolsPortal } from './WorksheetToolsPortal'
import { WorksheetGraphicStyleProvider, WorksheetGraphicStyleControl } from './WorksheetGraphicStyle'
import { WorksheetStudentHeader } from './WorksheetStudentHeader'
import { WorksheetEditableText } from './WorksheetEditableText'
import { EditableTaskBody } from './EditableTaskBody'
import { IllustratedTaskSection } from './mathe/IllustratedTaskFrame'
import { isGrade1IllustratedTaskType } from '@/lib/mathe/grade1IllustrationCatalog'
import { rowDensityTypeKey } from '@/lib/taskRowDensity'
import { getDeutschNiveauMeta, normalizeDeutschNiveau } from '@/lib/deutschDifferentiation'
import { buildBavarianGradeScale, computeWorksheetTotalPoints, estimateTaskPoints } from '@/lib/probearbeitScoring'
import { extractCompactAnswersForTasks, hasMeasurementScaleTask } from '@/lib/worksheetEnhancements'
import { buildRegionalGradeScale, getRegionalProfile } from '@/lib/regionalProfile'
import { PARENT_FOOTER_ENTRIES } from '@/lib/inclusionAndParents'
import { TRIPLET_META, getTripletBadgeTitle, buildTripletVariantNote } from '@/lib/differentiationTriplet'
import { encodeQrSolutionPayload, renderQrSvgMarkup } from '@/lib/qrSvg'
import type { BatchPacketSpec } from '@/lib/batchPrintPacket'
const BatchPacketDialog = dynamic(() => import('./BatchPacketPrintLayer').then(m => m.BatchPacketDialog), { ssr: false })
const A5HalfSheetView = dynamic(() => import('./formats/WorksheetAltFormats').then(m => m.A5HalfSheetView), { ssr: false })
const A6FlashcardsView = dynamic(() => import('./formats/WorksheetAltFormats').then(m => m.A6FlashcardsView), { ssr: false })
const SmartboardPresenter = dynamic(() => import('./formats/WorksheetAltFormats').then(m => m.SmartboardPresenter), { ssr: false })
import { ArrowUp, ArrowDown, Trash2 } from 'lucide-react'
import { IllustrationLibrary, WorksheetIllustrationLayer, useWorksheetIllustrations } from './WorksheetIllustrationLibrary'
import { MathWorkGridPanel } from './mathe/MathWorkGridPanel'
import { renderMathTask } from './mathe/MathTaskDispatcher'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import { isScaleExemptMathTask, getMathTaskGridCols, MATH_A4_INNER_WIDTH_PX } from '@/lib/mathWorksheetPagination'
import { MATHE_KEY_TO_LABEL } from '@/lib/curriculum/mathe/mathTaskLabels'
import type { ArbeitsblattPreviewProps } from './ArbeitsblattPreviewTypes'
import { useArbeitsblattPreview } from './useArbeitsblattPreview'
import { ArbeitsblattPrintStyles } from './ArbeitsblattPrintStyles'

export type { ImagePosition } from './ArbeitsblattPreviewTypes'
export * from "./mathe/items/WorksheetItemRenderers"
export * from "./mathe/items/RechenformateItems"
export * from "./mathe/items/GeldItems"
export * from "./mathe/items/UhrenItems"
export * from "./mathe/items/GeometrieItems"
export * from "./mathe/items/SachaufgabenItems"
export * from "./mathe/items/AnschauungItems"
export * from "./mathe/items/Klasse34Items"

export function formatOversizedTaskLabel(task: { taskId: string; type?: string; title?: string }, index: number): string {
  const cleanTitle = task.title?.trim()
  if (cleanTitle && !cleanTitle.toLowerCase().startsWith('aufgabe') && !cleanTitle.includes('_')) {
    return cleanTitle
  }
  if (task.type && MATHE_KEY_TO_LABEL[task.type]) {
    return MATHE_KEY_TO_LABEL[task.type]
  }
  return `Aufgabenbereich ${index + 1}`
}

export function formatTeacherPrintDiagnostic(error: string): string {
  const trimmed = error.trim()
  if (trimmed.includes('Einblatt-Budget überschritten') || trimmed.includes('Inhalt benötigt')) {
    const match = trimmed.match(/benötigt\s+(\d+)\s+Seiten/)
    const pages = match ? match[1] : 'mehrere'
    return `Der Umfang passt nicht auf eine Seite (benötigt ${pages} Seiten). Wähle Mehrblatt oder passe die Aufgabenmenge an.`
  }
  if (trimmed.includes('Mehrblatt wählen oder Aufgaben reduzieren')) {
    return 'Für diese Aufgabenmenge reicht eine Seite nicht aus. Wähle Mehrblatt oder reduziere die Aufgabenmenge.'
  }
  if (/Zahlenraum/i.test(trimmed)) {
    return 'Bitte prüfe, ob der gewählte Zahlenraum zur Aufgabenart passt, und erstelle das Blatt erneut.'
  }
  if (/Zehnerübergang/i.test(trimmed)) {
    return 'Bitte prüfe die Einstellung zum Zehnerübergang und erstelle das Blatt erneut.'
  }
  if (/Lineatur/i.test(trimmed)) {
    return 'Bitte prüfe die gewählte Lineatur für den Schreibauftrag und erstelle das Blatt erneut.'
  }
  if (trimmed.startsWith('Überhohe Aufgaben:') || trimmed.includes('höher als eine A4-Seite')) {
    return 'Einzelne Aufgabenblöcke sind zu lang für eine einzelne Seite. Reduziere Zeilen oder Kästchen.'
  }
  if (trimmed.includes('Seitenberechnung läuft')) {
    return 'Seitenaufteilung wird berechnet...'
  }
  if (trimmed.includes('Seitenberechnung fehlgeschlagen')) {
    return 'Die Seitenaufteilung konnte nicht automatisch berechnet werden. Bitte Aufgabenmenge prüfen.'
  }
  if (trimmed.includes('Seitenanzahl überschritten')) {
    return 'Die gewählte Seitenzahl reicht für diese Aufgabenmenge nicht aus. Bitte Aufgaben reduzieren oder Mehrblatt wählen.'
  }
  if (trimmed.includes('Seitenumbruch-Integrität')) {
    return 'Die Aufgaben konnten nicht vollständig und eindeutig auf die Seiten verteilt werden. Bitte erstelle das Blatt erneut.'
  }
  return 'Hinweis zur Seitenaufteilung: Bitte prüfe Umfang und Platzbedarf vor dem Druck.'
}

export default function ArbeitsblattPreview(props: ArbeitsblattPreviewProps) {
 return <WorksheetGraphicStyleProvider><StyledArbeitsblattPreview {...props} /></WorksheetGraphicStyleProvider>
}

function StyledArbeitsblattPreview(props: ArbeitsblattPreviewProps) {
 const preview = useArbeitsblattPreview(props)
 const deutschRenderOptions = {
   useLineatur: props.formValues?.use_lineatur !== 'false',
   silbenschriftAktiv: props.formValues?.silbenschrift_aktiv !== 'false',
 }
 const { totalPagesCount, setViewTab, viewTab, colorMode, activeImageUrl, imagePosition, printBoth, handlePrint, isMathSheet, mathPrintCheck, mathLayout, onSwitchToMultiPage, allTasks, editWorkGrid, printAreaRef, measureBothMathViews, pages, showNotenraster, parsed, renderImage, renderTaskIllustration, hasMultiplePages, containerRef, zoomScale } = preview

  const [activePage, setActivePage] = useState(0)
  const [batchPacketKind, setBatchPacketKind] = useState<'triplet' | 'probearbeit_ab' | null>(null)
  const [batchIncludeSolutions, setBatchIncludeSolutions] = useState(false)
  const [activeBatchPrint, setActiveBatchPrint] = useState<BatchPacketSpec | null>(null)
  const [clientOrigin, setClientOrigin] = useState('')
  useEffect(() => {
    if (typeof window !== 'undefined') setClientOrigin(window.location.origin)
  }, [])
  useEffect(() => {
    if (!activeBatchPrint) return
    const reset = () => setActiveBatchPrint(null)
    window.addEventListener('afterprint', reset)
    return () => window.removeEventListener('afterprint', reset)
  }, [activeBatchPrint])
  const activePacketSpec =
    batchPacketKind && preview.onBuildBatchPacket
      ? preview.onBuildBatchPacket(batchPacketKind, batchIncludeSolutions)
      : null
  const qrPayload =
    preview.qrSelfCheck && !showNotenraster && allTasks.length > 0
      ? (() => {
          const compactGroups = extractCompactAnswersForTasks(allTasks, allTasks)
          if (compactGroups.every(g => g.answers.length === 0)) return null
          const prefix = `${clientOrigin || 'https://schul-assistent.local'}/loesung#d=`
          const maxTokenLen = Math.max(40, 360 - new TextEncoder().encode(prefix).length)
          const token = encodeQrSolutionPayload(
            parsed.title || 'Arbeitsblatt',
            compactGroups.map(g => ({
              n: g.taskNumber,
              label: `Aufgabe ${g.taskNumber}`,
              answers: g.answers,
            })),
            maxTokenLen
          )
          const url = `${prefix}${token}`
          try {
            return { url, svg: renderQrSvgMarkup(url, { sizePx: 60, quietZone: 2, ariaLabel: 'QR-Code zur Selbstkontrolle' }) }
          } catch {
            return null
          }
        })()
      : null
  const handlePrintBatchPacket = async () => {
    if (!activePacketSpec) return
    const alreadyAllowed =
      typeof document !== 'undefined' &&
      document.documentElement.dataset.worksheetExportAllowed === 'true'
    if (!alreadyAllowed && !(await requireWorksheetExportLogin())) return
    await document.fonts.ready
    setActiveBatchPrint(activePacketSpec)
    setBatchPacketKind(null)
    window.setTimeout(() => {
      window.print()
    }, 180)
  }
  const regionProfile = getRegionalProfile(props.regionId)
  const totalProbearbeitPoints = computeWorksheetTotalPoints(allTasks)
  const gradeScale =
    showNotenraster && totalProbearbeitPoints > 0
      ? props.regionId && props.regionId !== 'BY'
        ? buildRegionalGradeScale(totalProbearbeitPoints, props.regionId)
        : buildBavarianGradeScale(totalProbearbeitPoints)
      : []
  const parentFooter =
    props.parentFooterLang && props.parentFooterLang !== 'none'
      ? PARENT_FOOTER_ENTRIES[props.parentFooterLang]
      : null
  const activeTripletMeta = preview.tripletTier ? TRIPLET_META[preview.tripletTier] : null
  const inclusionMode = props.inclusionMode && props.inclusionMode !== 'none' ? props.inclusionMode : undefined
  const inclusionStyle: CSSProperties | undefined =
    inclusionMode === 'lrs'
      ? { letterSpacing: '0.03em', lineHeight: 1.6 }
      : inclusionMode === 'large_print'
        ? { fontSize: '1.12em', lineHeight: 1.6 }
        : undefined
  const [toolsOpen, setToolsOpen] = useState(true)
  useEffect(() => {
    const media = window.matchMedia('(max-width: 767px)')
    const update = () => setToolsOpen(!media.matches)
    update()
    media.addEventListener('change', update)
    return () => media.removeEventListener('change', update)
  }, [])
  const illustrations = useWorksheetIllustrations(preview.pageOwners || pages.map(() => '0'))
  const currentPage = Math.min(activePage, Math.max(0, pages.length - 1))
  const visualHeight = Math.ceil((1122 * pages.length + 24 * Math.max(0, pages.length - 1)) * zoomScale)
  const { onDocumentLayout, activeDocumentPage } = props
  const pageOwners = preview.pageOwners
  const zoomScaleRef = useRef(zoomScale)
  zoomScaleRef.current = zoomScale
  useEffect(() => {
    onDocumentLayout?.(pages, pageOwners || pages.map(() => '0'), !isMathSheet || mathPrintCheck.ready)
  }, [pages, pageOwners, isMathSheet, mathPrintCheck, onDocumentLayout])
  const pageOwnersKey = JSON.stringify(pageOwners || [])
  useEffect(() => {
    const owners: string[] = JSON.parse(pageOwnersKey)
    const index = owners.indexOf(activeDocumentPage || '0')
    if (index >= 0) {
      containerRef.current?.scrollTo({ top: index * (1122 + 24) * zoomScaleRef.current })
      setActivePage(index)
    }
  }, [activeDocumentPage, pageOwnersKey, containerRef])
  const scrollToPage = (index: number) => {
    const next = Math.max(0, Math.min(index, pages.length - 1))
    containerRef.current?.scrollTo({ top: next * (1122 + 24) * zoomScale })
    setActivePage(next)
    const owner = preview.pageOwners?.[next]
    if (owner) props.onSelectDocumentPage?.(owner, next)
  }
 return (
    <div className="worksheet-preview-layout flex flex-col flex-1 min-h-0 h-full bg-slate-100 rounded-2xl overflow-hidden border border-gray-200">
      {/* Werkzeuge belegen unabhängig vom Inhalt denselben Platz. */}
      <WorksheetToolsPortal><details className="worksheet-actions no-print" data-worksheet-actions-rail open={toolsOpen} onToggle={event => setToolsOpen(event.currentTarget.open)}>
      <summary>Werkzeuge</summary>
      {props.onCopy && <button type="button" aria-label="Arbeitsblatt kopieren" onClick={props.onCopy} className="m-3 rounded-lg border px-3 py-2 text-xs font-semibold">{props.copied ? 'Kopiert!' : 'Kopieren'}</button>}
      <details data-sheet-options className="m-3"><summary className="text-xs font-semibold cursor-pointer">Name, Klasse und Datum</summary>
      <div className="py-3"><WorksheetIdentitySettings {...preview} /></div>
      </details>
      <IllustrationLibrary controller={illustrations} pageIndex={currentPage} />
      </details></WorksheetToolsPortal>
      <WorksheetHeaderPortal
        view={viewTab}
        onView={setViewTab}
        onPrint={handlePrint}
        onExportDocx={preview.handleExportDocx}
        isExportingDocx={preview.isExportingDocx}
        printDisabled={!preview.fontReady || (preview.printFormat === 'a4' && isMathSheet && (!mathPrintCheck.ready || mathPrintCheck.errors.length > 0))}
      >
      <div className="worksheet-preview-header no-print" aria-label="Arbeitsblatt-Vorschau und Einstellungen">
      <ArbeitsblattToolbar {...preview} onOpenBatchPacket={kind => setBatchPacketKind(kind)} />
      <WorksheetGraphicStyleControl />

      {/* ── Scrollbarer Bereich mit DIN-A4-Darstellung ───────────── */}
      <div className="no-print flex items-center justify-center gap-2 p-1 text-xs" role="navigation" aria-label="Seitennavigation">
        <button type="button" aria-label="Vorherige Seite" disabled={currentPage === 0} onClick={() => scrollToPage(currentPage - 1)}>Zurück</button>
        <span role="status" aria-live="polite" aria-atomic="true">Seite {currentPage + 1} von {pages.length}</span>
        <button type="button" aria-label="Nächste Seite" disabled={currentPage >= pages.length - 1} onClick={() => scrollToPage(currentPage + 1)}>Weiter</button>
      </div>


        {isMathSheet && mathPrintCheck.errors.length > 0 && (
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            data-math-raw-diagnostics={Array.from(new Set(mathPrintCheck.errors)).join(' · ')}
            className="no-print w-full max-w-[794px] rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-950"
          >
            <span className="font-semibold">Druck noch nicht möglich: </span>
            <span>{Array.from(new Set(mathPrintCheck.errors.map(formatTeacherPrintDiagnostic))).join(' · ')}</span>
          </div>
        )}
        {isMathSheet && mathLayout?.singlePageOverflow && (
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            data-math-single-page-overflow="true"
            data-math-budget-overflow="true"
            data-math-diagnostic="Einblatt-Budget überschritten"
            className="no-print w-full max-w-[794px] rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 flex flex-wrap items-center justify-between gap-3 shadow-xs"
          >
            <div className="flex items-start gap-2">
              <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Platz auf einer Seite überschritten: </span>
                <span>
                  Die Aufgaben passen nicht vollständig auf eine DIN-A4-Seite (benötigt {totalPagesCount} Seiten). Wähle Mehrblatt oder reduziere die Aufgabenmenge, um den Druck freizugeben.
                </span>
              </div>
            </div>
            {onSwitchToMultiPage && (
              <button
                type="button"
                onClick={onSwitchToMultiPage}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs transition-colors flex-shrink-0"
              >
                Mehrblatt verwenden
              </button>
            )}
          </div>
        )}
        {isMathSheet && (mathLayout?.oversizedTasks?.length ?? 0) > 0 && (
          <div
            role="status"
            aria-live="polite"
            aria-atomic="true"
            data-math-oversized-warning="true"
            data-math-oversized-raw-ids={mathLayout!.oversizedTasks.map((o) => o.taskId).join(',')}
            data-math-oversized-raw-types={mathLayout!.oversizedTasks.map((o) => o.type || '').join(',')}
            className="no-print w-full max-w-[794px] rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs text-rose-900 flex items-start gap-2 shadow-xs"
          >
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
            <div>
              <span className="font-bold">Aufgabenblock benötigt viel Platz: </span>
              <span>
                Mindestens ein zusammenhängender Aufgabenblock ({mathLayout!.oversizedTasks.map(formatOversizedTaskLabel).join(', ')}) benötigt mehr Platz als auf einer Einzelseite zur Verfügung steht und wird ungekürzt dargestellt. Verkleinere gegebenenfalls die Rechenkästchen oder passe den Umfang an.
              </span>
            </div>
          </div>
        )}
        <details className="preview-extras no-print"><summary>Blatt bearbeiten</summary>
        {isMathSheet && <MathWorkGridPanel tasks={allTasks} edit={editWorkGrid} />}
        </details>
      </div>
      </WorksheetHeaderPortal>
      <div ref={containerRef} onScroll={event => setActivePage(Math.min(pages.length - 1, Math.max(0, Math.round(event.currentTarget.scrollTop / ((1122 + 24) * zoomScale)))))} className="worksheet-viewport flex-1 min-h-0 overflow-auto p-4 flex flex-col items-start justify-start">
        <div
          className="arbeitsblatt-scale-wrapper origin-top flex flex-col items-center flex-shrink-0"
          style={{
            width: `${Math.round(794 * zoomScale)}px`,
            height: `${visualHeight}px`,
            position: 'relative',
            margin: 'auto',
          }}
        >
          <div
            style={{
              width: '794px',
              transform: `scale(${zoomScale})`,
              transformOrigin: 'top left',
              position: 'absolute',
              top: 0,
              left: 0,
            }}
          >
            <div
              id={props.printAreaId || 'arbeitsblatt-print-area'}
              data-worksheet-print-area="true"
              ref={printAreaRef}
              data-preview-scale={zoomScale}
              data-worksheet-font={preview.worksheetFont}
              data-worksheet-font-ready={String(preview.fontReady)}
              data-color-mode={colorMode}
          data-math-sheet={isMathSheet ? 'true' : undefined}
          data-math-print-ready={isMathSheet ? (activeBatchPrint || preview.printFormat !== 'a4' ? 'true' : String(mathPrintCheck.ready && mathPrintCheck.errors.length === 0)) : undefined}
          data-math-layout-errors={isMathSheet ? JSON.stringify(mathPrintCheck.errors) : undefined}
          data-math-active-view={viewTab}
          data-math-print-both={String(printBoth)}
          data-math-compaction-stage={isMathSheet ? String(mathLayout?.compactionStage ?? 0) : undefined}
          data-math-single-page-overflow={
            isMathSheet ? (mathLayout?.singlePageOverflow ? 'true' : 'false') : undefined
          }
          data-math-oversized-count={
            isMathSheet ? String(mathLayout?.oversizedTasks?.length ?? 0) : undefined
          }
          data-math-used-dom-measurements={
            isMathSheet ? (mathLayout?.usedDomMeasurements ? 'true' : 'false') : undefined
          }
          data-math-page-inner-width={isMathSheet ? String(MATH_A4_INNER_WIDTH_PX) : undefined}
          className={`w-full flex flex-col items-center gap-6${isMathSheet ? ' is-math-sheet math-scope' : ''}`}
        >
        {/* ═══════════════════════════════════════════════════════════
            1-KLICK-SAMMELDRUCK (Paket ○◇△ oder Gruppe A + B)
            ═══════════════════════════════════════════════════════════ */}
        {activeBatchPrint && activeBatchPrint.entries.map((entry, bIdx) => {
          let packetTasks: typeof allTasks = []
          let packetTitle = parsed.title
          try {
            const p = JSON.parse(entry.worksheetJson || '{}')
            if (Array.isArray(p.tasks)) packetTasks = p.tasks
            if (typeof p.titel === 'string' && p.titel.trim()) packetTitle = p.titel
            else if (typeof p.title === 'string' && p.title.trim()) packetTitle = p.title
          } catch { /* ignore invalid entry */ }
          const packetPoints = computeWorksheetTotalPoints(packetTasks)
          const packetGradeScale =
            entry.probearbeitGroup && packetPoints > 0
              ? props.regionId && props.regionId !== 'BY'
                ? buildRegionalGradeScale(packetPoints, props.regionId)
                : buildBavarianGradeScale(packetPoints)
              : []
          return (
            <div
              key={entry.id}
              data-batch-print-page="true"
              data-batch-entry-badge={entry.badge}
              className={`arbeitsblatt-page w-full max-w-[794px] bg-white text-gray-900 p-6 min-h-[1040px] flex flex-col justify-between font-sans ${bIdx > 0 ? 'print-page-break' : ''}`}
            >
              <div>
                <div className="border-b-2 border-gray-900 pb-1.5 mb-2 flex items-baseline justify-between gap-2 text-xs">
                  <span className="font-bold text-gray-950">{entry.badge}</span>
                  <span className="text-gray-700">{entry.isSolution ? 'Lösungsblatt' : 'Name: ___________________   Datum: ________'}</span>
                </div>
                {entry.probearbeitGroup && !entry.isSolution && packetGradeScale.length > 0 && (
                  <div className="mb-2 rounded border border-gray-400 bg-gray-50 px-2 py-1 text-[10px] flex flex-wrap gap-x-2.5">
                    <span className="font-bold">Gesamt: {packetPoints} P.</span>
                    {packetGradeScale.map(band => (
                      <span key={band.note}>Note {band.note}: {band.minPoints}–{band.maxPoints} P.</span>
                    ))}
                  </div>
                )}
                <h2 className="font-sans font-bold text-gray-950 text-lg leading-tight mb-2">
                  {entry.isSolution ? `Lösungen: ${packetTitle}` : packetTitle}
                </h2>
                <div className="space-y-3">
                  {packetTasks.map((task, tIdx) => (
                    <div key={`${entry.id}-t-${tIdx}`} className="task-block break-inside-avoid">
                      <div className="flex items-baseline gap-1.5 mb-0.5">
                        <span className="text-sm font-bold text-gray-950">{tIdx + 1}.</span>
                        <span className="text-sm font-bold text-gray-950">{task.title}</span>
                      </div>
                      {task.instruction && (
                        <p className="italic text-xs text-gray-600 mb-1">{task.instruction}</p>
                      )}
                      {renderMathTask(task, colorMode, Boolean(entry.isSolution), deutschRenderOptions)}
                    </div>
                  ))}
                </div>
              </div>
              <div className="arbeitsblatt-footer border-t border-gray-300 pt-2 mt-4 flex justify-between items-center text-[10px] text-gray-600">
                <span>Schul-Assistent Grundschule · {regionProfile.curriculumLabel}</span>
                <span>{entry.badge} · Seite {bIdx + 1} von {activeBatchPrint.entries.length}</span>
              </div>
            </div>
          )
        })}

        {/* ═══════════════════════════════════════════════════════════
            ALTERNATIVE FORMATE: 2× DIN A5 oder 4× DIN A6 Karteikarten
            ═══════════════════════════════════════════════════════════ */}
        {!activeBatchPrint && preview.printFormat === 'a5_half' && (
          <A5HalfSheetView
            title={parsed.title}
            subtitle={regionProfile.curriculumLabel}
            tasks={allTasks}
            showSolutions={viewTab === 'solution'}
            tripletSymbol={activeTripletMeta?.symbol}
            footerText={`Schul-Assistent · ${regionProfile.curriculumLabel}`}
            renderTask={(task, sol) => renderMathTask(task, colorMode, sol, deutschRenderOptions)}
          />
        )}
        {!activeBatchPrint && preview.printFormat === 'a6_cards' && (
          <A6FlashcardsView
            title={parsed.title}
            tasks={allTasks}
            includeDuplexBack={true}
            tripletSymbol={activeTripletMeta?.symbol}
          />
        )}

        {/* ═══════════════════════════════════════════════════════════
            SCHÜLERBLATT (Klassische Kopiervorlage)
            ═══════════════════════════════════════════════════════════ */}
        {!activeBatchPrint && preview.printFormat === 'a4' && ((isMathSheet && measureBothMathViews) || viewTab === 'student' || printBoth) &&
          pages.map((pageTasks, pageIdx) => {
            const isSubsequentPage = pageIdx > 0
            const totalPageItems = pageTasks.reduce((acc, t) => acc + (t.items?.length || 1), 0)
            const isDense = totalPageItems > 8 || pageTasks.length > 3

            return (
              <div
                key={`student-page-${pageIdx}`}
                aria-hidden={viewTab !== 'student' ? true : undefined}
                data-screen-hidden={viewTab !== 'student' ? 'true' : undefined}
                data-math-view="student"
                data-math-page-index={pageIdx + 1}
                data-document-page-id={preview.pageOwners?.[pageIdx] || '0'}
                data-document-page-active={props.activeDocumentPage === (preview.pageOwners?.[pageIdx] || '0') ? 'true' : undefined}
                data-inclusion-mode={inclusionMode}
                data-triplet-tier={preview.tripletTier || undefined}
                onClick={() => props.onSelectDocumentPage?.(preview.pageOwners?.[pageIdx] || '0', pageIdx)}
                className={`
                  arbeitsblatt-page w-full max-w-[794px] bg-white text-gray-900 rounded-xs shadow-xl border border-gray-300
                  ${isMathSheet ? 'w-[794px] px-[45.5px] py-[38px] min-h-[1122px] box-border' : 'p-6 h-[1122px] min-h-[1122px]'} flex flex-col justify-between
                  ${isSubsequentPage ? 'print-page-break' : ''}
                  ${viewTab === 'solution' && !printBoth ? (isMathSheet ? 'math-measure-only' : 'hidden') : 'block'}
                `}
                style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif', position: 'relative', ...inclusionStyle }}
              >
                {activeTripletMeta && (
                  <span
                    data-triplet-symbol={activeTripletMeta.tier}
                    title={getTripletBadgeTitle(activeTripletMeta.tier)}
                    aria-label={getTripletBadgeTitle(activeTripletMeta.tier)}
                    className="absolute top-3 right-3 text-sm font-bold text-gray-800 select-none leading-none"
                  >
                    {activeTripletMeta.symbol}
                  </span>
                )}
                <WorksheetIllustrationLayer controller={illustrations} pageIndex={pageIdx} colorMode={colorMode} editable={viewTab === 'student'} />
                <div className={isMathSheet ? 'math-page-main' : undefined}>
                  {!isSubsequentPage ? (
                    <div data-math-page-chrome="first">
                      <WorksheetStudentHeader show={preview.showStudentHeader} fields={preview.identityFields} showNotenraster={showNotenraster} totalPoints={totalProbearbeitPoints} probearbeitGroup={showNotenraster ? preview.probearbeitGroup : undefined} />

                      {/* ── 2. KOMPAKTER BLATTTITEL (Aufgabenbereich startet ab ca. 35mm) ── */}
                      <div className="relative mb-2 flex items-center justify-between gap-3">
                        <div className="flex-1">
                          <WorksheetEditableText as="h1" value={parsed.title} onChange={value => props.onDocumentTitleChange?.(value)}
                                                      className="font-sans font-bold text-gray-950 text-lg leading-tight mb-0 outline-none hover:bg-blue-50/30 focus:bg-white focus:ring-1 focus:ring-blue-400 rounded px-1 -ml-1 transition-all cursor-text"
                                                      title="Klicken zum Bearbeiten"
                                                    />
                        </div>

                        {/* Bild oben rechts neben dem Header (max 90x90px) */}
                        {imagePosition === 'header' && activeImageUrl && (
                          <div className="flex-shrink-0">{renderImage('header')}</div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div data-math-page-chrome="subsequent">
                      <WorksheetStudentHeader show={preview.showStudentHeader} fields={preview.identityFields} />

                      {/* ── TITEL SEITE 2 (Fortsetzung) ── */}
                      <div className="relative mb-2 flex items-center justify-between gap-3">
                        <div className="flex-1">
                          <WorksheetEditableText as="h1" value={parsed.title} onChange={value => props.onDocumentTitleChange?.(value)}
                                                      className="font-sans font-bold text-gray-950 text-lg leading-tight mb-0 outline-none hover:bg-blue-50/30 focus:bg-white focus:ring-1 focus:ring-blue-400 rounded px-1 -ml-1 transition-all cursor-text"
                                                      title="Klicken zum Bearbeiten"
                                                    />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* ── 3. AUFGABEN-STRUKTUR ──────────────────────────── */}
                  <div className={preview.foldSolutionStrip ? 'flex items-stretch gap-2.5' : undefined}>
                  <div className={preview.foldSolutionStrip ? 'flex-1 min-w-0' : undefined}>
                  {(() => {
                    if (!isSubsequentPage && parsed.isFallback && parsed.rawFallback) {
                      return (
                        <div role="status" aria-live="polite" className="border border-amber-300 bg-amber-50/60 rounded-xl p-4 font-sans text-sm text-gray-800 whitespace-pre-wrap leading-relaxed shadow-xs">
                          <div className="flex items-center gap-2 text-xs font-bold text-amber-900 mb-2">
                            <AlertCircle className="w-4 h-4 text-amber-600" />
                            <span>Hinweis zur Textansicht (Inhalt wird ungekürzt als Lesetext dargestellt):</span>
                          </div>
                          {parsed.rawFallback}
                        </div>
                      )
                    }

                    return (
                      <div className={`math-task-stack ${isDense ? "space-y-2.5" : "space-y-3"}`}>
                        {pageTasks.map((task, localIndex) => {
                          const index = pages.slice(0, pageIdx).reduce((acc, p) => acc + p.length, 0) + localIndex
                          const taskIdStr = String(task.id || index + 1)
                          const isOversizedBlock = Boolean(
                            isMathSheet &&
                              mathLayout?.oversizedTasks?.some((o) => o.taskId === taskIdStr)
                          )
                          return (
                            <div
                              key={`${taskIdStr}-${localIndex}`}
                              data-task-id={taskIdStr}
                              data-task-type={task.type}
                              data-task-item-count={Array.isArray(task.items) ? task.items.length : 1}
                              data-task-grid-cols={isMathSheet ? getMathTaskGridCols(task) : undefined}
                              data-pagination-grid-cols={task.paginationGridCols}
                              style={task.paginationGridCols ? { '--pagination-grid-cols': task.paginationGridCols } as CSSProperties : undefined}
                              data-task-continuation={/\(Fortsetzung\)/i.test(task.title || '') ? 'true' : 'false'}
                              data-scale-exempt={isMathSheet && isScaleExemptMathTask(task) ? 'true' : undefined}
                              data-row-density-scale={task.rowDensity ? String(task.rowDensity) : undefined}
                              data-math-oversized-task={isOversizedBlock ? 'true' : undefined}
                              className="task-block font-sans break-inside-avoid print:break-inside-avoid"
                            >
                        {/* Bild-Position: Neben Aufgabe 1 gefloatet */}
                        {index === 0 && imagePosition === 'task1' && activeImageUrl && (
                          <div className="float-right ml-4 mb-2 flex items-center justify-center">
                            {renderImage('task1')}
                          </div>
                        )}

                        <div data-task-header="true">
                          {renderTaskIllustration(task)}
                          {task.sourceTopicTitle && <p className="text-xs text-gray-500 mb-1" data-source-topic={task.sourceTopicId}>{task.sourceTopicTitle}</p>}
                          {/* Aufgaben-Kopf: task.id. task.title */}
                    <div className="flex items-baseline gap-1.5 mb-0.5">
                            <span className="text-sm font-bold text-gray-950 flex-shrink-0">
                              {task.documentPageId !== undefined ? allTasks.findIndex(source => source.id === task.id) + 1 : task.id || index + 1}.
                            </span>
                            <WorksheetEditableText as="h2" value={task.title || `Aufgabe ${index + 1}`} onChange={value => props.onTaskTextChange?.(task.id, 'title', value)}
                              className="text-sm font-bold mb-0.5 text-gray-950 outline-none hover:bg-blue-50/30 focus:bg-white focus:ring-1 focus:ring-blue-400 focus:rounded px-1 -ml-1 transition-all cursor-text"
                              title="Klicken zum Bearbeiten"
                            />
                            {/(deutsch|englisch)/i.test(props.formValues?.fach || '') && (() => {
                              const taskLevel = normalizeDeutschNiveau(task.deutschNiveau || props.formValues?.deutsch_niveau)
                              if (taskLevel === 'all') return null
                              return (
                                <span
                                  data-deutsch-niveau-badge={taskLevel}
                                  className="inline-block rounded border border-gray-400 bg-gray-100 px-1.5 py-0.5 text-[10.5px] font-bold text-gray-800 flex-shrink-0"
                                >
                                  {getDeutschNiveauMeta(taskLevel).badge}
                                </span>
                              )
                            })()}
                            {showNotenraster && estimateTaskPoints(task) > 0 && (
                              <span data-task-points={estimateTaskPoints(task)} className="text-xs text-gray-700 ml-auto font-semibold whitespace-nowrap">
                                (___ / {estimateTaskPoints(task)} P.)
                              </span>
                            )}
                            {(props.onMoveTask || props.onRemoveTask) && !/\(Fortsetzung\)/i.test(task.title || '') && (
                              <span
                                data-task-micro-toolbar="true"
                                className="no-print ml-auto inline-flex items-center gap-0.5 opacity-60 hover:opacity-100 focus-within:opacity-100 transition-opacity"
                              >
                                {props.onMoveTask && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={e => { e.stopPropagation(); props.onMoveTask?.(task.id, 'up') }}
                                      title="Aufgabenblock nach oben"
                                      aria-label="Aufgabenblock nach oben"
                                      className="p-1 rounded hover:bg-gray-100 text-gray-600 hover:text-gray-900"
                                    >
                                      <ArrowUp className="w-3 h-3" aria-hidden="true" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={e => { e.stopPropagation(); props.onMoveTask?.(task.id, 'down') }}
                                      title="Aufgabenblock nach unten"
                                      aria-label="Aufgabenblock nach unten"
                                      className="p-1 rounded hover:bg-gray-100 text-gray-600 hover:text-gray-900"
                                    >
                                      <ArrowDown className="w-3 h-3" aria-hidden="true" />
                                    </button>
                                  </>
                                )}
                                {props.onRemoveTask && allTasks.length > 1 && (
                                  <button
                                    type="button"
                                    onClick={e => { e.stopPropagation(); props.onRemoveTask?.(task.id) }}
                                    title="Aufgabenblock entfernen"
                                    aria-label="Aufgabenblock entfernen"
                                    className="p-1 rounded hover:bg-red-50 text-gray-500 hover:text-red-700"
                                  >
                                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                                  </button>
                                )}
                              </span>
                            )}
                          </div>

                          {/* Aufgabenstellung / Anweisung kursiv abgesetzt */}
                          {task.instruction && (
                            <WorksheetEditableText as="p" value={task.instruction} onChange={value => props.onTaskTextChange?.(task.id, 'instruction', value)}
                              className="italic text-xs text-gray-600 mb-1.5 leading-snug outline-none hover:bg-blue-50/30 focus:bg-white focus:ring-1 focus:ring-blue-400 rounded px-1 -ml-1"
                              title="Klicken zum Bearbeiten"
                            />
                          )}
                        </div>

                        {/* Rechenhäuser ODER Rechendreiecke ODER Standard-Items (alle Texte inline editierbar) */}
                        <EditableTaskBody
                          scopeKey={`${task.documentPageId ?? '0'}:${task.id ?? index}:${task.type || 'task'}:${pageIdx}`}
                          overrides={parsed.inlineTextOverrides}
                          onOverrideChange={props.onInlineTextOverrideChange}
                        >
                          {!/mathe/i.test(props.formValues?.fach || '') && isGrade1IllustratedTaskType(rowDensityTypeKey(task.type || '')) ? (
                            <IllustratedTaskSection
                              type={rowDensityTypeKey(task.type || '')}
                              styleKey={task.graphicStyleKeys?.[0] || `${task.documentPageId || ''}:${task.id}:${rowDensityTypeKey(task.type || '')}`}
                              colorMode={colorMode}
                            >
                              {renderMathTask(task, colorMode, false, deutschRenderOptions)}
                            </IllustratedTaskSection>
                          ) : (
                            renderMathTask(task, colorMode, false, deutschRenderOptions)
                          )}
                        </EditableTaskBody>

                        {/* Bild-Position: Zwischen Aufgabe 1 und 2 */}
                        {index === 0 && imagePosition === 'betweenTask1And2' && activeImageUrl && (
                          <div className="my-3 py-2 border-y border-dashed border-gray-200 flex items-center justify-center">
                            {renderImage('betweenTask1And2')}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )
            })()}

              {/* Bild-Position: Unten auf dem Blatt */}
              {((!hasMultiplePages && !isSubsequentPage) || (hasMultiplePages && pageIdx === totalPagesCount - 1)) && imagePosition === 'bottom' && activeImageUrl && (
                <div className="mt-4 pt-2 flex items-center justify-center">
                  {renderImage('bottom')}
                </div>
              )}
                  </div>
                  {preview.foldSolutionStrip && (
                    <div
                      data-fold-solution-strip="true"
                      role="complementary"
                      aria-label="Knick-Kontrollstreifen zur Selbstkontrolle"
                      className="w-[96px] shrink-0 border-l-[1.5px] border-dashed border-gray-700 pl-2 py-0.5 text-[9px] leading-snug text-gray-900 font-sans flex flex-col gap-1.5"
                    >
                      <div className="font-bold uppercase tracking-wider text-[8px] text-gray-800 border-b border-gray-400 pb-0.5">
                        ✂ Knick-Lösung
                      </div>
                      {extractCompactAnswersForTasks(pageTasks, allTasks).map(group => (
                        <div key={group.taskNumber} className="space-y-0.5">
                          <div className="font-bold text-gray-950">{group.taskNumber}.</div>
                          {group.answers.length > 0 ? (
                            <ol className="list-none space-y-0.5 pl-0">
                              {group.answers.map((ans, ai) => (
                                <li key={ai} className="break-words text-gray-900">
                                  <span className="font-mono text-[8px] text-gray-600">{String.fromCharCode(97 + ai)})</span> {ans}
                                </li>
                              ))}
                            </ol>
                          ) : (
                            <p className="text-[8px] italic text-gray-600">Lösungsblatt</p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  </div>
            </div>

            {/* ── OPTIONALE EINSCHÄTZUNGSLEISTE & ELTERN-BRÜCKE ── */}
            {props.showSelfCheckSmiley && !isSubsequentPage && !showNotenraster && (
              <div data-self-check-bar="true" className="mt-3 pt-2 border-t border-dotted border-gray-400 flex items-center justify-end gap-3 text-[11px] text-gray-800 font-sans">
                <span className="font-medium">So ging es mir:</span>
                {(['gut', 'mittel', 'schwer'] as const).map((mood, mi) => (
                  <span key={mood} className="inline-flex items-center gap-1" aria-label={mood}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#111111" strokeWidth="1.6" aria-hidden="true">
                      <circle cx="12" cy="12" r="9.5" />
                      <circle cx="9" cy="10" r="1" fill="#111111" />
                      <circle cx="15" cy="10" r="1" fill="#111111" />
                      {mi === 0 && <path d="M8.5 14.5c1 1.6 2.2 2.2 3.5 2.2s2.5-.6 3.5-2.2" />}
                      {mi === 1 && <line x1="8.5" y1="15.5" x2="15.5" y2="15.5" />}
                      {mi === 2 && <path d="M8.5 16.5c1-1.5 2.2-2.1 3.5-2.1s2.5.6 3.5 2.1" />}
                    </svg>
                  </span>
                ))}
              </div>
            )}
            {parentFooter && !isSubsequentPage && (
              <div
                data-parent-footer={parentFooter.lang}
                dir={parentFooter.dir}
                className="mt-2 pt-1.5 border-t border-gray-300 text-[10px] leading-snug text-gray-700 font-sans"
              >
                {parentFooter.text}
              </div>
            )}

            {qrPayload && !isSubsequentPage && (
              <div
                data-qr-self-check="true"
                data-qr-url={qrPayload.url}
                className="mt-1 pt-1 border-t border-dotted border-gray-400 flex items-center justify-end gap-2 text-[9px] leading-tight text-gray-800 font-sans"
              >
                <div className="text-right">
                  <div className="font-bold text-gray-950">QR-Selbstkontrolle</div>
                  <div className="text-gray-600">Lösungen lokal auf dem iPad · ohne Anmeldung</div>
                </div>
                <div
                  className="shrink-0 bg-white border border-gray-300 p-0.5"
                  dangerouslySetInnerHTML={{ __html: qrPayload.svg }}
                />
              </div>
            )}

            {/* ── 4. SCHLANKE FUßZEILE ────────────────────────── */}
            <div className={`arbeitsblatt-footer border-t border-gray-300 pt-2 mt-4 ${isMathSheet ? 'print:mt-2 print:pt-1.5 ' : ''}flex justify-between items-center gap-2 text-xs text-gray-400 font-sans`}>
              <span>Schul-Assistent Grundschule · {regionProfile.curriculumLabel}</span>
              {hasMeasurementScaleTask(pageTasks) && (
                <span
                  data-scale-check-bar="true"
                  className="inline-flex items-center gap-1.5 text-[9.5px] font-mono text-gray-700"
                  title="Maßstabskontrolle für den Schulkopierer (muss genau 5 cm lang sein)"
                >
                  <svg width="50mm" height="8" viewBox="0 0 50 8" aria-label="Prüfstrecke genau 5 Zentimeter" className="shrink-0">
                    <line x1="0" y1="4" x2="50" y2="4" stroke="#111111" strokeWidth="0.7" />
                    <line x1="0" y1="1" x2="0" y2="7" stroke="#111111" strokeWidth="0.7" />
                    <line x1="25" y1="2.2" x2="25" y2="5.8" stroke="#111111" strokeWidth="0.5" />
                    <line x1="50" y1="1" x2="50" y2="7" stroke="#111111" strokeWidth="0.7" />
                  </svg>
                  <span>5 cm</span>
                </span>
              )}
              <span>{hasMultiplePages ? `Seite ${pageIdx + 1} von ${totalPagesCount}` : 'Seite 1'}</span>
            </div>
          </div>
        )
      })
    }

        {/* ═══════════════════════════════════════════════════════════
            BLATT 2: LÖSUNGSBLATT FÜR DIE LEHRKRAFT
            ═══════════════════════════════════════════════════════════ */}
        {!activeBatchPrint && preview.printFormat === 'a4' && ((isMathSheet && measureBothMathViews) || viewTab === 'solution' || printBoth) &&
          pages.map((pageTasks, pageIdx) => {
            const isSubsequentPage = pageIdx > 0
            const totalPageItems = pageTasks.reduce((acc, t) => acc + (t.items?.length || 1), 0)
            const isDense = totalPageItems > 8 || pageTasks.length > 3

            return (
              <div
                key={`solution-page-${pageIdx}`}
                aria-hidden={viewTab !== 'solution' ? true : undefined}
                data-screen-hidden={viewTab !== 'solution' ? 'true' : undefined}
                data-math-view="solution"
                data-math-page-index={pageIdx + 1}
                className={`
                  arbeitsblatt-page w-full max-w-[794px] bg-white text-gray-900 rounded-xs shadow-xl border border-emerald-300
                  ${isMathSheet ? 'w-[794px] px-[45.5px] py-[38px] min-h-[1122px] box-border' : 'p-6 h-[1122px] min-h-[1122px]'} flex flex-col justify-between font-sans
                  ${pageIdx === 0 && printBoth ? 'print-page-break' : ''}
                  ${isSubsequentPage ? 'print-page-break' : ''}
                  ${viewTab === 'student' && !printBoth ? (isMathSheet ? 'math-measure-only' : 'hidden') : 'block'}
                `}
                style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif', position: 'relative' }}
              >
                <WorksheetIllustrationLayer controller={illustrations} pageIndex={pageIdx} colorMode={colorMode} editable={viewTab === 'solution'} />
                <div className={isMathSheet ? 'math-page-main' : undefined}>
                  <div data-math-page-chrome={isSubsequentPage ? 'subsequent' : 'first'}>
                  {/* Kopfzeile Lösungsblatt */}
                  <div className="border-b border-emerald-700 py-1 mb-2 text-xs text-gray-700 flex justify-between items-baseline">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-800 text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>LÖSUNGSBLATT FÜR DIE LEHRKRAFT (Musterlösung{showNotenraster ? ` · Gruppe ${preview.probearbeitGroup || 'A'}` : ''}{activeTripletMeta ? ` · ${buildTripletVariantNote(activeTripletMeta.tier)}` : ''}{isSubsequentPage ? ' · Fortsetzung' : ''})</span>
                    </div>
                    {showNotenraster && totalProbearbeitPoints > 0 && (
                      <span className="font-semibold text-gray-800">Gesamt: {totalProbearbeitPoints} P.</span>
                    )}
                  </div>
                  {!isSubsequentPage && showNotenraster && gradeScale.length > 0 && (
                    <div data-probearbeit-grade-scale="true" className="mb-2 rounded border border-gray-400 bg-gray-50 px-2.5 py-1 text-[10.5px] text-gray-800 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                      <span className="font-bold text-gray-950">Notenschlüssel (Richtwert):</span>
                      {gradeScale.map(band => (
                        <span key={band.note}>
                          <strong>Note {band.note}:</strong> {band.minPoints}–{band.maxPoints} P.
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="mb-2">
                    <h2 className="font-sans font-bold text-gray-950 text-lg leading-tight mb-0">
                      Lösungen: {parsed.title} {isSubsequentPage ? <span className="text-gray-400 text-sm font-normal font-sans">(Fortsetzung)</span> : null}
                    </h2>
                  </div>

                  </div>
                  {/* Strukturierte Lösungen nach Aufgabenblöcken */}
                  <div className={`math-task-stack ${isDense ? "space-y-2.5" : "space-y-3"}`}>
                    {pageTasks.map((task, localIndex) => {
                      const index = pages.slice(0, pageIdx).reduce((acc, p) => acc + p.length, 0) + localIndex
                      return (
                        <div
                          key={task.id || index}
                          data-task-id={String(task.id || index + 1)}
                          data-task-type={task.type}
                              data-task-item-count={Array.isArray(task.items) ? task.items.length : 1}
                          data-task-grid-cols={isMathSheet ? getMathTaskGridCols(task) : undefined}
                              data-pagination-grid-cols={task.paginationGridCols}
                              style={task.paginationGridCols ? { '--pagination-grid-cols': task.paginationGridCols } as CSSProperties : undefined}
                          data-task-continuation={/\(Fortsetzung\)/i.test(task.title || '') ? 'true' : 'false'}
                          data-scale-exempt={isMathSheet && isScaleExemptMathTask(task) ? 'true' : undefined}
                          className="task-block font-sans break-inside-avoid print:break-inside-avoid"
                        >
                    <div data-task-header="true">
                    {renderTaskIllustration(task)}
                    {task.sourceTopicTitle && <p className="text-xs text-gray-500 mb-1" data-source-topic={task.sourceTopicId}>{task.sourceTopicTitle}</p>}
                    <div className="flex items-baseline gap-1.5 mb-0.5">
                      <span className="text-sm font-bold text-gray-950 flex-shrink-0">
                        {task.documentPageId !== undefined ? allTasks.findIndex(source => source.id === task.id) + 1 : task.id || index + 1}.
                      </span>
                      <span className="text-sm font-bold text-gray-950">{task.title}</span>
                    </div>

                    {task.instruction && (
                      <p className="italic text-xs text-gray-600 mb-1.5 leading-snug">
                        {task.instruction}
                      </p>
                    )}

                    </div>
                    {/* Rechenhäuser ODER Rechendreiecke im grafischen Grid ODER Standard-Lösungs-Items */}
                    {renderMathTask(task, colorMode, true, deutschRenderOptions)}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Fußzeile Lösungsblatt */}
          <div className={`arbeitsblatt-footer border-t border-gray-300 pt-2 mt-4 ${isMathSheet ? 'print:mt-2 print:pt-1.5 ' : ''}flex justify-between items-center text-xs text-gray-600`}>
            <span>Schul-Assistent Grundschule · Lehrkraft-Exemplar</span>
            <span>{hasMultiplePages ? `Seite ${pageIdx + 1} von ${totalPagesCount}` : 'Lösungsblatt'}</span>
          </div>
        </div>
      )
    })
  }
  </div>
          </div>
        </div>
</div>

      {/* ── 1-Klick-Klassensatz-Sammeldruck Dialog ───────────────── */}
      {activePacketSpec && (
        <BatchPacketDialog
          packet={activePacketSpec}
          includeSolutions={batchIncludeSolutions}
          onIncludeSolutionsChange={setBatchIncludeSolutions}
          onClose={() => setBatchPacketKind(null)}
          onPrintPacket={handlePrintBatchPacket}
        />
      )}

      {/* ── 16:9 Smartboard-Präsentationsmodus ───────────────────── */}
      {preview.smartboardOpen && (
        <SmartboardPresenter
          open={true}
          onClose={() => preview.setSmartboardOpen(false)}
          title={parsed.title}
          tasks={allTasks}
          renderTask={(task, sol) => renderMathTask(task, colorMode, sol, deutschRenderOptions)}
        />
      )}

      {/* ── Print-Styles für DIN A4 ──────────────────────────────── */}
      <ArbeitsblattPrintStyles />
    </div>
  )
}
