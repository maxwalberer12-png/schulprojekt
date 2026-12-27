'use client'

import { useState } from 'react'
import { ArrowUpRight, Printer } from 'lucide-react'
import { GrundschulLineatur } from '@/components/deutsch/GrundschulLineatur'
import { siteConfig } from '@/lib/site/config'

type SheetMode = 'lin1' | 'lin2' | 'lin3' | 'lin4' | 'grid5' | 'grid7'

interface SheetOption {
  id: SheetMode
  label: string
  shortHint: string
  isLineatur: boolean
  grade?: 1 | 2 | 3 | 4
  rowHeight?: number
  rowGap?: number
  rowsWithHeader?: number
  rowsWithoutHeader?: number
  cellMm?: number
  gridWidthMm?: number
  gridHeightWithHeaderMm?: number
  gridHeightWithoutHeaderMm?: number
}

const SHEET_OPTIONS: SheetOption[] = [
  {
    id: 'lin1',
    label: 'Lineatur 1 (Kl. 1)',
    shortHint: '4 Linien (Dach, Wohnzimmer, Keller)',
    isLineatur: true,
    grade: 1,
    rowHeight: 48,
    rowGap: 9,
    rowsWithHeader: 14,
    rowsWithoutHeader: 16,
  },
  {
    id: 'lin2',
    label: 'Lineatur 2 (Kl. 2)',
    shortHint: '4 Linien, enger für Klasse 2',
    isLineatur: true,
    grade: 2,
    rowHeight: 34,
    rowGap: 8,
    rowsWithHeader: 20,
    rowsWithoutHeader: 22,
  },
  {
    id: 'lin3',
    label: 'Lineatur 3 (Kl. 3)',
    shortHint: 'Zweizeilig mit Mittelband',
    isLineatur: true,
    grade: 3,
    rowHeight: 28,
    rowGap: 7,
    rowsWithHeader: 24,
    rowsWithoutHeader: 26,
  },
  {
    id: 'lin4',
    label: 'Lineatur 4 (Kl. 4)',
    shortHint: 'Einzeilige Schreiblinie',
    isLineatur: true,
    grade: 4,
    rowHeight: 26,
    rowGap: 7,
    rowsWithHeader: 26,
    rowsWithoutHeader: 28,
  },
  {
    id: 'grid5',
    label: 'Rechenkaros 5 mm',
    shortHint: 'Standard-Karoraster (Mathe ab Kl. 2/3)',
    isLineatur: false,
    cellMm: 5,
    gridWidthMm: 185,
    gridHeightWithHeaderMm: 240,
    gridHeightWithoutHeaderMm: 260,
  },
  {
    id: 'grid7',
    label: 'Rechenkaros 7 mm',
    shortHint: 'Große Karos (Mathe Kl. 1)',
    isLineatur: false,
    cellMm: 7,
    gridWidthMm: 182,
    gridHeightWithHeaderMm: 238,
    gridHeightWithoutHeaderMm: 259,
  },
]

