import { MATH_TASK_REGISTRY, type MathTopicModule } from './curriculum/mathe/mathTaskRegistry'
import {
  LEHRPLAN_DEUTSCH_KLASSE_1,
  LEHRPLAN_DEUTSCH_KLASSE_2,
  LEHRPLAN_DEUTSCH_KLASSE_3,
  LEHRPLAN_DEUTSCH_KLASSE_4,
  type DeutschThema,
} from './curriculum/deutsch/deutsch'
import { HSU_LABELS, HSU_TOPICS } from './curriculum/sachunterricht/hsu'
import { ENGLISH_MATCHING_LABEL, ENGLISH_TOPICS } from './curriculum/englisch/englisch'
import type { MathTaskDemandLevel } from './mathTaskDemandPlan'
import type {
  AssistantSubject,
  WorksheetAssistantActionPlan,
  WorksheetAssistantCurrentState,
} from './worksheetAssistantTypes'

function normalizeText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

function tokenize(input: string): string[] {
  return normalizeText(input)
    .split(/\s+/)
    .filter(w => w.length >= 2)
}

function detectGrade(msg: string): (1 | 2 | 3 | 4) | undefined {
  const m = msg.match(/\b(?:klasse|kl\.?|jahrgang|jg\.?)\s*([1-4])\b/i)
  if (m) return Number(m[1]) as 1 | 2 | 3 | 4
  const m2 = msg.match(/\b([1-4])\.\s*klasse\b/i)
  if (m2) return Number(m2[1]) as 1 | 2 | 3 | 4
  const m3 = msg.match(/\bk([1-4])\b/i)
  if (m3) return Number(m3[1]) as 1 | 2 | 3 | 4
  if (/\berste(?:n|r)?\s+klasse\b/i.test(msg)) return 1
  if (/\bzweite(?:n|r)?\s+klasse\b/i.test(msg)) return 2
  if (/\bdritte(?:n|r)?\s+klasse\b/i.test(msg)) return 3
  if (/\bvierte(?:n|r)?\s+klasse\b/i.test(msg)) return 4
  return undefined
}

function detectRowDensity(msg: string): (1 | 2 | 3 | 4) | undefined {
  const m = msg.match(/\b([1-4])\s*(?:aufgaben?\s*)?(?:pro|je|in\s+einer)\s*(?:zeile|reihe)\b/i)
  if (m) return Number(m[1]) as 1 | 2 | 3 | 4
  if (/\b(?:eine|nur\s+1)\s+aufgabe\s+pro\s+zeile\b/i.test(msg)) return 1
  if (/\bzwei\s+(?:aufgaben\s+)?pro\s+zeile\b/i.test(msg)) return 2
  if (/\bdrei\s+(?:aufgaben\s+)?pro\s+zeile\b/i.test(msg)) return 3
  if (/\bvier\s+(?:aufgaben\s+)?pro\s+zeile\b/i.test(msg)) return 4
  return undefined
}

function detectGraphicStyle(msg: string): 'classic' | 'illustrated' | undefined {
  if (/\b(illustriert|illustration|mit\s+bildern|bilder\s+an|bunt|schulbuchstil)\b/i.test(msg)) {
    return 'illustrated'
  }
  if (/\b(normal\s+gezeichnet|klassisch|ohne\s+bilder|schlicht|einfach\s+gezeichnet)\b/i.test(msg)) {
    return 'classic'
  }
  return undefined
}

