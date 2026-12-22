import type { WorksheetProject } from './worksheetProject'
import { generateWorksheetId, normalizeWorksheetTitle } from './localWorksheetStore'
import {
  CloudWorksheetError,
  type CloudWorksheetErrorCode,
  type CloudWorksheetRecord,
  type CloudWorksheetSummary,
} from './cloudWorksheetContract'

export type CloudWorksheetListFilters = {
  subject?: string
  folder?: string
  q?: string
}

export type CloudWorksheetStore = {
  list: (filters?: CloudWorksheetListFilters) => Promise<CloudWorksheetSummary[]>
  load: (id: string) => Promise<CloudWorksheetRecord>
  create: (project: WorksheetProject, folder?: string) => Promise<CloudWorksheetSummary>
  update: (
    id: string,
    project: WorksheetProject,
    expectedRevision: number,
    folder?: string
  ) => Promise<CloudWorksheetSummary>
  updateMeta: (
    id: string,
    patch: { title?: string; folder?: string },
    expectedRevision?: number
  ) => Promise<CloudWorksheetSummary>
  duplicate: (id: string) => Promise<CloudWorksheetSummary>
  remove: (id: string) => Promise<void>
}

async function parseApiResponse<T>(response: Response): Promise<T> {
  let payload: Record<string, unknown> | null = null
  try {
    payload = (await response.json()) as Record<string, unknown>
  } catch {
    payload = null
  }
  if (!response.ok) {
    const message =
      typeof payload?.error === 'string' && payload.error.trim()
        ? payload.error
        : 'Die Cloud-Ablage konnte gerade nicht erreicht werden.'
    const code =
      typeof payload?.code === 'string'
        ? (payload.code as CloudWorksheetErrorCode)
        : response.status === 401
          ? 'UNAUTHENTICATED'
          : response.status === 409
            ? 'CONFLICT'
            : response.status === 404
              ? 'NOT_FOUND'
              : 'STORAGE_ERROR'
    const serverRevision =
      typeof payload?.serverRevision === 'number' ? payload.serverRevision : undefined
    throw new CloudWorksheetError(message, code, response.status, serverRevision)
  }
  return payload as T
}

export function createCloudWorksheetStore(
  fetchImpl: typeof fetch = (...args) => globalThis.fetch(...args)
): CloudWorksheetStore {
  const requestJson = async <T>(url: string, init?: RequestInit): Promise<T> => {
    let response: Response
    try {
      response = await fetchImpl(url, {
        credentials: 'same-origin',
        cache: 'no-store',
        ...init,
        headers: {
          ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
          ...(init?.headers ?? {}),
        },
      })
    } catch {
      throw new CloudWorksheetError(
        'Keine Verbindung zur Cloud-Ablage. Dein lokaler Stand bleibt auf diesem Gerät erhalten.',
        'STORAGE_ERROR',
        0
      )
    }
    return parseApiResponse<T>(response)
  }

  return {
    async list(filters) {
      const params = new URLSearchParams()
      if (filters?.subject?.trim()) params.set('subject', filters.subject.trim())
      if (filters?.folder?.trim()) params.set('folder', filters.folder.trim())
      if (filters?.q?.trim()) params.set('q', filters.q.trim())
      const qs = params.toString()
      const data = await requestJson<{ worksheets?: CloudWorksheetSummary[] }>(
        `/api/worksheets${qs ? `?${qs}` : ''}`
      )
      return Array.isArray(data.worksheets) ? data.worksheets : []
    },

    async load(id) {
      const data = await requestJson<{ worksheet: CloudWorksheetRecord }>(
        `/api/worksheets/${encodeURIComponent(id)}`
      )
      return data.worksheet
    },

    async create(project, folder) {
      const data = await requestJson<{ worksheet: CloudWorksheetSummary }>('/api/worksheets', {
        method: 'POST',
        body: JSON.stringify({ project, folder }),
      })
      return data.worksheet
    },

    async update(id, project, expectedRevision, folder) {
      const data = await requestJson<{ worksheet: CloudWorksheetSummary }>(
        `/api/worksheets/${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({ project, expectedRevision, folder }),
        }
      )
      return data.worksheet
    },

    async updateMeta(id, patch, expectedRevision) {
      const data = await requestJson<{ worksheet: CloudWorksheetSummary }>(
        `/api/worksheets/${encodeURIComponent(id)}`,
        {
          method: 'PATCH',
          body: JSON.stringify({
            ...(patch.title !== undefined ? { title: patch.title } : {}),
            ...(patch.folder !== undefined ? { folder: patch.folder } : {}),
            ...(expectedRevision !== undefined ? { expectedRevision } : {}),
          }),
        }
      )
      return data.worksheet
    },

    async duplicate(id) {
      const existing = await this.load(id)
      const copyId = generateWorksheetId()
      const copyTitle = normalizeWorksheetTitle(`${existing.title} (Kopie)`)
      const copyProject: WorksheetProject = {
        ...existing.document,
        id: copyId,
        title: copyTitle,
        updatedAt: new Date().toISOString(),
      }
      return this.create(copyProject, existing.folder)
    },

    async remove(id) {
      await requestJson<{ deleted: boolean }>(`/api/worksheets/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      })
    },
  }
}

export const defaultCloudWorksheetStore = createCloudWorksheetStore()
