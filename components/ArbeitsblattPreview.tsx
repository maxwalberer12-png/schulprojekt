'use client'
import { useState } from 'react'
import { ArbeitsblattToolbar } from './ArbeitsblattToolbar'
import { MathWorkGridPanel } from './mathe/MathWorkGridPanel'
import { renderMathTask } from './mathe/MathTaskDispatcher'
import { CheckCircle2, AlertCircle } from 'lucide-react'
import { TaskIllustrationPanel } from '@/components/TaskIllustrations'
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
 const preview = useArbeitsblattPreview(props)
 const deutschRenderOptions = {
   useLineatur: props.formValues?.use_lineatur !== 'false',
   silbenschriftAktiv: props.formValues?.silbenschrift_aktiv !== 'false',
 }
 const { totalPagesCount, setViewTab, viewTab, setColorMode, colorMode, activeImageUrl, isGeneratingImage, imagePosition, handleSetPosition, onRegenerateIllustration, printBoth, setPrintBoth, handlePrint, isMathSheet, mathPrintCheck, mathLayout, onSwitchToMultiPage, allTasks, editWorkGrid, taskIllustrations, printAreaRef, measureBothMathViews, pages, showNotenraster, parsed, renderImage, renderTaskIllustration, hasMultiplePages, containerRef, zoomScale } = preview

  const [activePage, setActivePage] = useState(0)
  const currentPage = Math.min(activePage, Math.max(0, pages.length - 1))
  const visualHeight = Math.round(1122 * zoomScale)
 return (
    <div className="flex flex-col flex-1 min-h-0 h-full bg-slate-100 rounded-2xl overflow-hidden border border-gray-200">
      {/* ── Toolbar oben mit Segmented Switcher (no-print) ───────── */}
      <ArbeitsblattToolbar {...preview} />

      {/* ── Scrollbarer Bereich mit DIN-A4-Darstellung ───────────── */}
      <div className="no-print flex items-center justify-center gap-2 p-1 text-xs" role="navigation" aria-label="Seitennavigation">
        <button type="button" aria-label="Vorherige Seite" disabled={currentPage === 0} onClick={() => setActivePage(currentPage - 1)}>Zurück</button>
        <span role="status" aria-live="polite" aria-atomic="true">Seite {currentPage + 1} von {pages.length}</span>
        <button type="button" aria-label="Nächste Seite" disabled={currentPage >= pages.length - 1} onClick={() => setActivePage(currentPage + 1)}>Weiter</button>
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
      <div ref={containerRef} className="worksheet-viewport flex-1 min-h-0 overflow-auto p-4 flex flex-col items-center justify-center">
        <details className="preview-extras no-print"><summary>Blatt bearbeiten</summary>
        {isMathSheet && <MathWorkGridPanel tasks={allTasks} edit={editWorkGrid} />}
        {isMathSheet && allTasks.length > 0 && <TaskIllustrationPanel tasks={allTasks} entries={taskIllustrations.entries} edit={taskIllustrations.edit} generate={taskIllustrations.generate} externalLoading={isGeneratingImage} />}
        </details>
        <div
          className="arbeitsblatt-scale-wrapper origin-top flex flex-col items-center flex-shrink-0"
          style={{
            width: `${Math.round(794 * zoomScale)}px`,
            height: `${visualHeight}px`,
            position: 'relative',
            margin: '0 auto',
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
              id="arbeitsblatt-print-area"
              ref={printAreaRef}
              data-preview-scale={zoomScale}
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
                aria-hidden={viewTab !== 'student' || pageIdx !== currentPage ? true : undefined}
                data-screen-hidden={viewTab !== 'student' || pageIdx !== currentPage ? 'true' : undefined}
                data-math-view="student"
                data-math-page-index={pageIdx + 1}
                className={`
                  arbeitsblatt-page w-full max-w-[794px] bg-white text-gray-900 rounded-xs shadow-xl border border-gray-300
                  ${isMathSheet ? 'w-[794px] px-[45.5px] py-[38px] min-h-[1122px] box-border' : 'p-6 h-[1122px] min-h-[1122px]'} flex flex-col justify-between
                  ${isSubsequentPage ? 'print-page-break' : ''}
                  ${viewTab === 'solution' && !printBoth ? (isMathSheet ? 'math-measure-only' : 'hidden') : 'block'}
                `}
                style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
              >
                <div className={isMathSheet ? 'math-page-main' : undefined}>
                  {!isSubsequentPage ? (
                    <div data-math-page-chrome="first">
                      {/* ── 1. FLACHE DOKUMENT-KOPFZEILE (Name, Datum, Klasse) ── */}
                      <div className="border-b border-black py-1 mb-2 font-sans text-xs text-gray-900">
                        <div className="flex justify-between items-baseline gap-4 sm:gap-6">
                          <div className="flex items-baseline flex-1">
                            <span className="font-semibold text-gray-950 mr-1.5">Name:</span>
                            <div className="flex-1 border-b border-dotted border-gray-500 h-3.5" />
                          </div>
                          <div className="flex items-baseline w-28 sm:w-32">
                            <span className="font-semibold text-gray-950 mr-1.5">Datum:</span>
                            <div className="flex-1 border-b border-dotted border-gray-500 h-3.5" />
                          </div>
                          <div className="flex items-baseline w-20 sm:w-24">
                            <span className="font-semibold text-gray-950 mr-1.5">Klasse:</span>
                            <div className="flex-1 border-b border-dotted border-gray-500 h-3.5" />
                          </div>
                          {showNotenraster && (
                            <div className="border border-gray-500 rounded px-1.5 py-0.5 text-right text-[10px] leading-tight flex-shrink-0">
                              <div>Punkte: ___ / ___ P.</div>
                              <div className="font-bold border-t border-gray-300 mt-0.5 pt-0.5">Note: ____</div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* ── 2. KOMPAKTER BLATTTITEL (Aufgabenbereich startet ab ca. 35mm) ── */}
                      <div className="relative mb-2 flex items-center justify-between gap-3">
                        <div className="flex-1">
                          <h1
                            contentEditable={true}
                            suppressContentEditableWarning={true}
                            className="font-sans font-bold text-gray-950 text-lg leading-tight mb-0 outline-none hover:bg-blue-50/30 focus:bg-white focus:ring-1 focus:ring-blue-400 rounded px-1 -ml-1 transition-all cursor-text"
                            title="Klicken zum Bearbeiten"
                          >
                            {parsed.title}
                          </h1>
                        </div>

                        {/* Bild oben rechts neben dem Header (max 90x90px) */}
                        {imagePosition === 'header' && activeImageUrl && (
                          <div className="flex-shrink-0">{renderImage('header')}</div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div data-math-page-chrome="subsequent">
                      {/* ── KOPFZEILE SEITE 2 (Name, Datum, Klasse) ── */}
                      <div className="border-b border-black py-1 mb-2 font-sans text-xs text-gray-900">
                        <div className="flex justify-between items-baseline gap-4 sm:gap-6">
                          <div className="flex items-baseline flex-1">
                            <span className="font-semibold text-gray-950 mr-1.5">Name:</span>
                            <div className="flex-1 border-b border-dotted border-gray-500 h-3.5" />
                          </div>
                          <div className="flex items-baseline w-28 sm:w-32">
                            <span className="font-semibold text-gray-950 mr-1.5">Datum:</span>
                            <div className="flex-1 border-b border-dotted border-gray-500 h-3.5" />
                          </div>
                          <div className="flex items-baseline w-20 sm:w-24">
                            <span className="font-semibold text-gray-950 mr-1.5">Klasse:</span>
                            <div className="flex-1 border-b border-dotted border-gray-500 h-3.5" />
                          </div>
                        </div>
                      </div>

                      {/* ── TITEL SEITE 2 (Fortsetzung) ── */}
                      <div className="relative mb-2 flex items-center justify-between gap-3">
                        <div className="flex-1">
                          <h1 className="font-sans font-bold text-gray-950 text-lg leading-tight mb-0">
                            {parsed.title} <span className="text-gray-400 text-sm font-normal font-sans">(Fortsetzung)</span>
                          </h1>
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
                              data-task-continuation={/\(Fortsetzung\)/i.test(task.title || '') ? 'true' : 'false'}
                              data-scale-exempt={isMathSheet && isScaleExemptMathTask(task) ? 'true' : undefined}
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
                          {/* Aufgaben-Kopf: task.id. task.title */}
                    <div className="flex items-baseline gap-1.5 mb-0.5">
                            <span className="text-sm font-bold text-gray-950 flex-shrink-0">
                              {task.id || index + 1}.
                            </span>
                            <h2
                              contentEditable={true}
                              suppressContentEditableWarning={true}
                              className="text-sm font-bold mb-0.5 text-gray-950 outline-none hover:bg-blue-50/30 focus:bg-white focus:ring-1 focus:ring-blue-400 focus:rounded px-1 -ml-1 transition-all cursor-text"
                              title="Klicken zum Bearbeiten"
                            >
                              {task.title || `Aufgabe ${index + 1}`}
                            </h2>
                            {showNotenraster && (
                              <span className="text-xs text-gray-400 ml-auto font-normal">
                                (___ P.)
                              </span>
                            )}
                          </div>

                          {/* Aufgabenstellung / Anweisung kursiv abgesetzt */}
                          {task.instruction && (
                            <p
                              contentEditable={true}
                              suppressContentEditableWarning={true}
                              className="italic text-xs text-gray-600 mb-1.5 leading-snug outline-none hover:bg-blue-50/30 focus:bg-white focus:ring-1 focus:ring-blue-400 rounded px-1 -ml-1"
                              title="Klicken zum Bearbeiten"
                            >
                              {task.instruction}
                            </p>
                          )}
                        </div>

                        {/* Rechenhäuser ODER Rechendreiecke ODER Standard-Items */}
                        {renderMathTask(task, colorMode, false, deutschRenderOptions)}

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
                aria-hidden={viewTab !== 'solution' || pageIdx !== currentPage ? true : undefined}
                data-screen-hidden={viewTab !== 'solution' || pageIdx !== currentPage ? 'true' : undefined}
                data-math-view="solution"
                data-math-page-index={pageIdx + 1}
                className={`
                  arbeitsblatt-page w-full max-w-[794px] bg-white text-gray-900 rounded-xs shadow-xl border border-emerald-300
                  ${isMathSheet ? 'w-[794px] px-[45.5px] py-[38px] min-h-[1122px] box-border' : 'p-6 h-[1122px] min-h-[1122px]'} flex flex-col justify-between font-sans
                  ${pageIdx === 0 && printBoth ? 'print-page-break' : ''}
                  ${isSubsequentPage ? 'print-page-break' : ''}
                  ${viewTab === 'student' && !printBoth ? (isMathSheet ? 'math-measure-only' : 'hidden') : 'block'}
                `}
                style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
              >
                <div className={isMathSheet ? 'math-page-main' : undefined}>
                  <div data-math-page-chrome={isSubsequentPage ? 'subsequent' : 'first'}>
                  {/* Kopfzeile Lösungsblatt */}
                  <div className="border-b border-emerald-700 py-1 mb-2 text-xs text-gray-700 flex justify-between items-baseline">
                    <div className="flex items-center gap-1.5 font-bold text-emerald-800 text-xs">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                      <span>LÖSUNGSBLATT FÜR DIE LEHRKRAFT (Musterlösung{isSubsequentPage ? ' · Fortsetzung' : ''})</span>
                    </div>
                  </div>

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
                          data-task-continuation={/\(Fortsetzung\)/i.test(task.title || '') ? 'true' : 'false'}
                          data-scale-exempt={isMathSheet && isScaleExemptMathTask(task) ? 'true' : undefined}
                          className="task-block font-sans break-inside-avoid print:break-inside-avoid"
                        >
                    <div data-task-header="true">
                    {renderTaskIllustration(task)}
                    <div className="flex items-baseline gap-1.5 mb-0.5">
                      <span className="text-sm font-bold text-gray-950 flex-shrink-0">
                        {task.id || index + 1}.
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
