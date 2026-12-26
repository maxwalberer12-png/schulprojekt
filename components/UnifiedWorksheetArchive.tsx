'use client'

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import {
  Check,
  Cloud,
  Copy,
  FolderOpen,
  HardDrive,
  Loader2,
  Save,
  Search,
  Trash2,
} from 'lucide-react'
import {
  LOCAL_WORKSHEET_SYNC_CHANNEL,
  buildProjectFromSnapshot,
  defaultLocalWorksheetStore,
  deriveWorksheetTitle,
  formatLocalStorageError,
  generateWorksheetId,
  hasSaveableWorksheetContent,
  normalizeWorksheetTitle,
  type LocalWorksheetStore,
  type LocalWorksheetSummary,
} from '@/lib/localWorksheetStore'
import {
  defaultCloudWorksheetStore,
  type CloudWorksheetStore,
} from '@/lib/cloudWorksheetStore'
import {
  CloudWorksheetError,
  normalizeFolderName,
  type CloudWorksheetSummary,
} from '@/lib/cloudWorksheetContract'
import { decodeWorksheetProject } from '@/lib/worksheetProject'
import { getSiteAuthClient } from '@/lib/site/browserAuth'
import { useWorksheetHistory } from '@/components/WorksheetHistory'

export interface UnifiedWorksheetArchiveProps {
  localStore?: LocalWorksheetStore
  cloudStore?: CloudWorksheetStore
}

type SyncStatus = 'local' | 'cloud' | 'both'

type UnifiedEntry = {
  key: string
  status: SyncStatus
  title: string
  subject: string
  grade: string
  topic: string
  folder: string
  pageCount: number
  updatedAt: string
  local?: LocalWorksheetSummary
  cloud?: CloudWorksheetSummary
}

type Notice = {
  tone: 'info' | 'success' | 'error'
  text: string
}

function makeFallbackKey(title: string, subject: string, grade: string): string {
  return `${title.replace(/\s+/g, ' ').trim().toLowerCase()}||${subject.trim().toLowerCase()}||${grade.trim().toLowerCase()}`
}

function mergeEntries(
  localItems: LocalWorksheetSummary[],
  cloudItems: CloudWorksheetSummary[]
): UnifiedEntry[] {
  const cloudById = new Map<string, CloudWorksheetSummary>()
  for (let i = 0; i < cloudItems.length; i++) {
    cloudById.set(cloudItems[i].id, cloudItems[i])
  }

  const matchedCloudIds = new Set<string>()
  const unmatchedLocals: LocalWorksheetSummary[] = []
  const merged: UnifiedEntry[] = []

  // Pass 1: exact ID match
  for (let i = 0; i < localItems.length; i++) {
    const local = localItems[i]
    const cloud = cloudById.get(local.id)
    if (cloud) {
      matchedCloudIds.add(cloud.id)
      const latestUpdated =
        Date.parse(cloud.updatedAt) >= Date.parse(local.updatedAt) ? cloud.updatedAt : local.updatedAt
      merged.push({
        key: local.id,
        status: 'both',
        title: cloud.title || local.title,
        subject: cloud.subject || local.subject,
        grade: cloud.grade || local.grade,
        topic: cloud.topic || local.topic,
        folder: cloud.folder || '',
        pageCount: Math.max(local.pageCount || 1, cloud.pageCount || 1),
        updatedAt: latestUpdated,
        local,
        cloud,
      })
    } else {
      unmatchedLocals.push(local)
    }
  }

  const unmatchedClouds: CloudWorksheetSummary[] = []
  for (let i = 0; i < cloudItems.length; i++) {
    if (!matchedCloudIds.has(cloudItems[i].id)) {
      unmatchedClouds.push(cloudItems[i])
    }
  }

  // Pass 2: unique normalized title + subject + grade deduplication
  const localByFallback = new Map<string, LocalWorksheetSummary[]>()
  for (let i = 0; i < unmatchedLocals.length; i++) {
    const item = unmatchedLocals[i]
    const k = makeFallbackKey(item.title, item.subject, item.grade)
    const bucket = localByFallback.get(k)
    if (bucket) bucket.push(item)
    else localByFallback.set(k, [item])
  }

  const cloudByFallback = new Map<string, CloudWorksheetSummary[]>()
  for (let i = 0; i < unmatchedClouds.length; i++) {
    const item = unmatchedClouds[i]
    const k = makeFallbackKey(item.title, item.subject, item.grade)
    const bucket = cloudByFallback.get(k)
    if (bucket) bucket.push(item)
    else cloudByFallback.set(k, [item])
  }

  const pairedLocalIds = new Set<string>()
  const pairedCloudIds = new Set<string>()

  localByFallback.forEach((locals, key) => {
    const clouds = cloudByFallback.get(key)
    if (locals.length === 1 && clouds && clouds.length === 1) {
      const local = locals[0]
      const cloud = clouds[0]
      if (!local.unreadable) {
        pairedLocalIds.add(local.id)
        pairedCloudIds.add(cloud.id)
        const latestUpdated =
          Date.parse(cloud.updatedAt) >= Date.parse(local.updatedAt)
            ? cloud.updatedAt
            : local.updatedAt
        merged.push({
          key: cloud.id,
          status: 'both',
          title: cloud.title || local.title,
          subject: cloud.subject || local.subject,
          grade: cloud.grade || local.grade,
          topic: cloud.topic || local.topic,
          folder: cloud.folder || '',
          pageCount: Math.max(local.pageCount || 1, cloud.pageCount || 1),
          updatedAt: latestUpdated,
          local,
          cloud,
        })
      }
    }
  })

  for (let i = 0; i < unmatchedLocals.length; i++) {
    const local = unmatchedLocals[i]
    if (pairedLocalIds.has(local.id)) continue
    merged.push({
      key: `local:${local.id}`,
      status: 'local',
      title: local.title,
      subject: local.subject,
      grade: local.grade,
      topic: local.topic,
      folder: '',
      pageCount: local.pageCount || 1,
      updatedAt: local.updatedAt,
      local,
    })
  }

  for (let i = 0; i < unmatchedClouds.length; i++) {
    const cloud = unmatchedClouds[i]
    if (pairedCloudIds.has(cloud.id)) continue
    merged.push({
      key: `cloud:${cloud.id}`,
      status: 'cloud',
      title: cloud.title,
      subject: cloud.subject,
      grade: cloud.grade,
      topic: cloud.topic,
      folder: cloud.folder || '',
      pageCount: cloud.pageCount || 1,
      updatedAt: cloud.updatedAt,
      cloud,
    })
  }

  return merged.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
}

