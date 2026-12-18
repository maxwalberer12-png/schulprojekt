import { NextRequest, NextResponse } from 'next/server'
import { generateText } from 'ai'
import { mistral } from '@ai-sdk/mistral'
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

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as Partial<WorksheetAssistantRequest>
    const rawMessage = typeof body.message === 'string' ? body.message.trim() : ''
    if (!rawMessage || rawMessage.length > 600) {
      return NextResponse.json(
        { error: 'Bitte gib eine kurze Anfrage (1–600 Zeichen) ein.' },
        { status: 400 }
      )
    }

    const currentState = body.currentState || {
      subject: 'Mathematik' as const,
      grade: 1 as const,
      activeCardKeys: [],
      demandPlans: {},
    }

    // 1. DSGVO PII filter before any processing or external API call
    const piiResult = applyPiiFilter(rawMessage)
    const safeMessage = piiResult.filtered

    // 2. Fast 0-Euro local planner for deterministic commands & clear 4-subject requests
    const local = buildLocalAssistantPlan(safeMessage, currentState)
    const hasMistralKey = Boolean(process.env.MISTRAL_API_KEY && process.env.MISTRAL_API_KEY.trim())

    if (local.confident || !hasMistralKey) {
      const response: WorksheetAssistantResponse = {
        reply: local.reply,
        plan: local.plan,
        source: local.confident ? 'local' : 'local-fallback',
        hasChanges: Object.keys(local.plan).length > 0,
        needsClarification: local.needsClarification,
      }
      return NextResponse.json(response)
    }

    // 3. Mistral Small (EU, ultra-low cost) for free-form teacher requests across all 4 subjects
    const catalog = buildCompactCatalogSummary()
    const systemPrompt = [
      'Du bist der KI-Arbeitsblatt-Helfer für die Grundschule (Klassen 1–4, LehrplanPLUS Bayern: Mathematik, Deutsch, Sachunterricht (HSU), Englisch).',
      'Übersetze den Wunsch der Lehrkraft in EIN valides JSON-Objekt (ohne Markdown-Codeblock) mit dieser Struktur:',
      '{"reply":"Kurze freundliche Bestätigung auf Deutsch (1 Satz)","plan":{"subject":"Mathematik"|"Deutsch"|"Sachunterricht (HSU)"|"Englisch","grade":1|2|3|4,"topicId":"...","cardKeys":["..."],"demandPlans":{"cardKey":["AB_I","AB_I","AB_II"]},"cardLevels":{"cardKey":"AB I"|"AB II"|"AB III"},"showNotenraster":true|false,"rowDensity":1|2|3|4,"graphicStyle":"classic"|"illustrated","documentTitle":"..."}}',
      'Regeln:',
      '- Nutze NUR topicId und cardKeys aus dem folgenden Katalog!',
      '- Lasse Felder in "plan" weg, die nicht geändert werden sollen.',
      '- Setze showNotenraster:true wenn nach Probearbeit, Klassenarbeit, Lernzielkontrolle oder Punkten/Noten gefragt wird.',
      '- Maximal 12 Aufgaben pro Karte.',
      '',
      'Katalog (Fach|Klasse|topicId|Titel|[cardKeys]):',
      catalog,
    ].join('\n')

    const userPrompt = `Aktueller Stand: Fach ${currentState.subject || 'Mathematik'}, Klasse ${currentState.grade}, Thema: ${currentState.topicTitle || currentState.topicId || 'keins'}, aktive Karten: [${currentState.activeCardKeys.join(', ')}].\nWunsch der Lehrkraft: ${safeMessage}`

    try {
      const { text } = await generateText({
        model: mistral('mistral-small-latest'),
        system: systemPrompt,
        prompt: userPrompt,
        maxOutputTokens: 420,
        temperature: 0.2,
      })

      const jsonMatch = text.match(/\{[\s\S]*\}/)
      const parsed = jsonMatch ? (JSON.parse(jsonMatch[0]) as { reply?: string; plan?: Partial<WorksheetAssistantActionPlan> }) : null
      const sanitized = sanitizeAssistantPlan(parsed?.plan, currentState)
      const hasChanges = Object.keys(sanitized).length > 0

      if (hasChanges) {
        const response: WorksheetAssistantResponse = {
          reply: typeof parsed?.reply === 'string' && parsed.reply.trim()
            ? parsed.reply.trim()
            : 'Ich habe dein Arbeitsblatt nach deinem Wunsch angepasst.',
          plan: sanitized,
          source: 'mistral',
          hasChanges: true,
        }
        return NextResponse.json(response)
      }
    } catch (aiErr) {
      console.warn('[worksheet-assistant] Mistral fallback to local planner:', aiErr)
    }

    // Fallback to local result if Mistral returned no actionable changes or errored
    const fallbackResponse: WorksheetAssistantResponse = {
      reply: local.reply,
      plan: local.plan,
      source: 'local-fallback',
      hasChanges: Object.keys(local.plan).length > 0,
      needsClarification: local.needsClarification,
    }
    return NextResponse.json(fallbackResponse)
  } catch (err) {
    console.error('[worksheet-assistant] Error:', err)
    return NextResponse.json(
      { error: 'Anfrage konnte nicht verarbeitet werden.' },
      { status: 500 }
    )
  }
}
