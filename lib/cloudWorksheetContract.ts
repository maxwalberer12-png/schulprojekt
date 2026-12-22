import {
  MAX_PROJECT_BYTES,
  isWorksheetId,
  validateWorksheetProject,
  type WorksheetProject,
} from './worksheetProject'
import { extractWorksheetSummary, normalizeWorksheetTitle } from './localWorksheetStore'

export const WORKSHEETS_TABLE = 'worksheets'
export const MAX_FOLDER_LENGTH = 80
export const MAX_LIST_LIMIT = 200

export type CloudWorksheetErrorCode =
  | 'UNAUTHENTICATED'
  | 'CONFLICT'
  | 'NOT_FOUND'
  | 'VALIDATION_ERROR'
  | 'PAYLOAD_TOO_LARGE'
  | 'SCHEMA_NOT_READY'
  | 'CONFIG_MISSING'
  | 'STORAGE_ERROR'

export type CloudWorksheetSummary = {
  id: string
  title: string
  subject: string
  grade: string
  topic: string
  folder: string
  pageCount: number
  schemaVersion: number
  revision: number
  createdAt: string
  updatedAt: string
}

export type CloudWorksheetRecord = CloudWorksheetSummary & {
  document: WorksheetProject
}

export type CloudWorksheetRow = {
  id: string
  owner_id?: string
  title: string
  subject: string
  grade: string
  topic: string
  folder: string
  page_count: number
  schema_version: number
  document?: unknown
  revision: number
  created_at: string
  updated_at: string
}

export class CloudWorksheetError extends Error {
  readonly code: CloudWorksheetErrorCode
  readonly status: number
  readonly serverRevision?: number

  constructor(
    message: string,
    code: CloudWorksheetErrorCode = 'STORAGE_ERROR',
    status = 500,
    serverRevision?: number
  ) {
    super(message)
    this.name = 'CloudWorksheetError'
    this.code = code
    this.status = status
    this.serverRevision = serverRevision
  }
}

export function normalizeFolderName(value: unknown): string {
  if (typeof value !== 'string') return ''
  return value.replace(/\s+/g, ' ').trim().slice(0, MAX_FOLDER_LENGTH).trim()
}

export function normalizeRevision(value: unknown): number | null {
  if (typeof value !== 'number' || !Number.isInteger(value) || value < 1) return null
  return value
}

export function validateCloudProjectInput(input: unknown): WorksheetProject {
  let encodedBytes = 0
  try {
    encodedBytes = new TextEncoder().encode(JSON.stringify(input)).byteLength
  } catch {
    throw new CloudWorksheetError(
      'Das Arbeitsblatt enthält nicht serialisierbare Daten.',
      'VALIDATION_ERROR',
      400
    )
  }
  if (encodedBytes > MAX_PROJECT_BYTES) {
    throw new CloudWorksheetError(
      'Das Arbeitsblatt ist zu groß für die Cloud-Speicherung (maximal 4 MB).',
      'PAYLOAD_TOO_LARGE',
      413
    )
  }
  try {
    return validateWorksheetProject(input)
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Ungültige Arbeitsblattdaten.'
    throw new CloudWorksheetError(message, 'VALIDATION_ERROR', 400)
  }
}

export function buildCloudInsertRow(
  ownerId: string,
  projectInput: unknown,
  folderInput?: unknown
): Omit<CloudWorksheetRow, 'created_at' | 'updated_at'> {
  if (!ownerId || typeof ownerId !== 'string') {
    throw new CloudWorksheetError('Anmeldung erforderlich.', 'UNAUTHENTICATED', 401)
  }
  const project = validateCloudProjectInput(projectInput)
  const summary = extractWorksheetSummary(project)
  const folder = normalizeFolderName(folderInput)

  return {
    id: project.id,
    owner_id: ownerId,
    title: normalizeWorksheetTitle(project.title),
    subject: summary.subject.slice(0, 80),
    grade: summary.grade.slice(0, 40),
    topic: summary.topic.slice(0, 160),
    folder,
    page_count: Math.min(200, Math.max(1, summary.pageCount || 1)),
    schema_version: project.schemaVersion,
    document: project,
    revision: 1,
  }
}

export function buildCloudDocumentUpdate(
  id: string,
  projectInput: unknown,
  expectedRevision: number,
  folderInput?: unknown
): {
  patch: Partial<CloudWorksheetRow>
  expectedRevision: number
} {
  if (!isWorksheetId(id)) {
    throw new CloudWorksheetError('Ungültige Arbeitsblatt-Kennung.', 'VALIDATION_ERROR', 400)
  }
  const rev = normalizeRevision(expectedRevision)
  if (rev === null) {
    throw new CloudWorksheetError(
      'Für das Aktualisieren wird eine gültige Revisionsnummer benötigt.',
      'VALIDATION_ERROR',
      400
    )
  }
  const project = validateCloudProjectInput(projectInput)
  if (project.id !== id) {
    throw new CloudWorksheetError(
      'Die Arbeitsblatt-Kennung im Dokument stimmt nicht mit der Ziel-ID überein.',
      'VALIDATION_ERROR',
      400
    )
  }
  const summary = extractWorksheetSummary(project)
  const patch: Partial<CloudWorksheetRow> = {
    title: normalizeWorksheetTitle(project.title),
    subject: summary.subject.slice(0, 80),
    grade: summary.grade.slice(0, 40),
    topic: summary.topic.slice(0, 160),
    page_count: Math.min(200, Math.max(1, summary.pageCount || 1)),
    schema_version: project.schemaVersion,
    document: project,
    revision: rev + 1,
    updated_at: new Date().toISOString(),
  }
  if (folderInput !== undefined) {
    patch.folder = normalizeFolderName(folderInput)
  }
  return { patch, expectedRevision: rev }
}

