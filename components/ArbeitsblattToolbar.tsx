'use client'
import { Printer, BookOpen, FileText, FileCheck, FileDown, ZoomIn, ZoomOut } from 'lucide-react'
import type { useArbeitsblattPreview } from './useArbeitsblattPreview'

export function ArbeitsblattToolbar({ fontControlId, worksheetFont, changeWorksheetFont, fontReady = true, fontError, totalPagesCount, setViewTab, viewTab, setColorMode, colorMode, printBoth, setPrintBoth, handlePrint, handleExportDocx, isExportingDocx, isMathSheet, mathPrintCheck, showNotenraster, onNotenrasterChange, zoomMode, setZoomMode, zoomScale, customScale, setCustomScale, zoomIn, zoomOut }: ReturnType<typeof useArbeitsblattPreview>) {
 return (<div className="worksheet-toolbar no-print bg-white px-5 py-3 border-b border-gray-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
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

        <div className="worksheet-font-control w-full space-y-1.5">
          <label htmlFor={fontControlId || 'worksheet-font'} className="block text-xs font-semibold text-gray-700">Schriftart</label>
          <select id={fontControlId || 'worksheet-font'} aria-label="Schriftart des Arbeitsblatts" value={worksheetFont || 'standard'} onChange={event => changeWorksheetFont?.(event.target.value as 'standard' | 'andika' | 'nunito' | 'lexend' | 'atkinson')} className="w-full rounded-lg border border-gray-300 bg-white px-2 py-2 text-xs text-gray-900">
            <option value="standard">Standard (bisherige Schrift)</option>
            <option value="andika">Andika · Leseschrift</option>
            <option value="nunito">Nunito · Rund &amp; freundlich</option>
            <option value="lexend">Lexend · Klar &amp; luftig</option>
            <option value="atkinson">Atkinson Hyperlegible · Markant &amp; klar</option>
          </select>
          <p className="text-[11px] text-gray-500">Für Schüler- und Lösungsblatt. Lokal eingebunden.</p>
          {!fontReady && <p role="status" className="text-xs text-gray-600">{fontError || 'Schrift wird geladen …'}</p>}
        </div>



        {/* ── UMSCHALTER: [ 📝 Schülerblatt | 🔑 Lösungsblatt ] ── */}
        <div
          role="group"
          aria-label="Ansichtsmodus: Schülerblatt oder Lösungsblatt"
          className="flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200 shadow-inner"
        >
          <button
            type="button"
            onClick={() => setViewTab('student')}
            aria-pressed={viewTab === 'student'}
            data-active={viewTab === 'student'}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 ${
              viewTab === 'student'
                ? 'bg-white text-blue-700 shadow-sm font-bold border border-blue-200/60 ring-1 ring-blue-500/20'
                : 'text-gray-600 hover:text-gray-900 border border-transparent'
            }`}
          >
            <FileText className="w-3.5 h-3.5 text-blue-600" />
            <span>Schülerblatt</span>
          </button>
          <button
            type="button"
            onClick={() => setViewTab('solution')}
            aria-pressed={viewTab === 'solution'}
            data-active={viewTab === 'solution'}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 ${
              viewTab === 'solution'
                ? 'bg-white text-blue-700 shadow-sm font-bold border border-blue-200/60 ring-1 ring-blue-500/20'
                : 'text-gray-600 hover:text-gray-900 border border-transparent'
            }`}
          >
            <FileCheck className="w-3.5 h-3.5 text-blue-600" />
            <span>Lösungsblatt</span>
          </button>
        </div>

        {/* ── BLATTMODUS-UMSCHALTER: [ Übungsblatt | Probearbeit ] ── */}
        {onNotenrasterChange && (
          <div
            role="group"
            aria-label="Blattmodus: Übungsblatt oder Probearbeit"
            className="flex items-center bg-gray-100 p-1 rounded-xl border border-gray-200 shadow-inner"
          >
            <button
              type="button"
              data-mode-toggle="uebungsblatt"
              onClick={() => onNotenrasterChange(false)}
              aria-pressed={!showNotenraster}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 ${
                !showNotenraster
                  ? 'bg-white text-slate-900 shadow-sm font-bold border border-slate-200/80'
                  : 'text-gray-600 hover:text-gray-900 border border-transparent'
              }`}
            >
              Übungsblatt
            </button>
            <button
              type="button"
              data-mode-toggle="probearbeit"
              onClick={() => onNotenrasterChange(true)}
              aria-pressed={Boolean(showNotenraster)}
              className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-1 ${
                showNotenraster
                  ? 'bg-white text-amber-800 shadow-sm font-bold border border-amber-300 ring-1 ring-amber-400/30'
                  : 'text-gray-600 hover:text-gray-900 border border-transparent'
              }`}
              title="Kopfzeile mit Name, Datum, Klasse, Punkten, Note & bayerischem Notenschlüssel"
            >
              Probearbeit
            </button>
          </div>
        )}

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
          {/* Option: Beide Blätter zusammen drucken */}
          <label
            title="Schüler- und Lösungsblatt zusammen drucken"
            className="inline-flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer select-none px-2 py-1.5 bg-gray-50 rounded-lg border border-gray-200 hover:bg-gray-100 focus-within:ring-2 focus-within:ring-blue-600 focus-within:ring-offset-1"
          >
            <input
              type="checkbox"
              checked={printBoth}
              onChange={(e) => setPrintBoth(e.target.checked)}
              aria-label="Schüler- und Lösungsblatt zusammen drucken"
              className="w-3.5 h-3.5 text-blue-600 rounded focus:ring-0 cursor-pointer"
            />
            <span>Beide drucken</span>
          </label>

          {/* Word-Export-Button (.docx) */}
          {handleExportDocx && (
            <button
              type="button"
              data-export-docx-toolbar
              onClick={handleExportDocx}
              disabled={!fontReady || isExportingDocx || (isMathSheet && (!mathPrintCheck.ready || mathPrintCheck.errors.length > 0))}
              title="Als bearbeitbares Microsoft-Word-Dokument (.docx) herunterladen"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-xl text-xs font-semibold shadow-2xs transition-all active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
            >
              <FileDown className="w-4 h-4 text-blue-600" />
              <span>{isExportingDocx ? 'Word …' : 'Word (.docx)'}</span>
            </button>
          )}

          {/* Druck-Button */}
          <button
            type="button"
            data-print-current-sheet
            onClick={handlePrint}
            disabled={!fontReady || (isMathSheet && (!mathPrintCheck.ready || mathPrintCheck.errors.length > 0))}
            title={isMathSheet && mathPrintCheck.errors.length ? mathPrintCheck.errors.join(' · ') : undefined}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm hover:shadow transition-all active:scale-[0.98] focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2"
          >
            <Printer className="w-4 h-4" />
            <span>
              {printBoth
                ? 'Schüler- und Lösungsblatt drucken / PDF'
                : viewTab === 'student'
                  ? 'Schülerblatt drucken / PDF'
                  : 'Lösungsblatt drucken / PDF'}
            </span>
          </button>
        </div>
      </div>
 )
}

