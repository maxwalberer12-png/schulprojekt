import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  WORKSHEETS_TABLE,
  isMissingWorksheetsTableError,
  mapSupabaseDbError,
} from '@/lib/cloudWorksheetContract'

export const dynamic = 'force-dynamic'

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

const EXPORT_COLUMNS =
  'id, title, subject, grade, topic, folder, page_count, schema_version, revision, created_at, updated_at, document'

function hasSupabaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  )
}

export async function GET() {
  if (!hasSupabaseConfig()) {
    return NextResponse.json(
      {
        error: 'Supabase ist in dieser Umgebung nicht konfiguriert.',
        code: 'CONFIG_MISSING',
      },
      { status: 503, headers: NO_STORE_HEADERS }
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
          error: 'Anmeldung erforderlich, um deine Kontodaten zu exportieren.',
          code: 'UNAUTHENTICATED',
        },
        { status: 401, headers: NO_STORE_HEADERS }
      )
    }

    const notices: string[] = [
      'Dieser Export umfasst ausschließlich deine serverseitig gespeicherten Konto- und Arbeitsblattdaten.',
      'Lokal im Browser (IndexedDB) zwischengespeicherte Entwürfe liegen nur auf dem jeweiligen Endgerät und sind nicht Teil dieses Server-Exports.',
    ]

    let worksheets: Record<string, unknown>[] = []
    let archiveStatus: 'ok' | 'schema_not_ready' = 'ok'

    const { data, error } = await supabase
      .from(WORKSHEETS_TABLE)
      .select(EXPORT_COLUMNS)
      .eq('owner_id', user.id)
      .order('updated_at', { ascending: false })

    if (error) {
      if (isMissingWorksheetsTableError(error)) {
        archiveStatus = 'schema_not_ready'
        notices.push(
          'Die Cloud-Tabelle für gespeicherte Arbeitsblätter ist in dieser Umgebung noch nicht eingerichtet. Es wurden deshalb nur deine Kontodaten und eine leere Arbeitsblattliste exportiert.'
        )
      } else {
        const mapped = mapSupabaseDbError(error)
        return NextResponse.json(
          { error: mapped.message, code: mapped.code },
          { status: mapped.status, headers: NO_STORE_HEADERS }
        )
      }
    } else if (Array.isArray(data)) {
      worksheets = data as Record<string, unknown>[]
    }

    const payload = {
      format: 'schul-assistent-dsgvo-export',
      exportVersion: 1,
      exportedAt: new Date().toISOString(),
      archiveStatus,
      account: {
        id: user.id,
        email: user.email ?? null,
        createdAt: user.created_at ?? null,
        lastSignInAt: user.last_sign_in_at ?? null,
        emailConfirmedAt: user.email_confirmed_at ?? null,
        userMetadata: user.user_metadata ?? {},
      },
      worksheetsCount: worksheets.length,
      worksheets,
      notices,
    }

    return new NextResponse(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': 'attachment; filename="schul-assistent-datenexport.json"',
        ...NO_STORE_HEADERS,
      },
    })
  } catch (err) {
    const mapped = mapSupabaseDbError(err)
    return NextResponse.json(
      { error: mapped.message, code: mapped.code },
      { status: mapped.status, headers: NO_STORE_HEADERS }
    )
  }
}
