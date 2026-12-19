'use client'
import { useEffect, useState, type CSSProperties } from 'react'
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
  const totalProbearbeitPoints = computeWorksheetTotalPoints(allTasks)
  const gradeScale = showNotenraster && totalProbearbeitPoints > 0 ? buildBavarianGradeScale(totalProbearbeitPoints) : []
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
  useEffect(() => {
    props.onDocumentLayout?.(pages, preview.pageOwners || pages.map(() => '0'), !isMathSheet || mathPrintCheck.ready)
  }, [pages, preview.pageOwners, isMathSheet, mathPrintCheck, props.onDocumentLayout])
  const pageOwnersKey = JSON.stringify(preview.pageOwners || [])
  useEffect(() => {
    const index = preview.pageOwners?.indexOf(props.activeDocumentPage || '0') ?? 0
    if (index >= 0) {
      containerRef.current?.scrollTo({ top: index * (1122 + 24) * zoomScale })
      setActivePage(index)
    }
  }, [props.activeDocumentPage, pageOwnersKey, zoomScale])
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
        printDisabled={!preview.fontReady || (isMathSheet && (!mathPrintCheck.ready || mathPrintCheck.errors.length > 0))}
      >
      <div className="worksheet-preview-header no-print" aria-label="Arbeitsblatt-Vorschau und Einstellungen">
      <ArbeitsblattToolbar {...preview} />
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
          data-math-print-ready={isMathSheet ? String(mathPrintCheck.ready && mathPrintCheck.errors.length === 0) : undefined}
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
            SCHÜLERBLATT (Klassische Kopiervorlage)
            ═══════════════════════════════════════════════════════════ */}
        {((isMathSheet && measureBothMathViews) || viewTab === 'student' || printBoth) &&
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
                onClick={() => props.onSelectDocumentPage?.(preview.pageOwners?.[pageIdx] || '0', pageIdx)}
                className={`
                  arbeitsblatt-page w-full max-w-[794px] bg-white text-gray-900 rounded-xs shadow-xl border border-gray-300
                  ${isMathSheet ? 'w-[794px] px-[45.5px] py-[38px] min-h-[1122px] box-border' : 'p-6 h-[1122px] min-h-[1122px]'} flex flex-col justify-between
                  ${isSubsequentPage ? 'print-page-break' : ''}
                  ${viewTab === 'solution' && !printBoth ? (isMathSheet ? 'math-measure-only' : 'hidden') : 'block'}
                `}
                style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif', position: 'relative' }}
              >
                <WorksheetIllustrationLayer controller={illustrations} pageIndex={pageIdx} colorMode={colorMode} editable={viewTab === 'student'} />
                <div className={isMathSheet ? 'math-page-main' : undefined}>
                  {!isSubsequentPage ? (
                    <div data-math-page-chrome="first">
                      <WorksheetStudentHeader show={preview.showStudentHeader} fields={preview.identityFields} showNotenraster={showNotenraster} totalPoints={totalProbearbeitPoints} />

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

            {/* ── 4. SCHLANKE FUßZEILE ────────────────────────── */}
            <div className={`arbeitsblatt-footer border-t border-gray-300 pt-2 mt-4 ${isMathSheet ? 'print:mt-2 print:pt-1.5 ' : ''}flex justify-between items-center text-xs text-gray-400 font-sans`}>
              <span>Schul-Assistent Grundschule · LehrplanPLUS</span>
              <span>{hasMultiplePages ? `Seite ${pageIdx + 1} von ${totalPagesCount}` : 'Seite 1'}</span>
            </div>
          </div>
        )
      })
    }

        {/* ═══════════════════════════════════════════════════════════
            BLATT 2: LÖSUNGSBLATT FÜR DIE LEHRKRAFT
            ═══════════════════════════════════════════════════════════ */}
        {((isMathSheet && measureBothMathViews) || viewTab === 'solution' || printBoth) &&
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
                      <span>LÖSUNGSBLATT FÜR DIE LEHRKRAFT (Musterlösung{isSubsequentPage ? ' · Fortsetzung' : ''})</span>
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
                    <h1 className="font-sans font-bold text-gray-950 text-lg leading-tight mb-0">
                      Lösungen: {parsed.title} {isSubsequentPage ? <span className="text-gray-400 text-sm font-normal font-sans">(Fortsetzung)</span> : null}
                    </h1>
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
          <div className={`arbeitsblatt-footer border-t border-gray-300 pt-2 mt-4 ${isMathSheet ? 'print:mt-2 print:pt-1.5 ' : ''}flex justify-between items-center text-xs text-gray-400`}>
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

      {/* ── Print-Styles für DIN A4 ──────────────────────────────── */}
      <ArbeitsblattPrintStyles />
    </div>
  )
}
