import { NextRequest, NextResponse } from 'next/server'
import sharp from 'sharp'
import crypto from 'crypto'
import { createClient, hasSupabaseConfig } from '@/lib/supabase/server'
import { applyPiiFilter } from '@/lib/pii-filter'
import { buildMossPrompt, MossLayoutJson } from '@/lib/moss-adapter'
import { submitComfyPrompt, pollComfyHistory, isComfyConnectionError } from '@/lib/comfyImageClient'
import { removeWorksheetImageBackground } from '@/lib/worksheetImageBackground'

export const maxDuration = 300 // Local model warm-up plus a measured ~119s rendering.

const IMAGE_NO_STORE = {
  'Cache-Control': 'private, no-store',
  'X-Content-Type-Options': 'nosniff',
}
const imageRateHits = new Map<string, number[]>()
function checkImageRateLimit(userId: string): boolean {
  const now = Date.now()
  const recent = (imageRateHits.get(userId) || []).filter(ts => now - ts < 60_000)
  if (recent.length >= 4) {
    imageRateHits.set(userId, recent)
    return false
  }
  recent.push(now)
  imageRateHits.set(userId, recent)
  if (imageRateHits.size > 500) {
    imageRateHits.forEach((list, k) => {
      if (list.every(ts => now - ts >= 60_000)) imageRateHits.delete(k)
    })
  }
  return true
}
function clampDim(val: unknown): number {
  const n = Number(val)
  if (!Number.isFinite(n)) return 1024
  return Math.max(256, Math.min(1024, Math.round(n / 64) * 64))
}

interface GenerateImageRequest {
  thema?: string
  fach?: string
  position?: 'header' | 'task1' | 'betweenTask1And2' | 'bottom'
  motiv?: string
  stil?: 'vektor' | 'sketch'
  width?: number
  height?: number
  anzahlObjekte?: number
}

