'use client'

import React, { useEffect, useState } from 'react'
import { Sparkles, Send, Loader2, RotateCcw, Mic, MicOff, BookCopy, Upload } from 'lucide-react'
import type {
  WorksheetAssistantActionPlan,
  WorksheetAssistantCurrentState,
  WorksheetAssistantResponse,
} from '@/lib/worksheetAssistantTypes'
import { parseTextbookSnippet, type TextbookCloneResult } from '@/lib/textbookCloneParser'

interface Props {
  currentState: WorksheetAssistantCurrentState
  onApplyPlan: (plan: WorksheetAssistantActionPlan) => void
  onUndoLastPlan?: () => void
  canUndoPlan?: boolean
}

interface AssistantTurn {
  prompt: string
  reply: string
  needsClarification?: boolean
}

const QUICK_PROMPTS = [
  'Probearbeit Mathe Klasse 3 Schriftliche Addition: 4 leichte, 2 schwere',
  'Deutsch Klasse 3 Gedichte auf AB III',
  'HSU Klasse 3 Fahrradteile beschriften',
  'Englisch Klasse 4 Hörverstehen In Town',
  'Mach die Aufgaben einfacher und weniger',
]

export function WorksheetAssistantPanel({ currentState, onApplyPlan, onUndoLastPlan, canUndoPlan }: Props) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [history, setHistory] = useState<AssistantTurn[]>([])
  const [preferAi, setPreferAi] = useState(false)
  const [lastSource, setLastSource] = useState<'local' | 'ollama' | 'mistral' | 'local-fallback' | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [speechSupported, setSpeechSupported] = useState(false)
  const [listening, setListening] = useState(false)
  const [cloneOpen, setCloneOpen] = useState(false)
  const [cloneText, setCloneText] = useState('')
  const [cloneResult, setCloneResult] = useState<TextbookCloneResult | null>(null)
  const [scanLoading, setScanLoading] = useState(false)
  const [scanHint, setScanHint] = useState<string | null>(null)

  useEffect(() => {
    if (typeof window === 'undefined') return
    const w = window as unknown as { SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown }
    setSpeechSupported(Boolean(w.SpeechRecognition || w.webkitSpeechRecognition))
  }, [])

  const startVoiceInput = () => {
    if (typeof window === 'undefined' || listening) return
    type SpeechRecInstance = {
      lang: string
      interimResults: boolean
      maxAlternatives: number
      onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
      onerror: (() => void) | null
      onend: (() => void) | null
      start: () => void
    }
    const w = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance
      webkitSpeechRecognition?: new () => SpeechRecInstance
    }
    const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition
    if (!Ctor) return
    const rec = new Ctor()
    rec.lang = 'de-DE'
    rec.interimResults = false
    rec.maxAlternatives = 1
    setListening(true)
    setError(null)
    rec.onresult = ev => {
      const transcript = ev.results?.[0]?.[0]?.transcript?.trim()
      if (transcript) setInput(transcript)
    }
    rec.onerror = () => {
      setListening(false)
      setError('Spracheingabe konnte nicht gestartet werden.')
    }
    rec.onend = () => setListening(false)
    rec.start()
  }

  const submit = async (text?: string) => {
    const message = (text ?? input).trim()
    if (!message || loading) return
    setLoading(true)
    setError(null)
    try {
      const res = await fetch('/api/worksheet-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, currentState, preferAi }),
      })
      const data = (await res.json()) as WorksheetAssistantResponse & { error?: string }
      if (!res.ok) {
        setError(data.error || 'Anfrage fehlgeschlagen.')
        return
      }
      setLastSource(data.source)
      setHistory(prev => [...prev.slice(-2), { prompt: message, reply: data.reply, needsClarification: data.needsClarification }])
      if (data.hasChanges) {
        onApplyPlan(data.plan)
      }
      if (!text) setInput('')
    } catch {
      setError('Verbindung zum KI-Helfer fehlgeschlagen.')
    } finally {
      setLoading(false)
    }
  }

  const handleApplyTextbookClone = () => {
    const res = parseTextbookSnippet(cloneText)
    setCloneResult(res)
    setScanHint(null)
    if (res.ok) {
      onApplyPlan(res.plan)
    }
  }

  const handleTextbookPhotoUpload = async (file: File | null) => {
    if (!file) return
    setScanLoading(true)
    setScanHint(null)
    try {
      const fd = new FormData()
      fd.append('image', file)
      const res = await fetch('/api/textbook-scan', { method: 'POST', body: fd })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setScanHint(
          data?.hint ||
            data?.error ||
            'Foto-Scan ist hier nicht aktiviert. Kopiere den Text einfach per iOS Live Text / Android Lens in das Feld oben.'
        )
        return
      }
      const payload = (data?.result ?? data) as Partial<TextbookCloneResult>
      if (payload?.ok && payload.plan) {
        setCloneResult(payload as TextbookCloneResult)
        onApplyPlan(payload.plan as WorksheetAssistantActionPlan)
      } else {
        setScanHint(
          payload?.error ||
            'Das Foto konnte nicht eindeutig ausgewertet werden. Kopiere den Text einfach in das Feld oben.'
        )
      }
    } catch {
      setScanHint('Foto-Scan nicht erreichbar. Nutze direkt den Text-Kloner oben (0 €, sofort lokal).')
    } finally {
      setScanLoading(false)
    }
  }

  const latest = history[history.length - 1]

  return (
    <section
      data-worksheet-assistant="true"
      aria-label="KI-Arbeitsblatt-Helfer"
      className="rounded-xl border border-blue-200/80 bg-gradient-to-b from-blue-50/70 to-white p-3 space-y-2.5 shadow-sm"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-lg bg-blue-600 text-white">
            <Sparkles className="w-3.5 h-3.5" />
          </span>
          <div>
            <h3 className="text-xs font-bold text-slate-900 leading-tight">KI-Helfer</h3>
            <p className="text-[10px] text-slate-500 leading-tight">Blatt per Text bauen oder anpassen</p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            data-assistant-ai-toggle="true"
            onClick={() => setPreferAi(v => !v)}
            title={preferAi ? 'Erweiterte Freitext-Erkennung aktiv (für frei formulierte Wünsche)' : 'Sofort-Modus aktiv (klicken für erweiterte Freitext-Erkennung)'}
            className={`rounded-full border px-2 py-0.5 text-[9.5px] font-semibold transition-colors cursor-pointer ${
              preferAi
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
            }`}
          >
            {preferAi ? 'Freitext' : 'Sofort'}
          </button>
          {canUndoPlan && onUndoLastPlan && (
            <button
              type="button"
              data-assistant-undo="true"
              onClick={onUndoLastPlan}
              title="Letzte Anpassung rückgängig machen"
              className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[9.5px] font-semibold text-slate-600 hover:border-blue-300 hover:text-blue-700 cursor-pointer"
            >
              <RotateCcw className="w-2.5 h-2.5" />
              Zurück
            </button>
          )}
          {lastSource && (
            <span
              data-assistant-source={lastSource}
              className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[9.5px] font-semibold text-slate-600"
            >
              {lastSource === 'ollama' || lastSource === 'mistral' ? 'KI-Helfer' : 'Sofort'}
            </span>
          )}
        </div>
      </div>

      <form
        onSubmit={e => {
          e.preventDefault()
          void submit()
        }}
        className="flex gap-1.5"
      >
        <input
          type="text"
          data-assistant-input="true"
          value={input}
          onChange={e => setInput(e.target.value)}
          disabled={loading}
          placeholder="z. B. Probearbeit Mathe K3, Förderblatt Deutsch, einfacher…"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        {speechSupported && (
          <button
            type="button"
            data-assistant-voice="true"
            onClick={startVoiceInput}
            disabled={loading || listening}
            aria-label={listening ? 'Spracheingabe läuft' : 'Wunsch einsprechen'}
            title="Wunsch per Sprache auf Deutsch eingeben"
            className={`inline-flex items-center justify-center rounded-lg border px-2 py-1.5 transition-colors cursor-pointer ${
              listening
                ? 'border-red-400 bg-red-50 text-red-700'
                : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
            }`}
          >
            {listening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
          </button>
        )}
        <button
          type="submit"
          data-assistant-submit="true"
          disabled={loading || !input.trim()}
          aria-label="Anfrage senden"
          className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-2.5 py-1.5 text-white hover:bg-blue-700 disabled:opacity-40 transition-colors cursor-pointer"
        >
          {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
        </button>
      </form>

      <div className="flex flex-wrap gap-1">
        {QUICK_PROMPTS.map((q, idx) => (
          <button
            key={idx}
            type="button"
            disabled={loading}
            onClick={() => void submit(q)}
            className="text-left rounded-md border border-slate-200 bg-white px-2 py-1 text-[10px] text-slate-700 hover:border-blue-300 hover:bg-blue-50/50 transition-colors cursor-pointer leading-snug"
          >
            {q}
          </button>
        ))}
      </div>

      {history.length > 1 && (
        <div className="space-y-1 border-t border-slate-200/70 pt-1.5">
          {history.slice(0, -1).map((turn, idx) => (
            <div key={idx} className="text-[10px] text-slate-500 truncate" title={`${turn.prompt} → ${turn.reply}`}>
              <span className="font-semibold text-slate-600">Du:</span> {turn.prompt}
            </div>
          ))}
        </div>
      )}

      {latest && (
        <div
          data-assistant-reply="true"
          className={
            latest.needsClarification
              ? 'rounded-lg border border-amber-200 bg-amber-50/80 px-2.5 py-1.5 text-[11px] text-amber-950 leading-snug'
              : 'rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-[11px] text-emerald-950 leading-snug'
          }
        >
          {latest.reply}
        </div>
      )}

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] text-red-700">
          {error}
        </div>
      )}

      <div className="border-t border-slate-200/80 pt-2">
        <button
          type="button"
          data-textbook-clone-toggle="true"
          onClick={() => setCloneOpen(v => !v)}
          aria-expanded={cloneOpen}
          className="inline-flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-semibold text-slate-800 hover:border-blue-300 hover:bg-blue-50/40 transition-colors cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <BookCopy className="w-3.5 h-3.5 text-blue-600" aria-hidden="true" />
            <span>Schulbuch-Klon</span>
          </span>
          <span className="text-[10px] font-normal text-slate-500">{cloneOpen ? 'Schließen' : 'Parallelblatt'}</span>
        </button>

        {cloneOpen && (
          <div data-textbook-clone-panel="true" className="mt-2 space-y-2 rounded-lg border border-slate-200 bg-white p-2.5">
            <p className="text-[10px] leading-snug text-slate-600">
              Aufgaben oder Buchausschnitt einfügen — wir erkennen Typ, Zahlenraum &amp; Zehnerübergang und erzeugen <strong>100 % neue Parallelaufgaben</strong>.
            </p>
            <textarea
              data-textbook-clone-input="true"
              rows={2}
              value={cloneText}
              onChange={e => setCloneText(e.target.value)}
              placeholder="z. B. S. 42: 14+8, 27+6, 39+5"
              className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs text-slate-900 placeholder-slate-400 focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
            />
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                data-textbook-clone-apply="true"
                onClick={handleApplyTextbookClone}
                className="flex-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-semibold text-white hover:bg-slate-800 cursor-pointer"
              >
                Parallelblatt bauen
              </button>
              <label className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-[10.5px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Upload className="w-3 h-3" aria-hidden="true" />
                <span>{scanLoading ? 'Scan …' : 'Foto'}</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  disabled={scanLoading}
                  onChange={e => void handleTextbookPhotoUpload(e.target.files?.[0] || null)}
                />
              </label>
            </div>
            {cloneResult && (
              <div
                data-textbook-clone-result="true"
                className={`rounded-md border px-2 py-1.5 text-[10.5px] leading-snug ${
                  cloneResult.ok
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-950'
                    : 'border-amber-200 bg-amber-50 text-amber-950'
                }`}
              >
                <div className="font-semibold">{cloneResult.ok ? cloneResult.summary : cloneResult.error}</div>
                {cloneResult.ok && (
                  <>
                    <div className="mt-0.5 text-[10px] text-emerald-900">
                      {cloneResult.detectedMetadata.subject} · {cloneResult.detectedMetadata.gradeLabel}
                      {cloneResult.detectedMetadata.numberRange ? ` · ZR ${cloneResult.detectedMetadata.numberRange}` : ''}
                      {cloneResult.detectedMetadata.hasTenCrossing ? ' · mit Zehnerübergang' : ''}
                    </div>
                    <div className="mt-0.5 text-[9.5px] text-emerald-800/80">{cloneResult.copyrightNote}</div>
                  </>
                )}
              </div>
            )}
            {scanHint && (
              <div className="rounded-md border border-amber-200 bg-amber-50 px-2 py-1.5 text-[10px] text-amber-950">
                {scanHint}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}