export function WorksheetIdentitySettings({ identityFields, changeIdentityField, changeStudentHeader }: ReturnType<typeof useArbeitsblattPreview>) {
  return (
        <fieldset className="w-full space-y-2" data-identity-settings>
          <legend className="text-xs font-semibold text-gray-700">Name, Klasse und Datum</legend>
          {(['name', 'klasse', 'datum'] as const).map(key => {
            const label = { name: 'Name', klasse: 'Klasse', datum: 'Datum' }[key]
            const field = identityFields[key]
            return <div key={key} className="space-y-1">
              <label className="flex items-center gap-2 text-xs text-gray-700">
                <input type="checkbox" data-identity-visible={key} aria-label={`${label} anzeigen`} checked={field.visible}
                  onChange={event => changeIdentityField(key, { visible: event.target.checked })} />
                {label} anzeigen
              </label>
              <input type="text" data-identity-text={key} aria-label={`${label} auf dem Arbeitsblatt`} maxLength={80}
                value={field.text} onChange={event => changeIdentityField(key, { text: event.target.value })}
                placeholder="Leer = Schreiblinie" className="w-full min-w-0 rounded border border-gray-300 bg-white px-2 py-1 text-xs text-gray-900" />
            </div>
          })}
          <label className="flex items-center gap-2 text-xs text-gray-700">
            <input type="checkbox" data-student-header-toggle aria-label="Name, Klasse und Datum anzeigen"
              checked={Object.values(identityFields).every(field => field.visible)} onChange={event => changeStudentHeader?.(event.target.checked)} />Alle anzeigen
          </label>
        </fieldset>
  )
}
