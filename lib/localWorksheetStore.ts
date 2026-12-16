import {
  createWorksheetProject,
  decodeWorksheetProject,
  isWorksheetId,
  validateWorksheetProject,
  type WorksheetProject,
} from './worksheetProject'

export const LOCAL_WORKSHEET_DB_NAME = 'schulassistent-worksheets'
export const LOCAL_WORKSHEET_DB_VERSION = 1
export const LOCAL_WORKSHEET_PROJECTS_STORE = 'projects'
export const LOCAL_WORKSHEET_META_STORE = 'meta'
export const LOCAL_WORKSHEET_AUTOSAVE_KEY = 'autosave'
export const LOCAL_WORKSHEET_SYNC_CHANNEL = 'schulassistent-worksheets-sync'

export type LocalWorksheetSummary = {
  id: string
  title: string
  subject: string
  grade: string
  topic: string
  pageCount: number
  updatedAt: string
  unreadable?: boolean
  errorMessage?: string
}

export type LocalAutosaveEntry = {
  project: WorksheetProject
  linkedId: string | null
  updatedAt: string
}

type StoredAutosaveRow = {
  key: typeof LOCAL_WORKSHEET_AUTOSAVE_KEY
  project: WorksheetProject
  linkedId: string | null
  updatedAt: string
}

export type LocalWorksheetStore = {
  isAvailable: () => boolean
  listProjects: () => Promise<LocalWorksheetSummary[]>
  loadProject: (id: string) => Promise<WorksheetProject | null>
  saveProject: (project: WorksheetProject) => Promise<LocalWorksheetSummary>
  renameProject: (id: string, title: string) => Promise<LocalWorksheetSummary>
  duplicateProject: (id: string) => Promise<LocalWorksheetSummary>
  deleteProject: (id: string) => Promise<void>
  saveAutosave: (project: WorksheetProject, linkedId: string | null) => Promise<void>
  loadAutosave: () => Promise<LocalAutosaveEntry | null>
  clearAutosave: () => Promise<void>
  requestPersistence: () => Promise<boolean>
}

export class LocalWorksheetStorageError extends Error {
  readonly code: string
  constructor(message: string, code = 'STORAGE_ERROR') {
    super(message)
    this.name = 'LocalWorksheetStorageError'
    this.code = code
  }
}

const isPlainRecord = (value: unknown): value is Record<string, unknown> =>
  Boolean(value) && typeof value === 'object' && !Array.isArray(value)

