'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import {
  Check,
  ChevronDown,
  Copy,
  FilePlus2,
  FolderOpen,
  HardDrive,
  Pencil,
  RotateCcw,
  Save,
  Trash2,
  X,
} from 'lucide-react'
import { useWorksheetHistory } from './WorksheetHistory'
import { decodeWorksheetProject } from '@/lib/worksheetProject'
import {
  LOCAL_WORKSHEET_SYNC_CHANNEL,
  buildProjectFromSnapshot,
  defaultLocalWorksheetStore,
  deriveWorksheetTitle,
  formatLocalStorageError,
  generateWorksheetId,
  hasSaveableWorksheetContent,
  normalizeWorksheetTitle,
  type LocalAutosaveEntry,
  type LocalWorksheetStore,
  type LocalWorksheetSummary,
} from '@/lib/localWorksheetStore'

type SaveStatus = 'idle' | 'saving' | 'saved' | 'error'

function formatTimestamp(iso: string): string {
  const date = new Date(iso)
  if (!Number.isFinite(date.getTime())) return ''
  return date.toLocaleString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}

function formatClock(iso: string): string {
  const date = new Date(iso)
  if (!Number.isFinite(date.getTime())) return ''
  return date.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })
}

export function LocalWorksheetStorage({
  storage = defaultLocalWorksheetStore,
}: {
  storage?: LocalWorksheetStore
}) {
  const historyStore = useWorksheetHistory()

  const [status, setStatus] = useState<SaveStatus>('idle')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null)
  const [hasContent, setHasContent] = useState<boolean>(false)
  const [projects, setProjects] = useState<LocalWorksheetSummary[]>([])
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null)
  const [activeTitle, setActiveTitle] = useState<string>('')
  const [pendingDraft, setPendingDraft] = useState<LocalAutosaveEntry | null>(null)
  const [libraryOpen, setLibraryOpen] = useState(false)

  // Inline save-as / rename / delete confirmation states (no browser prompt/confirm).
  const [saveDialogOpen, setSaveDialogOpen] = useState(false)
  const [saveTitleInput, setSaveTitleInput] = useState('')
  const [renamingId, setRenamingId] = useState<string | null>(null)
  const [renameInput, setRenameInput] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)

  const suppressAutosaveRef = useRef(false)
  const persistenceRequestedRef = useRef(false)
  const autosaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const activeProjectIdRef = useRef<string | null>(null)
  const activeTitleRef = useRef<string>('')
  const draftIdRef = useRef<string>(generateWorksheetId())

  activeProjectIdRef.current = activeProjectId
  activeTitleRef.current = activeTitle

  const refreshProjects = useCallback(async () => {
    if (!storage.isAvailable()) return
    try {
      const list = await storage.listProjects()
      setProjects(list)
    } catch (err) {
      setStatus('error')
      setStatusMessage(formatLocalStorageError(err))
    }
  }, [storage])

  // Initial load: read library list & check if an autosaved draft can be offered.
  useEffect(() => {
    if (!storage.isAvailable()) {
      setStatus('error')
      setStatusMessage(
        'Dieser Browser stellt keinen lokalen Speicher bereit. Du kannst normal weiterarbeiten.'
      )
      return
    }
    let cancelled = false
    void (async () => {
      try {
        const [list, draft] = await Promise.all([
          storage.listProjects(),
          storage.loadAutosave().catch(() => null),
        ])
        if (cancelled) return
        setProjects(list)
        const currentSnapshot = historyStore?.history.snapshot()
        const alreadyHasContent = currentSnapshot ? hasSaveableWorksheetContent(currentSnapshot) : false
        if (draft && !alreadyHasContent) {
          setPendingDraft(draft)
        }
      } catch (err) {
        if (cancelled) return
        setStatus('error')
        setStatusMessage(formatLocalStorageError(err))
      }
    })()
    return () => {
      cancelled = true
    }
  }, [storage, historyStore])

  // Sync saved list across tabs via BroadcastChannel.
  useEffect(() => {
    if (typeof globalThis.BroadcastChannel !== 'function') return
    let channel: BroadcastChannel | null = null
    try {
      channel = new globalThis.BroadcastChannel(LOCAL_WORKSHEET_SYNC_CHANNEL)
      channel.onmessage = () => {
        void refreshProjects()
      }
    } catch {
      return
    }
    return () => {
      channel?.close()
    }
  }, [refreshProjects])

  const requestPersistenceOnce = useCallback(() => {
    if (persistenceRequestedRef.current) return
    persistenceRequestedRef.current = true
    void storage.requestPersistence()
  }, [storage])

  // Subscribe to history changes asynchronously (no synchronous render storm during rapid edits).
  useEffect(() => {
    if (!historyStore) return
    let notifyFrame: ReturnType<typeof setTimeout> | null = null
    const unsubscribe = historyStore.subscribe(() => {
      if (notifyFrame) clearTimeout(notifyFrame)
      notifyFrame = setTimeout(() => {
        notifyFrame = null
        const snapshot = historyStore.history.snapshot()
        const saveable = hasSaveableWorksheetContent(snapshot)
        setHasContent(prev => (prev === saveable ? prev : saveable))
        if (saveable) {
          setPendingDraft(prev => (prev ? null : prev))
        }
        if (!storage.isAvailable() || !saveable) return
        if (historyStore.history.restoring || suppressAutosaveRef.current) return

        if (autosaveTimerRef.current) clearTimeout(autosaveTimerRef.current)
        setStatus(prev => (prev === 'saving' ? prev : 'saving'))
        setStatusMessage(prev => (prev === null ? prev : null))

        autosaveTimerRef.current = setTimeout(() => {
          void (async () => {
            try {
              const latest = historyStore.history.snapshot()
              if (!hasSaveableWorksheetContent(latest)) return
              const linkedId = activeProjectIdRef.current
              const targetId = linkedId ?? draftIdRef.current
              const targetTitle = linkedId
                ? activeTitleRef.current || deriveWorksheetTitle(latest)
                : deriveWorksheetTitle(latest)
              const project = buildProjectFromSnapshot(latest, targetId, targetTitle)
              await storage.saveAutosave(project, linkedId)
              if (linkedId) {
                const summary = await storage.saveProject(project)
                setProjects(prev => [summary, ...prev.filter(item => item.id !== summary.id)])
              }
              setLastSavedAt(project.updatedAt)
              setStatus('saved')
              setStatusMessage(null)
              requestPersistenceOnce()
            } catch (err) {
              setStatus('error')
              setStatusMessage(formatLocalStorageError(err))
            }
          })()
        }, 700)
      }, 60)
    })
    return () => {
      unsubscribe()
      if (notifyFrame) clearTimeout(notifyFrame)
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current)
        autosaveTimerRef.current = null
      }
    }
  }, [historyStore, storage, requestPersistenceOnce])

  const loadIntoEditor = useCallback(
    (projectId: string | null, title: string, snapshot: Map<string, unknown>, updatedAt: string) => {
      if (!historyStore) return
      if (autosaveTimerRef.current) {
        clearTimeout(autosaveTimerRef.current)
        autosaveTimerRef.current = null
      }
      suppressAutosaveRef.current = true
      setPendingDraft(null)
      setSaveDialogOpen(false)
      setActiveProjectId(projectId)
      setActiveTitle(title)
      setHasContent(true)
      historyStore.load(snapshot)
      setLastSavedAt(updatedAt)
      setStatus('saved')
      setStatusMessage(null)
      setTimeout(() => {
        suppressAutosaveRef.current = false
      }, 250)
    },
    [historyStore]
  )

  const handleRestoreDraft = () => {
    if (!pendingDraft) return
    try {
      const snapshot = decodeWorksheetProject(pendingDraft.project)
      loadIntoEditor(
        pendingDraft.linkedId,
        pendingDraft.project.title,
        snapshot,
        pendingDraft.updatedAt
      )
    } catch (err) {
      setStatus('error')
      setStatusMessage(formatLocalStorageError(err))
    }
  }

  const handleDismissDraft = async () => {
    setPendingDraft(null)
    try {
      await storage.clearAutosave()
    } catch {
      // Non-blocking cleanup.
    }
  }

  const handleOpenSaveDialog = () => {
    if (!historyStore) return
    const snapshot = historyStore.history.snapshot()
    if (!hasSaveableWorksheetContent(snapshot)) return
    setSaveTitleInput(activeTitle || deriveWorksheetTitle(snapshot))
    setSaveDialogOpen(true)
  }

  const handleConfirmSave = async () => {
    if (!historyStore) return
    const snapshot = historyStore.history.snapshot()
    if (!hasSaveableWorksheetContent(snapshot)) return
    const chosenTitle = normalizeWorksheetTitle(saveTitleInput, deriveWorksheetTitle(snapshot))
    const targetId = activeProjectId ?? generateWorksheetId()
    setStatus('saving')
    setStatusMessage(null)
    try {
      const project = buildProjectFromSnapshot(snapshot, targetId, chosenTitle)
      const summary = await storage.saveProject(project)
      await storage.saveAutosave(project, summary.id)
      setActiveProjectId(summary.id)
      setActiveTitle(summary.title)
      setSaveDialogOpen(false)
      setLastSavedAt(summary.updatedAt)
      setStatus('saved')
      setLibraryOpen(true)
      requestPersistenceOnce()
      await refreshProjects()
    } catch (err) {
      setStatus('error')
      setStatusMessage(formatLocalStorageError(err))
    }
  }

  const handleNewWorksheet = async () => {
    if (!historyStore) return
    if (autosaveTimerRef.current) {
      clearTimeout(autosaveTimerRef.current)
      autosaveTimerRef.current = null
    }
    suppressAutosaveRef.current = true
    draftIdRef.current = generateWorksheetId()
    setActiveProjectId(null)
    setActiveTitle('')
    setHasContent(false)
    setSaveDialogOpen(false)
    setPendingDraft(null)
    historyStore.load(null)
    setStatus('idle')
    setStatusMessage(null)
    setLastSavedAt(null)
    setTimeout(() => {
      suppressAutosaveRef.current = false
    }, 250)
  }

  const handleOpenProject = async (id: string) => {
    setStatusMessage(null)
    try {
      const project = await storage.loadProject(id)
      if (!project) {
        setStatus('error')
        setStatusMessage('Das gewählte Arbeitsblatt wurde nicht mehr gefunden.')
        await refreshProjects()
        return
      }
      const snapshot = decodeWorksheetProject(project)
      loadIntoEditor(project.id, project.title, snapshot, project.updatedAt)
    } catch (err) {
      setStatus('error')
      setStatusMessage(formatLocalStorageError(err))
    }
  }

  const deepLinkOpenedRef = useRef(false)
  useEffect(() => {
    if (deepLinkOpenedRef.current || !historyStore || typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const openLocalId = params.get('openLocal')?.trim()
    if (!openLocalId) return
    deepLinkOpenedRef.current = true
    void handleOpenProject(openLocalId)
    params.delete('openLocal')
    const nextSearch = params.toString()
    window.history.replaceState(null, '', window.location.pathname + (nextSearch ? `?${nextSearch}` : ''))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [historyStore])

  const handleStartRename = (item: LocalWorksheetSummary) => {
    setConfirmDeleteId(null)
    setRenamingId(item.id)
    setRenameInput(item.title)
  }

  const handleConfirmRename = async (id: string) => {
    setStatusMessage(null)
    try {
      const updated = await storage.renameProject(id, renameInput)
      if (activeProjectId === id) setActiveTitle(updated.title)
      setRenamingId(null)
      await refreshProjects()
    } catch (err) {
      setStatus('error')
      setStatusMessage(formatLocalStorageError(err))
    }
  }

  const handleDuplicate = async (id: string) => {
    setStatusMessage(null)
    try {
      await storage.duplicateProject(id)
      await refreshProjects()
    } catch (err) {
      setStatus('error')
      setStatusMessage(formatLocalStorageError(err))
    }
  }

  const handleDelete = async (id: string) => {
    setStatusMessage(null)
    try {
      await storage.deleteProject(id)
      if (activeProjectId === id) {
        setActiveProjectId(null)
        setActiveTitle('')
      }
      setConfirmDeleteId(null)
      await refreshProjects()
    } catch (err) {
      setStatus('error')
      setStatusMessage(formatLocalStorageError(err))
    }
  }

  if (!historyStore) return null

  const statusText =
    status === 'saving'
      ? 'Wird gespeichert …'
      : status === 'saved'
        ? lastSavedAt
          ? `Auf diesem Gerät gespeichert (${formatClock(lastSavedAt)})`
          : 'Auf diesem Gerät gespeichert'
        : status === 'error'
          ? 'Speichern fehlgeschlagen'
          : 'Noch kein Entwurf gespeichert'

  return (
    <section
      data-local-worksheet-storage
      aria-label="Lokale Arbeitsblätter auf diesem Gerät"
      className="no-print mb-3 rounded-xl border border-gray-200 bg-white p-3 text-xs space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 font-semibold text-gray-800">
          <HardDrive className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <span>Auf diesem Gerät</span>
        </div>
        <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-gray-600">
          Nur in diesem Browser
        </span>
      </div>

      <div
        role="status"
        aria-live="polite"
        data-local-storage-status={status}
        className={`text-[11px] leading-snug ${
          status === 'error'
            ? 'text-red-700 font-medium'
            : status === 'saved'
              ? 'text-emerald-700'
              : 'text-gray-600'
        }`}
      >
        {statusText}
        {activeTitle ? (
          <span className="block truncate text-[11px] text-gray-700 font-medium mt-0.5" title={activeTitle}>
            Aktiv: {activeTitle}
          </span>
        ) : null}
      </div>

      {statusMessage ? (
        <p
          data-local-storage-error
          className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-2 text-[11px] text-red-700 leading-snug"
        >
          {statusMessage}
        </p>
      ) : null}

      {pendingDraft ? (
        <div
          data-local-draft-banner
          className="rounded-lg border border-blue-200 bg-blue-50/70 p-2.5 space-y-2"
        >
          <div className="text-[11px] text-blue-950 leading-snug">
            <span className="font-semibold block">Letzter Entwurf verfügbar</span>
            <span className="block truncate text-blue-800" title={pendingDraft.project.title}>
              {pendingDraft.project.title}
            </span>
            <span className="text-[10px] text-blue-700">
              {formatTimestamp(pendingDraft.updatedAt)}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              data-local-restore-draft
              onClick={handleRestoreDraft}
              className="flex-1 inline-flex items-center justify-center gap-1 rounded-md bg-blue-600 px-2 py-1.5 text-[11px] font-medium text-white hover:bg-blue-700"
            >
              <RotateCcw className="w-3 h-3" />
              Wiederherstellen
            </button>
            <button
              type="button"
              data-local-dismiss-draft
              onClick={() => void handleDismissDraft()}
              className="inline-flex items-center justify-center rounded-md border border-blue-200 bg-white px-2 py-1.5 text-[11px] text-blue-800 hover:bg-blue-100"
            >
              Verwerfen
            </button>
          </div>
        </div>
      ) : null}

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          data-local-save-worksheet
          disabled={!hasContent}
          onClick={handleOpenSaveDialog}
          className="flex-1 inline-flex items-center justify-center gap-1 rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-[11px] font-medium text-gray-800 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Save className="w-3.5 h-3.5 text-blue-600" />
          <span>{activeProjectId ? 'Titel / Speichern' : 'Blatt speichern'}</span>
        </button>
        <button
          type="button"
          data-local-new-worksheet
          disabled={!hasContent && !activeProjectId}
          onClick={() => void handleNewWorksheet()}
          title="Neues leeres Arbeitsblatt beginnen"
          className="inline-flex items-center justify-center gap-1 rounded-lg border border-gray-200 bg-white px-2 py-1.5 text-[11px] text-gray-700 hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <FilePlus2 className="w-3.5 h-3.5" />
          <span>Neu</span>
        </button>
      </div>

      {saveDialogOpen ? (
        <form
          data-local-save-form
          onSubmit={event => {
            event.preventDefault()
            void handleConfirmSave()
          }}
          className="rounded-lg border border-gray-200 bg-stone-50 p-2 space-y-2"
        >
          <label className="block text-[11px] font-medium text-gray-700">
            Name des Arbeitsblatts
            <input
              type="text"
              data-local-save-title
              maxLength={160}
              value={saveTitleInput}
              onChange={event => setSaveTitleInput(event.target.value)}
              placeholder="z. B. Mathe 1 – Zahlzerlegung"
              className="mt-1 w-full rounded-md border border-gray-300 bg-white px-2 py-1 text-xs text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </label>
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setSaveDialogOpen(false)}
              className="rounded-md border border-gray-200 bg-white px-2 py-1 text-[11px] text-gray-600 hover:bg-gray-50"
            >
              Abbrechen
            </button>
            <button
              type="submit"
              data-local-save-confirm
              className="inline-flex items-center gap-1 rounded-md bg-blue-600 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-blue-700"
            >
              <Check className="w-3 h-3" />
              Speichern
            </button>
          </div>
        </form>
      ) : null}

      <div className="border-t border-gray-100 pt-2">
        <button
          type="button"
          data-local-library-toggle
          aria-expanded={libraryOpen}
          onClick={() => setLibraryOpen(open => !open)}
          className="w-full flex items-center justify-between text-[11px] font-medium text-gray-700 hover:text-gray-900"
        >
          <span className="inline-flex items-center gap-1.5">
            <FolderOpen className="w-3.5 h-3.5 text-gray-500" />
            Gespeicherte Blätter ({projects.length})
          </span>
          <ChevronDown
            className={`w-3.5 h-3.5 text-gray-400 transition-transform ${libraryOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {libraryOpen ? (
          <div data-local-library-list className="mt-2 space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
            {projects.length === 0 ? (
              <p className="text-[11px] text-gray-500 py-1">
                Noch keine benannten Blätter gespeichert. Website-Daten können vom Browser gelöscht werden und ersetzen kein Backup.
              </p>
            ) : (
              projects.map(item => {
                const isActive = item.id === activeProjectId
                const metaParts = [
                  item.subject,
                  item.grade,
                  item.pageCount > 0 ? `${item.pageCount} ${item.pageCount === 1 ? 'Seite' : 'Seiten'}` : '',
                ].filter(Boolean)

                return (
                  <div
                    key={item.id}
                    data-local-project-id={item.id}
                    className={`rounded-lg border p-2 space-y-1.5 ${
                      item.unreadable
                        ? 'border-amber-200 bg-amber-50/60'
                        : isActive
                          ? 'border-blue-300 bg-blue-50/40'
                          : 'border-gray-200 bg-white'
                    }`}
                  >
                    {renamingId === item.id ? (
                      <form
                        onSubmit={event => {
                          event.preventDefault()
                          void handleConfirmRename(item.id)
                        }}
                        className="flex items-center gap-1"
                      >
                        <input
                          type="text"
                          data-local-rename-input
                          maxLength={160}
                          value={renameInput}
                          onChange={event => setRenameInput(event.target.value)}
                          className="min-w-0 flex-1 rounded border border-gray-300 bg-white px-1.5 py-0.5 text-[11px]"
                        />
                        <button
                          type="submit"
                          data-local-rename-save
                          aria-label="Neuen Namen speichern"
                          className="rounded bg-blue-600 p-1 text-white hover:bg-blue-700"
                        >
                          <Check className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          aria-label="Umbenennen abbrechen"
                          onClick={() => setRenamingId(null)}
                          className="rounded border border-gray-200 bg-white p-1 text-gray-600 hover:bg-gray-50"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </form>
                    ) : (
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="truncate font-medium text-gray-900" title={item.title}>
                            {item.title}
                          </span>
                          {isActive ? (
                            <span className="shrink-0 rounded bg-blue-100 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                              Aktiv
                            </span>
                          ) : null}
                        </div>
                        <div className="text-[10px] text-gray-500">
                          {metaParts.length > 0 ? `${metaParts.join(' · ')} · ` : ''}
                          {formatTimestamp(item.updatedAt)}
                        </div>
                        {item.unreadable ? (
                          <p className="text-[10px] text-amber-800 mt-0.5">
                            {item.errorMessage || 'Dieses Format kann in dieser Version nicht geöffnet werden.'}
                          </p>
                        ) : null}
                      </div>
                    )}

                    {confirmDeleteId === item.id ? (
                      <div className="flex items-center justify-between gap-1 pt-0.5">
                        <span className="text-[10px] font-medium text-red-700">Wirklich löschen?</span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            data-local-delete-confirm
                            onClick={() => void handleDelete(item.id)}
                            className="rounded bg-red-600 px-2 py-0.5 text-[10px] font-medium text-white hover:bg-red-700"
                          >
                            Löschen
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(null)}
                            className="rounded border border-gray-200 bg-white px-2 py-0.5 text-[10px] text-gray-600 hover:bg-gray-50"
                          >
                            Abbrechen
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 flex-wrap">
                        {!item.unreadable ? (
                          <>
                            <button
                              type="button"
                              data-local-open-project
                              onClick={() => void handleOpenProject(item.id)}
                              className="rounded border border-gray-200 bg-white px-1.5 py-0.5 text-[10px] font-medium text-gray-800 hover:bg-gray-50"
                            >
                              Öffnen
                            </button>
                            <button
                              type="button"
                              data-local-rename-project
                              onClick={() => handleStartRename(item)}
                              title="Umbenennen"
                              className="inline-flex items-center gap-0.5 rounded border border-gray-200 bg-white px-1.5 py-0.5 text-[10px] text-gray-700 hover:bg-gray-50"
                            >
                              <Pencil className="w-2.5 h-2.5" />
                              Name
                            </button>
                            <button
                              type="button"
                              data-local-duplicate-project
                              onClick={() => void handleDuplicate(item.id)}
                              title="Duplizieren"
                              className="inline-flex items-center gap-0.5 rounded border border-gray-200 bg-white px-1.5 py-0.5 text-[10px] text-gray-700 hover:bg-gray-50"
                            >
                              <Copy className="w-2.5 h-2.5" />
                              Kopie
                            </button>
                          </>
                        ) : null}
                        <button
                          type="button"
                          data-local-delete-project
                          onClick={() => {
                            setRenamingId(null)
                            setConfirmDeleteId(item.id)
                          }}
                          title="Löschen"
                          className="ml-auto inline-flex items-center gap-0.5 rounded border border-red-200 bg-white px-1.5 py-0.5 text-[10px] text-red-700 hover:bg-red-50"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    )}
                  </div>
                )
              })
            )}
          </div>
        ) : null}
      </div>
    </section>
  )
}
