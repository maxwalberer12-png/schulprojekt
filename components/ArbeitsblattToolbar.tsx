'use client'
import { useEffect, useState } from 'react'
import {
  Printer,
  Contrast,
  Palette,
  BookOpen,
  FileText,
  FileCheck,
  FileDown,
  Download,
  Layers,
  QrCode,
  ZoomIn,
  ZoomOut,
  Share2,
  Check,
  Scissors,
  Presentation,
  BarChart3,
  CheckSquare,
  Radio,
  SlidersHorizontal,
  ChevronDown,
} from 'lucide-react'
import { TRIPLET_META, TRIPLET_ORDER } from '@/lib/differentiationTriplet'
import type { useArbeitsblattPreview } from './useArbeitsblattPreview'

export type ArbeitsblattToolbarProps = ReturnType<typeof useArbeitsblattPreview> & {
  onOpenBatchPacket?: (kind: 'triplet' | 'probearbeit_ab') => void
  onOpenCorrection?: () => void
  onOpenLiveRoom?: () => void
}

const PRO_MODE_STORAGE_KEY = 'schul-assistent.editor-pro-mode'

export function ArbeitsblattToolbar({
  fontControlId,
  worksheetFont,
  changeWorksheetFont,
  fontReady = true,
  fontError,
  totalPagesCount,
  setViewTab,
  viewTab,
  setColorMode,
  colorMode,
  printBoth,
  setPrintBoth,
  handlePrint,
  handleExportDocx,
  isExportingDocx,
  handleExportServerPdf,
  isExportingPdf,
  isMathSheet,
  mathPrintCheck,
  showNotenraster,
  onNotenrasterChange,
  probearbeitGroup = 'A',
  onProbearbeitGroupChange,
  foldSolutionStrip = false,
  setFoldSolutionStrip,
  qrSelfCheck = false,
  setQrSelfCheck,
  onShareWorksheet,
  shareCopied = false,
  tripletTier = null,
  onTripletTierChange,
  onBuildBatchPacket,
  onOpenBatchPacket,
  onOpenEvaluator,
  onOpenCorrection,
  onOpenLiveRoom,
  printFormat = 'a4',
  setPrintFormat,
  setSmartboardOpen,
  zoomMode,
  setZoomMode,
  zoomScale,
  customScale,
  setCustomScale,
  zoomIn,
  zoomOut,
}: ArbeitsblattToolbarProps) {
  const [showProOptions, setShowProOptions] = useState(false)

  useEffect(() => {
    try {
      if (localStorage.getItem(PRO_MODE_STORAGE_KEY) === 'true') {
        setShowProOptions(true)
      }
    } catch {
      // Optional display preference must not block the editor.
    }
  }, [])

  const hasActiveProState =
    Boolean(showNotenraster) ||
    Boolean(tripletTier) ||
    Boolean(foldSolutionStrip) ||
    Boolean(qrSelfCheck) ||
    printFormat !== 'a4'

  useEffect(() => {
    if (hasActiveProState) {
      setShowProOptions(true)
    }
  }, [hasActiveProState])

  const toggleProOptions = () => {
    setShowProOptions(prev => {
      const next = !prev
      try {
        localStorage.setItem(PRO_MODE_STORAGE_KEY, String(next))
      } catch {
        // Ignore storage errors
      }
      return next
    })
  }

  const printDisabled =
    !fontReady ||
    (printFormat === 'a4' && isMathSheet && (!mathPrintCheck.ready || mathPrintCheck.errors.length > 0))

  const docxDisabled =
    !fontReady ||
    Boolean(isExportingDocx) ||
    (isMathSheet && (!mathPrintCheck.ready || mathPrintCheck.errors.length > 0))

  const serverPdfDisabled =
    !fontReady ||
    Boolean(isExportingPdf) ||
    (printFormat === 'a4' && isMathSheet && (!mathPrintCheck.ready || mathPrintCheck.errors.length > 0))

  return (
    <div
      data-atelier-toolbar="true"
      className="worksheet-toolbar no-print bg-[#faf8f4] border-b border-[#dfdad0] px-4 py-2.5"
    >
      {/* ── ZONE 1: RUHIGE 1-ZEILEN-KERNLEISTE (FOKUS-MODUS) ── */}
      <div
        data-toolbar-zone="primary"
        className="flex flex-wrap items-center justify-between gap-2.5"
      >
        {/* Titel & Seitenumfang */}
        <div className="worksheet-toolbar-heading flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg border border-[#dfdad0] bg-white text-[#1d3c6a] flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4" aria-hidden="true" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-[#14161a] text-sm leading-tight truncate">
              {totalPagesCount > 1
                ? `Arbeitsblatt-Vorschau (${totalPagesCount} DIN-A4-Seiten)`
                : 'Arbeitsblatt-Vorschau (1 DIN-A4-Seite)'}
            </h3>
            <p className="text-[11px] text-[#54504a] leading-tight">
              Druckfertige DIN-A4-Kopiervorlage
            </p>
          </div>
        </div>

        {/* Mitte: Ansicht & Blattmodus */}
        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Ansichtsmodus: Schülerblatt oder Lösungsblatt"
            className="flex items-center bg-[#ece7dd] p-1 rounded-xl border border-[#dfdad0]"
          >
            <button
              type="button"
              onClick={() => setViewTab('student')}
              aria-pressed={viewTab === 'student'}
              data-active={viewTab === 'student'}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1 ${
                viewTab === 'student'
                  ? 'bg-white text-[#14161a] shadow-sm font-bold border border-[#c5bfb3] ring-1 ring-[#1d3c6a]/15'
                  : 'text-[#54504a] hover:text-[#14161a] border border-transparent'
              }`}
            >
              <FileText className="w-3.5 h-3.5 text-[#1d3c6a]" aria-hidden="true" />
              <span>Schülerblatt</span>
            </button>
            <button
              type="button"
              onClick={() => setViewTab('solution')}
              aria-pressed={viewTab === 'solution'}
              data-active={viewTab === 'solution'}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1 ${
                viewTab === 'solution'
                  ? 'bg-white text-[#14161a] shadow-sm font-bold border border-[#c5bfb3] ring-1 ring-[#1d3c6a]/15'
                  : 'text-[#54504a] hover:text-[#14161a] border border-transparent'
              }`}
            >
              <FileCheck className="w-3.5 h-3.5 text-[#1d3c6a]" aria-hidden="true" />
              <span>Lösungsblatt</span>
            </button>
          </div>

          {onNotenrasterChange && (
            <div
              role="group"
              aria-label="Blattmodus: Übungsblatt oder Probearbeit"
              className="flex items-center bg-[#ece7dd] p-1 rounded-xl border border-[#dfdad0]"
            >
              <button
                type="button"
                data-mode-toggle="uebungsblatt"
                onClick={() => onNotenrasterChange(false)}
                aria-pressed={!showNotenraster}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1 ${
                  !showNotenraster
                    ? 'bg-white text-[#14161a] shadow-sm font-bold border border-[#c5bfb3]'
                    : 'text-[#54504a] hover:text-[#14161a] border border-transparent'
                }`}
              >
                Übungsblatt
              </button>
              <button
                type="button"
                data-mode-toggle="probearbeit"
                onClick={() => onNotenrasterChange(true)}
                aria-pressed={Boolean(showNotenraster)}
                className={`min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1 ${
                  showNotenraster
                    ? 'bg-white text-[#b83724] shadow-sm font-bold border border-[#b83724]/40 ring-1 ring-[#b83724]/20'
                    : 'text-[#54504a] hover:text-[#14161a] border border-transparent'
                }`}
                title="Kopfzeile mit Name, Datum, Klasse, Punkten, Note & regionalem Notenschlüssel"
              >
                Probearbeit
              </button>
            </div>
          )}
        </div>

        {/* Rechts: Beide drucken, Hauptdruck-CTA & Profi-Toggle */}
        <div className="flex flex-wrap items-center gap-2">
          <label
            title="Schüler- und Lösungsblatt zusammen drucken"
            className="inline-flex items-center gap-1.5 min-h-[40px] text-xs text-[#54504a] cursor-pointer select-none px-2.5 py-1.5 bg-white rounded-xl border border-[#dfdad0] hover:border-[#c5bfb3] focus-within:ring-2 focus-within:ring-[#1d3c6a] focus-within:ring-offset-1"
          >
            <input
              type="checkbox"
              checked={printBoth}
              onChange={(e) => setPrintBoth(e.target.checked)}
              aria-label="Schüler- und Lösungsblatt zusammen drucken"
              className="w-3.5 h-3.5 accent-[#1d3c6a] rounded focus:ring-0 cursor-pointer"
            />
            <span>Beide drucken</span>
          </label>

          <button
            type="button"
            data-print-current-sheet
            onClick={handlePrint}
            disabled={printDisabled}
            title={isMathSheet && mathPrintCheck.errors.length ? mathPrintCheck.errors.join(' · ') : undefined}
            className="min-h-[40px] atelier-cta inline-flex items-center gap-2 px-4 py-1.5 rounded-xl text-xs font-semibold shadow-sm hover:shadow transition-all active:scale-[0.98] disabled:opacity-45 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-2"
          >
            <Printer className="w-4 h-4" aria-hidden="true" />
            <span>
              {printBoth
                ? 'Schüler- und Lösungsblatt drucken / PDF'
                : viewTab === 'student'
                  ? 'Schülerblatt drucken / PDF'
                  : 'Lösungsblatt drucken / PDF'}
            </span>
          </button>

          <button
            type="button"
            data-toggle-pro-options="true"
            aria-expanded={showProOptions}
            onClick={toggleProOptions}
            title="Weitere Optionen: Format (A5/A6/Tafel), Differenzierung ○◇△, QR-Check, Word-Export, Korrektur & Live-Raum"
            className={`min-h-[40px] inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1 ${
              showProOptions
                ? 'bg-[#ece7dd] border-[#c5bfb3] text-[#14161a]'
                : 'bg-white border-[#dfdad0] text-[#54504a] hover:border-[#c5bfb3] hover:text-[#14161a]'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Weitere Optionen</span>
            {!showProOptions && (
              <span className="hidden xl:inline text-[10px] font-normal text-[#5f5a53]">
                · S/W · Schrift · 3 Niveaus · Word
              </span>
            )}
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${showProOptions ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>
      </div>

      {/* Sichtbare Inline-Erklärung, wenn Drucken gesperrt ist (auch für iPad/Touch lesbar) */}
      {printDisabled && isMathSheet && mathPrintCheck.errors.length > 0 && (
        <div
          role="alert"
          className="mt-2 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs text-amber-950"
        >
          <strong>Drucken noch nicht möglich:</strong> {mathPrintCheck.errors.join(' · ')}
        </div>
      )}

      {/* ── ZONE 2: EINKLAPPBARE PROFI-OPTIONEN (hidden verhindert Tab-Fokus-Leck) ── */}
      <div
        data-toolbar-zone="controls"
        data-pro-options-open={showProOptions ? 'true' : 'false'}
        hidden={!showProOptions}
        className={`grid grid-cols-1 gap-2.5 transition-all duration-200 ${
          showProOptions
            ? 'mt-2.5 max-h-[1200px] opacity-100 border-t border-[#dfdad0] pt-2.5'
            : 'max-h-0 overflow-hidden opacity-0 border-t-0 pt-0'
        }`}
      >
        {/* Karte 0: Exporte, Teilen & Atelier-Brücken */}
        <div
          data-toolbar-card="exports-bridges"
          className="rounded-xl border border-[#dfdad0] bg-white px-3 py-2 flex flex-wrap items-center justify-between gap-2"
        >
          <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#54504a] pr-1">
            Export &amp; Klassenraum
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {onOpenLiveRoom && (
              <button
                type="button"
                data-open-liveroom-btn="true"
                onClick={onOpenLiveRoom}
                title="Aus diesem Arbeitsblatt ein Live-Quiz im Klassenraum starten"
                className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 bg-[#faf8f4] hover:bg-[#ece7dd] text-[#14161a] border border-[#c5bfb3] rounded-lg text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1"
              >
                <Radio className="w-3.5 h-3.5 text-[#b83724]" aria-hidden="true" />
                <span>Live-Raum</span>
              </button>
            )}

            {onOpenCorrection && (
              <button
                type="button"
                data-open-correction-btn="true"
                onClick={onOpenCorrection}
                title="Aktuelles Blatt in die anonyme Atelier-Korrekturhilfe übergeben"
                className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 bg-[#faf8f4] hover:bg-[#ece7dd] text-[#14161a] border border-[#c5bfb3] rounded-lg text-xs font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1"
              >
                <CheckSquare className="w-3.5 h-3.5 text-[#1d3c6a]" aria-hidden="true" />
                <span>Korrektur</span>
              </button>
            )}

            {onShareWorksheet && (
              <button
                type="button"
                data-share-worksheet-btn="true"
                onClick={onShareWorksheet}
                title="Link zu exakt dieser Aufgaben-Konfiguration für Kolleginnen und Kollegen kopieren"
                className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 bg-[#faf8f4] hover:bg-[#ece7dd] text-[#14161a] border border-[#dfdad0] rounded-lg text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1"
              >
                {shareCopied ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
                    <span className="text-emerald-800">Link kopiert</span>
                  </>
                ) : (
                  <>
                    <Share2 className="w-3.5 h-3.5 text-[#54504a]" aria-hidden="true" />
                    <span>Teilen-Link</span>
                  </>
                )}
              </button>
            )}

            {handleExportDocx && (
              <button
                type="button"
                data-export-docx-toolbar
                onClick={handleExportDocx}
                disabled={docxDisabled}
                title="Als bearbeitbares Microsoft-Word-Dokument (.docx) herunterladen"
                className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 bg-[#faf8f4] hover:bg-[#ece7dd] text-[#14161a] border border-[#dfdad0] rounded-lg text-xs font-semibold transition-all disabled:opacity-45 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1"
              >
                <FileDown className="w-3.5 h-3.5 text-[#1d3c6a]" aria-hidden="true" />
                <span>{isExportingDocx ? 'Word …' : 'Word (.docx)'}</span>
              </button>
            )}

            {handleExportServerPdf && (
              <button
                type="button"
                data-export-server-pdf-toolbar
                onClick={handleExportServerPdf}
                disabled={serverPdfDisabled}
                title="PDF direkt erzeugen und herunterladen (fällt bei Bedarf automatisch auf den Browser zurück)"
                className="min-h-[34px] inline-flex items-center gap-1.5 px-3 py-1 bg-[#faf8f4] hover:bg-[#ece7dd] text-[#14161a] border border-[#dfdad0] rounded-lg text-xs font-semibold transition-all disabled:opacity-45 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1"
              >
                <Download className="w-3.5 h-3.5 text-[#1d3c6a]" aria-hidden="true" />
                <span>{isExportingPdf ? 'PDF …' : 'PDF direkt'}</span>
              </button>
            )}
          </div>
        </div>

        {/* Karte A: Ausgabe & Ansicht */}
        <div
          data-toolbar-card="view-format"
          className="rounded-xl border border-[#dfdad0] bg-white px-3 py-2 flex flex-wrap items-center justify-between gap-2.5"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#54504a] pr-1">
              Ausgabe &amp; Ansicht
            </span>

            {setPrintFormat && (
              <div
                role="group"
                aria-label="Ausgabeformat wählen"
                className="flex items-center bg-[#ece7dd] p-0.5 rounded-lg border border-[#dfdad0]"
              >
                {([
                  ['a4', 'A4'],
                  ['a5_half', 'A5 (2×)'],
                  ['a6_cards', 'A6-Karten'],
                ] as const).map(([fmt, label]) => (
                  <button
                    key={fmt}
                    type="button"
                    data-format-toggle={fmt}
                    onClick={() => setPrintFormat(fmt)}
                    aria-pressed={printFormat === fmt}
                    className={`min-h-[34px] px-2.5 py-1 rounded-md text-[11px] font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1 ${
                      printFormat === fmt
                        ? 'bg-white text-[#14161a] shadow-sm font-bold border border-[#c5bfb3]'
                        : 'text-[#54504a] hover:text-[#14161a] border border-transparent'
                    }`}
                  >
                    {label}
                  </button>
                ))}
                {setSmartboardOpen && (
                  <button
                    type="button"
                    data-open-smartboard-btn="true"
                    onClick={() => setSmartboardOpen(true)}
                    title="16:9-Tafelansicht für Beamer oder Smartboard öffnen (Alt+S)"
                    className="min-h-[34px] inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-[11px] font-semibold text-[#54504a] hover:text-[#14161a] hover:bg-white transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1"
                  >
                    <Presentation className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Tafel</span>
                  </button>
                )}
              </div>
            )}

            <div
              role="group"
              aria-label="Farb- und Druckmodus"
              className="flex items-center bg-[#ece7dd] p-0.5 rounded-lg border border-[#dfdad0]"
            >
              <button
                type="button"
                onClick={() => setColorMode('color')}
                aria-pressed={colorMode === 'color'}
                className={`min-h-[34px] px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-all ${
                  colorMode === 'color'
                    ? 'bg-white text-[#1d3c6a] shadow-sm border border-[#c5bfb3]'
                    : 'text-[#54504a] hover:text-[#14161a] border border-transparent'
                }`}
                title="Farbansicht für Bildschirm und digitale Nutzung"
              >
                <Palette className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Farbig</span>
              </button>
              <button
                type="button"
                onClick={() => setColorMode('bw')}
                aria-pressed={colorMode === 'bw'}
                className={`min-h-[34px] px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1 transition-all ${
                  colorMode === 'bw'
                    ? 'bg-white text-[#14161a] shadow-sm font-bold border border-[#c5bfb3]'
                    : 'text-[#54504a] hover:text-[#14161a] border border-transparent'
                }`}
                title="Schwarz-Weiß druckoptimiert für Schulkopierer"
              >
                <Contrast className="w-3.5 h-3.5" aria-hidden="true" />
                <span>S/W druckoptimiert</span>
              </button>
            </div>
          </div>

          <div
            role="group"
            aria-label="Vorschau-Skalierung"
            className="flex items-center bg-[#ece7dd] p-0.5 rounded-lg border border-[#dfdad0] text-[11px] gap-0.5"
          >
            <button
              type="button"
              onClick={zoomOut}
              title="Verkleinern (Zoom -)"
              aria-label="Verkleinern"
              className="p-1.5 rounded-md text-[#54504a] hover:text-[#14161a] hover:bg-white transition-colors"
            >
              <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setZoomMode('fit-width')}
              title="Breite optimal anpassen (ganzes Blatt sichtbar, kein horizontales Scrollen)"
              className={`px-2 py-1 rounded-md font-semibold transition-all ${
                zoomMode === 'fit-width'
                  ? 'bg-white text-[#14161a] shadow-sm'
                  : 'text-[#54504a] hover:text-[#14161a]'
              }`}
            >
              Breite
            </button>
            <button
              type="button"
              onClick={() => setZoomMode('fit-page')}
              title="Ganze A4-Seite einpassen"
              className={`px-2 py-1 rounded-md font-semibold transition-all ${
                zoomMode === 'fit-page'
                  ? 'bg-white text-[#14161a] shadow-sm'
                  : 'text-[#54504a] hover:text-[#14161a]'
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
              className={`px-2 py-1 rounded-md font-semibold transition-all ${
                zoomMode === 'custom' && customScale === 1
                  ? 'bg-white text-[#14161a] shadow-sm'
                  : 'text-[#54504a] hover:text-[#14161a]'
              }`}
            >
              100%
            </button>
            <button
              type="button"
              onClick={zoomIn}
              title="Vergrößern (Zoom +)"
              aria-label="Vergrößern"
              className="p-1.5 rounded-md text-[#54504a] hover:text-[#14161a] hover:bg-white transition-colors"
            >
              <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <span className="text-[11px] text-[#54504a] font-mono tabular-nums px-1 min-w-[36px] text-right">
              {Math.round(zoomScale * 100)}%
            </span>
          </div>

          <div className="worksheet-font-control w-full flex flex-wrap items-center gap-2 pt-1.5 border-t border-[#ece7dd]">
            <label
              htmlFor={fontControlId || 'worksheet-font'}
              className="text-xs font-semibold text-[#54504a] shrink-0"
            >
              Schriftart
            </label>
            <select
              id={fontControlId || 'worksheet-font'}
              aria-label="Schriftart des Arbeitsblatts"
              value={worksheetFont || 'standard'}
              onChange={event =>
                changeWorksheetFont?.(
                  event.target.value as 'standard' | 'andika' | 'nunito' | 'lexend' | 'atkinson'
                )
              }
              className="flex-1 min-w-[180px] rounded-lg border border-[#dfdad0] bg-[#faf8f4] px-2.5 py-1.5 text-xs text-[#14161a]"
            >
              <option value="standard">Standard (Grundschul-Druckschrift)</option>
              <option value="andika">Andika · Leseschrift</option>
              <option value="nunito">Nunito · Rund &amp; freundlich</option>
              <option value="lexend">Lexend · Klar &amp; luftig</option>
              <option value="atkinson">Atkinson Hyperlegible · Markant &amp; klar</option>
            </select>
            <p className="text-[11px] text-[#54504a]">Für Schüler- und Lösungsblatt. Ohne externe Server geladen.</p>
            {!fontReady && (
              <p role="status" className="text-xs text-[#54504a]">
                {fontError || 'Schrift wird geladen …'}
              </p>
            )}
          </div>
        </div>

        {/* Karte B: Differenzierung & Selbstkontrolle */}
        <div
          data-toolbar-card="differentiation"
          className="rounded-xl border border-[#dfdad0] bg-white px-3 py-2 flex flex-wrap items-center justify-between gap-2"
        >
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10.5px] font-semibold uppercase tracking-[0.08em] text-[#54504a] pr-1">
              Differenzierung &amp; Kontrolle
            </span>

            {onTripletTierChange && (
              <div
                role="group"
                aria-label="3-fach-Differenzierung (wertfreie Symbole)"
                className="flex items-center bg-[#ece7dd] p-0.5 rounded-lg border border-[#dfdad0]"
              >
                {TRIPLET_ORDER.map(tier => {
                  const meta = TRIPLET_META[tier]
                  const active = tripletTier === tier
                  return (
                    <button
                      key={tier}
                      type="button"
                      data-triplet-toggle={tier}
                      onClick={() => onTripletTierChange(active ? null : tier)}
                      aria-pressed={active}
                      title={`${meta.symbol} ${meta.teacherLabel}: ${meta.description}`}
                      className={`min-h-[34px] px-2 py-1 rounded-md text-[11px] font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1 ${
                        active
                          ? 'bg-white text-[#14161a] shadow-sm font-bold border border-[#c5bfb3]'
                          : 'text-[#54504a] hover:text-[#14161a] border border-transparent'
                      }`}
                    >
                      <span aria-hidden="true" className="mr-1">{meta.symbol}</span>
                      <span>{meta.teacherLabel}</span>
                    </button>
                  )
                })}
                {onBuildBatchPacket && onOpenBatchPacket && (
                  <button
                    type="button"
                    data-open-triplet-packet-btn="true"
                    onClick={() => onOpenBatchPacket('triplet')}
                    title="Alle 3 Niveaus (Basis, Regel, Profi) als Sammelausgabe zusammenstellen"
                    className="min-h-[34px] inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-semibold text-[#14161a] hover:bg-white transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1"
                  >
                    <Layers className="w-3.5 h-3.5 text-[#1d3c6a]" aria-hidden="true" />
                    <span>Paket ○◇△</span>
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {showNotenraster && (onProbearbeitGroupChange || onOpenEvaluator) && (
              <div className="flex items-center flex-wrap gap-1.5">
                {onProbearbeitGroupChange && (
                  <div
                    role="group"
                    aria-label="Probearbeit-Gruppe wählen"
                    className="flex items-center bg-[#ece7dd] p-0.5 rounded-lg border border-[#dfdad0]"
                  >
                    {(['A', 'B'] as const).map(group => (
                      <button
                        key={group}
                        type="button"
                        data-probearbeit-group-toggle={group}
                        onClick={() => onProbearbeitGroupChange(group)}
                        aria-pressed={probearbeitGroup === group}
                        title={
                          group === 'B'
                            ? 'Parallelversion mit neuen Zahlen und gleichem Notenschlüssel gegen Abschreiben'
                            : 'Ursprungsversion (Gruppe A)'
                        }
                        className={`min-h-[34px] px-2.5 py-1 rounded-md text-xs font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1 ${
                          probearbeitGroup === group
                            ? 'bg-white text-[#14161a] shadow-sm font-bold border border-[#c5bfb3]'
                            : 'text-[#54504a] hover:text-[#14161a] border border-transparent'
                        }`}
                      >
                        Gruppe {group}
                      </button>
                    ))}
                  </div>
                )}
                {onBuildBatchPacket && onOpenBatchPacket && (
                  <button
                    type="button"
                    data-open-ab-packet-btn="true"
                    onClick={() => onOpenBatchPacket('probearbeit_ab')}
                    title="Gruppe A und Gruppe B als Sammelausgabe zusammenstellen"
                    className="min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#dfdad0] bg-[#faf8f4] hover:bg-[#ece7dd] text-xs font-semibold text-[#14161a] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1"
                  >
                    <Layers className="w-3.5 h-3.5 text-[#1d3c6a]" aria-hidden="true" />
                    <span>A + B Paket</span>
                  </button>
                )}
                {onOpenEvaluator && (
                  <button
                    type="button"
                    data-open-evaluator-btn="true"
                    onClick={onOpenEvaluator}
                    title="Anonyme Punktzahlen auswerten und gezieltes Förderblatt erstellen"
                    className="min-h-[34px] inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border border-[#dfdad0] bg-[#faf8f4] hover:bg-[#ece7dd] text-xs font-semibold text-[#14161a] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d3c6a] focus-visible:ring-offset-1"
                  >
                    <BarChart3 className="w-3.5 h-3.5 text-[#1d3c6a]" aria-hidden="true" />
                    <span>Auswerten</span>
                  </button>
                )}
              </div>
            )}

            {!showNotenraster && setFoldSolutionStrip && (
              <label
                title="Druckt kompakte Kurzlösungen als abknickbaren Kontrollstreifen am rechten Rand des Schülerblatts"
                className={`inline-flex items-center gap-1.5 min-h-[34px] text-xs cursor-pointer select-none px-2.5 py-1 rounded-lg border transition-colors focus-within:ring-2 focus-within:ring-[#1d3c6a] focus-within:ring-offset-1 ${
                  foldSolutionStrip
                    ? 'bg-[#14161a] text-[#faf8f4] border-[#14161a] font-semibold'
                    : 'bg-[#faf8f4] text-[#14161a] border-[#dfdad0] hover:bg-[#ece7dd]'
                }`}
              >
                <input
                  type="checkbox"
                  data-fold-solution-toggle="true"
                  checked={foldSolutionStrip}
                  onChange={e => setFoldSolutionStrip(e.target.checked)}
                  aria-label="Knick-Kontrollstreifen zur Selbstkontrolle anzeigen"
                  className="sr-only"
                />
                <Scissors className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Knick-Lösung</span>
              </label>
            )}

            {!showNotenraster && setQrSelfCheck && (
              <label
                title="Druckt einen QR-Code zur Selbstkontrolle aufs Schülerblatt (funktioniert direkt auf dem Tablet, ohne Anmeldung)."
                className={`inline-flex items-center gap-1.5 min-h-[34px] text-xs cursor-pointer select-none px-2.5 py-1 rounded-lg border transition-colors focus-within:ring-2 focus-within:ring-[#1d3c6a] focus-within:ring-offset-1 ${
                  qrSelfCheck
                    ? 'bg-[#14161a] text-[#faf8f4] border-[#14161a] font-semibold'
                    : 'bg-[#faf8f4] text-[#14161a] border-[#dfdad0] hover:bg-[#ece7dd]'
                }`}
              >
                <input
                  type="checkbox"
                  data-qr-self-check-toggle="true"
                  checked={qrSelfCheck}
                  onChange={e => setQrSelfCheck(e.target.checked)}
                  aria-label="QR-Selbstkontrolle auf dem Schülerblatt anzeigen"
                  className="sr-only"
                />
                <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                <span>QR-Check</span>
              </label>
            )}
          </div>
        </div>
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
        return (
          <div key={key} className="space-y-1">
            <label className="flex items-center gap-2 text-xs text-gray-700">
              <input
                type="checkbox"
                data-identity-visible={key}
                aria-label={`${label} anzeigen`}
                checked={field.visible}
                onChange={event => changeIdentityField(key, { visible: event.target.checked })}
              />
              {label} anzeigen
            </label>
            <input
              type="text"
              data-identity-text={key}
              aria-label={`${label} auf dem Arbeitsblatt`}
              maxLength={80}
              value={field.text}
              onChange={event => changeIdentityField(key, { text: event.target.value })}
              placeholder="Leer = Schreiblinie"
              className="w-full min-w-0 rounded border border-gray-300 bg-white px-2 py-1 text-xs text-gray-900"
            />
          </div>
        )
      })}
      <label className="flex items-center gap-2 text-xs text-gray-700">
        <input
          type="checkbox"
          data-student-header-toggle
          aria-label="Name, Klasse und Datum anzeigen"
          checked={Object.values(identityFields).every(field => field.visible)}
          onChange={event => changeStudentHeader?.(event.target.checked)}
        />
        Alle anzeigen
      </label>
    </fieldset>
  )
}