export function generateWorksheetId(): string {
  if (typeof globalThis.crypto?.randomUUID === 'function') {
    return globalThis.crypto.randomUUID()
  }
  const bytes = new Uint8Array(16)
  if (typeof globalThis.crypto?.getRandomValues === 'function') {
    globalThis.crypto.getRandomValues(bytes)
  } else {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256)
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40
  bytes[8] = (bytes[8] & 0x3f) | 0x80
  const hex = Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`
}

export function normalizeWorksheetTitle(title: string, fallback = 'Arbeitsblatt'): string {
  const cleaned = title.replace(/\s+/g, ' ').trim()
  const base = cleaned || fallback
  return base.slice(0, 160).trim() || fallback
}

export function deriveWorksheetTitle(snapshot: Map<string, unknown>): string {
  const doc = snapshot.get('document')
  if (!isPlainRecord(doc)) return 'Arbeitsblatt'
  if (typeof doc.documentTitle === 'string' && doc.documentTitle.trim()) {
    return normalizeWorksheetTitle(doc.documentTitle)
  }
  if (typeof doc.output === 'string' && doc.output.trim()) {
    try {
      const parsed = JSON.parse(doc.output)
      if (isPlainRecord(parsed) && typeof parsed.titel === 'string' && parsed.titel.trim()) {
        return normalizeWorksheetTitle(parsed.titel)
      }
    } catch {
      // Fall through to form values when output is not JSON.
    }
  }
  if (isPlainRecord(doc.formValues)) {
    const thema = typeof doc.formValues.thema === 'string' ? doc.formValues.thema.trim() : ''
    const klasse = typeof doc.formValues.klasse === 'string' ? doc.formValues.klasse.trim() : ''
    const fach = typeof doc.formValues.fach === 'string' ? doc.formValues.fach.trim() : ''
    if (thema && klasse) return normalizeWorksheetTitle(`${thema} (${klasse})`)
    if (thema) return normalizeWorksheetTitle(thema)
    if (fach && klasse) return normalizeWorksheetTitle(`${fach} – ${klasse}`)
    if (fach) return normalizeWorksheetTitle(fach)
  }
  return 'Arbeitsblatt'
}

export function hasSaveableWorksheetContent(snapshot: Map<string, unknown>): boolean {
  const doc = snapshot.get('document')
  if (!isPlainRecord(doc)) return false
  if (doc.hasGenerated !== true) return false
  if (typeof doc.output === 'string' && doc.output.trim().length > 0) return true
  if (isPlainRecord(doc.drafts)) {
    return Object.values(doc.drafts).some(
      draft => isPlainRecord(draft) && typeof draft.raw === 'string' && draft.raw.trim().length > 0
    )
  }
  return false
}

export function extractWorksheetSummary(project: WorksheetProject): LocalWorksheetSummary {
  const sources = decodeWorksheetProject(project)
  const doc = sources.get('document')
  let subject = ''
  let grade = ''
  let topic = ''
  let pageCount = 1
  if (isPlainRecord(doc)) {
    if (isPlainRecord(doc.formValues)) {
      subject = typeof doc.formValues.fach === 'string' ? doc.formValues.fach : ''
      grade = typeof doc.formValues.klasse === 'string' ? doc.formValues.klasse : ''
      topic = typeof doc.formValues.thema === 'string' ? doc.formValues.thema : ''
    }
    if (Array.isArray(doc.documentPageIds) && doc.documentPageIds.length > 0) {
      pageCount = doc.documentPageIds.length
    }
  }
  return {
    id: project.id,
    title: project.title,
    subject,
    grade,
    topic,
    pageCount,
    updatedAt: project.updatedAt,
  }
}

export function buildProjectFromSnapshot(
  snapshot: Map<string, unknown>,
  id: string,
  title?: string
): WorksheetProject {
  const safeId = isWorksheetId(id) ? id : generateWorksheetId()
  const safeTitle = normalizeWorksheetTitle(title ?? deriveWorksheetTitle(snapshot))
  return createWorksheetProject(snapshot, safeId, safeTitle)
}

export function formatLocalStorageError(err: unknown): string {
  if (err instanceof LocalWorksheetStorageError) return err.message
  const name = err && typeof err === 'object' && 'name' in err ? String((err as { name: unknown }).name) : ''
  const message = err instanceof Error ? err.message : ''
  if (name === 'QuotaExceededError') {
    return 'Der Browser-Speicher ist voll. Bitte lösche ältere lokale Arbeitsblätter und versuche es erneut.'
  }
  if (name === 'SecurityError' || name === 'InvalidStateError') {
    return 'Der Browser-Speicher ist in diesem Fenster blockiert (z. B. privater Modus). Du kannst weiterarbeiten, Änderungen werden aber nicht lokal gesichert.'
  }
  if (name === 'VersionError') {
    return 'Eine neuere Version des lokalen Speichers wurde erkannt. Bitte lade die Seite neu.'
  }
  if (message) return message
  return 'Lokales Speichern ist fehlgeschlagen. Dein aktuelles Blatt bleibt im Editor geöffnet.'
}

function notifyOtherTabs(reason: string) {
  if (typeof globalThis.BroadcastChannel !== 'function') return
  try {
    const channel = new globalThis.BroadcastChannel(LOCAL_WORKSHEET_SYNC_CHANNEL)
    channel.postMessage({ type: 'worksheets-changed', reason, at: Date.now() })
    channel.close()
  } catch {
    // Ignore broadcast restrictions in sandboxed/private contexts.
  }
}

function mapDomError(err: unknown): LocalWorksheetStorageError {
  if (err instanceof LocalWorksheetStorageError) return err
  const name = err && typeof err === 'object' && 'name' in err ? String((err as { name: unknown }).name) : 'STORAGE_ERROR'
  return new LocalWorksheetStorageError(formatLocalStorageError(err), name)
}

export function createLocalWorksheetStore(
  idbFactory: IDBFactory | null | undefined = typeof globalThis.indexedDB !== 'undefined' ? globalThis.indexedDB : null
): LocalWorksheetStore {
  const isAvailable = () => Boolean(idbFactory && typeof idbFactory.open === 'function')

  const openDb = (): Promise<IDBDatabase> => {
    if (!idbFactory || typeof idbFactory.open !== 'function') {
      return Promise.reject(
        new LocalWorksheetStorageError(
          'Dieser Browser stellt keinen lokalen IndexedDB-Speicher bereit. Du kannst normal weiterarbeiten.',
          'UNAVAILABLE'
        )
      )
    }
    return new Promise((resolve, reject) => {
      let req: IDBOpenDBRequest
      try {
        req = idbFactory.open(LOCAL_WORKSHEET_DB_NAME, LOCAL_WORKSHEET_DB_VERSION)
      } catch (err) {
        reject(mapDomError(err))
        return
      }
      req.onupgradeneeded = () => {
        const db = req.result
        if (!db.objectStoreNames.contains(LOCAL_WORKSHEET_PROJECTS_STORE)) {
          const store = db.createObjectStore(LOCAL_WORKSHEET_PROJECTS_STORE, { keyPath: 'id' })
          store.createIndex('updatedAt', 'updatedAt', { unique: false })
        }
        if (!db.objectStoreNames.contains(LOCAL_WORKSHEET_META_STORE)) {
          db.createObjectStore(LOCAL_WORKSHEET_META_STORE, { keyPath: 'key' })
        }
      }
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(mapDomError(req.error))
      req.onblocked = () =>
        reject(
          new LocalWorksheetStorageError(
            'Der lokale Speicher wird gerade von einem anderen Tab blockiert. Bitte schließe ältere Tabs und versuche es erneut.',
            'BLOCKED'
          )
        )
    })
  }

  async function withTransaction<T>(
    storeNames: string[],
    mode: IDBTransactionMode,
    work: (tx: IDBTransaction) => Promise<T> | T
  ): Promise<T> {
    const db = await openDb()
    try {
      return await new Promise<T>((resolve, reject) => {
        let tx: IDBTransaction
        try {
          tx = db.transaction(storeNames, mode)
        } catch (err) {
          reject(mapDomError(err))
          return
        }
        let settled = false
        let resultValue: T
        let workCompleted = false
        let txCompleted = false

        const fail = (err: unknown) => {
          if (settled) return
          settled = true
          reject(mapDomError(err))
        }

        const maybeResolve = () => {
          if (settled || !txCompleted || !workCompleted) return
          settled = true
          resolve(resultValue)
        }

        // Wait for transaction completion, never solely request.onsuccess.
        tx.oncomplete = () => {
          txCompleted = true
          maybeResolve()
        }
        tx.onerror = () => fail(tx.error)
        tx.onabort = () => fail(tx.error ?? new LocalWorksheetStorageError('Speichervorgang wurde abgebrochen.', 'ABORTED'))

        // Invoke work synchronously so the first IDB request runs while the transaction is active.
        let workPromise: Promise<T>
        try {
          workPromise = Promise.resolve(work(tx))
        } catch (err) {
          try {
            tx.abort()
          } catch {
            // Transaction may already be finished/aborted.
          }
          fail(err)
          return
        }

        workPromise.then(
          value => {
            resultValue = value
            workCompleted = true
            maybeResolve()
          },
          err => {
            try {
              tx.abort()
            } catch {
              // Transaction may already be finished/aborted.
            }
            fail(err)
          }
        )
      })
    } finally {
      db.close()
    }
  }

  function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result)
      request.onerror = () => reject(mapDomError(request.error))
    })
  }

  async function listProjects(): Promise<LocalWorksheetSummary[]> {
    const rows = await withTransaction([LOCAL_WORKSHEET_PROJECTS_STORE], 'readonly', tx =>
      requestToPromise<unknown[]>(tx.objectStore(LOCAL_WORKSHEET_PROJECTS_STORE).getAll())
    )
    const summaries: LocalWorksheetSummary[] = []
    for (const row of rows) {
      try {
        const validated = validateWorksheetProject(row)
        summaries.push(extractWorksheetSummary(validated))
      } catch (err) {
        const raw = isPlainRecord(row) ? row : {}
        const fallbackId = typeof raw.id === 'string' && raw.id ? raw.id : 'unbekannt'
        const fallbackTitle = typeof raw.title === 'string' && raw.title.trim() ? raw.title.trim() : 'Unlesbares Arbeitsblatt'
        const fallbackDate = typeof raw.updatedAt === 'string' && Number.isFinite(Date.parse(raw.updatedAt))
          ? raw.updatedAt
          : new Date(0).toISOString()
        summaries.push({
          id: fallbackId,
          title: fallbackTitle,
          subject: '',
          grade: '',
          topic: '',
          pageCount: 0,
          updatedAt: fallbackDate,
          unreadable: true,
          errorMessage: formatLocalStorageError(err),
        })
      }
    }
    return summaries.sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
  }

  async function loadProject(id: string): Promise<WorksheetProject | null> {
    if (!isWorksheetId(id)) {
      throw new LocalWorksheetStorageError('Ungültige Arbeitsblatt-Kennung.', 'INVALID_ID')
    }
    const row = await withTransaction([LOCAL_WORKSHEET_PROJECTS_STORE], 'readonly', tx =>
      requestToPromise<unknown>(tx.objectStore(LOCAL_WORKSHEET_PROJECTS_STORE).get(id))
    )
    if (row === undefined || row === null) return null
    return validateWorksheetProject(row)
  }

  async function saveProject(project: WorksheetProject): Promise<LocalWorksheetSummary> {
    const validated = validateWorksheetProject(project)
    const summary = extractWorksheetSummary(validated)
    await withTransaction([LOCAL_WORKSHEET_PROJECTS_STORE], 'readwrite', tx =>
      requestToPromise(tx.objectStore(LOCAL_WORKSHEET_PROJECTS_STORE).put(validated))
    )
    notifyOtherTabs('save')
    return summary
  }

  async function renameProject(id: string, nextTitle: string): Promise<LocalWorksheetSummary> {
    if (!isWorksheetId(id)) {
      throw new LocalWorksheetStorageError('Ungültige Arbeitsblatt-Kennung.', 'INVALID_ID')
    }
    const trimmed = nextTitle.replace(/\s+/g, ' ').trim()
    if (!trimmed) {
      throw new LocalWorksheetStorageError('Bitte gib einen Titel für das Arbeitsblatt ein.', 'INVALID_TITLE')
    }
    const safeTitle = trimmed.slice(0, 160)
    const summary = await withTransaction([LOCAL_WORKSHEET_PROJECTS_STORE], 'readwrite', async tx => {
      const store = tx.objectStore(LOCAL_WORKSHEET_PROJECTS_STORE)
      const existing = await requestToPromise<unknown>(store.get(id))
      if (!existing) {
        throw new LocalWorksheetStorageError('Das Arbeitsblatt wurde im Browser-Speicher nicht mehr gefunden.', 'NOT_FOUND')
      }
      const validated = validateWorksheetProject(existing)
      const updated = validateWorksheetProject({
        ...validated,
        title: safeTitle,
        updatedAt: new Date().toISOString(),
      })
      await requestToPromise(store.put(updated))
      return extractWorksheetSummary(updated)
    })
    notifyOtherTabs('rename')
    return summary
  }

  async function duplicateProject(id: string): Promise<LocalWorksheetSummary> {
    if (!isWorksheetId(id)) {
      throw new LocalWorksheetStorageError('Ungültige Arbeitsblatt-Kennung.', 'INVALID_ID')
    }
    const summary = await withTransaction([LOCAL_WORKSHEET_PROJECTS_STORE], 'readwrite', async tx => {
      const store = tx.objectStore(LOCAL_WORKSHEET_PROJECTS_STORE)
      const existing = await requestToPromise<unknown>(store.get(id))
      if (!existing) {
        throw new LocalWorksheetStorageError('Das Arbeitsblatt wurde im Browser-Speicher nicht mehr gefunden.', 'NOT_FOUND')
      }
      const validated = validateWorksheetProject(existing)
      const suffix = ' (Kopie)'
      const maxBase = 160 - suffix.length
      const copyTitle = `${validated.title.slice(0, maxBase).trim()}${suffix}`
      const duplicated = validateWorksheetProject({
        ...validated,
        id: generateWorksheetId(),
        title: copyTitle,
        updatedAt: new Date(Math.max(Date.now(), Date.parse(validated.updatedAt) + 1)).toISOString(),
      })
      await requestToPromise(store.put(duplicated))
      return extractWorksheetSummary(duplicated)
    })
    notifyOtherTabs('duplicate')
    return summary
  }

  async function deleteProject(id: string): Promise<void> {
    if (!id) return
    await withTransaction([LOCAL_WORKSHEET_PROJECTS_STORE, LOCAL_WORKSHEET_META_STORE], 'readwrite', async tx => {
      const projectsStore = tx.objectStore(LOCAL_WORKSHEET_PROJECTS_STORE)
      const metaStore = tx.objectStore(LOCAL_WORKSHEET_META_STORE)
      await requestToPromise(projectsStore.delete(id))
      const autosave = await requestToPromise<unknown>(metaStore.get(LOCAL_WORKSHEET_AUTOSAVE_KEY))
      if (isPlainRecord(autosave) && autosave.linkedId === id) {
        await requestToPromise(metaStore.put({ ...autosave, linkedId: null }))
      }
    })
    notifyOtherTabs('delete')
  }

  async function saveAutosave(project: WorksheetProject, linkedId: string | null): Promise<void> {
    const validated = validateWorksheetProject(project)
    const row: StoredAutosaveRow = {
      key: LOCAL_WORKSHEET_AUTOSAVE_KEY,
      project: validated,
      linkedId: linkedId && isWorksheetId(linkedId) ? linkedId : null,
      updatedAt: validated.updatedAt,
    }
    await withTransaction([LOCAL_WORKSHEET_META_STORE], 'readwrite', tx =>
      requestToPromise(tx.objectStore(LOCAL_WORKSHEET_META_STORE).put(row))
    )
    notifyOtherTabs('autosave')
  }

  async function loadAutosave(): Promise<LocalAutosaveEntry | null> {
    const row = await withTransaction([LOCAL_WORKSHEET_META_STORE], 'readonly', tx =>
      requestToPromise<unknown>(tx.objectStore(LOCAL_WORKSHEET_META_STORE).get(LOCAL_WORKSHEET_AUTOSAVE_KEY))
    )
    if (!row || !isPlainRecord(row) || !row.project) return null
    const validated = validateWorksheetProject(row.project)
    const linkedId = typeof row.linkedId === 'string' && isWorksheetId(row.linkedId) ? row.linkedId : null
    return {
      project: validated,
      linkedId,
      updatedAt: typeof row.updatedAt === 'string' ? row.updatedAt : validated.updatedAt,
    }
  }

  async function clearAutosave(): Promise<void> {
    await withTransaction([LOCAL_WORKSHEET_META_STORE], 'readwrite', tx =>
      requestToPromise(tx.objectStore(LOCAL_WORKSHEET_META_STORE).delete(LOCAL_WORKSHEET_AUTOSAVE_KEY))
    )
    notifyOtherTabs('clear-autosave')
  }

  async function requestPersistence(): Promise<boolean> {
    try {
      const storage = typeof navigator !== 'undefined' ? navigator.storage : undefined
      if (!storage || typeof storage.persist !== 'function') return false
      return await storage.persist()
    } catch {
      return false
    }
  }

  return {
    isAvailable,
    listProjects,
    loadProject,
    saveProject,
    renameProject,
    duplicateProject,
    deleteProject,
    saveAutosave,
    loadAutosave,
    clearAutosave,
    requestPersistence,
  }
}

export const defaultLocalWorksheetStore = createLocalWorksheetStore()
