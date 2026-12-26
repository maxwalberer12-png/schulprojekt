import { PUBLIC_TOPIC_CATALOG, type PublicTopicEntry } from './site/publicCatalog'

export type WeeklyPlanPresetId = 'mixed' | 'math_deutsch_focus' | 'hsu_english_project'

export type WeeklyPlanDay = 'Montag' | 'Dienstag' | 'Mittwoch' | 'Donnerstag' | 'Freitag'

export interface WeeklyPlanItem {
  id: string
  day: WeeklyPlanDay
  subject: string
  topicTitle: string
  slug: string
  taskKind: 'mandatory' | 'star'
  minutes: number
  note: string
  generatorHref: string
}

export interface WeeklyPlanPresetMeta {
  id: WeeklyPlanPresetId
  label: string
  shortLabel: string
  description: string
}

export interface WeeklyPlanTopicOption {
  slug: string
  subject: string
  subjectSlug: PublicTopicEntry['subjectSlug']
  title: string
  generatorHref: string
}

export const WEEKLY_PLAN_DAYS: WeeklyPlanDay[] = [
  'Montag',
  'Dienstag',
  'Mittwoch',
  'Donnerstag',
  'Freitag',
]

export const WEEKLY_PLAN_PRESETS: WeeklyPlanPresetMeta[] = [
  {
    id: 'mixed',
    label: 'Ausgewogen (alle Kernfächer)',
    shortLabel: 'Ausgewogen',
    description:
      'Mathematik und Deutsch im täglichen Wechsel, ergänzt durch Sachunterricht und ab Klasse 3 Englisch.',
  },
  {
    id: 'math_deutsch_focus',
    label: 'Fokus Mathe & Deutsch',
    shortLabel: 'Mathe & Deutsch',
    description:
      'Intensive Grundlagenwoche mit täglichen Übungsblättern in Mathematik und Deutsch sowie gezielten Sternchen-Aufgaben.',
  },
  {
    id: 'hsu_english_project',
    label: 'Projektwoche HSU & Englisch',
    shortLabel: 'HSU & Englisch',
    description:
      'Sachunterricht (und ab Klasse 3 Englisch) im Mittelpunkt, flankiert von kurzen Sicherungsaufgaben in Mathe und Deutsch.',
  },
]

function matchesGrade(entry: PublicTopicEntry, grade: 1 | 2 | 3 | 4): boolean {
  if (entry.grade === grade) return true
  if (entry.grades && entry.grades.indexOf(grade) !== -1) return true
  return false
}

export function normalizeWeeklyPlanDeepLink(
  entry: PublicTopicEntry,
  grade: 1 | 2 | 3 | 4
): string {
  const baseHref = entry.deepLink
  if (entry.grade === grade) return baseHref
  const qIndex = baseHref.indexOf('?')
  if (qIndex === -1) return baseHref
  const params = new URLSearchParams(baseHref.slice(qIndex + 1))
  params.set('klasse', `${grade}. Klasse`)
  return `${baseHref.slice(0, qIndex)}?${params.toString()}`
}

function getPoolBySubject(
  subjectSlug: PublicTopicEntry['subjectSlug'],
  grade: 1 | 2 | 3 | 4
): PublicTopicEntry[] {
  const exact = PUBLIC_TOPIC_CATALOG.filter(
    (entry) => entry.subjectSlug === subjectSlug && matchesGrade(entry, grade)
  )
  if (exact.length > 0) return exact
  return PUBLIC_TOPIC_CATALOG.filter((entry) => entry.subjectSlug === subjectSlug)
}

function pickEntry(
  pool: PublicTopicEntry[],
  index: number,
  usedSlugs: { [slug: string]: boolean }
): PublicTopicEntry {
  const len = pool.length
  for (let offset = 0; offset < len; offset += 1) {
    const candidate = pool[(index + offset) % len]
    if (!usedSlugs[candidate.slug]) {
      usedSlugs[candidate.slug] = true
      return candidate
    }
  }
  return pool[index % len]
}

