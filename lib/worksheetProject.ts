export const WORKSHEET_PROJECT_VERSION = 1
export const MAX_PROJECT_BYTES = 4 * 1024 * 1024
export const isWorksheetId = (id: unknown): id is string => typeof id === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)
type Encoded = null | boolean | number | string | { kind: 'undefined' } | { kind: 'array'; values: Encoded[] } | { kind: 'object'; entries: [string, Encoded][] } | { kind: 'map'; entries: [Encoded, Encoded][] }
export type WorksheetProject = { schemaVersion: 1; id: string; title: string; updatedAt: string; sources: Record<string, Encoded> }
const allowedSources = ['document', 'preview-options', 'graphic-styles', 'library-illustrations']
const fail = (message: string): never => { throw new Error(message) }
const record = (value: unknown): value is Record<string, unknown> => !!value && typeof value === 'object' && !Array.isArray(value) && !(value instanceof Map)
const safeKey = (key: unknown): key is string => typeof key === 'string' && !['__proto__', 'constructor', 'prototype'].includes(key)
function encode(value: unknown, depth = 0): Encoded {
  if (depth > 80) return fail('Das Arbeitsblatt ist zu tief verschachtelt.')
  if (value === undefined) return { kind: 'undefined' }
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (Array.isArray(value)) return { kind: 'array', values: value.map(item => encode(item, depth + 1)) }
  if (value instanceof Map) return { kind: 'map', entries: Array.from(value, ([key, item]) => [encode(key, depth + 1), encode(item, depth + 1)]) }
  if (record(value) && Object.getPrototypeOf(value) === Object.prototype) return { kind: 'object', entries: Object.entries(value).map(([key, item]) => {
    if (!safeKey(key)) return fail('Ungültiger Datenname im Arbeitsblatt.')
    return [key, encode(item, depth + 1)]
  }) }
  return fail('Das Arbeitsblatt enthält nicht speicherbare Daten.')
}
function decode(value: unknown, depth = 0): unknown {
  if (depth > 80) return fail('Das Arbeitsblatt ist zu tief verschachtelt.')
  if (value === null || typeof value === 'string' || typeof value === 'boolean') return value
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (!record(value)) return fail('Ungültige Arbeitsblattdaten.')
  if (value.kind === 'undefined') return undefined
  if (value.kind === 'array' && Array.isArray(value.values)) return value.values.map(item => decode(item, depth + 1))
  if ((value.kind === 'map' || value.kind === 'object') && Array.isArray(value.entries)) {
    const entries = value.entries.map(entry => {
      if (!Array.isArray(entry) || entry.length !== 2) return fail('Ungültige Arbeitsblattdaten.')
      if (value.kind === 'object' && !safeKey(entry[0])) return fail('Ungültiger Datenname im Arbeitsblatt.')
      return [value.kind === 'object' ? entry[0] : decode(entry[0], depth + 1), decode(entry[1], depth + 1)] as [string, unknown]
    })
    if (value.kind === 'map') return new Map(entries)
    if (new Set(entries.map(([key]) => key)).size !== entries.length) return fail('Doppelte Datennamen im Arbeitsblatt.')
    return Object.fromEntries(entries)
  }
  return fail('Ungültige Arbeitsblattdaten.')
}
function validateDocument(value: unknown) {
  if (!record(value) || !record(value.formValues) || Object.values(value.formValues).some(v => typeof v !== 'string') || !record(value.taskCounts) || Object.values(value.taskCounts).some(v => typeof v !== 'number' || !Number.isInteger(v) || v < 0)) return fail('Ungültige Arbeitsblatteinstellungen.')
  if (!Array.isArray(value.documentPageIds) || !value.documentPageIds.length || value.documentPageIds.length > 200 || value.documentPageIds.some(id => typeof id !== 'string') || new Set(value.documentPageIds).size !== value.documentPageIds.length || !value.documentPageIds.includes(value.activeDocumentPage)) return fail('Ungültige Seite im Arbeitsblatt.')
  const cacheValid = (cache: unknown) => record(cache) && typeof cache.context === 'string' && cache.tasks instanceof Map
  if (!(value.mixedCache instanceof Map) || !(value.basicHistory instanceof Map) || !cacheValid(value.cache) || !record(value.drafts)) return fail('Ungültiger Arbeitsblatt-Cache.')
  if (!Array.isArray(value.savedMathTopics) || typeof value.hasGenerated !== 'boolean' || !Number.isInteger(value.worksheetVersion) || !Number.isInteger(value.nextPage) || Number(value.nextPage) < 1 || (value.lastGeneratedChips !== null && (!Array.isArray(value.lastGeneratedChips) || value.lastGeneratedChips.some(v => typeof v !== 'string')))) return fail('Ungültige Dokumenteinstellungen.')
  if (!record(value.identityFields) || ['name', 'klasse', 'datum'].some(key => { const field = (value.identityFields as Record<string, unknown>)[key]; return !record(field) || typeof field.visible !== 'boolean' || typeof field.text !== 'string' || field.text.length > 80 })) return fail('Ungültige Kopffelder.')
  const validateRaw = (raw: unknown) => {
    if (typeof raw !== 'string') return fail('Ungültiger Arbeitsblattinhalt.')
    if (!raw) return
    let parsed: unknown
    try { parsed = JSON.parse(raw) } catch { return fail('Dieses Arbeitsblattformat kann nicht gespeichert werden.') }
    if (!record(parsed) || !Array.isArray(parsed.tasks) || parsed.tasks.some(task => !record(task) || !Array.isArray(task.items))) return fail('Ungültige Aufgaben im Arbeitsblatt.')
  }
  validateRaw(value.output)
  for (const draft of Object.values(value.drafts)) {
    if (!record(draft) || !record(draft.form) || !record(draft.counts) || !Array.isArray(draft.topics) || !(draft.mixedCache instanceof Map) || !cacheValid(draft.cache)) return fail('Ungültige gespeicherte Seite.')
    validateRaw(draft.raw)
  }
}
export function validateWorksheetProject(value: unknown): WorksheetProject {
  if (!record(value) || value.schemaVersion !== WORKSHEET_PROJECT_VERSION) return fail('Unbekannte Arbeitsblatt-Version. Bitte diese Datei nicht überschreiben.')
  if (!isWorksheetId(value.id)) return fail('Ungültige Arbeitsblatt-Kennung.')
  if (typeof value.title !== 'string' || !value.title.trim() || value.title.length > 160 || typeof value.updatedAt !== 'string' || !Number.isFinite(Date.parse(value.updatedAt))) return fail('Ungültiger Titel oder Zeitstempel.')
  if (!record(value.sources) || !Object.hasOwn(value.sources, 'document') || Object.keys(value.sources).some(key => !allowedSources.includes(key))) return fail('Unbekannter Arbeitsblatt-Datenbereich.')
  if (new TextEncoder().encode(JSON.stringify(value)).byteLength > MAX_PROJECT_BYTES) return fail('Das Arbeitsblatt ist zu groß zum Speichern.')
  const sources = new Map(Object.entries(value.sources).map(([key, data]) => [key, decode(data)]))
  validateDocument(sources.get('document'))
  const preview = sources.get('preview-options')
  if (preview !== undefined && (!record(preview) || !['standard', 'andika', 'nunito', 'lexend', 'atkinson'].includes(String(preview.worksheetFont)) || !['color', 'bw'].includes(String(preview.colorMode)) || typeof preview.printBoth !== 'boolean' || !record(preview.workGridState))) return fail('Ungültige Vorschauoptionen.')
  const graphics = sources.get('graphic-styles')
  if (graphics !== undefined && (!record(graphics) || typeof graphics.style !== 'string' || !record(graphics.typeStyles) || !record(graphics.overrides))) return fail('Ungültige Objektstile.')
  const library = sources.get('library-illustrations')
  if (library !== undefined && (!record(library) || !Number.isInteger(library.sequence) || !Array.isArray(library.items) || library.items.some(item => !record(item) || !['id', 'assetId', 'page'].every(key => typeof item[key] === 'string') || !['x', 'y', 'size'].every(key => typeof item[key] === 'number' && Number.isFinite(item[key])) || ['width', 'height', 'rotation'].some(key => item[key] !== undefined && (typeof item[key] !== 'number' || !Number.isFinite(item[key])))))) return fail('Ungültige Illustrationsdaten.')
  return value as WorksheetProject
}
export function createWorksheetProject(snapshot: Map<string, unknown>, id: string, title: string): WorksheetProject {
  const sources = Object.fromEntries(Array.from(snapshot).filter(([key]) => allowedSources.includes(key)).map(([key, value]) => [key, encode(value)]))
  return validateWorksheetProject({ schemaVersion: WORKSHEET_PROJECT_VERSION, id, title: title.trim(), updatedAt: new Date().toISOString(), sources })
}
export function decodeWorksheetProject(project: unknown): Map<string, unknown> {
  const validated = validateWorksheetProject(project)
  return new Map(Object.entries(validated.sources).map(([key, value]) => [key, decode(value)]))
}