export function BlankLineaturPrinter() {
  const [mode, setMode] = useState<SheetMode>('lin1')
  const [showHouse, setShowHouse] = useState<boolean>(true)
  const [showHeader, setShowHeader] = useState<boolean>(true)
  const [isBwMode, setIsBwMode] = useState<boolean>(true)

  const current = SHEET_OPTIONS.find((opt) => opt.id === mode) || SHEET_OPTIONS[0]
  const canToggleHouse = current.id === 'lin1' || current.id === 'lin2'
  const lineRows = current.isLineatur
    ? showHeader
      ? current.rowsWithHeader || 14
      : current.rowsWithoutHeader || 16
    : 0
  const gridHeightMm = showHeader
    ? current.gridHeightWithHeaderMm || 240
    : current.gridHeightWithoutHeaderMm || 260

  return (
    <div className="space-y-8 print:space-y-0">
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 10mm 12mm;
          }
          .site-root::before,
          .site-header,
          .closing,
          .site-footer,
          .skip,
          .no-print {
            display: none !important;
          }
          .site-root,
          #inhalt {
            background: #ffffff !important;
            padding: 0 !important;
            margin: 0 !important;
            min-height: 0 !important;
          }
          #arbeitsblatt-print-area {
            width: 100% !important;
            max-width: none !important;
            min-height: 0 !important;
            border: 0 !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            background: #ffffff !important;
          }
          .blank-karo-svg {
            width: var(--karo-w) !important;
            height: var(--karo-h) !important;
            max-width: none !important;
          }
        }
      `}</style>

      {/* Steuerleiste (im Druck ausgeblendet) */}
      <section
        aria-label="Papier- und Druckeinstellungen"
        className="no-print rounded-xl border border-[#c5bfb3] bg-[#faf8f4] p-5 sm:p-6"
      >
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a746c]">
          1. Lineatur oder Karoraster wählen
        </p>
        <div
          className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3"
          role="group"
          aria-label="Lineatur-Auswahl"
        >
          {SHEET_OPTIONS.map((option) => {
            const active = option.id === mode
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => setMode(option.id)}
                aria-pressed={active}
                className={`rounded-lg border px-3.5 py-3 text-left transition-colors ${
                  active
                    ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4]'
                    : 'border-[#dcd7cd] bg-white text-[#14161a] hover:border-[#14161a]'
                }`}
              >
                <span className="block text-sm font-semibold">{option.label}</span>
                <span
                  className={`mt-0.5 block text-xs ${
                    active ? 'text-[#dcd7cd]' : 'text-[#54504a]'
                  }`}
                >
                  {option.shortHint}
                </span>
              </button>
            )
          })}
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-[#dcd7cd] pt-5">
          {canToggleHouse && (
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#14161a]">
              <input
                type="checkbox"
                checked={showHouse}
                onChange={(e) => setShowHouse(e.target.checked)}
                className="h-4 w-4 accent-[#b83724]"
              />
              Schreibhaus anzeigen
            </label>
          )}
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#14161a]">
            <input
              type="checkbox"
              checked={showHeader}
              onChange={(e) => setShowHeader(e.target.checked)}
              className="h-4 w-4 accent-[#b83724]"
            />
            Kopfzeile (Name / Datum)
          </label>
          <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-[#14161a]">
            <input
              type="checkbox"
              checked={isBwMode}
              onChange={(e) => setIsBwMode(e.target.checked)}
              className="h-4 w-4 accent-[#b83724]"
            />
            S/W-Kontrast
          </label>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#dcd7cd] pt-5">
          <button
            type="button"
            onClick={() => window.print()}
            className="atelier-cta inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm transition-colors"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Blanko-Blatt drucken / PDF
          </button>
          <a
            href={siteConfig.generatorPath}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-[7px] border border-[#c5bfb3] bg-white px-4 py-2.5 text-sm font-semibold text-[#14161a] hover:border-[#14161a]"
          >
            Arbeitsblatt mit Aufgaben erstellen
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          {!current.isLineatur && (
            <p className="text-xs text-[#54504a]">
              Tipp: Im Druckdialog <strong>„Tatsächliche Größe / 100 %“</strong> wählen, damit die Karos exakt {current.cellMm} mm messen.
            </p>
          )}
        </div>
      </section>

      {/* Echte druckbare DIN-A4-Fläche */}
      <div className="atelier-lighttable overflow-x-auto rounded-xl border border-[#c5bfb3] p-4 sm:p-8 print:overflow-visible print:rounded-none print:border-0 print:bg-white print:p-0">
        <section
          id="arbeitsblatt-print-area"
          aria-label={`DIN-A4-Vorschau ${current.label}`}
          className="arbeitsblatt-page mx-auto bg-white shadow-md print:mx-0 print:shadow-none"
          style={{
            width: '100%',
            maxWidth: '210mm',
            padding: '10mm 12mm',
            boxSizing: 'border-box',
          }}
        >
          {showHeader && (
            <div
              className="mb-4 flex flex-wrap items-end justify-between gap-4 border-b pb-2.5 text-sm"
              style={{
                borderColor: isBwMode ? '#111111' : '#94a3b8',
                color: isBwMode ? '#111111' : '#1f2937',
              }}
            >
              <div className="flex flex-1 flex-wrap items-end gap-6">
                <span className="min-w-[180px] flex-1">
                  <strong>Name:</strong>{' '}
                  <span
                    className="inline-block w-44 border-b"
                    style={{ borderColor: isBwMode ? '#222222' : '#64748b' }}
                  >
                    &nbsp;
                  </span>
                </span>
                <span>
                  <strong>Datum:</strong>{' '}
                  <span
                    className="inline-block w-28 border-b"
                    style={{ borderColor: isBwMode ? '#222222' : '#64748b' }}
                  >
                    &nbsp;
                  </span>
                </span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-[0.12em]">
                {current.label}
              </span>
            </div>
          )}

          {current.isLineatur && current.grade ? (
            <div
              className="flex flex-col"
              style={{ gap: `${current.rowGap || 8}px` }}
            >
              {Array.from({ length: lineRows }).map((_, index) => (
                <GrundschulLineatur
                  key={`${current.id}-${index}`}
                  jahrgangsstufe={current.grade}
                  height={current.rowHeight}
                  showHouse={canToggleHouse ? showHouse : false}
                  isBwMode={isBwMode}
                />
              ))}
            </div>
          ) : (
            <div className="flex justify-center">
              <svg
                className="blank-karo-svg block h-auto w-full max-w-full"
                viewBox={`0 0 ${current.gridWidthMm || 185} ${gridHeightMm}`}
                role="img"
                aria-label={`Rechenkaros ${current.cellMm} Millimeter`}
                style={
                  {
                    '--karo-w': `${current.gridWidthMm || 185}mm`,
                    '--karo-h': `${gridHeightMm}mm`,
                  } as React.CSSProperties
                }
              >
                <defs>
                  <pattern
                    id={`blank-karo-${current.cellMm}`}
                    width={current.cellMm || 5}
                    height={current.cellMm || 5}
                    patternUnits="userSpaceOnUse"
                  >
                    <path
                      d={`M ${current.cellMm || 5} 0 L 0 0 0 ${current.cellMm || 5}`}
                      fill="none"
                      stroke={isBwMode ? '#555555' : '#94a3b8'}
                      strokeWidth="0.22"
                    />
                  </pattern>
                </defs>
                <rect
                  x="0"
                  y="0"
                  width={current.gridWidthMm || 185}
                  height={gridHeightMm}
                  fill={`url(#blank-karo-${current.cellMm})`}
                  stroke={isBwMode ? '#111111' : '#334155'}
                  strokeWidth="0.45"
                />
              </svg>
            </div>
          )}

          <p
            className="mt-3 text-right font-mono text-[9px] uppercase tracking-[0.1em]"
            style={{ color: isBwMode ? '#444444' : '#64748b' }}
          >
            Schul-Assistent · {current.label} · DIN A4
            {!current.isLineatur ? ` · 100 % drucken (${current.cellMm} mm)` : ''}
          </p>
        </section>
      </div>
    </div>
  )
}
