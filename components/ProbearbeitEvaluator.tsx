'use client'

import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { AlertCircle, BarChart3, Printer, ShieldCheck, Sparkles, X } from 'lucide-react'
import { useModalFocusTrap } from '@/lib/useModalFocusTrap'
import {
  buildRegionalGradeScale,
  evaluateClassScores,
  getRegionalProfile,
  parseAnonymousScoreInput,
  type RegionId,
} from '@/lib/regionalProfile'
import type { GeneratedTask } from '@/types/tools'

export interface ProbearbeitEvaluatorProps {
  open: boolean
  onClose: () => void
  totalPoints: number
  regionId: RegionId
  tasks: GeneratedTask[]
  onCreateRemedialSheet?: (task: GeneratedTask) => void
}

const BAR_PATTERNS = [
  'bg-stone-900',
  'bg-stone-700',
  'bg-stone-500',
  'bg-white border border-stone-800 [background-image:repeating-linear-gradient(-45deg,#44403c_0,#44403c_2px,transparent_2px,transparent_6px)]',
  'bg-white border border-stone-700 [background-image:repeating-linear-gradient(45deg,#78716c_0,#78716c_2px,transparent_2px,transparent_6px)]',
  'bg-white border border-stone-600 [background-image:repeating-linear-gradient(90deg,#a8a29e_0,#a8a29e_2px,transparent_2px,transparent_6px)]',
]

function formatGermanNumber(value: number, fractionDigits = 1): string {
  return value.toLocaleString('de-DE', {
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  })
}

function formatPoints(value: number): string {
  return Number.isInteger(value)
    ? String(value)
    : value.toLocaleString('de-DE', { minimumFractionDigits: 1, maximumFractionDigits: 2 })
}

