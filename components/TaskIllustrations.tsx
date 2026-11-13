'use client'
import { useEffect, useRef, useState } from 'react'
import type { GeneratedTask } from '@/types/tools'

export interface TaskIllustration {
  enabled: boolean
  prompt: string
  url?: string
  loading?: boolean
  error?: string
}

export function useTaskIllustrations(context: string, subject: string, topic: string, style: string, tasks: GeneratedTask[]) {
  const [entries, setEntries] = useState<Record<string, TaskIllustration>>({})
  const [revision, setRevision] = useState(0)
  const requests = useRef(new Map<string, AbortController>())
  // Block numbers change when teachers remove or reorder task types.
  // Keep hidden blocks in the cache so adding them again restores their image.
  const taskKeys = new Map(tasks.map(task => [String(task.id), JSON.stringify([task.documentPageId || '0', task.sourceTopicId || '', task.type || '', task.title])]))
  useEffect(() => {
    requests.current.forEach(request => request.abort())
    requests.current.clear()
    setEntries({})
    setRevision(value => value + 1)
    const activeRequests = requests.current
    return () => { activeRequests.forEach(request => request.abort()); activeRequests.clear() }
  }, [context])
  const edit = (id: string, patch: Partial<TaskIllustration>) => {
    id = taskKeys.get(id) || id
    if (patch.enabled === false || patch.prompt !== undefined) {
      requests.current.get(id)?.abort()
      requests.current.delete(id)
    }
    setEntries(previous => ({ ...previous, [id]: { ...(previous[id] || { enabled: false, prompt: '' }), ...patch, loading: false, error: undefined } }))
    if (patch.enabled !== undefined) setRevision(value => value + 1)
  }
  const generate = async (task: GeneratedTask) => {
    const id = taskKeys.get(String(task.id))!, entry = entries[id]
    if (!entry?.enabled || !entry.prompt.trim() || requests.current.size > 0) return
    requests.current.get(id)?.abort()
    const controller = new AbortController()
    requests.current.set(id, controller)
    setEntries(previous => ({ ...previous, [id]: { ...previous[id], loading: true, error: undefined } }))
    try {
      const response = await fetch('/api/generate-image', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, signal: controller.signal,
        body: JSON.stringify({ fach: subject, thema: `${topic}: ${task.title}`, motiv: entry.prompt.trim(), stil: style }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || 'Das Aufgabenbild konnte nicht erstellt werden.')
      if (typeof data.imageUrl !== 'string' || !data.imageUrl.startsWith('data:image/')) throw new Error('Der Bilddienst hat kein gültiges Bild zurückgegeben.')
      if (requests.current.get(id) !== controller || controller.signal.aborted) return
      setEntries(previous => ({ ...previous, [id]: { ...previous[id], url: data.imageUrl, loading: false } }))
      setRevision(value => value + 1)
    } catch (error) {
      if (requests.current.get(id) !== controller || controller.signal.aborted) return
      setEntries(previous => ({ ...previous, [id]: { ...previous[id], loading: false, error: error instanceof Error ? error.message : 'Das Bild konnte nicht geladen werden.' } }))
    } finally {
      if (requests.current.get(id) === controller) requests.current.delete(id)
    }
  }
  const visibleEntries: Record<string, TaskIllustration> = {}
  taskKeys.forEach((key, id) => { if (entries[key]) visibleEntries[id] = entries[key] })
  return { entries: visibleEntries, revision, edit, generate }
}

export function TaskIllustrationPanel({ tasks, entries, edit, generate, externalLoading = false }: {
  tasks: GeneratedTask[]
  entries: Record<string, TaskIllustration>
  edit: (id: string, patch: Partial<TaskIllustration>) => void
  generate: (task: GeneratedTask) => Promise<void>
  externalLoading?: boolean
}) {
  const busy = externalLoading || Object.values(entries).some(entry => entry.loading)
  return <details className="no-print w-full max-w-[794px] rounded-xl border border-gray-200 bg-white p-3" data-task-illustration-panel>
    <summary className="cursor-pointer text-sm font-semibold text-gray-800">Bilder zu einzelnen Aufgaben (optional)</summary>
    <p className="my-2 text-xs text-gray-600">Wähle unabhängig von der allgemeinen Illustration die Aufgabenblöcke aus und beschreibe jeweils dein Bild. Es erscheint beim Aufgabenanfang auf Schüler- und Lösungsblatt. Zählbilder und Messgrafiken bleiben die berechneten Aufgabengrafiken.</p>
    {busy && <p role="status" className="mb-2 text-xs text-blue-700">Ein Bild wird gerade erstellt. Weitere Aufgabenbilder kannst du danach starten.</p>}
    <div className="space-y-3">{tasks.map((task, index) => {
      const id = String(task.id), entry = entries[id]
      return <div key={id} data-task-illustration-control={id} className="rounded-lg border border-gray-200 p-2">
        <label className="flex items-center gap-2 text-xs font-medium">
          <input type="checkbox" checked={entry?.enabled || false} onChange={event => edit(id, { enabled: event.target.checked })} />
          Bild zu Aufgabe {index + 1}: {task.title}
        </label>
        {entry?.enabled && <div className="mt-2 space-y-2">
          <label className="block text-xs text-gray-700">Eigenes Bild-Motiv für Aufgabe {index + 1}
            <input type="text" value={entry.prompt} onChange={event => edit(id, { prompt: event.target.value })} className="mt-1 block w-full rounded border border-gray-300 px-2 py-1.5" placeholder="Zum Beispiel: Ein freundlicher Igel mit einem Apfel" />
          </label>
          <button type="button" disabled={busy || !entry.prompt.trim()} onClick={() => void generate(task)} className="rounded border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs text-blue-700 disabled:opacity-50">
            {entry.loading ? 'Aufgabenbild wird erstellt…' : entry.url ? 'Aufgabenbild neu erstellen' : 'Aufgabenbild erstellen'}
          </button>
          {entry.url && <span className="ml-2 text-xs text-green-700">Bild bereit</span>}
          {entry.error && <p role="alert" className="text-xs text-red-700">{entry.error}</p>}
        </div>}
      </div>
    })}</div>
  </details>
}
