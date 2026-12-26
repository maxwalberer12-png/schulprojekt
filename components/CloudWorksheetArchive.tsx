'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  Check,
  ChevronDown,
  Cloud,
  CloudOff,
  Copy,
  Folder,
  FolderOpen,
  LogIn,
  Pencil,
  RefreshCw,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react'
import { useWorksheetHistory } from './WorksheetHistory'
import { getSiteAuthClient } from '@/lib/site/browserAuth'
import { decodeWorksheetProject } from '@/lib/worksheetProject'
import {
  buildProjectFromSnapshot,
  deriveWorksheetTitle,
  generateWorksheetId,
  hasSaveableWorksheetContent,
  normalizeWorksheetTitle,
} from '@/lib/localWorksheetStore'
import {
  CloudWorksheetError,
  normalizeFolderName,
  type CloudWorksheetSummary,
} from '@/lib/cloudWorksheetContract'
import {
  defaultCloudWorksheetStore,
  type CloudWorksheetStore,
} from '@/lib/cloudWorksheetStore'

type AuthState = 'checking' | 'signed-out' | 'signed-in'
type SyncState = 'idle' | 'working' | 'synced' | 'dirty' | 'conflict' | 'error'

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

function getErrorMessage(err: unknown): string {
  if (err instanceof CloudWorksheetError) return err.message
  if (err instanceof Error && err.message.trim()) return err.message
  return 'Die Cloud-Ablage konnte gerade nicht erreicht werden.'
}