export async function POST(req: NextRequest) {
  try {
    if (!hasSupabaseConfig()) {
      return NextResponse.json(
        { error: 'Anmeldedienst nicht konfiguriert.' },
        { status: 503, headers: IMAGE_NO_STORE }
      )
    }
    // 1. Auth-Prüfung: Nur angemeldete Nutzer dürfen generieren
    const supabase = createClient()
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser()

    if (authError || !user) {
      return NextResponse.json(
        { error: 'Nicht autorisiert. Bitte melde dich an.' },
        { status: 401, headers: IMAGE_NO_STORE }
      )
    }

    if (!checkImageRateLimit(user.id)) {
      return NextResponse.json(
        { error: 'Zu viele Bildanfragen in kurzer Zeit. Bitte warte kurz.' },
        { status: 429, headers: IMAGE_NO_STORE }
      )
    }

    const comfyUrl = (process.env.COMFYUI_API_URL || 'http://127.0.0.1:8188').replace(/\/+$/, '')
    const isLocalLoopback = /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(comfyUrl)
    if (process.env.ALLOW_AI_IMAGE_GENERATION === 'false' || (process.env.VERCEL === '1' && isLocalLoopback)) {
      return NextResponse.json(
        {
          error:
            'Die KI-Bildgenerierung ist im Online-Pilotbetrieb nicht aktiviert. Nutze stattdessen die integrierte lokale Illustrationsbibliothek.',
          code: 'IMAGE_GENERATION_DISABLED',
        },
        { status: 503 }
      )
    }

    // 2. Request parsen & PII-Filter anwenden
    const body = (await req.json()) as GenerateImageRequest
    const rawThema = body.thema?.trim() || 'Grundschulunterricht'
    const rawMotiv = body.motiv?.trim() || ''
    const stil = body.stil || 'vektor'
    const fach = body.fach || ''

    const filteredThema = applyPiiFilter(rawThema).filtered
    const filteredMotiv = applyPiiFilter(rawMotiv).filtered

    // 3. Schul-Prompt-Adapter: Erzeuge kinderfreundlichen MOSS-Prompt oder Layout-JSON
    const { prompt: mossPrompt, isLayout } = buildMossPrompt({
      thema: filteredThema,
      fach,
      motiv: filteredMotiv,
      stil,
      width: clampDim(body.width),
      height: clampDim(body.height),
      anzahlObjekte: body.anzahlObjekte,
    })

    const positivePromptText =
      typeof mossPrompt === 'object'
        ? JSON.stringify(mossPrompt, null, 0)
        : mossPrompt

    const negativePromptText =
      'robot, android, mechanical machine, 3d cube, 3d block, desktop icon, software app logo, windows icon, photorealistic, 3d render, dark, gritty, ugly, complex, noisy background, text, typography, alphabet letters, words, watermark, cropped, blurry, bad anatomy'

    console.log(`[ComfyUI MOSS-Image] Sende Anfrage an ComfyUI: ${comfyUrl}`)

    const seed = Math.floor(Math.random() * 2147483647)
    const clientId = crypto.randomUUID()

    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 290000)

    let rawBuffer: Buffer
    try {
      // 4a. Prompt in ComfyUI Queue einreihen
      const promptId = await submitComfyPrompt(
        comfyUrl,
        clientId,
        positivePromptText,
        negativePromptText,
        seed,
        controller.signal
      )
      console.log(`[ComfyUI MOSS-Image] Prompt eingereiht (ID: ${promptId}), polle Status...`)

      // 4b. Auf Fertigstellung warten
      const outputImage = await pollComfyHistory(comfyUrl, promptId, controller.signal, 280000)
      console.log(`[ComfyUI MOSS-Image] Bild fertiggestellt: ${outputImage.filename}`)

      // 4c. Bild über /view abrufen
      const viewUrl = `${comfyUrl}/view?filename=${encodeURIComponent(
        outputImage.filename
      )}&subfolder=${encodeURIComponent(outputImage.subfolder || '')}&type=${encodeURIComponent(
        outputImage.type || 'output'
      )}`

      const viewRes = await fetch(viewUrl, { signal: controller.signal })
      if (!viewRes.ok) {
        throw new Error(`Fehler beim Herunterladen des Bildes von ComfyUI (${viewRes.status})`)
      }

      rawBuffer = Buffer.from(await viewRes.arrayBuffer())
    } catch (fetchErr: unknown) {
      const err = fetchErr as Error
      if (err.name === 'AbortError') {
        throw new Error('Die Bildgenerierung hat zu lange gedauert. Bitte versuche es erneut oder verwende das Arbeitsblatt ohne Bild.')
      }
      if (isComfyConnectionError(err)) {
        return NextResponse.json(
          {
            error:
              'Der Bilddienst ist derzeit nicht erreichbar. Bitte starte den eingerichteten Bildserver. Dein Arbeitsblatt kannst du auch ohne Bild verwenden.',
            code: 'COMFYUI_OFFLINE',
          },
          { status: 503 }
        )
      }
      throw fetchErr
    } finally {
      clearTimeout(timeoutId)
    }

    // 5. Automatische Weißwert-Maskierung (sharp Transparenz-Filter & Trim)
    let finalPngBuffer: Buffer
    try {
      const { data, info } = await sharp(rawBuffer)
        .ensureAlpha()
        .raw()
        .toBuffer({ resolveWithObject: true })

      removeWorksheetImageBackground(data, info.width, info.height)

      finalPngBuffer = await sharp(data, {
        raw: { width: info.width, height: info.height, channels: 4 },
      })
        .trim({ threshold: 10 })
        .png({ quality: 90, compressionLevel: 9 })
        .toBuffer()
    } catch {
      finalPngBuffer = rawBuffer
    }

    // 6. Als Base64-Data-URL zurückgeben
    const promptSummary =
      typeof mossPrompt === 'string'
        ? mossPrompt
        : (mossPrompt as MossLayoutJson).summary?.caption || JSON.stringify(mossPrompt)

    return NextResponse.json(
      {
        imageUrl: `data:image/png;base64,${finalPngBuffer.toString('base64')}`,
        promptUsed: promptSummary,
        position: body.position || 'header',
        isLayout,
        seed,
        provider: 'ComfyUI (MOSS-Image INT8)',
      },
      { headers: IMAGE_NO_STORE }
    )
  } catch (error: unknown) {
    console.error('[/api/generate-image] Fehler:', error)
    return NextResponse.json(
      { error: 'Bildgenerierung fehlgeschlagen. Bitte später erneut versuchen.' },
      { status: 500, headers: IMAGE_NO_STORE }
    )
  }
}
