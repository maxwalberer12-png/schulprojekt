import { NextRequest, NextResponse } from 'next/server'
import { generateText } from 'ai'
import { mistral } from '@ai-sdk/mistral'
import { createClient } from '@/lib/supabase/server'
import { applyPiiFilter } from '@/lib/pii-filter'
import {
  buildCompactCatalogSummary,
  buildLocalAssistantPlan,
  sanitizeAssistantPlan,
} from '@/lib/worksheetAssistantPlanner'
import type {
  WorksheetAssistantActionPlan,
  WorksheetAssistantRequest,
  WorksheetAssistantResponse,
} from '@/lib/worksheetAssistantTypes'

// Sliding-window in-memory rate limits (best-effort protection per server instance)
const RATE_WINDOW_MS = 60_000
const MAX_TOTAL_PER_WINDOW = 30
const MAX_LLM_PER_WINDOW = 8
const totalHits = new Map<string, number[]>()
const llmHits = new Map<string, number[]>()

function getClientKey(req: NextRequest): string {
  const forwarded = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
  const realIp = req.headers.get('x-real-ip')?.trim()
  return forwarded || realIp || 'local'
}

function consumeRateLimit(bucket: Map<string, number[]>, key: string, max: number): boolean {
  const now = Date.now()
  const recent = (bucket.get(key) ?? []).filter(ts => now - ts < RATE_WINDOW_MS)
  if (recent.length >= max) {
    bucket.set(key, recent)
    return false
  }
  recent.push(now)
  bucket.set(key, recent)
  // Prevent unbounded growth across long-lived instances
  if (bucket.size > 1000) {
    bucket.forEach((list, k) => {
      if (list.every(ts => now - ts >= RATE_WINDOW_MS)) bucket.delete(k)
    })
  }
  return true
}

async function getAuthenticatedUserId(): Promise<string | null> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() || !process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim()) {
    return null
  }
  try {
    const supabase = createClient()
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser()
    return !error && user?.id ? user.id : null
  } catch {
    return null
  }
}

const OLLAMA_PLAN_SCHEMA = {
  type: 'object',
  required: ['reply', 'plan'],
  properties: {
    reply: { type: 'string' },
    plan: {
      type: 'object',
      properties: {
        subject: { type: 'string', enum: ['Mathematik', 'Deutsch', 'Sachunterricht (HSU)', 'Englisch'] },
        grade: { type: 'integer', enum: [1, 2, 3, 4] },
        topicId: { type: 'string' },
        cardKeys: { type: 'array', items: { type: 'string' } },
        showNotenraster: { type: 'boolean' },
        rowDensity: { type: 'integer', enum: [1, 2, 3, 4] },
        graphicStyle: { type: 'string', enum: ['classic', 'illustrated'] },
        documentTitle: { type: 'string' },
      },
    },
  },
}

