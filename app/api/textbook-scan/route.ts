import { NextRequest, NextResponse } from 'next/server'
import sharp from 'sharp'
import { createClient } from '@/lib/supabase/server'
import { parseTextbookSnippet } from '@/lib/textbookCloneParser'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

const LOCAL_CLONER_HINT =
  'Kopiere den Text direkt per iOS Live Text / Android Lens in den lokalen Schulbuch-Kloner (0 €, sofort nutzbar).'

const MAX_IMAGE_BYTES = 4 * 1024 * 1024
const ALLOWED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp'])

const RATE_WINDOW_MS = 60_000
const MAX_SCANS_PER_WINDOW = 8
const userScanHits = new Map<string, number[]>()

const VISION_SYSTEM_PROMPT = [
  'Du analysierst ein Foto einer Schulbuch-Aufgabenseite für deutsche Grundschullehrkräfte.',
  'Extrahiere AUSSCHLIESSLICH folgende Metadaten als kompakten Text (ohne geschützte Fließtexte oder Bilder wörtlich abzuschreiben):',
  '- Fach (Mathematik, Deutsch, Sachunterricht oder Englisch)',
  '- Klasse (1–4, falls erkennbar)',
  '- Aufgabentyp (z. B. Addition mit Zehnerübergang, Wortarten, Fahrradteile)',
  '- Zahlenraum (z. B. ZR 100, ZR 1000)',
  '- Seitenzahl (falls sichtbar, z. B. S. 42)',
  '- Bis zu 6 kurze Muster-Rechenausdrücke (z. B. 14+8, 27+6) oder Thema-Stichworte',
  'Antworte kurz, sachlich, auf Deutsch, ohne Markdown.',
].join('\n')

function hasSupabaseConfig(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()
  )
}

function consumeUserRateLimit(userId: string): boolean {
  const now = Date.now()
  const recent = (userScanHits.get(userId) ?? []).filter(
    ts => now - ts < RATE_WINDOW_MS
  )
  if (recent.length >= MAX_SCANS_PER_WINDOW) {
    userScanHits.set(userId, recent)
    return false
  }
  recent.push(now)
  userScanHits.set(userId, recent)
  if (userScanHits.size > 1000) {
    userScanHits.forEach((list, k) => {
      if (list.every(ts => now - ts >= RATE_WINDOW_MS)) {
        userScanHits.delete(k)
      }
    })
  }
  return true
}

function normalizeMimeType(raw: string | undefined | null): string {
  return (raw || '').split(';')[0].trim().toLowerCase()
}

interface DecodedImagePayload {
  mimeType: string
  base64: string
  byteLength: number
}

type ParseImageResult =
  | { ok: true; payload: DecodedImagePayload }
  | { ok: false; status: number; code: string; error: string }

function estimateBase64Bytes(base64: string): number {
  const clean = base64.replace(/\s+/g, '')
  const padding = clean.endsWith('==') ? 2 : clean.endsWith('=') ? 1 : 0
  return Math.floor((clean.length * 3) / 4) - padding
}