function formatDate(iso: string): string {
  const ts = Date.parse(iso)
  if (!Number.isFinite(ts)) return ''
  return new Date(ts).toLocaleDateString('de-DE', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export default function UnifiedWorksheetArchive({
  localStore = defaultLocalWorksheetStore,
  cloudStore = defaultCloudWorksheetStore,
}: UnifiedWorksheetArchiveProps) {
  const historyStore = useWorksheetHistory()
  const titleInputId = useId()
  const folderInputId = useId()
  const searchInputId = useId()
  const folderFilterId = useId()

  const mountedRef = useRef(true)

  const [signedIn, setSignedIn] = useState(false)
  const [authChecked, setAuthChecked] = useState(false)
  const [localItems, setLocalItems] = useState<LocalWorksheetSummary[]>([])
  const [cloudItems, setCloudItems] = useState<CloudWorksheetSummary[]>([])
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [busyKey, setBusyKey] = useState<string | null>(null)
  const [confirmDeleteKey, setConfirmDeleteKey] = useState<string | null>(null)
  const [notice, setNotice] = useState<Notice | null>(null)

  const [saveTitle, setSaveTitle] = useState('')
  const [saveFolder, setSaveFolder] = useState('')
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedFolder, setSelectedFolder] = useState('')

  useEffect(() => {
    mountedRef.current = true
    return () => {
      mountedRef.current = false
    }
  }, [])

  const refreshLocal = useCallback(async () => {
    if (!localStore.isAvailable()) return
    try {
      const items = await localStore.listProjects()
      if (mountedRef.current) setLocalItems(items)
    } catch (err) {
      if (mountedRef.current) {
        setNotice({ tone: 'error', text: formatLocalStorageError(err) })
      }
    }
  }, [localStore])

  const refreshCloud = useCallback(async () => {
    try {
      const items = await cloudStore.list()
      if (mountedRef.current) setCloudItems(items)
    } catch (err) {
      if (!mountedRef.current) return
      if (err instanceof CloudWorksheetError && err.code === 'UNAUTHENTICATED') {
        setSignedIn(false)
        setCloudItems([])
        return
      }
      setNotice({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Konto-Archiv konnte nicht geladen werden.',
      })
    }
  }, [cloudStore])

  // Detect auth state (SSR-safe)
  useEffect(() => {
    const client = getSiteAuthClient()
    if (!client) {
      setSignedIn(false)
      setAuthChecked(true)
      return
    }
    let active = true
    let authChanged = false

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, session) => {
      authChanged = true
      if (!active) return
      const isUser = Boolean(session?.user)
      setSignedIn(isUser)
      setAuthChecked(true)
      if (!isUser) setCloudItems([])
    })

    void client.auth
      .getUser()
      .then(({ data, error }) => {
        if (!active || authChanged) return
        setSignedIn(!error && Boolean(data.user))
        setAuthChecked(true)
      })
      .catch(() => {
        if (!active || authChanged) return
        setSignedIn(false)
        setAuthChecked(true)
      })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  // Load initial lists
  useEffect(() => {
    let active = true
    setLoading(true)
    const tasks: Promise<unknown>[] = [refreshLocal()]
    if (signedIn) {
      tasks.push(refreshCloud())
    }
    void Promise.all(tasks).finally(() => {
      if (active && mountedRef.current) setLoading(false)
    })
    return () => {
      active = false
    }
  }, [signedIn, refreshLocal, refreshCloud])

  // Listen to cross-tab local storage changes
  useEffect(() => {
    if (typeof globalThis.BroadcastChannel !== 'function') return
    let channel: BroadcastChannel | null = null
    try {
      channel = new globalThis.BroadcastChannel(LOCAL_WORKSHEET_SYNC_CHANNEL)
      channel.onmessage = () => {
        void refreshLocal()
      }
    } catch {
      channel = null
    }
    return () => {
      try {
        channel?.close()
      } catch {
        // Ignore close errors.
      }
    }
  }, [refreshLocal])

  const entries = useMemo(() => mergeEntries(localItems, cloudItems), [localItems, cloudItems])

  const folders = useMemo(() => {
    const unique = new Set<string>()
    for (let i = 0; i < entries.length; i++) {
      if (entries[i].folder) unique.add(entries[i].folder)
    }
    return Array.from(unique).sort((a, b) => a.localeCompare(b, 'de'))
  }, [entries])

  useEffect(() => {
    if (selectedFolder && !folders.includes(selectedFolder)) {
      setSelectedFolder('')
    }
  }, [folders, selectedFolder])

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return entries.filter((entry) => {
      if (selectedFolder && entry.folder !== selectedFolder) return false
      if (!q) return true
      const haystack = `${entry.title} ${entry.subject} ${entry.grade} ${entry.topic} ${entry.folder}`.toLowerCase()
      return haystack.includes(q)
    })
  }, [entries, searchQuery, selectedFolder])

  const deepLinkOpenedRef = useRef(false)
  useEffect(() => {
    if (deepLinkOpenedRef.current || !historyStore || typeof window === 'undefined') return
    const params = new URLSearchParams(window.location.search)
    const openLocalId = params.get('openLocal')?.trim()
    const openCloudId = params.get('openCloud')?.trim()
    if (!openLocalId && !openCloudId) return

    if (openLocalId) {
      deepLinkOpenedRef.current = true
      void (async () => {
        try {
          const project = await localStore.loadProject(openLocalId)
          if (!project) {
            setNotice({ tone: 'error', text: 'Das gewählte lokale Arbeitsblatt wurde nicht mehr gefunden.' })
            return
          }
          const snapshot = decodeWorksheetProject(project)
          historyStore.load(snapshot)
          setActiveProjectId(project.id)
          setSaveTitle(project.title)
          setNotice({ tone: 'success', text: `„${project.title}“ geöffnet.` })
        } catch (err) {
          setNotice({ tone: 'error', text: formatLocalStorageError(err) })
        }
      })()
      params.delete('openLocal')
      const nextSearch = params.toString()
      window.history.replaceState(null, '', window.location.pathname + (nextSearch ? `?${nextSearch}` : ''))
      return
    }

    if (openCloudId && signedIn) {
      deepLinkOpenedRef.current = true
      void (async () => {
        try {
          const record = await cloudStore.load(openCloudId)
          const snapshot = decodeWorksheetProject(record.document)
          historyStore.load(snapshot)
          setActiveProjectId(record.id)
          setSaveTitle(record.title)
          setSaveFolder(record.folder || '')
          setNotice({ tone: 'success', text: `„${record.title}“ aus dem Konto geöffnet.` })
        } catch (err) {
          setNotice({
            tone: 'error',
            text: err instanceof Error ? err.message : 'Das gespeicherte Blatt konnte nicht geladen werden.',
          })
        }
      })()
      params.delete('openCloud')
      const nextSearch = params.toString()
      window.history.replaceState(null, '', window.location.pathname + (nextSearch ? `?${nextSearch}` : ''))
    }
  }, [historyStore, signedIn, localStore, cloudStore])

  const handleSave = async () => {
    if (!historyStore) {
      setNotice({ tone: 'error', text: 'Kein aktiver Arbeitsblatt-Editor gefunden.' })
      return
    }
    const snapshot = historyStore.history.snapshot()
    if (!hasSaveableWorksheetContent(snapshot)) {
      setNotice({
        tone: 'info',
        text: 'Bitte erstelle zuerst ein Arbeitsblatt, bevor du es speicherst.',
      })
      return
    }

    const desiredTitle = normalizeWorksheetTitle(saveTitle || deriveWorksheetTitle(snapshot))
    const desiredFolder = normalizeFolderName(saveFolder)
    const projectId = activeProjectId ?? generateWorksheetId()
    const project = buildProjectFromSnapshot(snapshot, projectId, desiredTitle)

    setSaving(true)
    setNotice(null)

    let savedLocally = false
    try {
      await localStore.saveProject(project)
      savedLocally = true
      setActiveProjectId(project.id)
      setSaveTitle(project.title)
    } catch (err) {
      setNotice({ tone: 'error', text: formatLocalStorageError(err) })
    }

    let cloudSynced = false
    let cloudErrorText: string | null = null
    if (signedIn) {
      const existingCloud = cloudItems.find((item) => item.id === project.id)
      try {
        if (existingCloud) {
          await cloudStore.update(
            existingCloud.id,
            project,
            existingCloud.revision,
            desiredFolder || undefined
          )
        } else {
          await cloudStore.create(project, desiredFolder || undefined)
        }
        cloudSynced = true
      } catch (err) {
        if (err instanceof CloudWorksheetError && err.code === 'UNAUTHENTICATED') {
          setSignedIn(false)
        }
        cloudErrorText =
          err instanceof Error
            ? err.message
            : 'Die Synchronisierung ins Konto ist fehlgeschlagen.'
      }
    }

    await Promise.all([refreshLocal(), signedIn ? refreshCloud() : Promise.resolve()])

    if (mountedRef.current) {
      setSaving(false)
      if (savedLocally && cloudSynced) {
        setNotice({ tone: 'success', text: `„${project.title}“ lokal und im Konto gespeichert.` })
      } else if (savedLocally && cloudErrorText) {
        setNotice({
          tone: 'error',
          text: `Lokal auf diesem Gerät gesichert. Konto-Sync fehlgeschlagen: ${cloudErrorText}`,
        })
      } else if (savedLocally) {
        setNotice({ tone: 'success', text: `„${project.title}“ auf diesem Gerät gespeichert.` })
      }
    }
  }

  const handleOpen = async (entry: UnifiedEntry) => {
    if (!historyStore) {
      setNotice({ tone: 'error', text: 'Kein aktiver Arbeitsblatt-Editor gefunden.' })
      return
    }
    setBusyKey(entry.key)
    setNotice(null)
    try {
      let loadedProject = null
      if (entry.local && !entry.local.unreadable) {
        loadedProject = await localStore.loadProject(entry.local.id)
      }
      if (!loadedProject && entry.cloud) {
        const record = await cloudStore.load(entry.cloud.id)
        loadedProject = record.document
      }
      if (!loadedProject) {
        setNotice({ tone: 'error', text: 'Das Arbeitsblatt konnte nicht geladen werden.' })
        return
      }
      const decoded = decodeWorksheetProject(loadedProject)
      historyStore.load(decoded)
      setActiveProjectId(loadedProject.id)
      setSaveTitle(loadedProject.title)
      setSaveFolder(entry.folder)
      setNotice({ tone: 'success', text: `„${loadedProject.title}“ wurde geöffnet.` })
    } catch (err) {
      setNotice({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Das Arbeitsblatt konnte nicht geöffnet werden.',
      })
    } finally {
      if (mountedRef.current) setBusyKey(null)
    }
  }

  const handleDuplicate = async (entry: UnifiedEntry) => {
    setBusyKey(entry.key)
    setNotice(null)
    try {
      if (entry.local && !entry.local.unreadable) {
        await localStore.duplicateProject(entry.local.id)
      }
      if (signedIn && entry.cloud) {
        await cloudStore.duplicate(entry.cloud.id)
      }
      await Promise.all([refreshLocal(), signedIn ? refreshCloud() : Promise.resolve()])
      if (mountedRef.current) {
        setNotice({ tone: 'success', text: `Kopie von „${entry.title}“ erstellt.` })
      }
    } catch (err) {
      if (mountedRef.current) {
        setNotice({
          tone: 'error',
          text: err instanceof Error ? err.message : 'Duplizieren ist fehlgeschlagen.',
        })
      }
    } finally {
      if (mountedRef.current) setBusyKey(null)
    }
  }

  const handleDelete = async (entry: UnifiedEntry) => {
    setBusyKey(entry.key)
    setConfirmDeleteKey(null)
    setNotice(null)
    try {
      if (entry.local) {
        await localStore.deleteProject(entry.local.id)
      }
      if (signedIn && entry.cloud) {
        await cloudStore.remove(entry.cloud.id)
      }
      if (
        activeProjectId &&
        (activeProjectId === entry.local?.id || activeProjectId === entry.cloud?.id)
      ) {
        setActiveProjectId(null)
      }
      await Promise.all([refreshLocal(), signedIn ? refreshCloud() : Promise.resolve()])
      if (mountedRef.current) {
        setNotice({ tone: 'info', text: `„${entry.title}“ wurde gelöscht.` })
      }
    } catch (err) {
      if (mountedRef.current) {
        setNotice({
          tone: 'error',
          text: err instanceof Error ? err.message : 'Löschen ist fehlgeschlagen.',
        })
      }
    } finally {
      if (mountedRef.current) setBusyKey(null)
    }
  }

  return (
    <section
      aria-label="Arbeitsblatt-Archiv"
      className="rounded-xl border border-stone-200 bg-white text-stone-900 shadow-sm print:hidden"
    >
      {/* Header & unified save bar */}
      <div className="space-y-3 border-b border-stone-200 bg-stone-50 px-4 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold tracking-tight text-stone-900">
            Archiv & Ablage
          </h2>
          {authChecked && (
            <span className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-2.5 py-0.5 text-xs font-medium text-stone-700">
              {signedIn ? (
                <>
                  <Check className="h-3.5 w-3.5 text-stone-700" aria-hidden="true" />
                  Konto verbunden
                </>
              ) : (
                <>
                  <HardDrive className="h-3.5 w-3.5 text-stone-600" aria-hidden="true" />
                  Nur dieses Gerät
                </>
              )}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_180px_auto]">
          <div>
            <label htmlFor={titleInputId} className="sr-only">
              Titel des Arbeitsblatts
            </label>
            <input
              id={titleInputId}
              type="text"
              maxLength={160}
              value={saveTitle}
              onChange={(event) => setSaveTitle(event.target.value)}
              placeholder="Titel (optional, sonst automatisch)"
              className="min-h-[40px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
            />
          </div>
          <div>
            <label htmlFor={folderInputId} className="sr-only">
              Ordner (optional)
            </label>
            <input
              id={folderInputId}
              type="text"
              maxLength={80}
              value={saveFolder}
              onChange={(event) => setSaveFolder(event.target.value)}
              placeholder="Ordner (optional)"
              className="min-h-[40px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
            />
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={() => void handleSave()}
            className="inline-flex min-h-[40px] items-center justify-center gap-2 rounded-lg border border-stone-900 bg-stone-900 px-4 text-sm font-medium text-white transition-colors hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            Speichern
          </button>
        </div>

        {authChecked && !signedIn && (
          <p className="text-xs text-stone-600">
            Lokal auf diesem Gerät gesichert ·{' '}
            <a
              href="/login"
              className="font-medium text-stone-800 underline decoration-stone-400 underline-offset-2 hover:text-stone-950 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700"
            >
              Zum Konto-Sync anmelden
            </a>
          </p>
        )}

        {notice && (
          <div
            role={notice.tone === 'error' ? 'alert' : 'status'}
            className={`rounded-lg border px-3 py-2 text-xs ${
              notice.tone === 'error'
                ? 'border-stone-500 bg-stone-100 font-medium text-stone-900'
                : notice.tone === 'success'
                  ? 'border-stone-300 bg-white text-stone-800'
                  : 'border-stone-200 bg-white text-stone-700'
            }`}
          >
            {notice.text}
          </div>
        )}
      </div>

      {/* Search & folder filter */}
      <div className="flex flex-wrap items-center gap-2 border-b border-stone-200 px-4 py-3">
        <div className="relative min-w-[180px] flex-1">
          <label htmlFor={searchInputId} className="sr-only">
            Archiv durchsuchen
          </label>
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400"
            aria-hidden="true"
          />
          <input
            id={searchInputId}
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Suche nach Titel, Fach oder Thema …"
            className="min-h-[40px] w-full rounded-lg border border-stone-300 bg-white py-2 pl-9 pr-3 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
          />
        </div>

        {folders.length > 0 && (
          <div className="min-w-[160px]">
            <label htmlFor={folderFilterId} className="sr-only">
              Nach Ordner filtern
            </label>
            <select
              id={folderFilterId}
              value={selectedFolder}
              onChange={(event) => setSelectedFolder(event.target.value)}
              className="min-h-[40px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
            >
              <option value="">Alle Ordner</option>
              {folders.map((folder) => (
                <option key={folder} value={folder}>
                  {folder}
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      {/* Unified list */}
      <div className="divide-y divide-stone-200">
        {loading && entries.length === 0 ? (
          <div className="flex items-center justify-center gap-2 px-4 py-8 text-xs text-stone-600">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Archiv wird geladen …
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="px-4 py-8 text-center text-xs text-stone-600">
            {entries.length === 0
              ? 'Noch keine gespeicherten Arbeitsblätter vorhanden.'
              : 'Keine Treffer für die aktuelle Suche oder Ordnerauswahl.'}
          </div>
        ) : (
          filteredEntries.map((entry) => {
            const isBusy = busyKey === entry.key
            const confirmingDelete = confirmDeleteKey === entry.key
            const isUnreadable = Boolean(entry.local?.unreadable && !entry.cloud)
            return (
              <div
                key={entry.key}
                className="flex flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="truncate text-sm font-medium text-stone-900">
                      {entry.title}
                    </span>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${
                        entry.status === 'both'
                          ? 'border-stone-800 bg-stone-900 text-white'
                          : entry.status === 'cloud'
                            ? 'border-stone-400 bg-stone-100 text-stone-800'
                            : 'border-stone-300 bg-white text-stone-700'
                      }`}
                    >
                      {entry.status === 'both' && <Check className="h-3 w-3" aria-hidden="true" />}
                      {entry.status === 'cloud' && <Cloud className="h-3 w-3" aria-hidden="true" />}
                      {entry.status === 'local' && (
                        <HardDrive className="h-3 w-3" aria-hidden="true" />
                      )}
                      {entry.status === 'both'
                        ? 'Synchron'
                        : entry.status === 'cloud'
                          ? 'Konto'
                          : 'Auf Gerät'}
                    </span>
                  </div>
                  <p className="text-xs text-stone-600">
                    {[
                      entry.subject,
                      entry.grade,
                      entry.folder ? `Ordner: ${entry.folder}` : '',
                      entry.pageCount > 0 ? `${entry.pageCount} S.` : '',
                      formatDate(entry.updatedAt),
                    ]
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                  {isUnreadable && (
                    <p className="text-xs text-stone-700">
                      Hinweis: Dieser lokale Eintrag kann nicht gelesen werden und lässt sich nur löschen.
                    </p>
                  )}
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-1.5">
                  {confirmingDelete ? (
                    <>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => void handleDelete(entry)}
                        className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-stone-900 bg-stone-900 px-3 text-xs font-medium text-white hover:bg-stone-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
                      >
                        Ja, löschen
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteKey(null)}
                        className="inline-flex min-h-[40px] items-center justify-center rounded-lg border border-stone-300 bg-white px-3 text-xs font-medium text-stone-700 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1"
                      >
                        Abbrechen
                      </button>
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        disabled={isBusy || isUnreadable}
                        onClick={() => void handleOpen(entry)}
                        className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 text-xs font-medium text-stone-800 transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <FolderOpen className="h-3.5 w-3.5" aria-hidden="true" />
                        Öffnen
                      </button>
                      <button
                        type="button"
                        disabled={isBusy || isUnreadable}
                        onClick={() => void handleDuplicate(entry)}
                        aria-label={`${entry.title} duplizieren`}
                        title="Duplizieren"
                        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-700 transition-colors hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() => setConfirmDeleteKey(entry.key)}
                        aria-label={`${entry.title} löschen`}
                        title="Löschen"
                        className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-stone-300 bg-white text-stone-700 transition-colors hover:border-stone-500 hover:bg-stone-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-stone-700 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>
    </section>
  )
}
