'use client'

import React, { useState } from 'react'
import { Sparkles, Send, Loader2 } from 'lucide-react'
import type {
  WorksheetAssistantActionPlan,
  WorksheetAssistantCurrentState,
  WorksheetAssistantResponse,
} from '@/lib/worksheetAssistantTypes'

interface Props {
  currentState: WorksheetAssistantCurrentState
  onApplyPlan: (plan: WorksheetAssistantActionPlan) => void
}

const QUICK_PROMPTS = [
  'Klasse 1 Verliebte Zahlen: Schüttelboxen & Rechenhäuser, Illustriert',
  'Klasse 3 Schriftliche Addition: 4 leichte, 2 mit Übertrag, 1 Knobel',
  'Klasse 4 Bruchteile von Größen, 4 leichte und 2 mittlere, 2 pro Zeile',
  'Noch 2 leichte Aufgaben dazu · Stil Illustriert',
]

export function WorksheetAssistantPanel({ currentState, onApplyPlan }: Props) {
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [lastReply, setLastReply] = useState<string | null>(null)
  const [lastSource, setLastSource] = useState<'local' | 'mistral' | 'local-fallback' | null>(null)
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
        body: JSON.stringify({ message, currentState }),
      })
      const data = (await res.json()) as WorksheetAssistantResponse & { error?: string }
      if (!res.ok) {
        setError(data.error || 'Anfrage fehlgeschlagen.')
        return
      }
      setLastReply(data.reply)
      setLastSource(data.source)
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
        {lastSource && (
          <span
            data-assistant-source={lastSource}
            className="rounded-full bg-white border border-slate-200 px-2 py-0.5 text-[9.5px] font-semibold text-slate-600"
          >
            {lastSource === 'mistral' ? 'Mistral KI' : 'Schnell-Planer'}
          </span>
        )}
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
          placeholder="z. B. Klasse 3 Schriftlich +, 4 leicht, Illustriert"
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

      {lastReply && (
        <div
          data-assistant-reply="true"
          className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-2.5 py-1.5 text-[11px] text-emerald-950 leading-snug"
        >
          {lastReply}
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