async function parseImageFromRequest(req: NextRequest): Promise<ParseImageResult> {
  const contentLengthHeader = req.headers.get('content-length')
  if (contentLengthHeader) {
    const declared = Number(contentLengthHeader)
    // Reject obviously oversized bodies before buffering (allow base64 / multipart overhead).
    if (Number.isFinite(declared) && declared > Math.ceil(MAX_IMAGE_BYTES * 1.45) + 65_536) {
      return {
        ok: false,
        status: 413,
        code: 'PAYLOAD_TOO_LARGE',
        error: 'Das Bild ist größer als 4 MB. Bitte verkleinere die Aufnahme.',
      }
    }
  }

  const contentType = normalizeMimeType(req.headers.get('content-type'))

  if (contentType === 'multipart/form-data') {
    const formData = await req.formData()
    const entry = formData.get('image') || formData.get('file')
    if (
      !entry ||
      typeof entry === 'string' ||
      typeof (entry as Blob).arrayBuffer !== 'function'
    ) {
      return {
        ok: false,
        status: 400,
        code: 'MISSING_IMAGE',
        error: 'Bitte lade eine Bilddatei (JPEG, PNG oder WebP) hoch.',
      }
    }
    const file = entry as Blob
    const mimeType = normalizeMimeType(file.type)
    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return {
        ok: false,
        status: 415,
        code: 'UNSUPPORTED_MEDIA_TYPE',
        error: 'Unterstützt werden nur JPEG-, PNG- und WebP-Bilder.',
      }
    }
    if (file.size <= 0) {
      return {
        ok: false,
        status: 400,
        code: 'EMPTY_IMAGE',
        error: 'Die übermittelte Bilddatei ist leer.',
      }
    }
    if (file.size > MAX_IMAGE_BYTES) {
      return {
        ok: false,
        status: 413,
        code: 'PAYLOAD_TOO_LARGE',
        error: 'Das Bild ist größer als 4 MB. Bitte verkleinere die Aufnahme.',
      }
    }
    const buffer = Buffer.from(await file.arrayBuffer())
    if (buffer.byteLength > MAX_IMAGE_BYTES) {
      return {
        ok: false,
        status: 413,
        code: 'PAYLOAD_TOO_LARGE',
        error: 'Das Bild ist größer als 4 MB. Bitte verkleinere die Aufnahme.',
      }
    }
    return {
      ok: true,
      payload: {
        mimeType,
        base64: buffer.toString('base64'),
        byteLength: buffer.byteLength,
      },
    }
  }

  if (contentType === 'application/json') {
    const body = (await req.json()) as {
      imageBase64?: unknown
      image?: unknown
      mimeType?: unknown
    }
    const rawValue =
      typeof body.imageBase64 === 'string'
        ? body.imageBase64.trim()
        : typeof body.image === 'string'
          ? body.image.trim()
          : ''

    if (!rawValue) {
      return {
        ok: false,
        status: 400,
        code: 'MISSING_IMAGE',
        error: 'Bitte übermittle ein Base64-kodiertes Bild (JPEG, PNG oder WebP).',
      }
    }

    let mimeType = normalizeMimeType(
      typeof body.mimeType === 'string' ? body.mimeType : ''
    )
    let base64 = rawValue

    const dataUrlMatch = rawValue.match(/^data:([^;,]+);base64,([\s\S]+)$/i)
    if (dataUrlMatch) {
      mimeType = normalizeMimeType(dataUrlMatch[1])
      base64 = dataUrlMatch[2].replace(/\s+/g, '')
    } else {
      base64 = rawValue.replace(/\s+/g, '')
    }

    if (!ALLOWED_MIME_TYPES.has(mimeType)) {
      return {
        ok: false,
        status: 415,
        code: 'UNSUPPORTED_MEDIA_TYPE',
        error: 'Unterstützt werden nur JPEG-, PNG- und WebP-Bilder.',
      }
    }

    const estimated = estimateBase64Bytes(base64)
    if (estimated <= 0) {
      return {
        ok: false,
        status: 400,
        code: 'EMPTY_IMAGE',
        error: 'Das übermittelte Bild ist leer oder ungültig.',
      }
    }
    if (estimated > MAX_IMAGE_BYTES) {
      return {
        ok: false,
        status: 413,
        code: 'PAYLOAD_TOO_LARGE',
        error: 'Das Bild ist größer als 4 MB. Bitte verkleinere die Aufnahme.',
      }
    }

    const buffer = Buffer.from(base64, 'base64')
    if (buffer.byteLength <= 0) {
      return {
        ok: false,
        status: 400,
        code: 'EMPTY_IMAGE',
        error: 'Das übermittelte Bild ist leer oder ungültig.',
      }
    }
    if (buffer.byteLength > MAX_IMAGE_BYTES) {
      return {
        ok: false,
        status: 413,
        code: 'PAYLOAD_TOO_LARGE',
        error: 'Das Bild ist größer als 4 MB. Bitte verkleinere die Aufnahme.',
      }
    }

    return {
      ok: true,
      payload: {
        mimeType,
        base64: buffer.toString('base64'),
        byteLength: buffer.byteLength,
      },
    }
  }

  return {
    ok: false,
    status: 415,
    code: 'UNSUPPORTED_MEDIA_TYPE',
    error: 'Bitte sende multipart/form-data oder application/json mit einem Bild.',
  }
}