interface PlanSlotSpec {
  day: WeeklyPlanDay
  subjectSlug: PublicTopicEntry['subjectSlug']
  taskKind: 'mandatory' | 'star'
  minutes: number
  note: string
  offset: number
}

function getSlotSpecs(grade: 1 | 2 | 3 | 4, preset: WeeklyPlanPresetId): PlanSlotSpec[] {
  const hasEnglish = grade >= 3
  if (preset === 'math_deutsch_focus') {
    return [
      {
        day: 'Montag',
        subjectSlug: 'mathe',
        taskKind: 'mandatory',
        minutes: 20,
        note: 'Rechenweg sauber notieren',
        offset: 0,
      },
      {
        day: 'Dienstag',
        subjectSlug: 'deutsch',
        taskKind: 'mandatory',
        minutes: 20,
        note: 'Auf saubere Schrift achten',
        offset: 0,
      },
      {
        day: 'Dienstag',
        subjectSlug: 'mathe',
        taskKind: 'star',
        minutes: 10,
        note: 'Zusatzblatt mit Selbstkontrolle',
        offset: 2,
      },
      {
        day: 'Mittwoch',
        subjectSlug: 'mathe',
        taskKind: 'mandatory',
        minutes: 20,
        note: 'Partnerkontrolle möglich',
        offset: 1,
      },
      {
        day: 'Mittwoch',
        subjectSlug: 'deutsch',
        taskKind: 'star',
        minutes: 10,
        note: 'Für Schnelle · Lösungsstreifen nutzen',
        offset: 2,
      },
      {
        day: 'Donnerstag',
        subjectSlug: 'deutsch',
        taskKind: 'mandatory',
        minutes: 20,
        note: 'Markiere wichtige Stellen farbig',
        offset: 1,
      },
      {
        day: 'Freitag',
        subjectSlug: 'mathe',
        taskKind: 'mandatory',
        minutes: 15,
        note: 'Wochenabschluss & Kontrolle',
        offset: 3,
      },
    ]
  }

  if (preset === 'hsu_english_project') {
    return [
      {
        day: 'Montag',
        subjectSlug: 'hsu',
        taskKind: 'mandatory',
        minutes: 20,
        note: 'Begriffe lesen und besprechen',
        offset: 0,
      },
      {
        day: 'Dienstag',
        subjectSlug: hasEnglish ? 'englisch' : 'deutsch',
        taskKind: 'mandatory',
        minutes: 15,
        note: hasEnglish ? 'Wörter laut mitsprechen (en-GB)' : 'Wörter lesen und verbinden',
        offset: 0,
      },
      {
        day: 'Dienstag',
        subjectSlug: 'mathe',
        taskKind: 'star',
        minutes: 10,
        note: 'Kurze Aufwärm-Übung',
        offset: 0,
      },
      {
        day: 'Mittwoch',
        subjectSlug: 'hsu',
        taskKind: 'mandatory',
        minutes: 20,
        note: 'Beobachtung oder Skizze ins Heft',
        offset: 1,
      },
      {
        day: 'Donnerstag',
        subjectSlug: hasEnglish ? 'englisch' : 'hsu',
        taskKind: 'mandatory',
        minutes: 15,
        note: hasEnglish ? 'Partner-Dialog üben' : 'Forscheraufgabe beantworten',
        offset: hasEnglish ? 1 : 2,
      },
      {
        day: 'Donnerstag',
        subjectSlug: 'deutsch',
        taskKind: 'star',
        minutes: 10,
        note: 'Sätze ins Heft abschreiben',
        offset: 0,
      },
      {
        day: 'Freitag',
        subjectSlug: 'mathe',
        taskKind: 'mandatory',
        minutes: 15,
        note: 'Wiederholung & Selbstcheck',
        offset: 1,
      },
      {
        day: 'Freitag',
        subjectSlug: hasEnglish ? 'englisch' : 'hsu',
        taskKind: 'star',
        minutes: 10,
        note: hasEnglish ? 'Lieblingswort zeichnen & beschriften' : 'Forscher-Quiz lösen',
        offset: hasEnglish ? 2 : 3,
      },
    ]
  }

  // Default: 'mixed'
  return [
    {
      day: 'Montag',
      subjectSlug: 'mathe',
      taskKind: 'mandatory',
      minutes: 20,
      note: 'In Einzelarbeit starten',
      offset: 0,
    },
    {
      day: 'Dienstag',
      subjectSlug: 'deutsch',
      taskKind: 'mandatory',
      minutes: 20,
      note: 'Ergebnisse mit Lösungsblatt prüfen',
      offset: 0,
    },
    {
      day: 'Dienstag',
      subjectSlug: 'hsu',
      taskKind: 'star',
      minutes: 15,
      note: 'Wahlaufgabe für Interessierte',
      offset: 0,
    },
    {
      day: 'Mittwoch',
      subjectSlug: 'hsu',
      taskKind: 'mandatory',
      minutes: 20,
      note: 'Sachwissen markieren und eintragen',
      offset: 1,
    },
    {
      day: 'Donnerstag',
      subjectSlug: 'mathe',
      taskKind: 'mandatory',
      minutes: 20,
      note: 'Rechenstrategie erklären können',
      offset: 1,
    },
    {
      day: 'Donnerstag',
      subjectSlug: hasEnglish ? 'englisch' : 'deutsch',
      taskKind: 'star',
      minutes: 15,
      note: hasEnglish ? 'Wortschatz laut vorlesen (en-GB)' : 'Zusatzübung zum Thema',
      offset: hasEnglish ? 0 : 1,
    },
    {
      day: 'Freitag',
      subjectSlug: 'deutsch',
      taskKind: 'mandatory',
      minutes: 15,
      note: 'Wochenabschluss & Reflexion',
      offset: 2,
    },
  ]
}

