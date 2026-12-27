'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { usePathname } from 'next/navigation'
import {
  AlertCircle,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Plus,
  Printer,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react'
import {
  CORRECTION_TRANSFER_KEY,
  DICTATION_CATEGORIES,
  ERROR_TAGS_BY_SUBJECT,
  ESSAY_RUBRIC_CRITERIA,
  buildDefaultCorrectionSpec,
  computeClassDiagnosis,
  computePaperEvaluation,
  decodeCorrectionTransferPayload,
  getSpecMaxPoints,
  type AnonymousPaperEntry,
  type CorrectionMode,
  type CorrectionSpec,
  type CorrectionSubject,
  type FeedbackTone,
} from '@/lib/correctionAssistant'
import { REGIONAL_PROFILES, getRegionalProfile, type RegionId } from '@/lib/regionalProfile'
import { loadClassDna } from '@/lib/teacherProfile'
import { renderQrSvgMarkup } from '@/lib/qrSvg'
import { useModalFocusTrap } from '@/lib/useModalFocusTrap'

const SUBJECTS: CorrectionSubject[] = [
  'Mathematik',
  'Deutsch',
  'Sachunterricht (HSU)',
  'Englisch',
]

const GRADES: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4]

const PRINT_STYLES = `
@media print {
  .page-intro,
  .site-header,
  .site-footer,
  .closing,
  .no-print {
    display: none !important;
  }
  #korrektur-print-area,
  #korrektur-print-area * {
    visibility: visible !important;
  }
  #korrektur-print-area {
    display: block !important;
    position: static !important;
    width: 100% !important;
    margin: 0 !important;
    padding: 0 !important;
  }
  #korrektur-print-area .korrektur-sheet {
    page-break-after: always;
    break-after: page;
    border: none !important;
    box-shadow: none !important;
    padding: 0 !important;
    margin: 0 !important;
  }
  #korrektur-print-area .korrektur-sheet:last-child {
    page-break-after: auto;
    break-after: auto;
  }
}
`

function formatDe(num: number, digits = 1): string {
  return num.toLocaleString('de-DE', {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  })
}

function makeEmptyPaper(paperNo: number, spec: CorrectionSpec): AnonymousPaperEntry {
  const scores: Record<string, number> = {}
  for (const t of spec.tasks) {
    scores[t.id] = t.maxPoints
  }
  return {
    paperNo,
    group: 'A',
    scores,
    errorTags: [],
    rubricLevels: { inhalt: 3, aufbau: 3, sprache: 2, form: 3 },
    dictationCounts: {},
    customNote: '',
  }
}

