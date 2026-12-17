'use client'
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useSyncExternalStore, type ReactNode } from 'react'
import { Undo2, Redo2 } from 'lucide-react'
import { WorksheetHistory, historyKey } from '@/lib/worksheetHistory'

function createHistoryStore() {
  const history = new WorksheetHistory(50)
  const listeners = new Set<() => void>()
  let timer: ReturnType<typeof setTimeout> | undefined
  let releaseTimer: ReturnType<typeof setTimeout> | undefined
  let dragging = false
  let revision = 0
  history.onChange = () => { revision++; listeners.forEach(listener => listener()) }
  const cancel = () => { clearTimeout(timer); timer = undefined }
  const schedule = () => {
    cancel()
    if (!dragging) timer = setTimeout(() => history.commit(), 600)
  }
  return {
    history,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener) } },
    snapshot: () => `${history.canUndo}:${history.canRedo}`,
    version: () => revision,
    load: (snapshot: Map<string, unknown> | null) => {
      cancel(); clearTimeout(releaseTimer)
      if (snapshot) history.load(snapshot); else history.reset()
      releaseTimer = setTimeout(() => history.finishRestore(), 80)
    },
    schedule,
    pointerDown: () => { cancel(); history.commit(); dragging = true },
    pointerUp: () => { dragging = false; schedule() },
    perform: (redo: boolean) => {
      cancel(); clearTimeout(releaseTimer)
      const changed = redo ? history.redo() : history.undo()
      if (changed) releaseTimer = setTimeout(() => history.finishRestore(), 80)
    },
    dispose: () => { cancel(); clearTimeout(releaseTimer) },
  }
}
type HistoryStore = ReturnType<typeof createHistoryStore>
const HistoryContext = createContext<HistoryStore | null>(null)
export const useWorksheetHistory = () => useContext(HistoryContext)

export function WorksheetHistoryProvider({ children }: { children: ReactNode }) {
  const ref = useRef<HistoryStore | null>(null)
  if (!ref.current) ref.current = createHistoryStore()
  const store = ref.current
  useEffect(() => {
    const keyboard = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.isComposing || !(event.ctrlKey || event.metaKey) || event.altKey) return
      const key = event.key.toLowerCase()
      if (key !== 'z' && !(key === 'y' && !event.shiftKey)) return
      // Preserve native text undo/caret behavior while editing a field.
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, [contenteditable="true"]')) return
      event.preventDefault()
      store.perform(key === 'y' || event.shiftKey)
    }
    document.addEventListener('keydown', keyboard)
    document.addEventListener('pointerdown', store.pointerDown, true)
    document.addEventListener('pointerup', store.pointerUp, true)
    document.addEventListener('pointercancel', store.pointerUp, true)
    return () => {
      document.removeEventListener('keydown', keyboard)
      document.removeEventListener('pointerdown', store.pointerDown, true)
      document.removeEventListener('pointerup', store.pointerUp, true)
      document.removeEventListener('pointercancel', store.pointerUp, true)
      store.dispose()
    }
  }, [store])
  return <HistoryContext.Provider value={store}>{children}</HistoryContext.Provider>
}

/** Register serializable document state, leaving ownership in its existing component. */
export function useWorksheetHistoryParticipant<T>(key: string, value: T, restore: (value: T) => void, enabled = true) {
  const store = useWorksheetHistory()
  const restoreRef = useRef(restore)
  restoreRef.current = restore
  const detach = useRef<(() => void) | null>(null)
  const signature = enabled && store ? historyKey(value) : ''
  useLayoutEffect(() => {
    if (!store || !enabled) return
    if (!detach.current) {
      detach.current = store.history.attach(key, value, next => restoreRef.current(next))
      return
    }
    if (store.history.observe(key, value)) store.schedule()
  // State equality, not callback identity, determines a history change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [store, key, signature, enabled])
  useLayoutEffect(() => () => { detach.current?.(); detach.current = null }, [store, key, enabled])
}

const emptySubscribe = () => () => {}
const emptySnapshot = () => 'false:false'
export function WorksheetHistoryControls() {
  const store = useWorksheetHistory()
  const flags = useSyncExternalStore(store?.subscribe || emptySubscribe, store?.snapshot || emptySnapshot, emptySnapshot)
  if (!store) return null
  const [undo, redo] = flags.split(':').map(value => value === 'true')
  return <div className="worksheet-history-controls no-print" role="group" aria-label="Bearbeitungsverlauf" style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
    <button type="button" data-worksheet-undo disabled={!undo} onClick={() => store.perform(false)} aria-label="Rückgängig" title="Rückgängig (Strg+Z)" className="inline-flex items-center gap-1 rounded border px-2 py-1.5 text-xs disabled:opacity-40 disabled:cursor-not-allowed"><Undo2 size={14} />Rückgängig</button>
    <button type="button" data-worksheet-redo disabled={!redo} onClick={() => store.perform(true)} aria-label="Wiederholen" title="Wiederholen (Strg+Umschalt+Z oder Strg+Y)" className="inline-flex items-center gap-1 rounded border px-2 py-1.5 text-xs disabled:opacity-40 disabled:cursor-not-allowed"><Redo2 size={14} />Wiederholen</button>
  </div>
}