export function CloudWorksheetArchive({
  cloudStore = defaultCloudWorksheetStore,
  initialAuthState,
  initialUserEmail,
}: {
  cloudStore?: CloudWorksheetStore
  initialAuthState?: AuthState
  initialUserEmail?: string | null
}) {
  const historyStore = useWorksheetHistory()

  const [authState, setAuthState] = useState<AuthState>(initialAuthState ?? 'checking')
  const [userEmail, setUserEmail] = useState<string | null>(initialUserEmail ?? null)
  const [syncState, setSyncState] = useState<SyncState>('idle')
  const [statusMessage, setStatusMessage] = useState<string | null>(null)
  const [hasContent, setHasContent] = useState(false)

  const [items, setItems] = useState<CloudWorksheetSummary[]>([])
  const [activeCloud, setActiveCloud] = useState<CloudWorksheetSummary | null>(null)
  const [libraryOpen, setLibraryOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFolder, setSelectedFolder] = useState<string>('ALL')

  // Inline dialogs (no browser prompt/confirm)
  const [saveFormOpen, setSaveFormOpen] = useState(false)
  const [saveTitleInput, setSaveTitleInput] = useState('')
  const [saveFolderInput, setSaveFolderInput] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editTitleInput, setEditTitleInput] = useState('')
  const [editFolderInput, setEditFolderInput] = useState('')
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [conflictInfo, setConflictInfo] = useState<{
    id: string
    serverRevision?: number
    message: string
  } | null>(null)

  const suppressDirtyRef = useRef(false)
  const activeCloudRef = useRef<CloudWorksheetSummary | null>(null)
  activeCloudRef.current = activeCloud

  const refreshList = useCallback(async () => {
    setSyncState(prev => (prev === 'conflict' ? prev : 'working'))
    try {
      const list = await cloudStore.list()
      setItems(list)
      setSyncState(prev => (prev === 'conflict' ? prev : activeCloudRef.current ? 'synced' : 'idle'))
      setStatusMessage(null)
    } catch (err) {
      if (err instanceof CloudWorksheetError && err.code === 'UNAUTHENTICATED') {
        setAuthState('signed-out')
        setUserEmail(null)
        setItems([])
        setActiveCloud(null)
        setConflictInfo(null)
        setSyncState('idle')
        setStatusMessage(null)
        return
      }
      setSyncState('error')
      setStatusMessage(getErrorMessage(err))
    }
  }, [cloudStore])

  // Check Supabase auth state & react to sign-in/sign-out (matching WorksheetExportGate).
  useEffect(() => {
    if (initialAuthState) {
      if (initialAuthState === 'signed-in') {
        void refreshList()
      }
      return
    }
    let active = true
    const client = getSiteAuthClient()
    if (!client) {
      setAuthState('signed-out')
      setUserEmail(null)
      return
    }

    const verify = async () => {
      try {
        const { data, error } = await client.auth.getUser()
        if (!active) return
        if (error || !data.user) {
          setAuthState('signed-out')
          setUserEmail(null)
          setItems([])
          setActiveCloud(null)
          setConflictInfo(null)
          setStatusMessage(null)
          setSyncState('idle')
          return
        }
        setAuthState('signed-in')
        setUserEmail(data.user.email ?? null)
        void refreshList()
      } catch {
        if (!active) return
        setAuthState('signed-out')
        setUserEmail(null)
      }
    }

    void verify()
    const subscription = client.auth.onAuthStateChange((event) => {
      if (!active) return
      if (event === 'SIGNED_OUT') {
        setAuthState('signed-out')
        setUserEmail(null)
        setItems([])
        setActiveCloud(null)
        setConflictInfo(null)
        setStatusMessage(null)
        setSyncState('idle')
        return
      }
      setTimeout(() => {
        if (active) void verify()
      }, 0)
    }).data.subscription

    const onFocus = () => {
      void verify()
    }
    window.addEventListener('focus', onFocus)

    return () => {
      active = false
      subscription?.unsubscribe()
      window.removeEventListener('focus', onFocus)
    }
  }, [initialAuthState, refreshList])

  // Observe editor content & mark active cloud worksheet dirty on local edits.
  useEffect(() => {
    if (!historyStore) return
    let frame: ReturnType<typeof setTimeout> | null = null
    const updateContentFlag = () => {
      const snapshot = historyStore.history.snapshot()
      const saveable = hasSaveableWorksheetContent(snapshot)
      setHasContent(prev => (prev === saveable ? prev : saveable))
      if (
        saveable &&
        activeCloudRef.current &&
        !historyStore.history.restoring &&
        !suppressDirtyRef.current
      ) {
        setSyncState(prev => (prev === 'conflict' || prev === 'dirty' ? prev : 'dirty'))
      }
    }
    updateContentFlag()
    const unsubscribe = historyStore.subscribe(() => {
      if (frame) clearTimeout(frame)
      frame = setTimeout(() => {
        frame = null
        updateContentFlag()
      }, 80)
    })
    return () => {
      unsubscribe()
      if (frame) clearTimeout(frame)
    }
  }, [historyStore])

  const folders = useMemo(() => {
    const set = new Set<string>()
    for (const item of items) {
      if (item.folder) set.add(item.folder)
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'de'))
  }, [items])

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return items.filter(item => {
      if (selectedFolder !== 'ALL') {
        if (selectedFolder === 'UNSORTED' && item.folder !== '') return false
        if (selectedFolder !== 'UNSORTED' && item.folder !== selectedFolder) return false
      }
      if (!q) return true
      return (
        item.title.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.grade.toLowerCase().includes(q) ||
        item.topic.toLowerCase().includes(q) ||
        item.folder.toLowerCase().includes(q)
      )
    })
  }, [items, searchQuery, selectedFolder])

  const openSaveForm = () => {
    if (!historyStore) return
    const snapshot = historyStore.history.snapshot()
    const suggested = activeCloud?.title || deriveWorksheetTitle(snapshot)
    setSaveTitleInput(suggested)
    setSaveFolderInput(activeCloud?.folder ?? '')
    setSaveFormOpen(true)
    setStatusMessage(null)
  }

  const handleSaveAsNew = async () => {
    if (!historyStore) return
    const snapshot = historyStore.history.snapshot()
    if (!hasSaveableWorksheetContent(snapshot)) {
      setSyncState('error')
      setStatusMessage('Erzeuge zuerst ein Arbeitsblatt, bevor du es im Konto speicherst.')
      return
    }
    const title = normalizeWorksheetTitle(saveTitleInput || deriveWorksheetTitle(snapshot))
    const folder = normalizeFolderName(saveFolderInput)
    const id = generateWorksheetId()
    setSyncState('working')
    setStatusMessage(null)
    setConflictInfo(null)
    try {
      const project = buildProjectFromSnapshot(snapshot, id, title)
      const created = await cloudStore.create(project, folder)
      setItems(prev => [created, ...prev.filter(item => item.id !== created.id)])
      setActiveCloud(created)
      setSaveFormOpen(false)
      setLibraryOpen(true)
      setSyncState('synced')
      setStatusMessage(`„${created.title}“ im Konto gespeichert.`)
    } catch (err) {
      setSyncState('error')
      setStatusMessage(getErrorMessage(err))
    }
  }

  const handleUpdateActive = async () => {
    if (!historyStore || !activeCloud) return
    const snapshot = historyStore.history.snapshot()
    if (!hasSaveableWorksheetContent(snapshot)) return
    setSyncState('working')
    setStatusMessage(null)
    setConflictInfo(null)
    try {
      const project = buildProjectFromSnapshot(snapshot, activeCloud.id, activeCloud.title)
      const updated = await cloudStore.update(
        activeCloud.id,
        project,
        activeCloud.revision,
        activeCloud.folder
      )
      setItems(prev => [updated, ...prev.filter(item => item.id !== updated.id)])
      setActiveCloud(updated)
      setSyncState('synced')
      setStatusMessage(`Änderungen in „${updated.title}“ gespeichert.`)
    } catch (err) {
      if (err instanceof CloudWorksheetError && err.code === 'CONFLICT') {
        setSyncState('conflict')
        setConflictInfo({
          id: activeCloud.id,
          serverRevision: err.serverRevision,
          message: err.message,
        })
        return
      }
      setSyncState('error')
      setStatusMessage(getErrorMessage(err))
    }
  }

  const handleSaveConflictAsCopy = async () => {
    if (!historyStore) return
    const snapshot = historyStore.history.snapshot()
    if (!hasSaveableWorksheetContent(snapshot)) return
    const baseTitle = activeCloud?.title || deriveWorksheetTitle(snapshot)
    const copyTitle = normalizeWorksheetTitle(`${baseTitle} (Kopie)`)
    const folder = activeCloud?.folder ?? ''
    setSyncState('working')
    setStatusMessage(null)
    try {
      const project = buildProjectFromSnapshot(snapshot, generateWorksheetId(), copyTitle)
      const created = await cloudStore.create(project, folder)
      setItems(prev => [created, ...prev.filter(item => item.id !== created.id)])
      setActiveCloud(created)
      setConflictInfo(null)
      setSyncState('synced')
      setStatusMessage(`Dein Stand wurde als neue Kopie „${created.title}“ gespeichert.`)
    } catch (err) {
      setSyncState('error')
      setStatusMessage(getErrorMessage(err))
    }
  }

  const handleOpen = async (id: string) => {
    if (!historyStore) return
    setSyncState('working')
    setStatusMessage(null)
    setConflictInfo(null)
    try {
      const record = await cloudStore.load(id)
      const snapshot = decodeWorksheetProject(record.document)
      suppressDirtyRef.current = true
      historyStore.load(snapshot)
      const summary: CloudWorksheetSummary = {
        id: record.id,
        title: record.title,
        subject: record.subject,
        grade: record.grade,
        topic: record.topic,
        folder: record.folder,
        pageCount: record.pageCount,
        schemaVersion: record.schemaVersion,
        revision: record.revision,
        createdAt: record.createdAt,
        updatedAt: record.updatedAt,
      }
      setActiveCloud(summary)
      setItems(prev => [summary, ...prev.filter(item => item.id !== summary.id)])
      setHasContent(true)
      setSyncState('synced')
      setStatusMessage(`„${record.title}“ aus dem Konto geladen.`)
      setTimeout(() => {
        suppressDirtyRef.current = false
      }, 250)
    } catch (err) {
      setSyncState('error')
      setStatusMessage(getErrorMessage(err))
    }
  }

  const deepLinkOpenedRef = useRef(false)
  useEffect(() => {
    if (
      deepLinkOpenedRef.current ||
      authState !== 'signed-in' ||
      !historyStore ||
      typeof window === 'undefined'
    ) {
      return
    }
    const params = new URLSearchParams(window.location.search)
    const openCloudId = params.get('openCloud')?.trim()
    if (!openCloudId) return
    deepLinkOpenedRef.current = true
    void handleOpen(openCloudId)
    params.delete('openCloud')
    const nextSearch = params.toString()
    window.history.replaceState(null, '', window.location.pathname + (nextSearch ? `?${nextSearch}` : ''))
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [authState, historyStore])

  const startEdit = (item: CloudWorksheetSummary) => {
    setEditingId(item.id)
    setEditTitleInput(item.title)
    setEditFolderInput(item.folder)
    setConfirmDeleteId(null)
  }

  const commitEdit = async (item: CloudWorksheetSummary) => {
    const title = normalizeWorksheetTitle(editTitleInput, item.title)
    const folder = normalizeFolderName(editFolderInput)
    setSyncState('working')
    setStatusMessage(null)
    try {
      const updated = await cloudStore.updateMeta(item.id, { title, folder }, item.revision)
      setItems(prev => [updated, ...prev.filter(entry => entry.id !== updated.id)])
      if (activeCloud?.id === updated.id) {
        setActiveCloud(updated)
      }
      setEditingId(null)
      setSyncState(activeCloud ? 'synced' : 'idle')
    } catch (err) {
      setSyncState('error')
      setStatusMessage(getErrorMessage(err))
    }
  }

  const handleDuplicate = async (id: string) => {
    setSyncState('working')
    setStatusMessage(null)
    try {
      const created = await cloudStore.duplicate(id)
      setItems(prev => [created, ...prev.filter(item => item.id !== created.id)])
      setSyncState(activeCloud ? 'synced' : 'idle')
      setStatusMessage(`Kopie „${created.title}“ angelegt.`)
    } catch (err) {
      setSyncState('error')
      setStatusMessage(getErrorMessage(err))
    }
  }

  const handleDelete = async (id: string) => {
    setSyncState('working')
    setStatusMessage(null)
    try {
      await cloudStore.remove(id)
      setItems(prev => prev.filter(item => item.id !== id))
      if (activeCloud?.id === id) {
        setActiveCloud(null)
        setConflictInfo(null)
      }
      setConfirmDeleteId(null)
      setSyncState('idle')
    } catch (err) {
      setSyncState('error')
      setStatusMessage(getErrorMessage(err))
    }
  }

  return (
    <section
      data-cloud-worksheet-archive
      aria-label="Konto-Archiv für Arbeitsblätter"
      className="no-print rounded-xl border border-zinc-200 bg-white p-3.5 text-xs text-zinc-700 space-y-2.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 font-semibold text-zinc-800">
            {authState === 'signed-in' ? (
              <Cloud className="w-3.5 h-3.5 text-blue-600 shrink-0" />
            ) : (
              <CloudOff className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            )}
            <span>Meine Arbeitsblätter (Konto)</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-0.5 truncate" title={userEmail ?? undefined}>
            {authState === 'checking' && 'Anmeldestatus wird geprüft …'}
            {authState === 'signed-out' && 'Mit Konto geräteübergreifend speichern & in Ordnern verwalten'}
            {authState === 'signed-in' &&
              (syncState === 'synced' && activeCloud
                ? `Mit Konto synchronisiert · ${activeCloud.title}`
                : syncState === 'dirty' && activeCloud
                  ? `Lokal geändert · „${activeCloud.title}“ noch nicht hochgeladen`
                  : userEmail
                    ? `Angemeldet als ${userEmail}`
                    : 'Mit deinem Konto verbunden')}
          </p>
        </div>

        {authState === 'signed-in' && (
          <button
            type="button"
            onClick={() => void refreshList()}
            title="Archiv aktualisieren"
            aria-label="Archiv aktualisieren"
            className="p-1.5 rounded-lg border border-zinc-200 text-zinc-500 hover:bg-zinc-50 hover:text-zinc-800 transition-colors"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncState === 'working' ? 'animate-spin' : ''}`} />
          </button>
        )}
      </div>

      {/* Signed-out guest hint */}
      {authState === 'signed-out' && (
        <div className="rounded-lg border border-zinc-200 bg-zinc-50/80 p-2.5 flex items-center justify-between gap-2">
          <span className="text-[11px] text-zinc-600 leading-snug">
            Deine lokalen Entwürfe bleiben im Browser. Für das Cloud-Archiv bitte anmelden.
          </span>
          <a
            href="/login?next=%2Fdashboard%2Ftool%2Faufgaben-differenziert"
            target="_blank"
            rel="noopener noreferrer"
            data-cloud-archive-login
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 shrink-0 transition-colors"
          >
            <LogIn className="w-3 h-3" />
            Anmelden
          </a>
        </div>
      )}

      {/* Signed-in controls */}
      {authState === 'signed-in' && (
        <>
          {/* Conflict Banner (optimistic revision protection) */}
          {conflictInfo && (
            <div
              role="alert"
              data-cloud-conflict-banner
              className="rounded-lg border border-amber-300 bg-amber-50 p-2.5 space-y-2"
            >
              <div className="flex items-start gap-1.5 text-amber-900">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                <p className="text-[11px] leading-snug">{conflictInfo.message}</p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  data-cloud-conflict-copy
                  onClick={() => void handleSaveConflictAsCopy()}
                  className="px-2 py-1 rounded bg-amber-600 text-white font-medium hover:bg-amber-700"
                >
                  Als Kopie speichern
                </button>
                <button
                  type="button"
                  data-cloud-conflict-reload
                  onClick={() => void handleOpen(conflictInfo.id)}
                  className="px-2 py-1 rounded border border-amber-300 bg-white text-amber-900 hover:bg-amber-100"
                >
                  Cloud-Stand laden
                </button>
              </div>
            </div>
          )}

          {/* Status / Error Feedback */}
          {statusMessage && (
            <div
              role={syncState === 'error' ? 'alert' : 'status'}
              data-cloud-archive-status
              className={`rounded-lg px-2.5 py-1.5 text-[11px] leading-snug ${
                syncState === 'error'
                  ? 'border border-red-200 bg-red-50 text-red-800'
                  : 'border border-emerald-200 bg-emerald-50 text-emerald-800'
              }`}
            >
              {statusMessage}
            </div>
          )}

          {/* Action buttons */}
          <div className="flex flex-wrap gap-1.5">
            {activeCloud ? (
              <>
                <button
                  type="button"
                  data-cloud-update-btn
                  disabled={!hasContent || syncState === 'working'}
                  onClick={() => void handleUpdateActive()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <Save className="w-3.5 h-3.5" />
                  Im Konto aktualisieren
                </button>
                <button
                  type="button"
                  data-cloud-save-copy-btn
                  disabled={!hasContent || syncState === 'working'}
                  onClick={openSaveForm}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
                >
                  <Copy className="w-3.5 h-3.5" />
                  Als neu speichern
                </button>
              </>
            ) : (
              <button
                type="button"
                data-cloud-save-new-btn
                disabled={!hasContent || syncState === 'working'}
                onClick={openSaveForm}
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Cloud className="w-3.5 h-3.5" />
                {hasContent ? 'Im Konto speichern' : 'Erst Arbeitsblatt erstellen'}
              </button>
            )}
          </div>

          {/* Inline Save-as Form (Title + Folder) */}
          {saveFormOpen && (
            <div
              data-cloud-save-form
              className="rounded-lg border border-blue-200 bg-blue-50/50 p-2.5 space-y-2"
            >
              <div>
                <label className="block text-[11px] font-medium text-zinc-700 mb-0.5">
                  Titel im Konto
                </label>
                <input
                  type="text"
                  data-cloud-save-title
                  value={saveTitleInput}
                  onChange={e => setSaveTitleInput(e.target.value)}
                  maxLength={160}
                  placeholder="z. B. Mathe Kl. 2 – Einmaleins"
                  className="w-full px-2.5 py-1.5 rounded-md border border-zinc-300 bg-white text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-700 mb-0.5">
                  Ordner / Sammlung (optional)
                </label>
                <input
                  type="text"
                  data-cloud-save-folder
                  value={saveFolderInput}
                  onChange={e => setSaveFolderInput(e.target.value)}
                  maxLength={80}
                  list="cloud-worksheet-folders"
                  placeholder="z. B. Klasse 2a, Probearbeiten"
                  className="w-full px-2.5 py-1.5 rounded-md border border-zinc-300 bg-white text-xs text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <datalist id="cloud-worksheet-folders">
                  {folders.map(folder => (
                    <option key={folder} value={folder} />
                  ))}
                </datalist>
              </div>
              <div className="flex items-center justify-end gap-1.5">
                <button
                  type="button"
                  onClick={() => setSaveFormOpen(false)}
                  className="px-2.5 py-1 rounded-md border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                >
                  Abbrechen
                </button>
                <button
                  type="button"
                  data-cloud-save-confirm
                  disabled={syncState === 'working'}
                  onClick={() => void handleSaveAsNew()}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  Speichern
                </button>
              </div>
            </div>
          )}

          {/* Collapsible Cloud Library */}
          <div className="border-t border-zinc-100 pt-2">
            <button
              type="button"
              data-cloud-library-toggle
              onClick={() => setLibraryOpen(prev => !prev)}
              className="w-full flex items-center justify-between text-left py-1 text-xs font-medium text-zinc-700 hover:text-zinc-900"
            >
              <span className="inline-flex items-center gap-1.5">
                <FolderOpen className="w-3.5 h-3.5 text-zinc-500" />
                Archiv im Konto ({items.length})
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-zinc-400 transition-transform ${libraryOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {libraryOpen && (
              <div className="mt-2 space-y-2" data-cloud-library-list>
                {items.length > 0 && (
                  <div className="space-y-1.5">
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Im Archiv suchen …"
                        className="w-full pl-8 pr-2.5 py-1.5 rounded-md border border-zinc-200 bg-zinc-50/60 text-xs text-zinc-800 placeholder-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                    {folders.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        <button
                          type="button"
                          onClick={() => setSelectedFolder('ALL')}
                          className={`px-2 py-0.5 rounded-full text-[11px] border ${
                            selectedFolder === 'ALL'
                              ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium'
                              : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                          }`}
                        >
                          Alle
                        </button>
                        {folders.map(folder => (
                          <button
                            key={folder}
                            type="button"
                            onClick={() => setSelectedFolder(folder)}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] border ${
                              selectedFolder === folder
                                ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium'
                                : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                            }`}
                          >
                            <Folder className="w-2.5 h-2.5" />
                            {folder}
                          </button>
                        ))}
                        {items.some(item => !item.folder) && (
                          <button
                            type="button"
                            onClick={() => setSelectedFolder('UNSORTED')}
                            className={`px-2 py-0.5 rounded-full text-[11px] border ${
                              selectedFolder === 'UNSORTED'
                                ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium'
                                : 'border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50'
                            }`}
                          >
                            Ohne Ordner
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {filteredItems.length === 0 ? (
                  <p className="text-[11px] text-zinc-500 py-2 text-center">
                    {items.length === 0
                      ? 'Noch keine Arbeitsblätter im Konto gespeichert.'
                      : 'Keine passenden Arbeitsblätter gefunden.'}
                  </p>
                ) : (
                  <ul className="space-y-1.5 max-h-64 overflow-y-auto pr-0.5">
                    {filteredItems.map(item => {
                      const isActive = activeCloud?.id === item.id
                      const isEditing = editingId === item.id
                      const isDeleting = confirmDeleteId === item.id

                      return (
                        <li
                          key={item.id}
                          data-cloud-worksheet-item={item.id}
                          className={`rounded-lg border p-2 space-y-1.5 ${
                            isActive
                              ? 'border-blue-300 bg-blue-50/40'
                              : 'border-zinc-200 bg-zinc-50/50'
                          }`}
                        >
                          {isEditing ? (
                            <div className="space-y-1.5">
                              <input
                                type="text"
                                value={editTitleInput}
                                onChange={e => setEditTitleInput(e.target.value)}
                                maxLength={160}
                                className="w-full px-2 py-1 rounded border border-zinc-300 bg-white text-xs"
                              />
                              <input
                                type="text"
                                value={editFolderInput}
                                onChange={e => setEditFolderInput(e.target.value)}
                                maxLength={80}
                                placeholder="Ordner (leer = ohne Ordner)"
                                className="w-full px-2 py-1 rounded border border-zinc-300 bg-white text-xs"
                              />
                              <div className="flex justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="px-2 py-0.5 rounded border border-zinc-200 bg-white text-[11px]"
                                >
                                  Abbrechen
                                </button>
                                <button
                                  type="button"
                                  onClick={() => void commitEdit(item)}
                                  className="px-2 py-0.5 rounded bg-blue-600 text-white text-[11px]"
                                >
                                  Speichern
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div className="flex items-start justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => void handleOpen(item.id)}
                                  className="text-left min-w-0 flex-1 group"
                                >
                                  <div className="font-medium text-zinc-900 group-hover:text-blue-700 truncate">
                                    {item.title}
                                  </div>
                                  <div className="text-[10px] text-zinc-500 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 mt-0.5">
                                    {item.subject && <span>{item.subject}</span>}
                                    {item.grade && <span>· {item.grade}</span>}
                                    <span>· {item.pageCount} S.</span>
                                    <span>· {formatTimestamp(item.updatedAt)}</span>
                                  </div>
                                  {item.folder && (
                                    <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded bg-zinc-200/70 text-[10px] text-zinc-700">
                                      <Folder className="w-2.5 h-2.5" />
                                      {item.folder}
                                    </span>
                                  )}
                                </button>
                                <div className="flex items-center gap-0.5 shrink-0">
                                  <button
                                    type="button"
                                    title="Umbenennen / Ordner ändern"
                                    aria-label={`${item.title} bearbeiten`}
                                    onClick={() => startEdit(item)}
                                    className="p-1 rounded hover:bg-zinc-200/70 text-zinc-500 hover:text-zinc-800"
                                  >
                                    <Pencil className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    title="Duplizieren"
                                    aria-label={`${item.title} duplizieren`}
                                    onClick={() => void handleDuplicate(item.id)}
                                    className="p-1 rounded hover:bg-zinc-200/70 text-zinc-500 hover:text-zinc-800"
                                  >
                                    <Copy className="w-3 h-3" />
                                  </button>
                                  <button
                                    type="button"
                                    title="Löschen"
                                    aria-label={`${item.title} löschen`}
                                    onClick={() => setConfirmDeleteId(isDeleting ? null : item.id)}
                                    className="p-1 rounded hover:bg-red-100 text-zinc-500 hover:text-red-700"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>

                              {isDeleting && (
                                <div className="flex items-center justify-between gap-2 pt-1 border-t border-red-200/80 text-[11px]">
                                  <span className="text-red-700">Aus Konto löschen?</span>
                                  <div className="flex gap-1">
                                    <button
                                      type="button"
                                      onClick={() => setConfirmDeleteId(null)}
                                      className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded border border-zinc-200 bg-white text-zinc-600"
                                    >
                                      <X className="w-3 h-3" />
                                      Nein
                                    </button>
                                    <button
                                      type="button"
                                      data-cloud-delete-confirm={item.id}
                                      onClick={() => void handleDelete(item.id)}
                                      className="px-2 py-0.5 rounded bg-red-600 text-white font-medium hover:bg-red-700"
                                    >
                                      Ja, löschen
                                    </button>
                                  </div>
                                </div>
                              )}
                            </>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>
        </>
      )}
    </section>
  )
}