async function tryOllamaQwen(
  systemPrompt: string,
  userPrompt: string
): Promise<{ text: string; model: string } | null> {
  const baseUrl = (process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434')
    .trim()
    .replace(/\/(v1|api)\/?$/i, '')
    .replace(/\/$/, '')
  const model = process.env.WORKSHEET_ASSISTANT_OLLAMA_MODEL || 'qwen2.5:7b'
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 45000)
  try {
    const res = await fetch(`${baseUrl}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        model,
        stream: false,
        format: OLLAMA_PLAN_SCHEMA,
        keep_alive: '10m',
        options: { temperature: 0.1, num_ctx: 6144, num_predict: 320 },
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
      }),
    })
    if (!res.ok) {
      console.warn('[worksheet-assistant] Ollama HTTP error:', res.status, await res.text().catch(() => ''))
      return null
    }
    const data = (await res.json()) as { message?: { content?: string } }
    const content = data.message?.content?.trim()
    return content ? { text: content, model } : null
  } catch (err) {
    console.warn('[worksheet-assistant] Ollama fetch error:', err)
    return null
  } finally {
    clearTimeout(timer)
  }
}

export async function POST(req: NextRequest) {
  try {
    const clientKey = getClientKey(req)
    if (!consumeRateLimit(totalHits, clientKey, MAX_TOTAL_PER_WINDOW)) {
      return NextResponse.json(
        { error: 'Zu viele Anfragen in kurzer Zeit. Bitte warte einen Moment.' },
        { status: 429, headers: { 'Cache-Control': 'private, no-store' } }
      )
    }

    let body: Partial<WorksheetAssistantRequest>
    try {
      const parsed = await req.json()
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        return NextResponse.json(
          { error: 'Ungültiges JSON-Format.' },
          { status: 400, headers: { 'Cache-Control': 'private, no-store' } }
        )
      }
      body = parsed as Partial<WorksheetAssistantRequest>
    } catch {
      return NextResponse.json(
        { error: 'Ungültiges JSON-Format.' },
        { status: 400, headers: { 'Cache-Control': 'private, no-store' } }
      )
    }
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : ''
    if (!rawMessage || rawMessage.length > 600) {
      return NextResponse.json(
        { error: 'Bitte gib eine kurze Anfrage (1–600 Zeichen) ein.' },
        { status: 400, headers: { 'Cache-Control': 'private, no-store' } }
      )
    }

    const rawState = body.currentState
    const safeActiveCards = Array.isArray(rawState?.activeCardKeys)
      ? rawState.activeCardKeys
          .filter((k): k is string => typeof k === 'string')
          .slice(0, 20)
          .map(k => applyPiiFilter(k.slice(0, 60)).filtered)
      : []
    const currentState = {
      subject: (typeof rawState?.subject === 'string' ? rawState.subject : 'Mathematik') as 'Mathematik' | 'Deutsch' | 'Sachunterricht (HSU)' | 'Englisch',
      grade: ([1, 2, 3, 4].includes(Number(rawState?.grade)) ? Number(rawState?.grade) : 1) as 1 | 2 | 3 | 4,
      topicId: typeof rawState?.topicId === 'string' ? applyPiiFilter(rawState.topicId.slice(0, 80)).filtered : undefined,
      topicTitle: typeof rawState?.topicTitle === 'string' ? applyPiiFilter(rawState.topicTitle.slice(0, 160)).filtered : undefined,
      activeCardKeys: safeActiveCards,
      demandPlans: rawState?.demandPlans && typeof rawState.demandPlans === 'object' ? rawState.demandPlans : {},
    }
    const preferAi = Boolean(body.preferAi)

    // 1. DSGVO PII filter before any processing or LLM call
    const piiResult = applyPiiFilter(rawMessage)
    const safeMessage = piiResult.filtered

    // 2. Fast 0-Euro deterministic planner (used directly unless preferAi is active or local planner is unsure)
    const local = buildLocalAssistantPlan(safeMessage, currentState)
    if (local.confident && !preferAi) {
      const response: WorksheetAssistantResponse = {
        reply: local.reply,
        plan: local.plan,
        source: 'local',
        hasChanges: Object.keys(local.plan).length > 0,
        needsClarification: local.needsClarification,
      }
      return NextResponse.json(response, { headers: { 'Cache-Control': 'private, no-store' } })
    }

    // 3. Protect external/local LLM compute: require signed-in user (except explicit local dev bypass),
    // respect ALLOW_LLM_GENERATION=false, and apply stricter per-user/minute LLM rate limit.
    const llmDisabled = process.env.ALLOW_LLM_GENERATION === 'false'
    const allowDevLlm =
      process.env.NODE_ENV === 'development' &&
      process.env.ALLOW_DEV_AUTH_BYPASS === 'true'
    const authUserId = !llmDisabled ? await getAuthenticatedUserId() : null
    const canUseLlm = !llmDisabled && (allowDevLlm || Boolean(authUserId))
    const llmRateKey = authUserId ? `u:${authUserId}` : clientKey

    if (!canUseLlm || !consumeRateLimit(llmHits, llmRateKey, MAX_LLM_PER_WINDOW)) {
      const fallbackResponse: WorksheetAssistantResponse = {
        reply: local.confident
          ? local.reply
          : preferAi && !canUseLlm && !llmDisabled
            ? 'Für die erweiterte Freitext-Erkennung bitte anmelden. Nenne sonst einfach Fach, Klasse und Thema (z. B. „Mathe Klasse 3 Schriftliche Addition“).'
            : local.reply,
        plan: local.plan,
        source: local.confident ? 'local' : 'local-fallback',
        hasChanges: Object.keys(local.plan).length > 0,
        needsClarification: local.needsClarification,
      }
      return NextResponse.json(fallbackResponse, { headers: { 'Cache-Control': 'private, no-store' } })
    }

    // 4. Direct LLM path: local Ollama (skipped on Vercel loopback) first, then optional Mistral Small (EU)
    const catalog = buildCompactCatalogSummary()
    const systemPrompt = [
      'Du bist der KI-Arbeitsblatt-Helfer für die Grundschule (Klassen 1–4, LehrplanPLUS Bayern: Mathematik, Deutsch, Sachunterricht (HSU), Englisch).',
      'Übersetze den Wunsch der Lehrkraft in EIN valides JSON-Objekt mit dieser Struktur:',
      '{"reply":"Kurze freundliche Bestätigung auf Deutsch (1 Satz)","plan":{"subject":"Mathematik"|"Deutsch"|"Sachunterricht (HSU)"|"Englisch","grade":1|2|3|4,"topicId":"...","cardKeys":["..."],"demandPlans":{"cardKey":["AB_I","AB_I","AB_II"]},"cardLevels":{"cardKey":"AB I"|"AB II"|"AB III"},"showNotenraster":true|false,"rowDensity":1|2|3|4,"graphicStyle":"classic"|"illustrated","documentTitle":"..."}}',
      'Regeln:',
      '- Nutze NUR exakte topicId und cardKeys aus dem folgenden Katalog (Spalte 3 = topicId, Spalte 5 = [cardKeys])!',
      '- Wähle nur die 1–2 passendsten cardKeys aus (nicht alle!).',
      '- Setze showNotenraster:true wenn nach Probearbeit, Klassenarbeit, Lernzielkontrolle oder Punkten/Noten gefragt wird.',
      '- Beispiel: "Englisch 3. Klasse Haustiere Gespräche" -> {"reply":"Ich habe Englisch Klasse 3 zum Thema Animals mit Mini-Dialogen eingestellt.","plan":{"subject":"Englisch","grade":3,"topicId":"animals","cardKeys":["Mini-Dialoge (en-GB)"]}}',
      '',
      'Katalog (Fach|Klasse|topicId|Titel|[cardKeys]):',
      catalog,
    ].join('\n')

    const userPrompt = `Aktueller Stand: Fach ${currentState.subject || 'Mathematik'}, Klasse ${currentState.grade}, Thema: ${currentState.topicTitle || currentState.topicId || 'keins'}, aktive Karten: [${currentState.activeCardKeys.join(', ')}].\nWunsch der Lehrkraft: ${safeMessage}`

    const parseAndRespond = (
      rawText: string,
      source: 'ollama' | 'mistral',
      model?: string
    ): WorksheetAssistantResponse | null => {
      const jsonMatch = rawText.match(/\{[\s\S]*\}/)
      if (!jsonMatch) return null
      const parsed = JSON.parse(jsonMatch[0]) as { reply?: string; plan?: Partial<WorksheetAssistantActionPlan> }
      const rawPlan = (parsed?.plan && typeof parsed.plan === 'object' ? parsed.plan : parsed) as Record<string, unknown>
      if (typeof rawPlan.subject === 'string') {
        if (/^mathe/i.test(rawPlan.subject)) rawPlan.subject = 'Mathematik'
        else if (/^hsu|sachunterricht/i.test(rawPlan.subject)) rawPlan.subject = 'Sachunterricht (HSU)'
        else if (/^deutsch/i.test(rawPlan.subject)) rawPlan.subject = 'Deutsch'
        else if (/^engl/i.test(rawPlan.subject)) rawPlan.subject = 'Englisch'
      }
      const sanitized = sanitizeAssistantPlan(rawPlan as Partial<WorksheetAssistantActionPlan>, currentState)
      const hasChanges = Object.keys(sanitized).length > 0
      const reply = typeof parsed?.reply === 'string' && parsed.reply.trim()
        ? parsed.reply.trim()
        : hasChanges
        ? 'Ich habe dein Arbeitsblatt nach deinem Wunsch angepasst.'
        : 'Welches Fach, welche Klasse und welches Thema möchtest du erstellen?'
      if (!hasChanges && local.confident) return null
      return {
        reply,
        plan: sanitized,
        source,
        model,
        hasChanges,
        needsClarification: !hasChanges,
      }
    }

    // 4a. Local Qwen via Ollama (only when not targeting loopback on Vercel)
    const configuredOllamaUrl = (process.env.OLLAMA_BASE_URL || 'http://127.0.0.1:11434').trim()
    const isVercelLoopback =
      process.env.VERCEL === '1' &&
      /^https?:\/\/(127\.0\.0\.1|localhost)(:\d+)?(\/|$)/i.test(configuredOllamaUrl)
    if (!isVercelLoopback) {
      try {
        const ollamaRes = await tryOllamaQwen(systemPrompt, userPrompt)
        if (ollamaRes) {
          const built = parseAndRespond(ollamaRes.text, 'ollama', ollamaRes.model)
          if (built) return NextResponse.json(built, { headers: { 'Cache-Control': 'private, no-store' } })
        }
      } catch (ollamaErr) {
        console.warn('[worksheet-assistant] Ollama Qwen fallback:', ollamaErr)
      }
    }

    // 3b. Optional Mistral Small (EU) if MISTRAL_API_KEY is configured
    const hasMistralKey = Boolean(process.env.MISTRAL_API_KEY && process.env.MISTRAL_API_KEY.trim())
    if (hasMistralKey) {
      try {
        const { text } = await generateText({
          model: mistral('mistral-small-latest'),
          system: systemPrompt,
          prompt: userPrompt,
          maxOutputTokens: 420,
          temperature: 0.2,
        })
        const built = parseAndRespond(text, 'mistral', 'mistral-small-latest')
        if (built) return NextResponse.json(built, { headers: { 'Cache-Control': 'private, no-store' } })
      } catch (aiErr) {
        console.warn('[worksheet-assistant] Mistral fallback to local planner:', aiErr)
      }
    }

    // 4. Deterministic fallback if no LLM was reachable or returned no actionable changes
    const fallbackResponse: WorksheetAssistantResponse = {
      reply: local.reply,
      plan: local.plan,
      source: local.confident ? 'local' : 'local-fallback',
      hasChanges: Object.keys(local.plan).length > 0,
      needsClarification: local.needsClarification,
    }
    return NextResponse.json(fallbackResponse, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch (err) {
    console.error('[worksheet-assistant] Error:', err)
    return NextResponse.json(
      { error: 'Anfrage konnte nicht verarbeitet werden.' },
      { status: 500, headers: { 'Cache-Control': 'private, no-store' } }
    )
  }
}
