'use client'

import React, { useState } from 'react'
import { Sparkles, Send, Loader2, RotateCcw } from 'lucide-react'
import type {
  WorksheetAssistantActionPlan,
  WorksheetAssistantCurrentState,
  WorksheetAssistantResponse,
} from '@/lib/worksheetAssistantTypes'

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
  const [lastModel, setLastModel] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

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
      setLastModel(data.model || null)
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
            title={preferAi ? 'Direkt-KI aktiv (lokales Qwen 2.5 7B)' : 'Schnell-Planer aktiv (klicken für Direkt-KI Qwen)'}
            className={`rounded-full border px-2 py-0.5 text-[9.5px] font-semibold transition-colors cursor-pointer ${
              preferAi
                ? 'bg-blue-600 border-blue-600 text-white'
                : 'bg-white border-slate-200 text-slate-600 hover:border-blue-300'
            }`}
          >
            {preferAi ? 'Direkt-KI' : 'Schnell'}
          </button>
          {canUndoPlan && onUndoLastPlan && (
            <button
              type="button"
              data-assistant-undo="true"
              onClick={onUndoLastPlan}
              title="Letzte KI-Änderung rückgängig machen"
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
              {lastSource === 'ollama' ? (lastModel || 'Qwen KI') : lastSource === 'mistral' ? 'Mistral KI' : 'Schnell-Planer'}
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
    </section>
  )
}