export function CorrectionDeskClient() {
  const pathname = usePathname()
  const inAtelier = Boolean(pathname?.startsWith('/dashboard'))
  const [spec, setSpec] = useState<CorrectionSpec>(() =>
    buildDefaultCorrectionSpec('Mathematik', 2, 'BY', 'tasks')
  )
  const [papers, setPapers] = useState<AnonymousPaperEntry[]>([])
  const [activePaperNo, setActivePaperNo] = useState<number>(1)
  const [draft, setDraft] = useState<AnonymousPaperEntry>(() =>
    makeEmptyPaper(1, buildDefaultCorrectionSpec('Mathematik', 2, 'BY', 'tasks'))
  )
  const [tone, setTone] = useState<FeedbackTone>('ermutigend')
  const [showGradeOnCards, setShowGradeOnCards] = useState<boolean>(true)
  const [showSolutions, setShowSolutions] = useState<boolean>(true)
  const [cameraOpen, setCameraOpen] = useState<boolean>(false)
  const [cameraOpacity, setCameraOpacity] = useState<number>(50)
  const [cameraError, setCameraError] = useState<string | null>(null)
  const [loadedFromEditor, setLoadedFromEditor] = useState<boolean>(false)
  const [origin, setOrigin] = useState<string>('')
  const [showQrOnCards, setShowQrOnCards] = useState<boolean>(true)

  const videoRef = useRef<HTMLVideoElement | null>(null)
  const streamRef = useRef<MediaStream | null>(null)
  const cameraDialogRef = useRef<HTMLDivElement | null>(null)
  useModalFocusTrap(cameraOpen, cameraDialogRef, () => setCameraOpen(false))

  // Client-only hydration: load Klassen-DNA, origin, and optional 1-click editor transfer
  useEffect(() => {
    setOrigin(window.location.origin)
    const dna = loadClassDna()
    let nextSpec: CorrectionSpec | null = null
    if (typeof window !== 'undefined') {
      const fromQuery = new URLSearchParams(window.location.search).get('from') === 'editor'
      if (fromQuery) {
        try {
          const raw = sessionStorage.getItem(CORRECTION_TRANSFER_KEY)
          if (raw) {
            sessionStorage.removeItem(CORRECTION_TRANSFER_KEY)
            const decoded = decodeCorrectionTransferPayload(raw)
            if (decoded && decoded.tasks.length > 0) {
              nextSpec = { ...decoded, regionId: decoded.regionId || dna.region }
              setLoadedFromEditor(true)
            }
          }
        } catch {
          // Ignore unavailable sessionStorage
        }
      }
    }
    const resolved =
      nextSpec || buildDefaultCorrectionSpec('Mathematik', dna.defaultGrade, dna.region, 'tasks')
    setSpec(resolved)
    setDraft(makeEmptyPaper(1, resolved))
    setShowGradeOnCards(resolved.grade >= 3)
  }, [])

  // Camera lifecycle: strictly local on-device video track, zero server upload
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
  }, [])

  useEffect(() => {
    if (!cameraOpen) {
      stopCamera()
      return
    }
    let cancelled = false
    setCameraError(null)
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setCameraError('Dieser Browser unterstützt keine lokale Kamera-Vorschau.')
      return
    }
    navigator.mediaDevices
      .getUserMedia({ video: { facingMode: 'environment' }, audio: false })
      .then(stream => {
        if (cancelled) {
          stream.getTracks().forEach(t => t.stop())
          return
        }
        streamRef.current = stream
        if (videoRef.current) {
          videoRef.current.srcObject = stream
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCameraError(
            'Kamerazugriff wurde abgelehnt oder es ist keine Kamera vorhanden. Es werden niemals Bilder hochgeladen.'
          )
        }
      })
    return () => {
      cancelled = true
      stopCamera()
    }
  }, [cameraOpen, stopCamera])

  const profile = useMemo(() => getRegionalProfile(spec.regionId), [spec.regionId])
  const maxPoints = useMemo(() => getSpecMaxPoints(spec), [spec])
  const errorTags = ERROR_TAGS_BY_SUBJECT[spec.subject] || []

  const draftEval = useMemo(
    () => computePaperEvaluation(draft, spec, tone),
    [draft, spec, tone]
  )

  const diagnosis = useMemo(
    () => computeClassDiagnosis(papers, spec),
    [papers, spec]
  )

  const handleSubjectOrGradeChange = (
    nextSubject: CorrectionSubject,
    nextGrade: 1 | 2 | 3 | 4,
    nextMode: CorrectionMode = spec.mode
  ) => {
    if (
      papers.length > 0 &&
      !window.confirm(`Alle ${papers.length} erfassten Hefte verwerfen und neu beginnen?`)
    ) {
      return
    }
    const fresh = buildDefaultCorrectionSpec(nextSubject, nextGrade, spec.regionId, nextMode)
    setSpec(fresh)
    setPapers([])
    setActivePaperNo(1)
    setDraft(makeEmptyPaper(1, fresh))
    setLoadedFromEditor(false)
  }

  const handleSaveAndNext = useCallback(() => {
    setPapers(prev => {
      const idx = prev.findIndex(p => p.paperNo === draft.paperNo)
      const copy = [...prev]
      if (idx >= 0) copy[idx] = draft
      else copy.push(draft)
      copy.sort((a, b) => a.paperNo - b.paperNo)
      return copy
    })
    const nextNo = papers.some(p => p.paperNo === draft.paperNo)
      ? Math.max(...papers.map(p => p.paperNo), draft.paperNo) + 1
      : Math.max(activePaperNo + 1, draft.paperNo + 1)
    setActivePaperNo(nextNo)
    setDraft(makeEmptyPaper(nextNo, spec))
  }, [draft, papers, activePaperNo, spec])

  const loadExistingPaper = (paperNo: number) => {
    const found = papers.find(p => p.paperNo === paperNo)
    if (!found) return
    setActivePaperNo(found.paperNo)
    setDraft({
      ...found,
      scores: { ...found.scores },
      errorTags: [...found.errorTags],
      rubricLevels: found.rubricLevels ? { ...found.rubricLevels } : undefined,
      dictationCounts: found.dictationCounts ? { ...found.dictationCounts } : undefined,
    })
  }

  const deletePaper = (paperNo: number) => {
    if (!window.confirm(`Heft #${String(paperNo).padStart(2, '0')} wirklich löschen?`)) return
    setPapers(prev => prev.filter(p => p.paperNo !== paperNo))
    if (draft.paperNo === paperNo) {
      setDraft(makeEmptyPaper(paperNo, spec))
    }
  }

  const toggleErrorTag = (tagId: string) => {
    setDraft(prev => ({
      ...prev,
      errorTags: prev.errorTags.includes(tagId)
        ? prev.errorTags.filter(id => id !== tagId)
        : [...prev.errorTags, tagId],
    }))
  }

  const addTask = () => {
    const nextNum = spec.tasks.length + 1
    const newTask = {
      id: `t-${Date.now()}`,
      number: nextNum,
      title: `Aufgabe ${nextNum}`,
      maxPoints: 4,
      solutionPreview: 'Musterlösung eintragen',
    }
    setSpec(prev => ({ ...prev, tasks: [...prev.tasks, newTask] }))
    setDraft(prev => ({ ...prev, scores: { ...prev.scores, [newTask.id]: 4 } }))
  }

  const qrCardMarkup = useMemo(() => {
    if (!showQrOnCards || !origin) return ''
    try {
      const url = `${origin}${diagnosis.remedialDeepLink}`
      return renderQrSvgMarkup(url.length > 260 ? `${origin}/dashboard/tool/aufgaben-differenziert` : url, {
        sizePx: 54,
        quietZone: 2,
        ariaLabel: 'QR-Code zur passenden Übung',
      })
    } catch {
      return ''
    }
  }, [diagnosis.remedialDeepLink, origin, showQrOnCards])

  // Chunk papers into pages of 6 printable feedback cards
  const printSheets = useMemo(() => {
    const list = papers.length > 0 ? papers : [draft]
    const chunks: AnonymousPaperEntry[][] = []
    for (let i = 0; i < list.length; i += 6) {
      chunks.push(list.slice(i, i + 6))
    }
    return chunks
  }, [papers, draft])

  return (
    <div className={`mx-auto w-full max-w-6xl pb-16 print:max-w-none print:px-0 print:pb-0 ${inAtelier ? '' : 'px-4 sm:px-6'}`}>
      <style dangerouslySetInnerHTML={{ __html: PRINT_STYLES }} />

      {/* ── STEUERLEISTE (ZERO-PII & MODI) ── */}
      <div className="no-print mb-6 rounded-2xl border border-[#dcd7cd] bg-[#faf8f4] p-4 shadow-sm space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#b7d6c0] bg-[#eef7f0] px-3 py-1 text-xs font-semibold text-[#184d2a]">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>100 % lokal · Keine Schülernamen · Keine Speicherung auf Servern</span>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              data-open-camera-overlay="true"
              onClick={() => setCameraOpen(true)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-[#c5bfb3] bg-white px-3 py-1.5 text-xs font-semibold text-[#14161a] hover:bg-[#ece7dd]"
            >
              <Camera className="h-3.5 w-3.5 text-[#1d3c6a]" aria-hidden="true" />
              <span>Kamera-Abgleich (lokal)</span>
            </button>
            <button
              type="button"
              data-print-feedback-cards="true"
              onClick={() => window.print()}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#14161a] px-4 py-1.5 text-xs font-semibold text-[#faf8f4] hover:bg-[#262a33]"
            >
              <Printer className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Rückmeldezettel drucken / PDF</span>
            </button>
          </div>
        </div>

        {loadedFromEditor && (
          <div className="flex items-center gap-2 rounded-xl border border-[#1d3c6a]/25 bg-white px-3 py-2 text-xs text-[#14161a]">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-[#1d3c6a]" aria-hidden="true" />
            <span>
              Aufgaben, Teilpunkte und Musterlösungen wurden direkt aus deinem Arbeitsblatt übernommen.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-3 md:grid-cols-4">
          <label className="space-y-1 text-xs font-semibold text-[#54504a]">
            <span>Modus</span>
            <select
              data-correction-mode-select="true"
              value={spec.mode}
              onChange={e =>
                handleSubjectOrGradeChange(spec.subject, spec.grade, e.target.value as CorrectionMode)
              }
              className="w-full min-h-[40px] rounded-xl border border-[#c5bfb3] bg-white px-3 text-sm font-normal text-[#14161a]"
            >
              <option value="tasks">Aufgaben &amp; Probearbeit</option>
              <option value="dictation">Diktat-Fehleranalyse</option>
              <option value="essay">Aufsatz-Kriterienraster</option>
            </select>
          </label>

          <label className="space-y-1 text-xs font-semibold text-[#54504a]">
            <span>Fach</span>
            <select
              value={spec.subject}
              onChange={e =>
                handleSubjectOrGradeChange(e.target.value as CorrectionSubject, spec.grade)
              }
              className="w-full min-h-[40px] rounded-xl border border-[#c5bfb3] bg-white px-3 text-sm font-normal text-[#14161a]"
            >
              {SUBJECTS.map(s => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs font-semibold text-[#54504a]">
            <span>Jahrgangsstufe</span>
            <select
              value={spec.grade}
              onChange={e =>
                handleSubjectOrGradeChange(
                  spec.subject,
                  Number(e.target.value) as 1 | 2 | 3 | 4
                )
              }
              className="w-full min-h-[40px] rounded-xl border border-[#c5bfb3] bg-white px-3 text-sm font-normal text-[#14161a]"
            >
              {GRADES.map(g => (
                <option key={g} value={g}>{g}. Klasse</option>
              ))}
            </select>
          </label>

          <label className="space-y-1 text-xs font-semibold text-[#54504a]">
            <span>Notenskala (DACH)</span>
            <select
              data-correction-region-select="true"
              value={spec.regionId}
              onChange={e =>
                setSpec(prev => ({ ...prev, regionId: e.target.value as RegionId }))
              }
              className="w-full min-h-[40px] rounded-xl border border-[#c5bfb3] bg-white px-3 text-sm font-normal text-[#14161a]"
            >
              {REGIONAL_PROFILES.map(p => (
                <option key={p.id} value={p.id}>
                  {p.label} ({p.gradeDirection})
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {/* ── SPLIT-SCREEN: AUFGABEN/LÖSUNG | ANONYMES HEFT ── */}
      <div className="no-print grid grid-cols-1 gap-5 lg:grid-cols-[1.05fr_1fr]">
        {/* Links: Aufgaben & Musterlösung */}
        <section
          aria-label="Aufgaben und Musterlösungen"
          className="rounded-2xl border border-[#dcd7cd] bg-white p-5 space-y-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[#14161a]">{spec.title}</h2>
              <p className="text-xs text-[#54504a]">
                {profile.label} · {profile.examLabel} · Maximal {maxPoints} Punkte
              </p>
            </div>
            {spec.mode === 'tasks' && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSolutions(v => !v)}
                  className="rounded-lg border border-[#dcd7cd] bg-[#faf8f4] px-2.5 py-1.5 text-xs font-semibold text-[#14161a] hover:bg-[#ece7dd]"
                >
                  {showSolutions ? 'Lösungen verbergen' : 'Lösungen zeigen'}
                </button>
                <button
                  type="button"
                  onClick={addTask}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#dcd7cd] bg-[#faf8f4] px-2.5 py-1.5 text-xs font-semibold text-[#14161a] hover:bg-[#ece7dd]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Aufgabe</span>
                </button>
              </div>
            )}
          </div>

          {spec.mode === 'tasks' && (
            <div className="space-y-3">
              {spec.tasks.map(task => {
                const currentScore = Number.isFinite(draft.scores[task.id])
                  ? draft.scores[task.id]
                  : 0
                const solText =
                  draft.group === 'B' && task.groupBSolutionPreview
                    ? task.groupBSolutionPreview
                    : task.solutionPreview
                return (
                  <article
                    key={task.id}
                    className="rounded-xl border border-[#dcd7cd] bg-[#faf8f4] p-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#14161a]">
                          {task.number}. {task.title}
                        </p>
                        {showSolutions && (
                          <p className="mt-0.5 text-xs text-[#54504a]">
                            Lösung ({draft.group}): <strong className="text-[#14161a]">{solText}</strong>
                          </p>
                        )}
                      </div>
                      <span className="shrink-0 rounded-md border border-[#dcd7cd] bg-white px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums text-[#54504a]">
                        max. {task.maxPoints} P.
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                      {[
                        { label: '0', value: 0 },
                        { label: '½', value: Math.round((task.maxPoints / 2) * 2) / 2 },
                        { label: 'Voll', value: task.maxPoints },
                      ].map(btn => (
                        <button
                          key={btn.label}
                          type="button"
                          onClick={() =>
                            setDraft(prev => ({
                              ...prev,
                              scores: { ...prev.scores, [task.id]: btn.value },
                            }))
                          }
                          className={`min-h-[36px] min-w-[44px] rounded-lg border px-2.5 text-xs font-semibold transition-colors ${
                            currentScore === btn.value
                              ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4]'
                              : 'border-[#c5bfb3] bg-white text-[#14161a] hover:bg-[#ece7dd]'
                          }`}
                        >
                          {btn.label}
                        </button>
                      ))}
                      <input
                        type="number"
                        min={0}
                        max={task.maxPoints}
                        step={0.5}
                        aria-label={`Punkte für Aufgabe ${task.number}`}
                        value={currentScore}
                        onChange={e => {
                          const val = Number(e.target.value)
                          const clamped = Number.isFinite(val)
                            ? Math.max(0, Math.min(task.maxPoints, val))
                            : 0
                          setDraft(prev => ({
                            ...prev,
                            scores: { ...prev.scores, [task.id]: clamped },
                          }))
                        }}
                        className="ml-auto w-20 min-h-[36px] rounded-lg border border-[#c5bfb3] bg-white px-2 text-right font-mono text-sm tabular-nums text-[#14161a]"
                      />
                    </div>
                  </article>
                )
              })}
            </div>
          )}

          {spec.mode === 'dictation' && (
            <div className="space-y-3">
              <label className="flex items-center justify-between gap-3 rounded-xl border border-[#dcd7cd] bg-[#faf8f4] p-3 text-xs font-semibold text-[#14161a]">
                <span>Wortanzahl des Diktats</span>
                <input
                  type="number"
                  min={10}
                  max={250}
                  value={spec.dictationWordCount}
                  onChange={e =>
                    setSpec(prev => ({
                      ...prev,
                      dictationWordCount: Math.max(10, Math.min(250, Number(e.target.value) || 40)),
                    }))
                  }
                  className="w-24 rounded-lg border border-[#c5bfb3] bg-white px-2 py-1 text-right font-mono text-sm tabular-nums"
                />
              </label>

              {DICTATION_CATEGORIES.map(cat => {
                const count = draft.dictationCounts?.[cat.id] ?? 0
                return (
                  <div
                    key={cat.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-[#dcd7cd] bg-[#faf8f4] p-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#14161a]">{cat.label}</p>
                      <p className="text-xs text-[#54504a]">{cat.shortTip}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        aria-label={`Weniger ${cat.label}`}
                        onClick={() =>
                          setDraft(prev => ({
                            ...prev,
                            dictationCounts: {
                              ...(prev.dictationCounts || {}),
                              [cat.id]: Math.max(0, count - 1),
                            },
                          }))
                        }
                        className="min-h-[36px] min-w-[36px] rounded-lg border border-[#c5bfb3] bg-white text-sm font-bold hover:bg-[#ece7dd]"
                      >
                        −
                      </button>
                      <span className="w-8 text-center font-mono text-sm font-bold tabular-nums">
                        {count}
                      </span>
                      <button
                        type="button"
                        aria-label={`Mehr ${cat.label}`}
                        onClick={() =>
                          setDraft(prev => ({
                            ...prev,
                            dictationCounts: {
                              ...(prev.dictationCounts || {}),
                              [cat.id]: count + 1,
                            },
                          }))
                        }
                        className="min-h-[36px] min-w-[36px] rounded-lg border border-[#c5bfb3] bg-white text-sm font-bold hover:bg-[#ece7dd]"
                      >
                        +
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {spec.mode === 'essay' && (
            <div className="space-y-3">
              {ESSAY_RUBRIC_CRITERIA.map(crit => {
                const lvl = (draft.rubricLevels?.[crit.id] ?? 3) as 1 | 2 | 3 | 4
                return (
                  <article
                    key={crit.id}
                    className="rounded-xl border border-[#dcd7cd] bg-[#faf8f4] p-3 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-semibold text-[#14161a]">{crit.label}</p>
                        <p className="text-xs text-[#54504a]">{crit.description}</p>
                      </div>
                      <span className="font-mono text-xs text-[#54504a]">×{crit.weight}</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {([1, 2, 3, 4] as const).map(n => (
                        <button
                          key={n}
                          type="button"
                          title={crit.levels[n - 1]}
                          onClick={() =>
                            setDraft(prev => ({
                              ...prev,
                              rubricLevels: { ...(prev.rubricLevels || {}), [crit.id]: n },
                            }))
                          }
                          className={`min-h-[38px] rounded-lg border text-xs font-semibold transition-colors ${
                            lvl === n
                              ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4]'
                              : 'border-[#c5bfb3] bg-white text-[#14161a] hover:bg-[#ece7dd]'
                          }`}
                        >
                          Stufe {n}
                        </button>
                      ))}
                    </div>
                    <p className="text-[11px] text-[#54504a] italic">
                      {crit.levels[lvl - 1]}
                    </p>
                  </article>
                )
              })}
            </div>
          )}
        </section>

        {/* Rechts: Aktuelles anonymes Heft & Rückmeldetext */}
        <section
          aria-label="Anonymes Heft bewerten"
          className="rounded-2xl border border-[#dcd7cd] bg-[#faf8f4] p-5 space-y-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-[#54504a]">
                Aktuelles Heft (anonym)
              </p>
              <h2 className="text-xl font-bold text-[#14161a] tabular-nums">
                Heft #{String(draft.paperNo).padStart(2, '0')}
              </h2>
            </div>

            {spec.mode === 'tasks' && (
              <div className="flex items-center rounded-xl border border-[#dcd7cd] bg-white p-0.5">
                {(['A', 'B'] as const).map(g => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setDraft(prev => ({ ...prev, group: g }))}
                    className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold ${
                      draft.group === g
                        ? 'bg-[#14161a] text-[#faf8f4]'
                        : 'text-[#54504a] hover:text-[#14161a]'
                    }`}
                  >
                    Gruppe {g}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Live Score Banner */}
          <div className="grid grid-cols-3 gap-2.5 rounded-xl border border-[#dcd7cd] bg-white p-3.5 text-center">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#54504a]">
                Punkte
              </p>
              <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#14161a]">
                {draftEval.points} / {draftEval.maxPoints}
              </p>
            </div>
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#54504a]">
                Prozent
              </p>
              <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#14161a]">
                {Math.round(draftEval.percent)} %
              </p>
            </div>
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-wide text-[#54504a]">
                Note ({profile.shortLabel})
              </p>
              <p className="mt-0.5 font-mono text-lg font-bold tabular-nums text-[#b83724]">
                {draftEval.grade}
              </p>
            </div>
          </div>

          {/* 1-Klick Fehler-Tags */}
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#14161a]">
              Typische Stolperstellen markieren (optional)
            </p>
            <div className="flex flex-wrap gap-1.5">
              {errorTags.map(tag => {
                const active = draft.errorTags.includes(tag.id)
                return (
                  <button
                    key={tag.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => toggleErrorTag(tag.id)}
                    className={`min-h-[34px] rounded-full border px-3 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#b83724] bg-[#b83724] text-white'
                        : 'border-[#c5bfb3] bg-white text-[#14161a] hover:bg-[#ece7dd]'
                    }`}
                  >
                    {tag.label}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Rückmeldetext */}
          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label
                htmlFor="correction-feedback-text"
                className="text-xs font-semibold text-[#14161a]"
              >
                Rückmeldung fürs Heft
              </label>
              <div className="flex items-center gap-1 rounded-lg border border-[#dcd7cd] bg-white p-0.5">
                {([
                  ['ermutigend', 'Ermutigend'],
                  ['sachlich', 'Sachlich'],
                  ['elternhinweis', 'Eltern'],
                ] as const).map(([key, label]) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={tone === key}
                    onClick={() => setTone(key)}
                    className={`px-2 py-1 rounded-md text-[11px] font-semibold ${
                      tone === key
                        ? 'bg-[#1d3c6a] text-white'
                        : 'text-[#54504a] hover:text-[#14161a]'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setDraft(prev => ({ ...prev, customNote: draftEval.feedbackText }))}
                className="text-[11px] font-semibold text-[#1d3c6a] underline underline-offset-2 hover:text-[#14161a]"
              >
                Vorschlag ins Feld übernehmen
              </button>
            </div>
            <textarea
              id="correction-feedback-text"
              rows={3}
              value={draft.customNote || ''}
              onChange={e => setDraft(prev => ({ ...prev, customNote: e.target.value }))}
              placeholder={draftEval.feedbackText}
              className="w-full rounded-xl border border-[#c5bfb3] bg-white p-3 text-sm text-[#14161a] placeholder:text-[#54504a]"
            />
            <p className="text-[11px] text-[#54504a]">
              Leer lassen, um automatisch den wertschätzenden Textvorschlag oben zu drucken.
            </p>
          </div>

          <button
            type="button"
            data-save-next-paper="true"
            onClick={handleSaveAndNext}
            className="w-full min-h-[46px] rounded-xl bg-[#14161a] px-4 py-2.5 text-sm font-semibold text-[#faf8f4] hover:bg-[#262a33]"
          >
            {papers.some(p => p.paperNo === draft.paperNo)
              ? `Änderung für Heft #${String(draft.paperNo).padStart(2, '0')} speichern`
              : `Heft #${String(draft.paperNo).padStart(2, '0')} speichern & nächstes Heft`}
          </button>

          {/* Stapel-Übersicht */}
          {papers.length > 0 && (
            <div className="space-y-2 border-t border-[#dcd7cd] pt-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#54504a]">
                  Korrigierter Stapel ({papers.length})
                </p>
                <button
                  type="button"
                  onClick={() => {
                    if (
                      !window.confirm(`Alle ${papers.length} erfassten Hefte wirklich löschen?`)
                    ) {
                      return
                    }
                    setPapers([])
                    setActivePaperNo(1)
                    setDraft(makeEmptyPaper(1, spec))
                  }}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#54504a] hover:text-[#b83724]"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Leeren</span>
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {papers.map(p => {
                  const ev = computePaperEvaluation(p, spec, tone)
                  return (
                    <div
                      key={p.paperNo}
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-xs ${
                        draft.paperNo === p.paperNo
                          ? 'border-[#1d3c6a] bg-[#1d3c6a] text-white'
                          : 'border-[#c5bfb3] bg-white text-[#14161a]'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => loadExistingPaper(p.paperNo)}
                        className="font-mono font-semibold tabular-nums"
                      >
                        #{String(p.paperNo).padStart(2, '0')} · {ev.points} P. · N{ev.grade}
                      </button>
                      <button
                        type="button"
                        aria-label={`Heft ${p.paperNo} entfernen`}
                        onClick={() => deletePaper(p.paperNo)}
                        className="opacity-70 hover:opacity-100"
                      >
                        <Trash2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* ── KLASSENDIAGNOSE, HEATMAP & 1-KLICK-FÖRDERBLATT ── */}
      {papers.length > 0 && (
        <section
          aria-label="Klassendiagnose und Förderhinweise"
          data-correction-diagnosis="true"
          className="no-print mt-6 rounded-2xl border border-[#dcd7cd] bg-white p-5 space-y-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-semibold text-[#14161a]">
                Klassenübersicht &amp; häufigste Fehler
              </h2>
              <p className="text-xs text-[#54504a]">
                {diagnosis.count} anonyme Hefte · Ø {formatDe(diagnosis.evaluation.averageGrade, 2)} ·{' '}
                {Math.round(diagnosis.averagePercent)} % Trefferquote
              </p>
            </div>
            <a
              href={diagnosis.remedialDeepLink}
              data-remedial-sheet-link="true"
              className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#1d3c6a] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173156]"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>5-Minuten-Förderblatt: {diagnosis.remedialFocusLabel}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {/* Heatmap */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#54504a]">
                Wo hakte es am häufigsten?
              </h3>
              {diagnosis.heatmap.length > 0 ? (
                <div className="space-y-2">
                  {diagnosis.heatmap.map(row => (
                    <div key={row.taskId} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#14161a]">
                          {row.number}. {row.title}
                        </span>
                        <span className="font-mono tabular-nums text-[#54504a]">
                          {row.errorRatePercent} % Fehlerquote
                        </span>
                      </div>
                      <div
                        className="h-2.5 w-full overflow-hidden rounded-full bg-[#ece7dd]"
                        role="progressbar"
                        aria-label={`Fehlerquote ${row.title}`}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-valuenow={row.errorRatePercent}
                      >
                        <div
                          className="h-full rounded-full bg-[#b83724]"
                          style={{ width: `${row.errorRatePercent}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#54504a]">
                  In diesem Modus findest du die Schwerpunkte rechts in den Top-Stolperstellen.
                </p>
              )}
            </div>

            {/* Top Fehler-Tags */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#54504a]">
                Häufigste Stolperstellen
              </h3>
              {diagnosis.topErrorTags.length > 0 ? (
                <ul className="space-y-2">
                  {diagnosis.topErrorTags.map(entry => (
                    <li
                      key={entry.tag.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-[#dcd7cd] bg-[#faf8f4] px-3 py-2 text-xs"
                    >
                      <span className="font-semibold text-[#14161a]">{entry.tag.label}</span>
                      <span className="font-mono tabular-nums text-[#54504a]">
                        {entry.count}× ({entry.sharePercent} %)
                      </span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#54504a]">
                  Keine Stolperstellen-Tags markiert.
                </p>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── DRUCKVORSCHAU: A4-RÜCKMELDEZETTEL (6/SEITE) ── */}
      <div className="no-print mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#dcd7cd] bg-[#faf8f4] px-4 py-3 text-xs text-[#54504a]">
        <div className="flex flex-wrap items-center gap-4">
          <label className="inline-flex items-center gap-2 font-semibold text-[#14161a] cursor-pointer">
            <input
              type="checkbox"
              checked={showGradeOnCards}
              onChange={e => setShowGradeOnCards(e.target.checked)}
              className="h-4 w-4 accent-[#1d3c6a]"
            />
            <span>Note auf Rückmeldezetteln anzeigen (für Klasse 1–2 oft aus)</span>
          </label>
          <label className="inline-flex items-center gap-2 font-semibold text-[#14161a] cursor-pointer">
            <input
              type="checkbox"
              checked={showQrOnCards}
              onChange={e => setShowQrOnCards(e.target.checked)}
              className="h-4 w-4 accent-[#1d3c6a]"
            />
            <span>Übungs-QR-Code (für Lehrkraft / Zuhause)</span>
          </label>
        </div>
        <span>Druckfertiger A4-Schnittbogen · 6 Karten pro Seite · inkl. lokalem Übungs-QR-Code</span>
      </div>

      <section id="korrektur-print-area" aria-label="Druckbare Rückmeldezettel" className="mt-4 space-y-6">
        {printSheets.map((sheet, sheetIdx) => (
          <div
            key={sheetIdx}
            className="korrektur-sheet arbeitsblatt-page atelier-paper mx-auto w-full max-w-[794px] rounded-xl border border-[#dcd7cd] bg-white p-5 shadow-sm"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 print:grid-cols-2">
              {sheet.map(paper => {
                const ev = computePaperEvaluation(paper, spec, tone)
                return (
                  <article
                    key={paper.paperNo}
                    className="flex flex-col justify-between rounded-lg border-2 border-dashed border-[#54504a] bg-white p-3.5 text-[#14161a]"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2 border-b border-[#dcd7cd] pb-2">
                        <div>
                          <p className="font-mono text-[10px] uppercase tracking-wider text-[#54504a]">
                            Rückmeldung · Heft #{String(paper.paperNo).padStart(2, '0')}
                          </p>
                          <p className="text-sm font-bold leading-snug">{spec.title}</p>
                        </div>
                        <div className="text-right font-mono tabular-nums">
                          <p className="text-sm font-bold">
                            {ev.points} / {ev.maxPoints} P.
                          </p>
                          {showGradeOnCards && (
                            <p className="text-xs font-semibold">Note {ev.grade}</p>
                          )}
                        </div>
                      </div>
                      <p className="text-xs leading-relaxed text-[#14161a]">
                        {ev.feedbackText}
                      </p>
                    </div>

                    <div className="mt-3 flex items-end justify-between gap-2 pt-2 border-t border-[#ece7dd]">
                      <p className="text-[10px] text-[#54504a]">
                        QR-Code scannen für eine kurze passende Übung (lokal &amp; werbefrei).
                      </p>
                      {qrCardMarkup && (
                        <div
                          className="shrink-0"
                          aria-hidden="true"
                          dangerouslySetInnerHTML={{ __html: qrCardMarkup }}
                        />
                      )}
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        ))}
      </section>

      {/* ── LOKALER KAMERA-LÖSUNGS-OVERLAY („RÖNTGEN-FOLIE“, 0 UPLOAD) ── */}
      {cameraOpen && (
        <div
          data-camera-overlay-modal="true"
          role="dialog"
          aria-modal="true"
          aria-label="Lokaler Kamera-Lösungsabgleich"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4"
          onClick={() => setCameraOpen(false)}
        >
          <div
            ref={cameraDialogRef}
            className="w-full max-w-2xl overflow-hidden rounded-2xl bg-[#14161a] text-[#faf8f4] shadow-2xl"
            onClick={e => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-white/15 px-4 py-3">
              <div>
                <h2 className="text-sm font-bold">Kamera-Lösungshilfe (lokal)</h2>
                <p className="text-[11px] text-[#dcd7cd]">
                  100 % auf diesem Gerät · Es wird kein einziges Bild gespeichert oder übertragen.
                </p>
              </div>
              <button
                type="button"
                aria-label="Kamera schließen"
                onClick={() => setCameraOpen(false)}
                className="rounded-lg p-1.5 text-[#faf8f4] hover:bg-white/15"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-[4/3] w-full bg-black overflow-hidden">
              {cameraError ? (
                <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center text-sm text-[#faf8f4]">
                  <AlertCircle className="h-6 w-6 text-[#e26d5c]" aria-hidden="true" />
                  <p>{cameraError}</p>
                </div>
              ) : (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="h-full w-full object-cover"
                  />
                  <div
                    className="pointer-events-none absolute inset-0 flex flex-col justify-center gap-2 p-6"
                    style={{ opacity: cameraOpacity / 100 }}
                  >
                    {spec.tasks.slice(0, 6).map(t => (
                      <div
                        key={t.id}
                        className="rounded-lg bg-white/90 px-3 py-2 text-xs font-bold text-[#b83724] shadow"
                      >
                        {t.number}. {t.title}: {draft.group === 'B' && t.groupBSolutionPreview ? t.groupBSolutionPreview : t.solutionPreview}
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/15 px-4 py-3 text-xs">
              <label className="flex items-center gap-2">
                <span>Deckkraft Lösung</span>
                <input
                  type="range"
                  min={20}
                  max={90}
                  value={cameraOpacity}
                  onChange={e => setCameraOpacity(Number(e.target.value))}
                />
                <span className="font-mono tabular-nums">{cameraOpacity} %</span>
              </label>
              <button
                type="button"
                onClick={() => setCameraOpen(false)}
                className="rounded-lg bg-white px-3 py-1.5 font-semibold text-[#14161a]"
              >
                Fertig
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