export function buildCloudMetaUpdate(
  id: string,
  input: { title?: unknown; folder?: unknown },
  expectedRevision?: unknown
): {
  patch: Partial<CloudWorksheetRow>
  expectedRevision: number | null
} {
  if (!isWorksheetId(id)) {
    throw new CloudWorksheetError('Ungültige Arbeitsblatt-Kennung.', 'VALIDATION_ERROR', 400)
  }
  const patch: Partial<CloudWorksheetRow> = {
    updated_at: new Date().toISOString(),
  }
  let hasChanges = false
  if (input.title !== undefined) {
    if (typeof input.title !== 'string' || !input.title.trim()) {
      throw new CloudWorksheetError(
        'Bitte gib einen gültigen Titel für das Arbeitsblatt ein.',
        'VALIDATION_ERROR',
        400
      )
    }
    patch.title = normalizeWorksheetTitle(input.title)
    hasChanges = true
  }
  if (input.folder !== undefined) {
    patch.folder = normalizeFolderName(input.folder)
    hasChanges = true
  }
  if (!hasChanges) {
    throw new CloudWorksheetError('Keine Änderungen übermittelt.', 'VALIDATION_ERROR', 400)
  }
  const rev = expectedRevision !== undefined ? normalizeRevision(expectedRevision) : null
  if (expectedRevision !== undefined && rev === null) {
    throw new CloudWorksheetError('Ungültige Revisionsnummer.', 'VALIDATION_ERROR', 400)
  }
  if (rev !== null) {
    patch.revision = rev + 1
  }
  return { patch, expectedRevision: rev }
}

export function mapRowToSummary(row: CloudWorksheetRow): CloudWorksheetSummary {
  return {
    id: row.id,
    title: row.title,
    subject: row.subject ?? '',
    grade: row.grade ?? '',
    topic: row.topic ?? '',
    folder: row.folder ?? '',
    pageCount: Number.isInteger(row.page_count) && row.page_count > 0 ? row.page_count : 1,
    schemaVersion: Number.isInteger(row.schema_version) ? row.schema_version : 1,
    revision: Number.isInteger(row.revision) && row.revision > 0 ? row.revision : 1,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  }
}

export function mapRowToRecord(row: CloudWorksheetRow): CloudWorksheetRecord {
  const validated = validateCloudProjectInput(row.document)
  const summary = mapRowToSummary(row)
  return {
    ...summary,
    document: {
      ...validated,
      title: summary.title,
      updatedAt: summary.updatedAt,
    },
  }
}

export function isMissingWorksheetsTableError(error: unknown): boolean {
  if (!error || typeof error !== 'object') return false
  const rec = error as { code?: unknown; message?: unknown }
  const code = typeof rec.code === 'string' ? rec.code : ''
  const message = typeof rec.message === 'string' ? rec.message : ''
  return (
    code === '42P01' ||
    code === 'PGRST205' ||
    /relation ["']?public\.worksheets["']? does not exist/i.test(message) ||
    /could not find the table ['"]?public\.worksheets['"]?/i.test(message)
  )
}

export function mapSupabaseDbError(error: unknown): CloudWorksheetError {
  if (error instanceof CloudWorksheetError) return error
  if (isMissingWorksheetsTableError(error)) {
    return new CloudWorksheetError(
      'Die Cloud-Tabelle „worksheets“ ist in Supabase noch nicht eingerichtet. Bitte führe die Migration supabase/migrations/20261222_worksheets_archive.sql aus.',
      'SCHEMA_NOT_READY',
      503
    )
  }
  const rec = error && typeof error === 'object' ? (error as { code?: unknown }) : null
  const code = typeof rec?.code === 'string' ? rec.code : ''
  if (code === '23505') {
    return new CloudWorksheetError(
      'Ein Arbeitsblatt mit dieser Kennung existiert bereits im Konto.',
      'CONFLICT',
      409
    )
  }
  if (code === '42501') {
    return new CloudWorksheetError(
      'Kein Zugriff auf dieses Arbeitsblatt.',
      'UNAUTHENTICATED',
      403
    )
  }
  return new CloudWorksheetError(
    'Das Arbeitsblatt konnte gerade nicht im Konto gespeichert oder geladen werden.',
    'STORAGE_ERROR',
    500
  )
}
