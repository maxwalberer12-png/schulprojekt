import { MATH_TASK_REGISTRY } from '../curriculum/mathe/mathTaskRegistry'
import {
  DEUTSCH_KEY_TO_LABEL_MAP,
  LEHRPLAN_DEUTSCH_KLASSE_1,
  LEHRPLAN_DEUTSCH_KLASSE_2,
  LEHRPLAN_DEUTSCH_KLASSE_3,
  LEHRPLAN_DEUTSCH_KLASSE_4,
  type DeutschThema,
} from '../curriculum/deutsch/deutsch'
import { HSU_LABELS, HSU_TOPICS } from '../curriculum/sachunterricht/hsu'
import { ENGLISH_MATCHING_LABEL, ENGLISH_TOPICS } from '../curriculum/englisch/englisch'

export type PublicSubjectName =
  | 'Mathematik'
  | 'Deutsch'
  | 'Sachunterricht (HSU)'
  | 'Englisch'

export type PublicSubjectSlug = 'mathe' | 'deutsch' | 'hsu' | 'englisch'

export interface PublicTopicEntry {
  slug: string
  subject: PublicSubjectName
  subjectSlug: PublicSubjectSlug
  grade: 1 | 2 | 3 | 4
  grades?: (1 | 2 | 3 | 4)[]
  topicId: string
  title: string
  shortDescription: string
  competenceRef: string
  taskTypes: string[]
  cardKeys: string[]
  deepLink: string
  keywords: string[]
}

export interface PublicTopicStats {
  total: number
  mathe: number
  deutsch: number
  hsu: number
  englisch: number
}

const ENGLISH_CARD_KEYS = [
  'english_matching',
  'english_sentences',
  'english_reading',
  'english_dialogue',
  'english_listening',
] as const

const ENGLISH_CARD_LABELS: Record<(typeof ENGLISH_CARD_KEYS)[number], string> = {
  english_matching: ENGLISH_MATCHING_LABEL,
  english_sentences: 'Sätze vervollständigen (en-GB)',
  english_reading: 'Leseverständnis (True/False)',
  english_dialogue: 'Mini-Dialoge (en-GB)',
  english_listening: 'Hörverstehen (Teacher Listening)',
}

export function toSlug(text: string): string {
  const normalized = text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

  const truncated = normalized.slice(0, 64).replace(/-+$/g, '')
  return truncated || 'thema'
}

function buildDeepLink(
  subject: PublicSubjectName,
  grade: 1 | 2 | 3 | 4,
  topicId: string,
  cardKeys: string[]
): string {
  const params = new URLSearchParams()
  params.set('fach', subject)
  params.set('klasse', `${grade}. Klasse`)
  params.set('topic', topicId)
  if (cardKeys.length > 0) {
    params.set('cards', cardKeys.join(','))
  }
  return `/dashboard/tool/aufgaben-differenziert?${params.toString()}`
}

function uniqueStrings(values: string[]): string[] {
  const seen = new Set<string>()
  const out: string[] = []
  for (const raw of values) {
    const val = raw.trim()
    if (!val || seen.has(val)) continue
    seen.add(val)
    out.push(val)
  }
  return out
}

