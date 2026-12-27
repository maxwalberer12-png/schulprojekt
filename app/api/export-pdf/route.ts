import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import {
  buildPrintableHtmlDocument,
  findChromiumExecutable,
  renderHtmlToPdfBuffer,
} from '@/lib/pdf/serverPdfRenderer'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

const MAX_PAYLOAD_BYTES = Math.floor(2.5 * 1024 * 1024) // 2.5 MB
const RATE_LIMIT_MAX_REQUESTS = 15
const RATE_LIMIT_WINDOW_MS = 60_000

const rateLimitStore = new Map<string, number[]>()

function hasSupabaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  )
}

function checkRateLimit(userId: string): boolean {
  const now = Date.now()
  const cutoff = now - RATE_LIMIT_WINDOW_MS

  // Prune stale buckets occasionally when the map grows
  if (rateLimitStore.size > 500) {
    rateLimitStore.forEach((timestamps, key) => {
      const fresh = timestamps.filter(ts => ts > cutoff)
      if (fresh.length === 0) rateLimitStore.delete(key)
      else rateLimitStore.set(key, fresh)
    })
  }

  const existing = rateLimitStore.get(userId) || []
  const recent = existing.filter(ts => ts > cutoff)
  if (recent.length >= RATE_LIMIT_MAX_REQUESTS) {
    rateLimitStore.set(userId, recent)
    return false
  }
  recent.push(now)
  rateLimitStore.set(userId, recent)
  return true
}

function sanitizeFilename(raw: unknown): string {
  const base = typeof raw === 'string' ? raw : 'arbeitsblatt'
  const withoutExt = base.replace(/\.pdf$/i, '')
  const cleaned = withoutExt
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80)
  return `${cleaned || 'arbeitsblatt'}.pdf`
}

export async function POST(request: Request) {
  if (!hasSupabaseConfig()) {
    return NextResponse.json(
      {
        error: 'Supabase ist in dieser Umgebung nicht konfiguriert.',
        code: 'CONFIG_MISSING',
      },
      { status: 503, headers: NO_STORE_HEADERS }
    )
  }

  let userId: string
  try {
    const supabase = createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        {
          error: 'Anmeldung erforderlich, um ein Server-PDF zu erstellen.',
          code: 'UNAUTHENTICATED',
        },
        { status: 401, headers: NO_STORE_HEADERS }
      )
    }
    userId = user.id
  } catch {
    return NextResponse.json(
      {
        error: 'Anmeldung konnte nicht geprüft werden.',
        code: 'UNAUTHENTICATED',
      },
      { status: 401, headers: NO_STORE_HEADERS }
    )
  }

  if (!checkRateLimit(userId)) {
    return NextResponse.json(
      {
        error: 'Zu viele PDF-Exporte in kurzer Zeit. Bitte warte kurz.',
        code: 'RATE_LIMITED',
      },
      { status: 429, headers: NO_STORE_HEADERS }
    )
  }

  const contentLengthHeader = request.headers.get('content-length')
  if (contentLengthHeader) {
    const declaredLength = Number(contentLengthHeader)
    if (Number.isFinite(declaredLength) && declaredLength > MAX_PAYLOAD_BYTES) {
      return NextResponse.json(
        {
          error: 'Das Dokument ist zu groß für den Server-PDF-Export (max. 2,5 MB).',
          code: 'PAYLOAD_TOO_LARGE',
        },
        { status: 413, headers: NO_STORE_HEADERS }
      )
    }
  }

  let rawBody: string
  try {
    rawBody = await request.text()
  } catch {
    return NextResponse.json(
      {
        error: 'Anfrageinhalt konnte nicht gelesen werden.',
        code: 'INVALID_PAYLOAD',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    )
  }

  if (Buffer.byteLength(rawBody, 'utf8') > MAX_PAYLOAD_BYTES) {
    return NextResponse.json(
      {
        error: 'Das Dokument ist zu groß für den Server-PDF-Export (max. 2,5 MB).',
        code: 'PAYLOAD_TOO_LARGE',
      },
      { status: 413, headers: NO_STORE_HEADERS }
    )
  }

  let parsed: { html?: unknown; css?: unknown; title?: unknown; filename?: unknown }
  try {
    parsed = JSON.parse(rawBody) as { html?: unknown; css?: unknown; title?: unknown; filename?: unknown }
  } catch {
    return NextResponse.json(
      {
        error: 'Ungültiges JSON im Anfragekörper.',
        code: 'INVALID_PAYLOAD',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    )
  }

  if (!parsed || typeof parsed !== 'object' || typeof parsed.html !== 'string' || !parsed.html.trim()) {
    return NextResponse.json(
      {
        error: 'Feld "html" muss ein nicht-leerer String sein.',
        code: 'INVALID_PAYLOAD',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    )
  }

  if (!findChromiumExecutable()) {
    return NextResponse.json(
      {
        error: 'Die Server-PDF-Engine ist auf diesem System nicht verfügbar.',
        code: 'PDF_ENGINE_UNAVAILABLE',
        fallback: 'browser_print',
      },
      { status: 503, headers: NO_STORE_HEADERS }
    )
  }

  const port = /^\d{1,5}$/.test(process.env.PORT?.trim() || '') ? process.env.PORT!.trim() : '3000'
  const localOrigin = `http://127.0.0.1:${port}`
  const css = typeof parsed.css === 'string' ? parsed.css : ''
  const title = typeof parsed.title === 'string' ? parsed.title : 'Arbeitsblatt'
  const safeName = sanitizeFilename(parsed.filename)

  const htmlDocument = buildPrintableHtmlDocument(parsed.html, css, title, localOrigin)

  try {
    const pdfBuffer = await renderHtmlToPdfBuffer(htmlDocument, { timeoutMs: 30_000 })
    return new NextResponse(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="${safeName}"`,
        ...NO_STORE_HEADERS,
      },
    })
  } catch (err) {
    const code = (err as { code?: string })?.code
    const msg = err instanceof Error ? err.message : ''
    if (code === 'PDF_ENGINE_UNAVAILABLE' || msg === 'PDF_QUEUE_FULL') {
      return NextResponse.json(
        {
          error:
            msg === 'PDF_QUEUE_FULL'
              ? 'Die PDF-Engine ist gerade ausgelastet. Bitte versuche es in wenigen Sekunden erneut.'
              : 'Die Server-PDF-Engine ist auf diesem System nicht verfügbar.',
          code: msg === 'PDF_QUEUE_FULL' ? 'PDF_ENGINE_BUSY' : 'PDF_ENGINE_UNAVAILABLE',
          fallback: 'browser_print',
        },
        { status: 503, headers: NO_STORE_HEADERS }
      )
    }
    return NextResponse.json(
      {
        error: 'PDF-Erstellung auf dem Server fehlgeschlagen.',
        code: 'PDF_RENDER_FAILED',
      },
      { status: 500, headers: NO_STORE_HEADERS }
    )
  }
}
