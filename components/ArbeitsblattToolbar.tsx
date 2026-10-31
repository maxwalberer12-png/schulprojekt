'use client'
import { Printer, BookOpen, RefreshCw, Image as ImageIcon, CheckCircle2, FileText, FileCheck, AlertCircle, ZoomIn, ZoomOut } from 'lucide-react'
import type { ImagePosition } from './ArbeitsblattPreviewTypes'
import type { useArbeitsblattPreview } from './useArbeitsblattPreview'

export function ArbeitsblattToolbar({ totalPagesCount, setViewTab, viewTab, setColorMode, colorMode, activeImageUrl, isGeneratingImage, imagePosition, handleSetPosition, onRegenerateIllustration, printBoth, setPrintBoth, handlePrint, isMathSheet, mathPrintCheck, zoomMode, setZoomMode, zoomScale, customScale, setCustomScale, zoomIn, zoomOut }: ReturnType<typeof useArbeitsblattPreview>) {
 return (<div className="no-print bg-white px-5 py-3 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
            <BookOpen className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm">
              {totalPagesCount > 1
                ? `Arbeitsblatt-Vorschau (${totalPagesCount} DIN-A4-Seiten)`
                : 'Arbeitsblatt-Vorschau (1 DIN-A4-Seite)'}
            </h3>
            <p className="text-[11px] text-gray-400">
              Druckfertige Kopiervorlage nach bayerischem LehrplanPLUS
            </p>
          </div>
        </div>

        {/* ── UMSCHALTER: [ 📝 Schülerblatt (Standard) | 🔑 Lösungsblatt ] ── */}
        <div className="flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200 shadow-inner">
          <button
            type="button"
            onClick={() => setViewTab('student')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              viewTab === 'student'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-blue-600" />
            <span>Schülerblatt (Standard)</span>
          </button>
          <button
            type="button"
            onClick={() => setViewTab('solution')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              viewTab === 'solution'
                ? 'bg-white text-emerald-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FileCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Lösungsblatt</span>
          </button>
        </div>

        {/* ── FARB- & DRUCKMODUS-UMSCHALTER: [ Farbig 🎨 | S/W druckoptimiert 🖨️ ] ── */}
        <div
          role="group"
          aria-label="Farb- und Druckmodus"
          className="flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200 shadow-inner"
        >
          <button
            type="button"
            onClick={() => setColorMode('color')}
            aria-pressed={colorMode === 'color'}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              colorMode === 'color'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            title="Farbansicht für Bildschirm und digitale Nutzung"
          >
            <span>Farbig</span>
            <span aria-hidden="true">🎨</span>
          </button>
          <button
            type="button"
            onClick={() => setColorMode('bw')}
            aria-pressed={colorMode === 'bw'}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all ${
              colorMode === 'bw'
                ? 'bg-white text-slate-900 shadow-sm font-bold'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            title="Schwarz-Weiß druckoptimiert für Schulkopierer"
          >
            <span>S/W druckoptimiert</span>
            <span aria-hidden="true">🖨️</span>
          </button>
        </div>

        {/* ── ZOOM- & ANSICHTS-STEUERUNG (A4 verkleinert einpassen) ── */}
        <div
          role="group"
          aria-label="Vorschau-Skalierung"
          className="flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200 shadow-inner text-xs gap-0.5"
        >
          <button
            type="button"
            onClick={zoomOut}
            title="Verkleinern (Zoom -)"
            aria-label="Verkleinern"
            className="p-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-white transition-colors"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setZoomMode('fit-width')}
            title="Breite optimal anpassen (ganzes Blatt sichtbar, kein horizontales Scrollen)"
            className={`px-2.5 py-1.5 rounded-lg font-semibold transition-all ${
              zoomMode === 'fit-width'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Breite
          </button>

          <button
            type="button"
            onClick={() => setZoomMode('fit-page')}
            title="Ganze A4-Seite einpassen"
            className={`px-2.5 py-1.5 rounded-lg font-semibold transition-all ${
              zoomMode === 'fit-page'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Ganze Seite
          </button>

          <button
            type="button"
            onClick={() => {
              setZoomMode('custom')
              setCustomScale(1)
            }}
            title="Originalgröße (100% Druckmaßstab)"
            className={`px-2 py-1.5 rounded-lg font-semibold transition-all ${
              zoomMode === 'custom' && customScale === 1
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            100%
          </button>

          <button
            type="button"
            onClick={zoomIn}
            title="Vergrößern (Zoom +)"
            aria-label="Vergrößern"
            className="p-1.5 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-white transition-colors"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>

          <span className="text-[11px] text-gray-500 font-mono px-1 min-w-[34px] text-right">
            {Math.round(zoomScale * 100)}%
          </span>
        </div>

        <div className="flex items-center flex-wrap gap-2">
          {/* Bild-Position Dropdown-Steuerung */}
          {(activeImageUrl || isGeneratingImage) && (
            <div className="flex items-center gap-1.5 bg-gray-50 border border-gray-200 rounded-lg px-2.5 py-1 text-xs">
              <span className="text-gray-500 font-medium flex items-center gap-1">
                <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
                <span>Bild:</span>
              </span>
              <select
                value={imagePosition}
                onChange={(e) => handleSetPosition(e.target.value as ImagePosition)}
                className="bg-white border border-gray-300 rounded px-2 py-0.5 text-xs text-gray-800 font-medium cursor-pointer focus:ring-1 focus:ring-blue-500 outline-none"
              >
                <option value="header">Header (oben rechts)</option>
                <option value="task1">Neben Aufgabe 1</option>
                <option value="betweenTask1And2">Zwischen Aufgabe 1 & 2</option>
                <option value="bottom">Fußbereich</option>
                <option value="hidden">Ausblenden</option>
              </select>
              {onRegenerateIllustration && (
                <button
                  type="button"
                  onClick={onRegenerateIllustration}
                  disabled={isGeneratingImage}
                  title="Schulbuch-Illustration neu generieren"
                  className="p-1 rounded text-gray-500 hover:text-blue-600 hover:bg-white transition-colors disabled:opacity-50"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 ${
                      isGeneratingImage ? 'animate-spin text-blue-600' : ''
                    }`}
                  />
                </button>
              )}
            </div>
          )}

          {/* Option: Beide Blätter zusammen drucken */}
          <label className="inline-flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer select-none px-2 py-1.5 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100">
            <input
              type="checkbox"
              checked={printBoth}
              onChange={(e) => setPrintBoth(e.target.checked)}
              className="w-3.5 h-3.5 text-blue-600 rounded focus:ring-0 cursor-pointer"
            />
            <span>Beide drucken</span>
          </label>

          {/* Druck-Button */}
          <button
            type="button"
            onClick={handlePrint}
            disabled={isMathSheet && (!mathPrintCheck.ready || mathPrintCheck.errors.length > 0)}
            title={isMathSheet && mathPrintCheck.errors.length ? mathPrintCheck.errors.join(' · ') : undefined}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm hover:shadow transition-all active:scale-[0.98]"
          >
            <Printer className="w-4 h-4" />
            <span>
              {viewTab === 'student' ? 'Schülerblatt drucken / PDF' : 'Lösungsblatt drucken / PDF'}
            </span>
          </button>
        </div>
      </div>
 )
}