function getVisionConfig(): {
  endpoint: string
  apiKey: string
  model: string
} | null {
  if (process.env.ALLOW_LLM_GENERATION === 'false') return null

  // EU-first: Mistral Pixtral (EU-Anbieter) wird vor etwaigen US-Fallbacks bevorzugt.
  const mistralKey = process.env.MISTRAL_API_KEY?.trim()
  if (mistralKey) {
    return {
      endpoint: 'https://api.mistral.ai/v1/chat/completions',
      apiKey: mistralKey,
      model: process.env.VISION_MODEL?.trim() || 'pixtral-12b-latest',
    }
  }

  // US-Endpunkte nur bei ausdrücklichem Opt-in (DSGVO-Schutz).
  if (process.env.ALLOW_US_VISION_FALLBACK === 'true') {
    const openAiKey = process.env.OPENAI_API_KEY?.trim()
    if (openAiKey) {
      return {
        endpoint: 'https://api.openai.com/v1/chat/completions',
        apiKey: openAiKey,
        model: process.env.VISION_MODEL?.trim() || 'gpt-4o-mini',
      }
    }

    const openRouterKey = process.env.OPENROUTER_API_KEY?.trim()
    if (openRouterKey) {
      return {
        endpoint: 'https://openrouter.ai/api/v1/chat/completions',
        apiKey: openRouterKey,
        model: process.env.VISION_MODEL?.trim() || 'openai/gpt-4o-mini',
      }
    }
  }

  return null
}

async function stripExifAndNormalize(payload: DecodedImagePayload): Promise<DecodedImagePayload | null> {
  try {
    const rawBuffer = Buffer.from(payload.base64, 'base64')
    const cleaned = await sharp(rawBuffer, { limitInputPixels: 25_000_000 })
      .rotate()
      .resize({ width: 1600, height: 1600, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82 })
      .toBuffer()
    return {
      mimeType: 'image/jpeg',
      base64: cleaned.toString('base64'),
      byteLength: cleaned.byteLength,
    }
  } catch {
    // Fail closed: never forward unstripped raw bytes (may contain EXIF/GPS metadata) to an external API.
    return null
  }
}

async function extractMetadataWithVision(
  payload: DecodedImagePayload,
  config: { endpoint: string; apiKey: string; model: string }
): Promise<{ ok: true; text: string } | { ok: false; code: 'INVALID_IMAGE' | 'VISION_REQUEST_FAILED' }> {
  const sanitizedPayload = await stripExifAndNormalize(payload)
  if (!sanitizedPayload) {
    return { ok: false, code: 'INVALID_IMAGE' }
  }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 25_000)

  try {
    const res = await fetch(config.endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      signal: controller.signal,
      body: JSON.stringify({
        model: config.model,
        temperature: 0,
        max_tokens: 240,
        messages: [
          { role: 'system', content: VISION_SYSTEM_PROMPT },
          {
            role: 'user',
            content: [
              {
                type: 'text',
                text: 'Extrahiere ausschließlich Fach, Klasse, Aufgabentyp, Zahlenraum, Seitenzahl und bis zu 6 kurze Muster-Zahlen/Begriffe. Speichere oder reproduziere keine geschützten Texte.',
              },
              {
                type: 'image_url',
                image_url: {
                  url: `data:${sanitizedPayload.mimeType};base64,${sanitizedPayload.base64}`,
                },
              },
            ],
          },
        ],
      }),
    })

    if (!res.ok) return { ok: false, code: 'VISION_REQUEST_FAILED' }
    const data = (await res.json()) as {
      choices?: Array<{ message?: { content?: string } }>
    }
    const text = data.choices?.[0]?.message?.content?.trim()
    return text ? { ok: true, text } : { ok: false, code: 'VISION_REQUEST_FAILED' }
  } catch {
    return { ok: false, code: 'VISION_REQUEST_FAILED' }
  } finally {
    clearTimeout(timer)
  }
}