export function buildWeeklyPlan(
  grade: 1 | 2 | 3 | 4,
  preset: WeeklyPlanPresetId
): WeeklyPlanItem[] {
  const slots = getSlotSpecs(grade, preset)
  const pools: Record<PublicTopicEntry['subjectSlug'], PublicTopicEntry[]> = {
    mathe: getPoolBySubject('mathe', grade),
    deutsch: getPoolBySubject('deutsch', grade),
    hsu: getPoolBySubject('hsu', grade),
    englisch: getPoolBySubject('englisch', grade),
  }
  const usedSlugs: { [slug: string]: boolean } = {}

  return slots.map((slot, idx) => {
    const entry = pickEntry(pools[slot.subjectSlug], slot.offset + grade - 1, usedSlugs)
    return {
      id: `${preset}-g${grade}-${idx + 1}`,
      day: slot.day,
      subject: entry.subject,
      topicTitle: entry.title,
      slug: entry.slug,
      taskKind: slot.taskKind,
      minutes: slot.minutes,
      note: slot.note,
      generatorHref: normalizeWeeklyPlanDeepLink(entry, grade),
    }
  })
}

export function getWeeklyPlanTopicOptions(grade: 1 | 2 | 3 | 4): WeeklyPlanTopicOption[] {
  const order: Record<PublicTopicEntry['subjectSlug'], number> = {
    mathe: 0,
    deutsch: 1,
    hsu: 2,
    englisch: 3,
  }
  const matching = PUBLIC_TOPIC_CATALOG.filter((entry) => matchesGrade(entry, grade))
  const sorted = matching.slice().sort((a, b) => {
    const diff = order[a.subjectSlug] - order[b.subjectSlug]
    if (diff !== 0) return diff
    return a.title.localeCompare(b.title, 'de')
  })

  return sorted.map((entry) => ({
    slug: entry.slug,
    subject: entry.subject,
    subjectSlug: entry.subjectSlug,
    title: entry.title,
    generatorHref: normalizeWeeklyPlanDeepLink(entry, grade),
  }))
}
