'use client'

import { useMemo, useState } from 'react'
import { ArrowUpRight, Printer, RotateCcw } from 'lucide-react'
import {
  REGIONAL_PROFILES,
  buildRegionalGradeScale,
  evaluateClassScores,
  getRegionalProfile,
  parseAnonymousScoreInput,
  type RegionId,
} from '@/lib/regionalProfile'
import { siteConfig } from '@/lib/site/config'

const MIN_POINTS = 5
const MAX_POINTS = 100
const DEFAULT_POINTS = 24
const EXAMPLE_SCORES = '23; 21,5; 20; 19,5; 18; 17; 16; 14,5; 12; 10'

function clampPoints(value: number): number {
  if (!Number.isFinite(value)) return DEFAULT_POINTS
  return Math.max(MIN_POINTS, Math.min(MAX_POINTS, Math.round(value)))
}

function formatDeNumber(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '0'
  return value.toFixed(decimals).replace('.', ',')
}

function formatPercent(points: number, total: number): string {
  if (total <= 0) return '0 %'
  return `${Math.round((points / total) * 100)} %`
}

export function GradeScaleCalculator() {
  const [regionId, setRegionId] = useState<RegionId>('BY')
  const [totalPoints, setTotalPoints] = useState<number>(DEFAULT_POINTS)
  const [pointsInput, setPointsInput] = useState<string>(String(DEFAULT_POINTS))
  const [rawScores, setRawScores] = useState<string>('')

  const profile = useMemo(() => getRegionalProfile(regionId), [regionId])
  const scale = useMemo(
    () => buildRegionalGradeScale(totalPoints, regionId),
    [totalPoints, regionId]
  )
  const parsedScores = useMemo(() => parseAnonymousScoreInput(rawScores), [rawScores])
  const summary = useMemo(
    () => evaluateClassScores(parsedScores, totalPoints, regionId),
    [parsedScores, totalPoints, regionId]
  )

  const handleSliderChange = (next: number) => {
    const clamped = clampPoints(next)
    setTotalPoints(clamped)
    setPointsInput(String(clamped))
  }

  const handleNumberChange = (value: string) => {
    setPointsInput(value)
    const parsed = Number(value)
    if (value.trim() !== '' && Number.isFinite(parsed) && parsed >= MIN_POINTS && parsed <= MAX_POINTS) {
      setTotalPoints(Math.round(parsed))
    }
  }

  const handleNumberBlur = () => {
    const parsed = Number(pointsInput)
    const clamped = clampPoints(parsed)
    setTotalPoints(clamped)
    setPointsInput(String(clamped))
  }

  const maxBucketCount = useMemo(
    () => Math.max(1, ...summary.distribution.map((d) => d.count)),
    [summary.distribution]
  )

  const scaleDirectionHint =
    profile.gradeDirection === '6-1'
      ? 'Notenskala 6 (beste Note) bis 1 (schwächste Note)'
      : profile.gradeDirection === '1-5'
        ? 'Notenskala 1 (beste Note) bis 5 (Nicht genügend)'
        : 'Notenskala 1 (beste Note) bis 6 (Ungenügend)'

  return (
    <div className="space-y-8 print:space-y-0">
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 12mm 14mm;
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
            color: #000000 !important;
            background: #ffffff !important;
            border: 0 !important;
            box-shadow: none !important;
            padding: 0 !important;
          }
          #arbeitsblatt-print-area header {
            display: flex !important;
          }
        }
      `}</style>

      {/* Bedienfeld (im Druck ausgeblendet) */}
      <section
        aria-label="Einstellungen für den Notenschlüssel"
        className="no-print rounded-xl border border-[#c5bfb3] bg-[#faf8f4] p-5 sm:p-6"
      >
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          {/* Region */}
          <div>
            <label
              htmlFor="region-select"
              className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a746c]"
            >
              Region / Notensystem
            </label>
            <select
              id="region-select"
              value={regionId}
              onChange={(e) => setRegionId(e.target.value as RegionId)}
              className="mt-2 w-full rounded-lg border border-[#c5bfb3] bg-white px-3.5 py-2.5 text-sm font-medium text-[#14161a] focus:border-[#14161a] focus:outline-none"
            >
              {REGIONAL_PROFILES.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label} ({item.shortLabel}) – {item.curriculumLabel}
                </option>
              ))}
            </select>
            <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Schnellauswahl Region">
              {REGIONAL_PROFILES.map((item) => {
                const active = item.id === regionId
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setRegionId(item.id)}
                    aria-pressed={active}
                    className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4]'
                        : 'border-[#dcd7cd] bg-white text-[#54504a] hover:border-[#14161a] hover:text-[#14161a]'
                    }`}
                  >
                    {item.shortLabel}
                  </button>
                )
              })}
            </div>
            <p className="mt-2.5 text-xs text-[#54504a]">
              {profile.curriculumLabel} · Begriff: <strong>{profile.examLabel}</strong> · Sachfach:{' '}
              <strong>{profile.sachunterrichtLabel}</strong>
            </p>
          </div>

          {/* Gesamtpunkte */}
          <div>
            <div className="flex items-end justify-between gap-4">
              <label
                htmlFor="total-points-input"
                className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a746c]"
              >
                Gesamtpunkte ({MIN_POINTS}–{MAX_POINTS})
              </label>
              <input
                id="total-points-input"
                type="number"
                min={MIN_POINTS}
                max={MAX_POINTS}
                step={1}
                value={pointsInput}
                onChange={(e) => handleNumberChange(e.target.value)}
                onBlur={handleNumberBlur}
                className="w-24 rounded-lg border border-[#c5bfb3] bg-white px-3 py-1.5 text-right text-base font-bold tabular-nums text-[#14161a] focus:border-[#14161a] focus:outline-none"
              />
            </div>
            <input
              type="range"
              aria-label="Gesamtpunkte schieben"
              min={MIN_POINTS}
              max={MAX_POINTS}
              step={1}
              value={totalPoints}
              onChange={(e) => handleSliderChange(Number(e.target.value))}
              className="mt-4 h-2 w-full cursor-pointer accent-[#b83724]"
            />
            <div className="mt-1.5 flex justify-between font-mono text-[10px] text-[#7a746c]">
              <span>{MIN_POINTS} P.</span>
              <span>24 P.</span>
              <span>50 P.</span>
              <span>{MAX_POINTS} P.</span>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {[12, 20, 24, 30, 40, 50].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => handleSliderChange(preset)}
                  className={`rounded-md border px-2.5 py-1 text-xs font-semibold tabular-nums transition-colors ${
                    totalPoints === preset
                      ? 'border-[#b83724] bg-[#b83724] text-white'
                      : 'border-[#dcd7cd] bg-white text-[#54504a] hover:border-[#14161a]'
                  }`}
                >
                  {preset} P.
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Anonymer Klassenspiegel-Eingabebereich */}
        <div className="mt-6 border-t border-[#dcd7cd] pt-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="anonymous-scores-input"
              className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a746c]"
            >
              Anonymer Klassenspiegel (optional · ohne Namen)
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setRawScores(EXAMPLE_SCORES)}
                className="rounded-md border border-[#dcd7cd] bg-white px-2.5 py-1 text-xs font-medium text-[#14161a] hover:border-[#14161a]"
              >
                Beispielwerte laden
              </button>
              {rawScores && (
                <button
                  type="button"
                  onClick={() => setRawScores('')}
                  className="inline-flex items-center gap-1 rounded-md border border-[#dcd7cd] bg-white px-2.5 py-1 text-xs font-medium text-[#54504a] hover:border-[#14161a] hover:text-[#14161a]"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  Leeren
                </button>
              )}
            </div>
          </div>
          <textarea
            id="anonymous-scores-input"
            rows={2}
            value={rawScores}
            onChange={(e) => setRawScores(e.target.value)}
            placeholder="Nur erreichte Punktzahlen eingeben, getrennt durch Semikolon, Komma oder Leerzeichen – z. B. 21,5; 18; 16,5; 24"
            className="mt-2 w-full rounded-lg border border-[#c5bfb3] bg-white px-3.5 py-2.5 text-sm text-[#14161a] placeholder:text-[#7a746c] focus:border-[#14161a] focus:outline-none"
          />
          <p className="mt-1.5 text-xs text-[#54504a]">
            Alle Eingaben bleiben ausschließlich lokal in Ihrem Browser. Texteingaben (z. B. Namen) werden automatisch ignoriert.
            {parsedScores.length > 0 && (
              <span className="ml-2 font-semibold text-[#14161a]">
                {parsedScores.length} gültige Punktwerte erkannt.
              </span>
            )}
          </p>
        </div>

        {/* Aktionen */}
        <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#dcd7cd] pt-5">
          <button
            type="button"
            onClick={() => window.print()}
            className="atelier-cta inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm transition-colors"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Als PDF / Drucken
          </button>
          <a
            href={siteConfig.generatorPath}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-[7px] border border-[#c5bfb3] bg-white px-4 py-2.5 text-sm font-semibold text-[#14161a] hover:border-[#14161a]"
          >
            Im Atelier-Generator weiterarbeiten
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Druckbare DIN-A4-Notentabelle & Klassenspiegel */}
      <article
        id="arbeitsblatt-print-area"
        className="arbeitsblatt-page rounded-xl border border-[#c5bfb3] bg-white p-6 shadow-sm sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
      >
        <header className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#14161a] pb-4">
          <div>
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#54504a] print:text-black">
              Notenschlüssel-Übersicht · {profile.label} ({profile.shortLabel})
            </p>
            <h2 className="mt-1 font-serif text-2xl font-normal text-[#14161a] print:text-black sm:text-3xl">
              {profile.examLabel}: {totalPoints} Gesamtpunkte
            </h2>
          </div>
          <div className="text-right text-xs text-[#54504a] print:text-black">
            <p className="font-semibold text-[#14161a] print:text-black">{profile.curriculumLabel}</p>
            <p>{scaleDirectionHint}</p>
          </div>
        </header>

        <div className="mt-6 overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b-2 border-[#14161a] bg-[#f4f1ea] print:bg-white">
                <th className="px-3 py-2.5 font-semibold text-[#14161a] print:text-black">Note</th>
                <th className="px-3 py-2.5 font-semibold text-[#14161a] print:text-black">Bezeichnung</th>
                <th className="px-3 py-2.5 text-right font-semibold text-[#14161a] print:text-black">
                  Punktebereich
                </th>
                <th className="px-3 py-2.5 text-right font-semibold text-[#14161a] print:text-black">
                  Prozent (min. – max.)
                </th>
              </tr>
            </thead>
            <tbody>
              {scale.map((band, index) => {
                const isLast = index === scale.length - 1
                const rangeText =
                  band.minPoints === band.maxPoints
                    ? `${band.minPoints} P.`
                    : `${band.minPoints} – ${band.maxPoints} P.`
                const pctText = isLast
                  ? `unter ${formatPercent(Math.min(totalPoints, band.maxPoints + 1), totalPoints)}`
                  : `${formatPercent(band.minPoints, totalPoints)} – ${formatPercent(band.maxPoints, totalPoints)}`
                return (
                  <tr
                    key={band.note}
                    className="border-b border-[#dcd7cd] print:border-[#222222]"
                  >
                    <td className="px-3 py-3 font-bold tabular-nums text-[#14161a] print:text-black">
                      Note {band.note}
                    </td>
                    <td className="px-3 py-3 text-[#14161a] print:text-black">{band.label || '–'}</td>
                    <td className="px-3 py-3 text-right font-semibold tabular-nums text-[#14161a] print:text-black">
                      {rangeText}
                    </td>
                    <td className="px-3 py-3 text-right tabular-nums text-[#54504a] print:text-black">
                      {pctText}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Anonymer Klassenspiegel im Druckbereich */}
        <section className="task-block mt-8 border-t border-[#dcd7cd] pt-6 print:border-[#111111]">
          <h3 className="text-lg font-semibold text-[#14161a] print:text-black">
            Anonymer Klassenspiegel
          </h3>

          {summary.count === 0 ? (
            <p className="mt-2 text-sm text-[#54504a] print:text-black">
              Noch keine Punktzahlen eingetragen. Im Eingabefeld oben können anonyme Punktwerte
              für die automatische Auswertung ergänzt werden.
            </p>
          ) : (
            <div className="mt-4 space-y-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                <div className="rounded-lg border border-[#dcd7cd] bg-[#faf8f4] p-3 print:border-[#222222] print:bg-white">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7a746c] print:text-black">
                    Anzahl
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-[#14161a] print:text-black">
                    {summary.count}
                  </p>
                </div>
                <div className="rounded-lg border border-[#dcd7cd] bg-[#faf8f4] p-3 print:border-[#222222] print:bg-white">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7a746c] print:text-black">
                    Ø Punkte
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-[#14161a] print:text-black">
                    {formatDeNumber(summary.averagePoints, 2)}
                  </p>
                </div>
                <div className="rounded-lg border border-[#dcd7cd] bg-[#faf8f4] p-3 print:border-[#222222] print:bg-white">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7a746c] print:text-black">
                    Ø Note
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-[#14161a] print:text-black">
                    {formatDeNumber(summary.averageGrade, 2)}
                  </p>
                </div>
                <div className="rounded-lg border border-[#dcd7cd] bg-[#faf8f4] p-3 print:border-[#222222] print:bg-white">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7a746c] print:text-black">
                    Median
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-[#14161a] print:text-black">
                    {formatDeNumber(summary.medianPoints, 2)} P.
                  </p>
                </div>
                <div className="rounded-lg border border-[#dcd7cd] bg-[#faf8f4] p-3 print:border-[#222222] print:bg-white">
                  <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-[#7a746c] print:text-black">
                    Min / Max
                  </p>
                  <p className="mt-1 text-xl font-bold tabular-nums text-[#14161a] print:text-black">
                    {formatDeNumber(summary.minPoints, 1)} / {formatDeNumber(summary.maxPoints, 1)}
                  </p>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <thead>
                    <tr className="border-b border-[#14161a]">
                      <th className="py-2 text-left font-semibold text-[#14161a] print:text-black">
                        Note
                      </th>
                      <th className="py-2 text-right font-semibold text-[#14161a] print:text-black">
                        Anzahl
                      </th>
                      <th className="py-2 text-right font-semibold text-[#14161a] print:text-black">
                        Anteil
                      </th>
                      <th className="w-1/2 py-2 pl-4 text-left font-semibold text-[#14161a] print:text-black">
                        Verteilung
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {summary.distribution.map((bucket) => {
                      const widthPct = Math.round((bucket.count / maxBucketCount) * 100)
                      return (
                        <tr
                          key={bucket.note}
                          className="border-b border-[#dcd7cd] print:border-[#444444]"
                        >
                          <td className="py-2 font-semibold tabular-nums text-[#14161a] print:text-black">
                            Note {bucket.note}
                          </td>
                          <td className="py-2 text-right tabular-nums text-[#14161a] print:text-black">
                            {bucket.count}
                          </td>
                          <td className="py-2 text-right tabular-nums text-[#54504a] print:text-black">
                            {formatDeNumber(bucket.percent, 1)} %
                          </td>
                          <td className="py-2 pl-4">
                            <div className="h-3.5 w-full overflow-hidden rounded-sm border border-[#dcd7cd] bg-[#f4f1ea] print:border-[#333333] print:bg-white">
                              {bucket.count > 0 && (
                                <div
                                  className="h-full bg-[#14161a] print:bg-black"
                                  style={{ width: `${Math.max(4, widthPct)}%` }}
                                />
                              )}
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </section>

        {/* Richtwert-Hinweis */}
        <footer className="mt-8 rounded-lg border border-[#c5bfb3] bg-[#faf8f4] p-4 text-xs leading-relaxed text-[#54504a] print:border-[#111111] print:bg-white print:text-black">
          <strong className="text-[#14161a] print:text-black">Hinweis (Richtwert):</strong>{' '}
          Dieser Notenschlüssel ist ein unverbindlicher Berechnungsvorschlag für den Schulalltag
          und basiert auf gängigen Prozentgrenzen ({profile.label}). Maßgeblich sind stets die
          aktuellen Erlasse, Schulkonferenzbeschlüsse und pädagogischen Entscheidungen Ihrer Schule.
        </footer>
      </article>
    </div>
  )
}
