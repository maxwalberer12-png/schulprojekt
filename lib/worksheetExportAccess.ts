import { getSiteAuthClient } from '@/lib/site/browserAuth'

/** Verify against Auth, never against the development shell or cached user UI. */
export async function canExportWorksheet(): Promise<boolean> {
  try {
    const client = getSiteAuthClient()
    if (!client) return false
    const { data, error } = await client.auth.getUser()
    return !error && Boolean(data.user)
  } catch { return false }
}

export const WORKSHEET_EXPORT_LOGIN_EVENT = 'worksheet-export-login-required'

export async function requireWorksheetExportLogin(): Promise<boolean> {
  const allowed = await canExportWorksheet()
  document.documentElement.dataset.worksheetExportAllowed = String(allowed)
  if (allowed) return true
  window.dispatchEvent(new Event(WORKSHEET_EXPORT_LOGIN_EVENT))
  return false
}