function detectCustomTitle(msg: string): string | undefined {
  const m = msg.match(/(?:titel|ueberschrift|überschrift)\s*[:=]\s*["„]?([^"\n”]+)["”]?/i)
  if (m && m[1].trim().length >= 2) return m[1].trim().slice(0, 90)
  return undefined
}

function parseDemandCounts(msg: string): { ab1: number; ab2: number; ab3: number; isAdditive: boolean; matched: boolean } {
  const isAdditive = /\b(noch|dazu|hinzufuegen|hinzufügen|mehr|ergaenz|ergänz)\b/i.test(msg)
  if (/\bkurzuebung|kurzübung\b/i.test(msg)) {
    return { ab1: 4, ab2: 1, ab3: 0, isAdditive: false, matched: true }
  }
  let ab1 = 0
  let ab2 = 0
  let ab3 = 0
  let matched = false

  const m1 = msg.match(/\b(\d{1,2})\s*(?:x\s*)?(?:leichte|einfache|ab\s*1|ab\s*i\b|ueben|üben|basis)/i)
  if (m1) { ab1 = Math.min(12, Number(m1[1])); matched = true }

  const m2 = msg.match(/\b(\d{1,2})\s*(?:x\s*)?(?:mittlere|mittel|mit\s+uebertrag|mit\s+übertrag|ab\s*2|ab\s*ii\b|entdecken|anwenden)/i)
  if (m2) { ab2 = Math.min(12, Number(m2[1])); matched = true }

  const m3 = msg.match(/\b(\d{1,2})\s*(?:x\s*)?(?:schwere|schwer|knobel|knobelaufgaben|begruenden|begründen|ab\s*3|ab\s*iii\b|profi|stern)/i)
  if (m3) { ab3 = Math.min(12, Number(m3[1])); matched = true }

  if (!matched && isAdditive) {
    const mGen = msg.match(/\bnoch\s+(\d{1,2})\s+aufgaben?\b/i)
    if (mGen) {
      ab1 = Math.min(8, Number(mGen[1]))
      matched = true
    }
  }

  return { ab1, ab2, ab3, isAdditive, matched }
}

function buildLevelsArray(ab1: number, ab2: number, ab3: number): MathTaskDemandLevel[] {
  const levels: MathTaskDemandLevel[] = [
    ...Array<MathTaskDemandLevel>(Math.max(0, Math.min(12, ab1))).fill('AB_I'),
    ...Array<MathTaskDemandLevel>(Math.max(0, Math.min(12, ab2))).fill('AB_II'),
    ...Array<MathTaskDemandLevel>(Math.max(0, Math.min(12, ab3))).fill('AB_III'),
  ]
  return levels.slice(0, 24)
}

const KEYWORD_SYNONYMS: Record<string, string[]> = {
  schuettelboxen: ['schuettelbox', 'schuettelboxen', 'zerlegen', 'verliebte'],
  rechenhaeuser: ['rechenhaus', 'rechenhaeuser', 'haus', 'haeuser'],
  rechendreiecke: ['rechendreieck', 'rechendreiecke', 'dreieck'],
  zahlenmauern: ['zahlenmauer', 'zahlenmauern', 'mauer'],
  zahlenmauern_k3: ['zahlenmauer', 'zahlenmauern', 'mauer'],
  zwanzigerfeld: ['punktefeld', 'zwanzigerfeld', 'zehnerfeld'],
  schriftlich_addition: ['schriftlich addition', 'schriftliche addition', 'schriftlich plus', 'schriftlich addieren'],
  schriftlich_subtraktion: ['schriftlich subtraktion', 'schriftliche subtraktion', 'schriftlich minus', 'schriftlich subtrahieren'],
  schriftlich_multiplikation: ['schriftlich multiplikation', 'schriftliche multiplikation', 'schriftlich mal'],
  schriftlich_division: ['schriftlich division', 'schriftliche division', 'schriftlich geteilt'],
  bruchteile_groessen_k4: ['bruchteile', 'brueche', 'viertel', 'halb'],
  flaecheninhalt_einzeln: ['flaeche', 'flaecheninhalt', 'rechteck', 'quadrat'],
  umfang_einzeln: ['umfang'],
  waagen_gewicht: ['waage', 'waagen', 'gewicht', 'gewichte'],
  messbecher_fuellstand: ['messbecher', 'liter', 'milliliter', 'hohlmasse'],
  uhrzeit_ablesen: ['uhr', 'uhrzeit', 'uhren'],
  uhrzeit_ablesen_k2: ['uhr', 'uhrzeit', 'uhren'],
  zeitpunkt_zeitdauer: ['zeitdauer', 'zeitspanne', 'fahrplan', 'uhrzeit'],
  geld_zaehlen: ['geld', 'euro', 'cent', 'muenzen'],
  geld_komma: ['geld', 'euro', 'komma'],
  geld_schriftlich: ['geld', 'euro', 'schriftlich'],
  einmaleins: ['einmaleins', '1x1', 'malaufgaben'],
  division: ['division', 'geteilt', 'teilen'],
  sachaufgaben: ['sachaufgabe', 'sachaufgaben', 'textaufgabe', 'rechengeschichte'],
  sachaufgaben_k2: ['sachaufgabe', 'sachaufgaben', 'textaufgabe'],
  sachaufgaben_k3: ['sachaufgabe', 'sachaufgaben', 'textaufgabe'],
  sachaufgaben_k4: ['sachaufgabe', 'sachaufgaben', 'textaufgabe'],
  wuerfelnetze: ['wuerfelnetz', 'wuerfelnetze', 'koerpernetz'],
  wuerfelgebaeude_bauplan: ['bauplan', 'bauplaene', 'wuerfelgebaeude'],
  balkendiagramm_k3: ['diagramm', 'saeulendiagramm', 'balkendiagramm'],
  wahrscheinlichkeit_k3: ['wahrscheinlichkeit', 'zufall', 'kugeln'],
  stellenwert_million: ['million', 'stellenwert', 'stellenwerttafel'],
  stellenwert_hze_einzeln: ['stellenwert', 'stellenwerttafel', 'hze'],
}

function scoreTopicAndCards(
  msg: string,
  targetGrade: (1 | 2 | 3 | 4) | undefined
): { topic: MathTopicModule; matchedCards: string[]; score: number } | undefined {
  const normMsg = normalizeText(msg)
  const msgTokens = tokenize(msg)
  if (!msgTokens.length) return undefined

  const candidates = targetGrade
    ? MATH_TASK_REGISTRY.filter(t => t.grade === targetGrade)
    : MATH_TASK_REGISTRY

  let best: { topic: MathTopicModule; matchedCards: string[]; score: number } | undefined

  for (const topic of candidates) {
    let score = 0
    const topicNorm = normalizeText(topic.title)
    const topicTokens = tokenize(topic.title)

    for (const tok of msgTokens) {
      if (tok.length >= 3 && topicNorm.includes(tok)) score += 3
      if (topicTokens.includes(tok)) score += 2
    }

    const matchedCards: { key: string; cScore: number }[] = []
    for (const card of topic.cards) {
      if (!card.individual) continue
      let cScore = 0
      const labelNorm = normalizeText(card.label)
      for (const tok of msgTokens) {
        if (tok.length >= 4 && labelNorm.includes(tok)) cScore += 4
      }
      const syns = KEYWORD_SYNONYMS[card.type] || []
      for (const syn of syns) {
        if (normMsg.includes(syn)) cScore += 8
      }
      if (cScore > 0) {
        matchedCards.push({ key: card.type, cScore })
        score += cScore
      }
    }

    if (score >= 6 && (!best || score > best.score)) {
      matchedCards.sort((a, b) => b.cScore - a.cScore)
      const topScore = matchedCards[0]?.cScore ?? 0
      const strongCards = matchedCards.filter(m => m.cScore >= Math.max(4, topScore * 0.65))
      best = {
        topic,
        matchedCards: strongCards.slice(0, 4).map(m => m.key),
        score,
      }
    }
  }

  return best
}

/**
 * Pure 0-Euro deterministic German planner for fast, reliable worksheet building
 * and editing without requiring an external LLM call.
 */
function detectSubject(msg: string): AssistantSubject | undefined {
  if (/\b(deutsch|wortarten|silben|anlaut|rechtschreibung|satzglieder|umstellprobe|das\s+oder\s+dass|abschreib|koenigsbuchstaben|königsbuchstaben|zeitformen|wörtliche\s+rede|woertliche\s+rede|vier\s+fälle|vier\s+faelle|reimwörter|reimwoerter)\b/i.test(msg)) {
    return 'Deutsch'
  }
  if (/\b(hsu|sachunterricht|heimat|blütenpflanze|bluetenpflanze|pflanze|körperteile|koerperteile|zeitstrahl|sachwissen|jahreszeiten|wasserkreislauf|verkehr|ernährung|ernaehrung|sinne|wald|bayern)\b/i.test(msg)) {
    return 'Sachunterricht (HSU)'
  }
  if (/\b(englisch|english|vocabulary|vokabeln|suchsel\s+englisch|animals|school|colours|colors|family|food|clothes|hobbies)\b/i.test(msg)) {
    return 'Englisch'
  }
  if (/\b(mathe|mathematik|rechnen|einmaleins|zahlenmauer|rechenhaus|schüttelbox|schuettelbox|bruchteile|schriftlich)\b/i.test(msg)) {
    return 'Mathematik'
  }
  return undefined
}

const DEUTSCH_BY_GRADE: Record<1 | 2 | 3 | 4, DeutschThema[]> = {
  1: LEHRPLAN_DEUTSCH_KLASSE_1,
  2: LEHRPLAN_DEUTSCH_KLASSE_2,
  3: LEHRPLAN_DEUTSCH_KLASSE_3,
  4: LEHRPLAN_DEUTSCH_KLASSE_4,
}

const STOP_TOKENS = new Set(['klasse', 'kl', 'fach', 'thema', 'arbeitsblatt', 'deutsch', 'englisch', 'hsu', 'sachunterricht', 'mathe', 'mathematik', 'suchsel', 'kreuzwortraetsel', 'bitte', 'mach', 'erstelle', 'fuer', 'mit', 'und', 'der', 'die', 'das'])
function topicTokens(input: string): string[] {
  return tokenize(input).filter(t => !STOP_TOKENS.has(t))
}

function matchDeutschTopic(msg: string, gradeHint?: 1 | 2 | 3 | 4): { grade: 1 | 2 | 3 | 4; topic: DeutschThema } | undefined {
  const tokens = topicTokens(msg)
  const grades: (1 | 2 | 3 | 4)[] = gradeHint ? [gradeHint] : [1, 2, 3, 4]
  let best: { grade: 1 | 2 | 3 | 4; topic: DeutschThema; score: number } | undefined
  for (const g of grades) {
    for (const topic of DEUTSCH_BY_GRADE[g]) {
      let score = 0
      const labelNorm = normalizeText(topic.label)
      const typesNorm = normalizeText(topic.erlaubteAufgabentypen.join(' '))
      for (const tok of tokens) {
        if (tok.length >= 3 && labelNorm.includes(tok)) score += 4
        if (tok.length >= 4 && typesNorm.includes(tok)) score += 3
      }
      if (!best || score > best.score) best = { grade: g, topic, score }
    }
  }
  if (best && best.score > 0) return { grade: best.grade, topic: best.topic }
  const fallbackG = gradeHint || 1
  return DEUTSCH_BY_GRADE[fallbackG][0] ? { grade: fallbackG, topic: DEUTSCH_BY_GRADE[fallbackG][0] } : undefined
}

function matchHsuTopic(msg: string, gradeHint?: 1 | 2 | 3 | 4) {
  const tokens = topicTokens(msg)
  const candidates = gradeHint ? HSU_TOPICS.filter(t => t.grades.includes(gradeHint)) : HSU_TOPICS
  let best = candidates[0] || HSU_TOPICS[0]
  let bestScore = -1
  for (const topic of candidates) {
    let score = 0
    const labelNorm = normalizeText(topic.label + ' ' + topic.competence)
    for (const tok of tokens) {
      if (tok.length >= 3 && labelNorm.includes(tok)) score += 4
    }
    if (score > bestScore) {
      bestScore = score
      best = topic
    }
  }
  const grade = (gradeHint && best.grades.includes(gradeHint) ? gradeHint : best.grades[0]) as 1 | 2 | 3 | 4
  return { grade, topic: best }
}

function matchEnglishTopic(msg: string, gradeHint?: 1 | 2 | 3 | 4) {
  const tokens = topicTokens(msg)
  const grade: 3 | 4 = gradeHint === 4 ? 4 : 3
  let best = ENGLISH_TOPICS[0]
  let bestScore = -1
  for (const topic of ENGLISH_TOPICS) {
    let score = 0
    const labelNorm = normalizeText(topic.label + ' ' + topic.id)
    for (const tok of tokens) {
      if (tok.length >= 3 && labelNorm.includes(tok)) score += 4
    }
    if (score > bestScore) {
      bestScore = score
      best = topic
    }
  }
  const wantSearch = /\bsuchsel|wordsearch\b/i.test(msg)
  const wantCross = /\bkreuzwort|crossword\b/i.test(msg)
  const cards = wantSearch
    ? ['Suchsel (Wörter finden)']
    : wantCross
    ? ['Kreuzworträtsel']
    : [ENGLISH_MATCHING_LABEL]
  return { grade, topic: best, cards }
}

export function buildLocalAssistantPlan(
  message: string,
  currentState: WorksheetAssistantCurrentState
): { plan: WorksheetAssistantActionPlan; reply: string; confident: boolean } {
  const plan: WorksheetAssistantActionPlan = {}
  const notes: string[] = []

  const reqSubject = detectSubject(message)
  const reqGrade = detectGrade(message)
  const density = detectRowDensity(message)
  const style = detectGraphicStyle(message)
  const title = detectCustomTitle(message)
  const counts = parseDemandCounts(message)
  const msgWithoutTitle = message.replace(/(?:titel|ueberschrift|überschrift)\s*[:=]\s*["„]?[^"\n”]+["”]?/i, '').trim()

  if (density) {
    plan.rowDensity = density
    notes.push(`${density} Aufgabe${density === 1 ? '' : 'n'} pro Zeile`)
  }
  if (style) {
    plan.graphicStyle = style
    notes.push(`Stil „${style === 'illustrated' ? 'Illustriert' : 'Normal gezeichnet'}“`)
  }
  if (title) {
    plan.documentTitle = title
    notes.push(`Titel „${title}“`)
  }

  // Non-math subject routing (Deutsch, Sachunterricht/HSU, Englisch)
  const effectiveSubject = reqSubject || currentState.subject || 'Mathematik'
  if (reqSubject && reqSubject !== 'Mathematik') {
    plan.subject = reqSubject
    if (reqSubject === 'Deutsch') {
      const m = matchDeutschTopic(msgWithoutTitle, reqGrade)
      if (m) {
        plan.grade = m.grade
        plan.topicId = m.topic.id
        plan.topicTitle = m.topic.label
        plan.cardKeys = m.topic.erlaubteAufgabentypen.slice(0, 2)
        notes.unshift(`Deutsch Klasse ${m.grade} · ${m.topic.label}`)
      }
    } else if (reqSubject === 'Sachunterricht (HSU)') {
      const m = matchHsuTopic(msgWithoutTitle, reqGrade)
      plan.grade = m.grade
      plan.topicId = m.topic.id
      plan.topicTitle = m.topic.label
      plan.cardKeys = m.topic.types.map(t => HSU_LABELS[t] || t)
      notes.unshift(`HSU Klasse ${m.grade} · ${m.topic.label}`)
    } else if (reqSubject === 'Englisch') {
      const m = matchEnglishTopic(msgWithoutTitle, reqGrade)
      plan.grade = m.grade
      plan.topicId = m.topic.id
      plan.topicTitle = m.topic.label
      plan.cardKeys = m.cards
      notes.unshift(`Englisch Klasse ${m.grade} · ${m.topic.label}`)
    }
    return {
      plan,
      reply: `Erledigt! Ich habe umgestellt auf: ${notes.join(' · ')}.`,
      confident: true,
    }
  }

  const match =
    effectiveSubject === 'Mathematik' && !(counts.isAdditive && !reqGrade)
      ? scoreTopicAndCards(msgWithoutTitle, reqGrade)
      : undefined

  if (match) {
    plan.grade = match.topic.grade
    plan.topicId = match.topic.id
    plan.topicTitle = match.topic.title
    const individualKeys = match.topic.cards.filter(c => c.individual).map(c => c.type)
    const chosenKeys = match.matchedCards.length > 0 ? match.matchedCards : individualKeys.slice(0, 2)
    plan.cardKeys = chosenKeys

    const levels: MathTaskDemandLevel[] = counts.matched
      ? buildLevelsArray(counts.ab1, counts.ab2, counts.ab3)
      : ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II']

    plan.demandPlans = Object.fromEntries(chosenKeys.map(k => [k, levels]))
    notes.unshift(`Klasse ${match.topic.grade} · ${match.topic.title} (${chosenKeys.length} Aufgabentyp${chosenKeys.length === 1 ? '' : 'en'})`)
  } else if (counts.matched && currentState.activeCardKeys.length > 0) {
    const nextPlans: Record<string, MathTaskDemandLevel[]> = {}
    for (const key of currentState.activeCardKeys) {
      const existing = currentState.demandPlans[key] || ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II']
      const added = buildLevelsArray(counts.ab1, counts.ab2, counts.ab3)
      nextPlans[key] = counts.isAdditive ? [...existing, ...added].slice(0, 24) : added
    }
    plan.demandPlans = nextPlans
    notes.push(
      counts.isAdditive
        ? `Aufgaben ergänzt (+${counts.ab1 + counts.ab2 + counts.ab3})`
        : `Aufgabenverteilung angepasst (${counts.ab1}× AB I, ${counts.ab2}× AB II, ${counts.ab3}× AB III)`
    )
  } else if (reqGrade && reqGrade !== currentState.grade) {
    const firstTopic = MATH_TASK_REGISTRY.find(t => t.grade === reqGrade)
    if (firstTopic) {
      plan.grade = reqGrade
      plan.topicId = firstTopic.id
      plan.topicTitle = firstTopic.title
      const firstCards = firstTopic.cards.filter(c => c.individual).slice(0, 2).map(c => c.type)
      plan.cardKeys = firstCards
      plan.demandPlans = Object.fromEntries(firstCards.map(k => [k, ['AB_I', 'AB_I', 'AB_I', 'AB_I', 'AB_II'] as MathTaskDemandLevel[]]))
      notes.unshift(`Klasse ${reqGrade} · ${firstTopic.title}`)
    }
  }

  const hasChanges = Object.keys(plan).length > 0
  // Confident when we matched either a concrete topic/cards OR direct settings/count changes without creative story rewrite requests
  const wantsCreativeRewrite = /\b(geschichte|thema\s+(?:fussball|fußball|pferde|dino|herbst|weihnachten|ostern|tier|bauernhof)|umschreiben|formuliere)\b/i.test(message)
  const confident = hasChanges && !wantsCreativeRewrite

  const reply = hasChanges
    ? `Erledigt! Ich habe dein Arbeitsblatt angepasst: ${notes.join(' · ')}.`
    : 'Ich konnte noch keinen konkreten Mathe-Wunsch erkennen. Nenne z. B. Klasse, Thema und gewünschte Aufgaben (z. B. „Klasse 3 Schriftliche Addition, 4 leichte und 2 mit Übertrag“).'

  return { plan, reply, confident }
}

/**
 * Strictly validates any AI-generated plan against MATH_TASK_REGISTRY so
 * hallucinated topic IDs, card keys, or out-of-range quantities are impossible.
 */
export function sanitizeAssistantPlan(
  raw: Partial<WorksheetAssistantActionPlan> | null | undefined,
  currentState: WorksheetAssistantCurrentState
): WorksheetAssistantActionPlan {
  if (!raw || typeof raw !== 'object') return {}
  const clean: WorksheetAssistantActionPlan = {}

  const validLevels = new Set<MathTaskDemandLevel>(['AB_I', 'AB_II', 'AB_III'])

  let resolvedTopic: MathTopicModule | undefined
  if (typeof raw.topicId === 'string') {
    resolvedTopic = MATH_TASK_REGISTRY.find(t => t.id === raw.topicId)
  }
  if (resolvedTopic) {
    clean.grade = resolvedTopic.grade
    clean.topicId = resolvedTopic.id
    clean.topicTitle = resolvedTopic.title
  } else if (raw.grade && [1, 2, 3, 4].includes(raw.grade)) {
    clean.grade = raw.grade
  }

  const topicForCards =
    resolvedTopic ||
    (currentState.topicId ? MATH_TASK_REGISTRY.find(t => t.id === currentState.topicId) : undefined)

  if (Array.isArray(raw.cardKeys) && topicForCards) {
    const allowed = new Set(topicForCards.cards.filter(c => c.individual).map(c => c.type))
    const filtered = raw.cardKeys.filter((k): k is string => typeof k === 'string' && allowed.has(k))
    if (filtered.length > 0) clean.cardKeys = filtered.slice(0, 6)
  }

  if (raw.demandPlans && typeof raw.demandPlans === 'object') {
    const allowed = topicForCards ? new Set(topicForCards.cards.filter(c => c.individual).map(c => c.type)) : null
    const nextPlans: Record<string, MathTaskDemandLevel[]> = {}
    for (const [key, arr] of Object.entries(raw.demandPlans)) {
      if (allowed && !allowed.has(key)) continue
      if (!Array.isArray(arr)) continue
      const lvls = arr.filter((l): l is MathTaskDemandLevel => validLevels.has(l as MathTaskDemandLevel)).slice(0, 24)
      if (lvls.length > 0) nextPlans[key] = lvls
    }
    if (Object.keys(nextPlans).length > 0) clean.demandPlans = nextPlans
  }

  if (raw.rowDensity && [1, 2, 3, 4].includes(raw.rowDensity)) {
    clean.rowDensity = raw.rowDensity
  }
  if (raw.graphicStyle === 'classic' || raw.graphicStyle === 'illustrated') {
    clean.graphicStyle = raw.graphicStyle
  }
  if (typeof raw.documentTitle === 'string' && raw.documentTitle.trim().length >= 2) {
    clean.documentTitle = raw.documentTitle.trim().slice(0, 90)
  }
  if (typeof raw.customInstruction === 'string' && raw.customInstruction.trim().length >= 3) {
    clean.customInstruction = raw.customInstruction.trim().slice(0, 200)
  }

  return clean
}

/** Compact registry index for the Mistral system prompt (~400 tokens total). */
export function buildCompactCatalogSummary(gradeHint?: 1 | 2 | 3 | 4): string {
  const topics = gradeHint ? MATH_TASK_REGISTRY.filter(t => t.grade === gradeHint) : MATH_TASK_REGISTRY
  return topics
    .map(t => {
      const cards = t.cards.filter(c => c.individual).map(c => c.type).join(',')
      return `K${t.grade}|${t.id}|${t.title}|[${cards}]`
    })
    .join('\n')
}
