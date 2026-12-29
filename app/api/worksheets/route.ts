import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  CloudWorksheetError,
  MAX_LIST_LIMIT,
  WORKSHEETS_TABLE,
  buildCloudInsertRow,
  mapRowToSummary,
  mapSupabaseDbError,
  normalizeFolderName,
  type CloudWorksheetRow,
} from '@/lib/cloudWorksheetContract'

export const dynamic = 'force-dynamic'

const SUMMARY_COLUMNS =
  'id, title, subject, grade, topic, folder, page_count, schema_version, revision, created_at, updated_at'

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
    { status: mapped.status, headers: { 'Cache-Control': 'private, no-store' } }
  )
}

export async function GET(request: Request) {
  if (!hasSupabaseConfig()) {
    return NextResponse.json(
      {
        error: 'Supabase ist in dieser Umgebung nicht konfiguriert.',
        code: 'CONFIG_MISSING',
      },
      { status: 503, headers: { 'Cache-Control': 'private, no-store' } }
    )
  }

  try {
    const supabase = createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        {
          error: 'Bitte melde dich an, um deine gespeicherten Arbeitsblätter zu sehen.',
          code: 'UNAUTHENTICATED',
        },
        { status: 401, headers: { 'Cache-Control': 'private, no-store' } }
      )
    }

    const url = new URL(request.url)
    const subjectFilter = (url.searchParams.get('subject') ?? '').trim()
    const folderFilter = normalizeFolderName(url.searchParams.get('folder') ?? '')
    const search = (url.searchParams.get('q') ?? '').trim().toLowerCase()

    let query = supabase
      .from(WORKSHEETS_TABLE)
      .select(SUMMARY_COLUMNS)
      .eq('owner_id', user.id)
      .order('updated_at', { ascending: false })
      .limit(MAX_LIST_LIMIT)

    if (subjectFilter) {
      query = query.eq('subject', subjectFilter)
    }
    if (folderFilter) {
      query = query.eq('folder', folderFilter)
    }

    const { data, error } = await query
    if (error) {
      return errorResponse(error)
    }

    let items = ((data ?? []) as CloudWorksheetRow[]).map(mapRowToSummary)
    if (search) {
      items = items.filter(
        item =>
          item.title.toLowerCase().includes(search) ||
          item.topic.toLowerCase().includes(search) ||
          item.subject.toLowerCase().includes(search) ||
          item.folder.toLowerCase().includes(search)
      )
    }

    return NextResponse.json(
      { worksheets: items },
      { status: 200, headers: { 'Cache-Control': 'private, no-store' } }
    )
  } catch (err) {
    return errorResponse(err)
  }
}

export async function POST(request: Request) {
  if (!hasSupabaseConfig()) {
    return NextResponse.json(
      {
        error: 'Supabase ist in dieser Umgebung nicht konfiguriert.',
        code: 'CONFIG_MISSING',
      },
      { status: 503 }
    )
  }

  try {
    const supabase = createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        {
          error: 'Bitte melde dich an, um Arbeitsblätter in deinem Konto zu speichern.',
          code: 'UNAUTHENTICATED',
        },
        { status: 401 }
      )
    }

    let body: unknown
    try {
      body = await request.json()
    } catch {
      throw new CloudWorksheetError('Ungültiger JSON-Request.', 'VALIDATION_ERROR', 400)
    }

    const payload =
      body && typeof body === 'object' && !Array.isArray(body)
        ? (body as { project?: unknown; folder?: unknown })
        : {}

    const insertRow = buildCloudInsertRow(user.id, payload.project, payload.folder)

    const { data, error } = await supabase
      .from(WORKSHEETS_TABLE)
      .insert(insertRow)
      .select(SUMMARY_COLUMNS)
      .single()

    if (error) {
      return errorResponse(error)
    }

    return NextResponse.json(
      { worksheet: mapRowToSummary(data as CloudWorksheetRow) },
      { status: 201 }
    )
  } catch (err) {
    return errorResponse(err)
  }
}