export async function POST(req: NextRequest) {
  if (!hasSupabaseConfig()) {
    return NextResponse.json(
      {
        error: 'Supabase ist in dieser Umgebung nicht konfiguriert.',
        code: 'CONFIG_MISSING',
        hint: LOCAL_CLONER_HINT,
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
          error: 'Anmeldung erforderlich, um den Foto-Scan zu nutzen.',
          code: 'UNAUTHENTICATED',
        },
        { status: 401, headers: NO_STORE_HEADERS }
      )
    }
    userId = user.id
  } catch {
    return NextResponse.json(
      {
        error: 'Sitzung konnte nicht geprüft werden.',
        code: 'UNAUTHENTICATED',
      },
      { status: 401, headers: NO_STORE_HEADERS }
    )
  }

  if (!consumeUserRateLimit(userId)) {
    return NextResponse.json(
      {
        error: 'Zu viele Scans in kurzer Zeit. Bitte warte einen Moment.',
        code: 'RATE_LIMITED',
      },
      { status: 429, headers: NO_STORE_HEADERS }
    )
  }

  let parsedImage: ParseImageResult
  try {
    parsedImage = await parseImageFromRequest(req)
  } catch {
    return NextResponse.json(
      {
        error: 'Die Anfrage konnte nicht verarbeitet werden.',
        code: 'BAD_REQUEST',
      },
      { status: 400, headers: NO_STORE_HEADERS }
    )
  }

  if (!parsedImage.ok) {
    return NextResponse.json(
      {
        error: parsedImage.error,
        code: parsedImage.code,
      },
      { status: parsedImage.status, headers: NO_STORE_HEADERS }
    )
  }

  const visionConfig = getVisionConfig()
  if (!visionConfig) {
    return NextResponse.json(
      {
        error: 'Foto-Scan ist in dieser Umgebung nicht konfiguriert.',
        code: 'VISION_NOT_CONFIGURED',
        hint: LOCAL_CLONER_HINT,
      },
      { status: 503, headers: NO_STORE_HEADERS }
    )
  }

  const extracted = await extractMetadataWithVision(
    parsedImage.payload,
    visionConfig
  )
  if (!extracted.ok) {
    if (extracted.code === 'INVALID_IMAGE') {
      return NextResponse.json(
        {
          error: 'Das Bild konnte nicht sicher bereinigt oder gelesen werden. Bitte lade ein gültiges JPG-, PNG- oder WebP-Foto hoch.',
          code: 'INVALID_IMAGE',
          hint: LOCAL_CLONER_HINT,
        },
        { status: 422, headers: NO_STORE_HEADERS }
      )
    }
    return NextResponse.json(
      {
        error: 'Der Foto-Scan konnte aktuell nicht abgeschlossen werden.',
        code: 'VISION_REQUEST_FAILED',
        hint: LOCAL_CLONER_HINT,
      },
      { status: 502, headers: NO_STORE_HEADERS }
    )
  }

  const cloneResult = parseTextbookSnippet(extracted.text)
  return NextResponse.json(cloneResult, {
    status: cloneResult.ok ? 200 : 422,
    headers: NO_STORE_HEADERS,
  })
}