function extractKeywords(parts: string[]): string[] {
  const rawTokens: string[] = []
  for (const part of parts) {
    const cleaned = part
      .toLowerCase()
      .replace(/[()[\]{},.;:!?/–—&+"']/g, ' ')
    for (const token of cleaned.split(/\s+/)) {
      if (token.length >= 2) {
        rawTokens.push(token)
      }
    }
  }
  return uniqueStrings(rawTokens).slice(0, 18)
}

function shortenText(text: string, maxLen = 180): string {
  const clean = text.replace(/\s+/g, ' ').trim()
  if (clean.length <= maxLen) return clean
  const cut = clean.slice(0, maxLen)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > 80 ? cut.slice(0, lastSpace) : cut).trim()} …`
}

function assignUniqueSlug(baseText: string, usedSlugs: Set<string>): string {
  const base = toSlug(baseText)
  if (!usedSlugs.has(base)) {
    usedSlugs.add(base)
    return base
  }
  let counter = 2
  while (true) {
    const suffix = `-${counter}`
    const trimmedBase = base.slice(0, Math.max(1, 64 - suffix.length)).replace(/-+$/g, '')
    const candidate = `${trimmedBase}${suffix}`
    if (!usedSlugs.has(candidate)) {
      usedSlugs.add(candidate)
      return candidate
    }
    counter += 1
  }
}

function buildCatalog(): PublicTopicEntry[] {
  const entries: PublicTopicEntry[] = []
  const usedSlugs = new Set<string>()

  // 1. Mathematik (58 Themen, Klasse 1–4)
  for (const topic of MATH_TASK_REGISTRY) {
    const activeCards = topic.cards.filter(c => !c.legacyOnly)
    const cards = activeCards.length > 0 ? activeCards : topic.cards
    const cardKeys = uniqueStrings(cards.map(c => c.type))
    const taskTypes = uniqueStrings(cards.map(c => c.label))
    const defaultCards =
      topic.defaultSelectedTypes && topic.defaultSelectedTypes.length > 0
        ? topic.defaultSelectedTypes
        : cardKeys.slice(0, 3)
    const competencies = uniqueStrings(cards.flatMap(c => c.competencies))
    const previewTypes = taskTypes.slice(0, 3).join(', ')
    const shortDescription = previewTypes
      ? `Mathematik-Übungsblatt für Klasse ${topic.grade} mit Aufgabenformaten wie ${previewTypes}.`
      : `Differenziertes Mathematik-Übungsblatt für Klasse ${topic.grade}.`
    const slug = assignUniqueSlug(`mathe-${topic.grade}-${topic.title}`, usedSlugs)

    entries.push({
      slug,
      subject: 'Mathematik',
      subjectSlug: 'mathe',
      grade: topic.grade,
      topicId: topic.id,
      title: topic.title,
      shortDescription,
      competenceRef: competencies.slice(0, 4).join(', '),
      taskTypes,
      cardKeys,
      deepLink: buildDeepLink('Mathematik', topic.grade, topic.id, defaultCards),
      keywords: extractKeywords([
        'mathematik',
        'mathe',
        `klasse ${topic.grade}`,
        topic.title,
        ...taskTypes,
      ]),
    })
  }

  // 2. Deutsch (Klasse 1–4)
  const deutschByGrade: { grade: 1 | 2 | 3 | 4; topics: DeutschThema[] }[] = [
    { grade: 1, topics: LEHRPLAN_DEUTSCH_KLASSE_1 },
    { grade: 2, topics: LEHRPLAN_DEUTSCH_KLASSE_2 },
    { grade: 3, topics: LEHRPLAN_DEUTSCH_KLASSE_3 },
    { grade: 4, topics: LEHRPLAN_DEUTSCH_KLASSE_4 },
  ]

  for (const group of deutschByGrade) {
    for (const topic of group.topics) {
      const cardKeys = uniqueStrings(
        topic.erlaubteAufgabentypen.length > 0
          ? topic.erlaubteAufgabentypen
          : topic.defaultSelectedTypes
      )
      const defaultCards =
        topic.defaultSelectedTypes.length > 0
          ? topic.defaultSelectedTypes
          : cardKeys.slice(0, 2)
      const taskTypes = uniqueStrings(
        cardKeys.map(key => DEUTSCH_KEY_TO_LABEL_MAP[key] || key)
      )
      const slug = assignUniqueSlug(`deutsch-${group.grade}-${topic.label}`, usedSlugs)

      entries.push({
        slug,
        subject: 'Deutsch',
        subjectSlug: 'deutsch',
        grade: group.grade,
        topicId: topic.id,
        title: topic.label,
        shortDescription: shortenText(topic.kompetenzZitat, 180),
        competenceRef: topic.bereich,
        taskTypes,
        cardKeys,
        deepLink: buildDeepLink('Deutsch', group.grade, topic.id, defaultCards),
        keywords: extractKeywords([
          'deutsch',
          `klasse ${group.grade}`,
          topic.label,
          topic.bereich,
          ...taskTypes,
        ]),
      })
    }
  }

  // 3. Sachunterricht / HSU (21 Themen, Klasse 1–4; ein eindeutiger Eintrag pro Thema)
  for (const topic of HSU_TOPICS) {
    const primaryGrade = topic.grades[0]
    const cardKeys = [...topic.types]
    const taskTypes = topic.types.map(t => HSU_LABELS[t])
    const slug = assignUniqueSlug(`hsu-${primaryGrade}-${topic.label}`, usedSlugs)

    entries.push({
      slug,
      subject: 'Sachunterricht (HSU)',
      subjectSlug: 'hsu',
      grade: primaryGrade,
      grades: [...topic.grades],
      topicId: topic.id,
      title: topic.label,
      shortDescription: shortenText(topic.competence, 180),
      competenceRef: topic.competence,
      taskTypes,
      cardKeys,
      deepLink: buildDeepLink('Sachunterricht (HSU)', primaryGrade, topic.id, cardKeys),
      keywords: extractKeywords([
        'sachunterricht',
        'hsu',
        ...topic.grades.map(g => `klasse ${g}`),
        topic.label,
        ...taskTypes,
      ]),
    })
  }

  // 4. Englisch (12 Themen, Klasse 3/4, en-GB)
  for (const topic of ENGLISH_TOPICS) {
    const cardKeys = [...ENGLISH_CARD_KEYS]
    const taskTypes = cardKeys.map(k => ENGLISH_CARD_LABELS[k])
    const slug = assignUniqueSlug(`englisch-3-${topic.label}`, usedSlugs)

    entries.push({
      slug,
      subject: 'Englisch',
      subjectSlug: 'englisch',
      grade: 3,
      grades: [3, 4],
      topicId: topic.id,
      title: topic.label,
      shortDescription: `Englisches Wortschatz- und Kommunikationsthema (${topic.label}) für Klasse 3/4 in britischem Schulenglisch (en-GB).`,
      competenceRef: topic.competence,
      taskTypes,
      cardKeys,
      deepLink: buildDeepLink('Englisch', 3, topic.id, ['english_matching', 'english_sentences']),
      keywords: extractKeywords([
        'englisch',
        'english',
        'klasse 3',
        'klasse 4',
        'en-gb',
        topic.label,
        ...taskTypes,
      ]),
    })
  }

  return entries
}

export const PUBLIC_TOPIC_CATALOG: PublicTopicEntry[] = buildCatalog()

const CATALOG_BY_SLUG = new Map<string, PublicTopicEntry>(
  PUBLIC_TOPIC_CATALOG.map(entry => [entry.slug, entry])
)

export function getPublicTopicBySlug(slug: string): PublicTopicEntry | undefined {
  return CATALOG_BY_SLUG.get(slug)
}

export function getPublicTopicsBySubject(subjectSlug?: string): PublicTopicEntry[] {
  if (!subjectSlug) return [...PUBLIC_TOPIC_CATALOG]
  const normalized = subjectSlug.trim().toLowerCase()
  return PUBLIC_TOPIC_CATALOG.filter(entry => entry.subjectSlug === normalized)
}

export function getPublicTopicStats(): PublicTopicStats {
  let mathe = 0
  let deutsch = 0
  let hsu = 0
  let englisch = 0

  for (const entry of PUBLIC_TOPIC_CATALOG) {
    if (entry.subjectSlug === 'mathe') mathe += 1
    else if (entry.subjectSlug === 'deutsch') deutsch += 1
    else if (entry.subjectSlug === 'hsu') hsu += 1
    else if (entry.subjectSlug === 'englisch') englisch += 1
  }

  return {
    total: PUBLIC_TOPIC_CATALOG.length,
    mathe,
    deutsch,
    hsu,
    englisch,
  }
}
