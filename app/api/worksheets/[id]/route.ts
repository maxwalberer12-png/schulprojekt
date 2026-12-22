import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { isWorksheetId } from '@/lib/worksheetProject'
import {
  CloudWorksheetError,
  WORKSHEETS_TABLE,
  buildCloudDocumentUpdate,
  buildCloudMetaUpdate,
  mapRowToRecord,
  mapRowToSummary,
  mapSupabaseDbError,
  type CloudWorksheetRow,
} from '@/lib/cloudWorksheetContract'

export const dynamic = 'force-dynamic'

const SUMMARY_COLUMNS =
  'id, title, subject, grade, topic, folder, page_count, schema_version, revision, created_at, updated_at'
const RECORD_COLUMNS = `${SUMMARY_COLUMNS}, document`

function hasSupabaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  )
}

function errorResponse(err: unknown) {
  const mapped = mapSupabaseDbError(err)
  return NextResponse.json(
    {
      error: mapped.message,
      code: mapped.code,
      ...(mapped.serverRevision !== undefined ? { serverRevision: mapped.serverRevision } : {}),
    },
    { status: mapped.status }
  )
}

async function requireAuthenticatedUser() {
  if (!hasSupabaseConfig()) {
    throw new CloudWorksheetError(
      'Supabase ist in dieser Umgebung nicht konfiguriert.',
      'CONFIG_MISSING',
      503
    )
  }
  const supabase = createClient()
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser()

  if (error || !user) {
    throw new CloudWorksheetError(
      'Bitte melde dich an, um auf deine gespeicherten Arbeitsblätter zuzugreifen.',
      'UNAUTHENTICATED',
      401
    )
  }
  return { supabase, user }
}

export async function GET(
  _request: Request,
  context: { params: { id: string } }
) {
  try {
    const id = context.params?.id
    if (!isWorksheetId(id)) {
      throw new CloudWorksheetError('Ungültige Arbeitsblatt-Kennung.', 'VALIDATION_ERROR', 400)
    }
    const { supabase, user } = await requireAuthenticatedUser()

    const { data, error } = await supabase
      .from(WORKSHEETS_TABLE)
      .select(RECORD_COLUMNS)
      .eq('id', id)
      .eq('owner_id', user.id)
      .maybeSingle()

    if (error) return errorResponse(error)
    if (!data) {
      throw new CloudWorksheetError(
        'Das Arbeitsblatt wurde in deinem Konto nicht gefunden.',
        'NOT_FOUND',
        404
      )
    }

    return NextResponse.json(
      { worksheet: mapRowToRecord(data as CloudWorksheetRow) },
      { status: 200 }
    )
  } catch (err) {
    return errorResponse(err)
  }
}

export async function PATCH(
  request: Request,
  context: { params: { id: string } }
) {
  try {
    const id = context.params?.id
    if (!isWorksheetId(id)) {
      throw new CloudWorksheetError('Ungültige Arbeitsblatt-Kennung.', 'VALIDATION_ERROR', 400)
    }
    const { supabase, user } = await requireAuthenticatedUser()

    let body: unknown
    try {
      body = await request.json()
    } catch {
      throw new CloudWorksheetError('Ungültiger JSON-Request.', 'VALIDATION_ERROR', 400)
    }

    const payload =
      body && typeof body === 'object' && !Array.isArray(body)
        ? (body as {
            project?: unknown
            title?: unknown
            folder?: unknown
            expectedRevision?: unknown
          })
        : {}

    if (payload.project !== undefined) {
      const { patch, expectedRevision } = buildCloudDocumentUpdate(
        id,
        payload.project,
        payload.expectedRevision as number,
        payload.folder
      )

      const { data, error } = await supabase
        .from(WORKSHEETS_TABLE)
        .update(patch)
        .eq('id', id)
        .eq('owner_id', user.id)
        .eq('revision', expectedRevision)
        .select(SUMMARY_COLUMNS)
        .maybeSingle()

      if (error) return errorResponse(error)
      if (!data) {
        const { data: existing, error: lookupError } = await supabase
          .from(WORKSHEETS_TABLE)
          .select('id, revision')
          .eq('id', id)
          .eq('owner_id', user.id)
          .maybeSingle()

        if (lookupError) return errorResponse(lookupError)
        if (!existing) {
          throw new CloudWorksheetError(
            'Das Arbeitsblatt wurde in deinem Konto nicht mehr gefunden.',
            'NOT_FOUND',
            404
          )
        }
        throw new CloudWorksheetError(
          'Dieses Arbeitsblatt wurde zwischenzeitlich an anderer Stelle geändert. Bitte speichere deinen Stand als Kopie oder lade das Blatt neu.',
          'CONFLICT',
          409,
          typeof existing.revision === 'number' ? existing.revision : undefined
        )
      }

      return NextResponse.json(
        { worksheet: mapRowToSummary(data as CloudWorksheetRow) },
        { status: 200 }
      )
    }

    const { patch, expectedRevision } = buildCloudMetaUpdate(
      id,
      { title: payload.title, folder: payload.folder },
      payload.expectedRevision
    )

    let query = supabase
      .from(WORKSHEETS_TABLE)
      .update(patch)
      .eq('id', id)
      .eq('owner_id', user.id)

    if (expectedRevision !== null) {
      query = query.eq('revision', expectedRevision)
    }

    const { data, error } = await query.select(SUMMARY_COLUMNS).maybeSingle()
    if (error) return errorResponse(error)
    if (!data) {
      const { data: existing, error: lookupError } = await supabase
        .from(WORKSHEETS_TABLE)
        .select('id, revision')
        .eq('id', id)
        .eq('owner_id', user.id)
        .maybeSingle()
      if (lookupError) return errorResponse(lookupError)
      if (!existing) {
        throw new CloudWorksheetError(
          'Das Arbeitsblatt wurde in deinem Konto nicht mehr gefunden.',
          'NOT_FOUND',
          404
        )
      }
      throw new CloudWorksheetError(
        'Dieses Arbeitsblatt wurde zwischenzeitlich geändert. Bitte lade die Liste neu.',
        'CONFLICT',
        409,
        typeof existing.revision === 'number' ? existing.revision : undefined
      )
    }

    return NextResponse.json(
      { worksheet: mapRowToSummary(data as CloudWorksheetRow) },
      { status: 200 }
    )
  } catch (err) {
    return errorResponse(err)
  }
}

export async function DELETE(
  _request: Request,
  context: { params: { id: string } }
) {
  try {
    const id = context.params?.id
    if (!isWorksheetId(id)) {
      throw new CloudWorksheetError('Ungültige Arbeitsblatt-Kennung.', 'VALIDATION_ERROR', 400)
    }
    const { supabase, user } = await requireAuthenticatedUser()

    const { data, error } = await supabase
      .from(WORKSHEETS_TABLE)
      .delete()
      .eq('id', id)
      .eq('owner_id', user.id)
      .select('id')
      .maybeSingle()

    if (error) return errorResponse(error)
    if (!data) {
      throw new CloudWorksheetError(
        'Das Arbeitsblatt wurde in deinem Konto nicht gefunden.',
        'NOT_FOUND',
        404
      )
    }

    return NextResponse.json({ deleted: true, id }, { status: 200 })
  } catch (err) {
    return errorResponse(err)
  }
}