export default function ProbearbeitEvaluator({
  open,
  onClose,
  totalPoints,
  regionId,
  tasks,
  onCreateRemedialSheet,
}: ProbearbeitEvaluatorProps) {
  const titleId = useId()
  const scoreInputId = useId()
  const taskSelectId = useId()
  const dialogRef = useRef<HTMLDivElement | null>(null)
  useModalFocusTrap(open, dialogRef, onClose)

  const [rawInput, setRawInput] = useState('')
  const [selectedTaskIndex, setSelectedTaskIndex] = useState<string>('')

  useEffect(() => {
    if (!open) return
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        onClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [open, onClose])

  const safeTotal = Math.max(1, Math.floor(Number.isFinite(totalPoints) ? totalPoints : 1))
  const profile = useMemo(() => getRegionalProfile(regionId), [regionId])
  const gradeScale = useMemo(
    () => buildRegionalGradeScale(safeTotal, profile.id),
    [safeTotal, profile.id]
  )
  const parsedScores = useMemo(() => parseAnonymousScoreInput(rawInput), [rawInput])
  const summary = useMemo(
    () => evaluateClassScores(parsedScores, safeTotal, profile.id),
    [parsedScores, safeTotal, profile.id]
  )

  const hasIgnoredNonNumeric = useMemo(() => {
    const tokens = rawInput
      .trim()
      .split(/[\s,;]+/)
      .filter(Boolean)
    return tokens.some((tok) => !/^\d+(?:[.,]\d+)?$/.test(tok))
  }, [rawInput])

  const logicalTasks = useMemo(
    () => (Array.isArray(tasks) ? tasks.filter((task) => !/\(Fortsetzung\)/i.test(task.title || '')) : []),
    [tasks]
  )

  const selectedTask =
    selectedTaskIndex !== '' ? logicalTasks[Number(selectedTaskIndex)] ?? null : null

  if (!open) return null

  const maxCount = Math.max(1, ...summary.distribution.map((entry) => entry.count))

  const handleCreateRemedial = () => {
    if (!selectedTask || !onCreateRemedialSheet) return
    onCreateRemedialSheet(selectedTask)
    onClose()
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/45 p-4 print:static print:bg-white print:p-0"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-xl border border-stone-300 bg-white text-stone-900 shadow-xl print:max-h-none print:border-stone-400 print:shadow-none"
      >
        <div className="flex items-start justify-between gap-4 border-b border-stone-200 bg-stone-50 px-5 py-4">
          <div className="flex items-start gap-3">
            <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-700">
              <BarChart3 className="h-4 w-4" aria-hidden="true" />
            </span>
            <div>
              <h2 id={titleId} className="text-base font-semibold tracking-tight text-stone-900">
                Anonyme Auswertung · {profile.examLabel}
              </h2>
              <p className="mt-0.5 text-xs text-stone-600">
                {profile.label} ({profile.gradeDirection}) · Maximal {safeTotal} Punkte
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Dialog schließen"
            className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-transparent text-stone-600 transition-colors hover:border-stone-300 hover:bg-white hover:text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-2 print:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Privacy notice */}
          <div className="flex items-start gap-2.5 rounded-lg border border-stone-300 bg-stone-50 px-3.5 py-2.5 text-xs text-stone-800">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-stone-700" aria-hidden="true" />
            <div>
              <p className="font-semibold text-stone-900">
                Keine Schülernamen eingeben – nur Punktzahlen.
              </p>
              <p className="mt-0.5 text-stone-600">
                Die Berechnung erfolgt ausschließlich lokal im Browser und wird nicht gespeichert oder übertragen.
              </p>
            </div>
          </div>

          {/* Grade scale */}
          <section className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-600">
              Notenskala ({profile.label} · {profile.gradeDirection})
            </h3>
            <div className="overflow-x-auto rounded-lg border border-stone-200">
              <table className="w-full border-collapse text-left text-xs">
                <thead className="bg-stone-50 text-stone-700">
                  <tr className="border-b border-stone-200">
                    <th className="px-3 py-2 font-semibold">Note</th>
                    <th className="px-3 py-2 font-semibold">Punktbereich</th>
                    <th className="px-3 py-2 font-semibold">Bezeichnung</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-200">
                  {gradeScale.map((band) => (
                    <tr key={band.note} className="bg-white">
                      <td className="px-3 py-1.5 font-semibold text-stone-900">{band.note}</td>
                      <td className="px-3 py-1.5 tabular-nums text-stone-800">
                        {band.minPoints === band.maxPoints
                          ? `${band.minPoints} P.`
                          : `${band.minPoints} – ${band.maxPoints} P.`}
                      </td>
                      <td className="px-3 py-1.5 text-stone-600">{band.label ?? '–'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Anonymous score input */}
          <section className="space-y-2 print:hidden">
            <label htmlFor={scoreInputId} className="block text-sm font-medium text-stone-800">
              Erreichte Punkte eingeben (mit Komma oder Leerzeichen trennen, z. B. 22, 19, 14)
            </label>
            <textarea
              id={scoreInputId}
              rows={3}
              value={rawInput}
              onChange={(event) => setRawInput(event.target.value)}
              placeholder="22, 19, 14, 24, 17, 20, 11"
              className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm tabular-nums text-stone-900 placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
            />
            {hasIgnoredNonNumeric && (
              <p className="flex items-center gap-1.5 text-xs text-stone-700">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                Text oder Namen werden automatisch ignoriert – bitte nur Zahlen eingeben.
              </p>
            )}
          </section>

          {/* Results */}
          {summary.count > 0 ? (
            <section className="space-y-4">
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                <div className="rounded-lg border border-stone-200 bg-stone-50 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-stone-500">
                    Anzahl Arbeiten
                  </p>
                  <p className="mt-1 text-lg font-semibold tabular-nums text-stone-900">
                    {summary.count}
                  </p>
                </div>
                <div className="rounded-lg border border-stone-200 bg-stone-50 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-stone-500">
                    Ø Note / Punkte
                  </p>
                  <p className="mt-1 text-lg font-semibold tabular-nums text-stone-900">
                    {formatGermanNumber(summary.averageGrade, 2)}
                    <span className="ml-1.5 text-xs font-normal text-stone-600">
                      ({formatGermanNumber(summary.averagePoints, 1)} P.)
                    </span>
                  </p>
                </div>
                <div className="rounded-lg border border-stone-200 bg-stone-50 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-stone-500">
                    Median
                  </p>
                  <p className="mt-1 text-lg font-semibold tabular-nums text-stone-900">
                    {formatPoints(summary.medianPoints)} P.
                  </p>
                </div>
                <div className="rounded-lg border border-stone-200 bg-stone-50 p-3">
                  <p className="text-[11px] font-medium uppercase tracking-wide text-stone-500">
                    Min – Max
                  </p>
                  <p className="mt-1 text-lg font-semibold tabular-nums text-stone-900">
                    {formatPoints(summary.minPoints)} – {formatPoints(summary.maxPoints)}
                  </p>
                </div>
              </div>

              {/* Horizontal B/W-friendly distribution bars */}
              <div className="space-y-2.5 rounded-lg border border-stone-200 bg-white p-4">
                <h3 className="text-xs font-semibold uppercase tracking-wide text-stone-600">
                  Notenverteilung
                </h3>
                <div className="space-y-2">
                  {summary.distribution.map((entry, idx) => {
                    const widthPercent = entry.count > 0 ? Math.max(4, (entry.count / maxCount) * 100) : 0
                    const patternClass = BAR_PATTERNS[idx % BAR_PATTERNS.length]
                    return (
                      <div key={entry.note} className="grid grid-cols-[52px_1fr_84px] items-center gap-3 text-xs">
                        <span className="font-medium text-stone-900">Note {entry.note}</span>
                        <div className="h-5 w-full overflow-hidden rounded bg-stone-100 ring-1 ring-inset ring-stone-200">
                          {entry.count > 0 && (
                            <div
                              className={`h-full rounded-sm transition-all ${patternClass}`}
                              style={{ width: `${widthPercent}%` }}
                              role="img"
                              aria-label={`Note ${entry.note}: ${entry.count} Arbeiten (${formatGermanNumber(entry.percent, 1)} Prozent)`}
                            />
                          )}
                        </div>
                        <span className="text-right tabular-nums text-stone-700">
                          {entry.count} ({formatGermanNumber(entry.percent, 1)} %)
                        </span>
                      </div>
                    )
                  })}
                </div>
              </div>
            </section>
          ) : (
            <div className="rounded-lg border border-dashed border-stone-300 bg-stone-50 px-4 py-6 text-center text-xs text-stone-600">
              Gib mindestens eine Punktzahl ein, um Durchschnitt, Median und Notenverteilung zu berechnen.
            </div>
          )}

          {/* Remedial sheet action */}
          {logicalTasks.length > 0 && (
            <section className="space-y-3 rounded-lg border border-stone-200 bg-stone-50 p-4 print:hidden">
              <div className="space-y-1">
                <label htmlFor={taskSelectId} className="block text-sm font-medium text-stone-800">
                  Aufgabe mit den meisten Fehlern <span className="font-normal text-stone-500">(optional)</span>
                </label>
                <select
                  id={taskSelectId}
                  value={selectedTaskIndex}
                  onChange={(event) => setSelectedTaskIndex(event.target.value)}
                  className="min-h-[40px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
                >
                  <option value="">Aufgabe auswählen …</option>
                  {logicalTasks.map((task, idx) => (
                    <option key={`${task.id}-${idx}`} value={String(idx)}>
                      Aufgabe {idx + 1}: {task.title || 'Ohne Titel'}
                    </option>
                  ))}
                </select>
              </div>
              {onCreateRemedialSheet && (
                <button
                  type="button"
                  disabled={!selectedTask}
                  onClick={handleCreateRemedial}
                  className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-stone-900 bg-stone-900 px-4 text-sm font-medium text-white transition-colors hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-stone-300 disabled:bg-stone-200 disabled:text-stone-500 sm:w-auto"
                >
                  <Sparkles className="h-4 w-4" aria-hidden="true" />
                  5-Minuten-Förderblatt für diese Aufgabe erstellen
                </button>
              )}
            </section>
          )}
        </div>

        <div className="flex items-center justify-end gap-2 border-t border-stone-200 bg-stone-50 px-5 py-3.5 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            Auswertung drucken
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-stone-300 bg-white px-4 text-sm font-medium text-stone-800 transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
          >
            Schließen
          </button>
        </div>
      </div>
    </div>
  )
}
