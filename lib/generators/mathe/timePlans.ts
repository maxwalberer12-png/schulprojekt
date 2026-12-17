import type { GeneratedTask } from '@/types/tools'
import type { MathTaskDemandLevel } from '@/lib/mathTaskDemandPlan'

export const TIME_PLAN_TYPES = [
  'uhrzeit_ablesen',
  'uhrzeit_zeichnen',
  'wochentage',
] as const

export type TimePlanType = (typeof TIME_PLAN_TYPES)[number]

export function isTimePlanType(type: string): type is TimePlanType {
  return TIME_PLAN_TYPES.some(candidate => candidate === type)
}

export const WEEKDAYS = [
  'Montag',
  'Dienstag',
  'Mittwoch',
  'Donnerstag',
  'Freitag',
  'Samstag',
  'Sonntag',
] as const

export type WeekdayName = (typeof WEEKDAYS)[number]

export interface TimePlanItem {
  prefix: string
  level: MathTaskDemandLevel
  plannedDemandLevel: MathTaskDemandLevel
  timePlan: true
  cardType: TimePlanType
  variant:
    | 'readClock'
    | 'clockShift'
    | 'clockClaim'
    | 'drawClock'
    | 'drawDuration'
    | 'ownDayTime'
    | 'weekdayNeighbors'
    | 'weekdayJump'
    | 'weekdayWeek'
  prompt: string
  solution: string
  space: number
  // Uhren
  hour?: number
  shiftHours?: number
  shiftOp?: '+' | '−'
  resultHour?: number
  claimedHour?: number
  exampleHour?: number
  // Wochentage
  todayIndex?: number
  yesterday?: WeekdayName
  today?: WeekdayName
  tomorrow?: WeekdayName
  dayOffset?: number
  targetDay?: WeekdayName
  missingIndices?: number[]
}

function randInt(maxExclusive: number): number {
  return Math.floor(Math.random() * maxExclusive)
}

export function wrapWeekdayIndex(idx: number): number {
  return ((idx % 7) + 7) % 7
}

function buildUhrAblesenItem(
  prefix: string,
  level: MathTaskDemandLevel,
  itemIndex: number,
  seedOffset: number
): TimePlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    timePlan: true as const,
    cardType: 'uhrzeit_ablesen' as const,
  }

  const hoursPool = [2, 5, 7, 9, 4, 11, 3, 8, 6, 10, 1, 12]
  const hour = hoursPool[(itemIndex + seedOffset) % hoursPool.length]

  if (level === 'AB_I') {
    return {
      ...base,
      variant: 'readClock',
      prompt: '',
      hour,
      space: 0,
      solution: `${hour} Uhr`,
    }
  }

  if (level === 'AB_II') {
    const isPlus = (itemIndex + seedOffset) % 2 === 0
    const startHour = isPlus
      ? 2 + ((itemIndex * 2 + seedOffset) % 7) // 2..8
      : 5 + ((itemIndex * 2 + seedOffset) % 7) // 5..11
    const shiftHours = 1 + ((itemIndex + seedOffset) % 3) // 1..3
    const resultHour = isPlus ? startHour + shiftHours : startHour - shiftHours
    const stunden = shiftHours === 1 ? 'Stunde' : 'Stunden'
    return {
      ...base,
      variant: 'clockShift',
      prompt: isPlus
        ? `Wie spät ist es in ${shiftHours} ${stunden}?`
        : `Wie spät war es vor ${shiftHours} ${stunden}?`,
      hour: startHour,
      shiftHours,
      shiftOp: isPlus ? '+' : '−',
      resultHour,
      space: 0,
      solution: `${startHour} Uhr ${isPlus ? '+' : '−'} ${shiftHours} ${stunden} = ${resultHour} Uhr.`,
    }
  }

  // AB III: classic 1st-grade clock misconception (minute hand on 12 vs hour hand)
  const shownHour = [3, 4, 5, 7, 8, 9][(itemIndex + seedOffset) % 6]
  const claimedHour = 12
  return {
    ...base,
    variant: 'clockClaim',
    prompt: `Behauptung: „Es ist ${claimedHour} Uhr, weil der lange Zeiger auf der 12 steht.“ Stimmt das? Verbessere.`,
    hour: shownHour,
    claimedHour,
    resultHour: shownHour,
    space: 0,
    solution: `Falsch. Es ist ${shownHour} Uhr. Der kurze Stundenzeiger zeigt die Stunde (${shownHour}); bei jeder vollen Stunde steht der lange Minutenzeiger auf der 12.`,
  }
}

const DURATION_STORIES: Array<{
  activity: string
  start: number
  diff: number
}> = [
  { activity: 'Der Unterricht startet um 8 Uhr und dauert 2 Stunden.', start: 8, diff: 2 },
  { activity: 'Das Training beginnt um 3 Uhr und dauert 2 Stunden.', start: 3, diff: 2 },
  { activity: 'Die Wanderung startet um 9 Uhr und dauert 3 Stunden.', start: 9, diff: 3 },
  { activity: 'Der Besuch kommt um 4 Uhr und bleibt 3 Stunden.', start: 4, diff: 3 },
  { activity: 'Die Pause beginnt um 10 Uhr und endet 1 Stunde später.', start: 10, diff: 1 },
  { activity: 'Das Spielen beginnt um 2 Uhr und dauert 4 Stunden.', start: 2, diff: 4 },
]

function buildUhrZeichnenItem(
  prefix: string,
  level: MathTaskDemandLevel,
  itemIndex: number,
  seedOffset: number
): TimePlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    timePlan: true as const,
    cardType: 'uhrzeit_zeichnen' as const,
  }

  const hoursPool = [3, 8, 6, 10, 1, 5, 9, 11, 2, 7, 4, 12]
  const hour = hoursPool[(itemIndex + seedOffset) % hoursPool.length]

  if (level === 'AB_I') {
    return {
      ...base,
      variant: 'drawClock',
      prompt: `${hour} Uhr`,
      hour,
      space: 0,
      solution: `Kurzer Stundenzeiger auf ${hour} (${hour} Uhr).`,
    }
  }

  if (level === 'AB_II') {
    const story = DURATION_STORIES[(itemIndex + seedOffset) % DURATION_STORIES.length]
    const resultHour = story.start + story.diff
    return {
      ...base,
      variant: 'drawDuration',
      prompt: `${story.activity} Zeichne das Ende ein.`,
      hour: resultHour,
      shiftHours: story.diff,
      resultHour,
      space: 0,
      solution: `${story.start} Uhr + ${story.diff} ${story.diff === 1 ? 'Stunde' : 'Stunden'} = ${resultHour} Uhr (Stundenzeiger auf ${resultHour}).`,
    }
  }

  // AB III
  const prompts = [
    { text: 'Wann gehst du abends schlafen? Zeichne die Zeiger ein und schreibe die Uhrzeit auf.', example: 8 },
    { text: 'Wann isst du zu Mittag? Zeichne die Zeiger ein und schreibe die Uhrzeit auf.', example: 12 },
    { text: 'Wann beginnt morgens die Schule? Zeichne die Zeiger ein und schreibe die Uhrzeit auf.', example: 8 },
  ]
  const chosen = prompts[(itemIndex + seedOffset) % prompts.length]
  return {
    ...base,
    variant: 'ownDayTime',
    prompt: chosen.text,
    hour: chosen.example,
    exampleHour: chosen.example,
    space: 0,
    solution: `Beispiel: ${chosen.example} Uhr (kurzer Zeiger auf ${chosen.example}, langer Zeiger auf 12). Alle plausiblen vollen Stunden mit passender Zeigerstellung gelten.`,
  }
}

function buildWochentageItem(
  prefix: string,
  level: MathTaskDemandLevel,
  itemIndex: number,
  seedOffset: number
): TimePlanItem {
  const base = {
    prefix,
    level,
    plannedDemandLevel: level,
    timePlan: true as const,
    cardType: 'wochentage' as const,
  }

  const todayIndex = (itemIndex * 2 + seedOffset) % 7
  const yesterday = WEEKDAYS[wrapWeekdayIndex(todayIndex - 1)]
  const today = WEEKDAYS[todayIndex]
  const tomorrow = WEEKDAYS[wrapWeekdayIndex(todayIndex + 1)]

  if (level === 'AB_I') {
    return {
      ...base,
      variant: 'weekdayNeighbors',
      prompt: `Heute ist ${today}. Ergänze gestern und morgen.`,
      todayIndex,
      yesterday,
      today,
      tomorrow,
      space: 0,
      solution: `gestern: ${yesterday}, morgen: ${tomorrow}.`,
    }
  }

  if (level === 'AB_II') {
    const offsets = [2, -2, 3, -3]
    const dayOffset = offsets[(itemIndex + seedOffset) % offsets.length]
    const targetDay = WEEKDAYS[wrapWeekdayIndex(todayIndex + dayOffset)]
    const phrase =
      dayOffset > 0
        ? `in ${dayOffset} Tagen`
        : `vor ${Math.abs(dayOffset)} Tagen`
    return {
      ...base,
      variant: 'weekdayJump',
      prompt: `Heute ist ${today}. Welcher Wochentag ${dayOffset > 0 ? 'ist' : 'war'} ${phrase}?`,
      todayIndex,
      today,
      dayOffset,
      targetDay,
      space: 0,
      solution: `${targetDay} (${today} ${dayOffset > 0 ? `+ ${dayOffset}` : `− ${Math.abs(dayOffset)}`} Tage).`,
    }
  }

  // AB III: complete full week + weekend question
  const missingSets = [
    [1, 3, 5],
    [0, 2, 4],
    [1, 4, 6],
  ]
  const missingIndices = missingSets[(itemIndex + seedOffset) % missingSets.length]
  return {
    ...base,
    variant: 'weekdayWeek',
    prompt: 'Ergänze die fehlenden Wochentage der Reihe nach. Kreise danach das Wochenende ein.',
    missingIndices,
    space: 0,
    solution: `Vollständige Woche: ${WEEKDAYS.join(' – ')}. Wochenende: Samstag und Sonntag.`,
  }
}

const META: Record<TimePlanType, { title: string; instruction: string }> = {
  uhrzeit_ablesen: {
    title: 'Analoge Uhren ablesen (volle Stunden)',
    instruction: 'Lies die vollen Stunden am kurzen Stundenzeiger ab (langer Zeiger auf der 12).',
  },
  uhrzeit_zeichnen: {
    title: 'Uhrzeiten einzeichnen (volle Stunden)',
    instruction: 'Zeichne beide Zeiger ein (kurzer Zeiger auf die Stunde, langer Zeiger auf die 12).',
  },
  wochentage: {
    title: 'Wochentage (gestern, heute, morgen)',
    instruction: 'Trage die passenden Wochentage ein. Nutze die Reihenfolge von Montag bis Sonntag.',
  },
}

export function generateTimePlan(
  type: TimePlanType,
  levels: MathTaskDemandLevel[]
): GeneratedTask {
  const safeLevels: MathTaskDemandLevel[] = levels.length ? levels.slice(0, 24) : ['AB_I']
  const seedOffset = randInt(7)

  const items: TimePlanItem[] = safeLevels.map((level, index) => {
    const prefix = `${String.fromCharCode(97 + index)})`
    if (type === 'uhrzeit_ablesen') return buildUhrAblesenItem(prefix, level, index, seedOffset)
    if (type === 'uhrzeit_zeichnen') return buildUhrZeichnenItem(prefix, level, index, seedOffset)
    return buildWochentageItem(prefix, level, index, seedOffset)
  })

  return {
    id: 1,
    type,
    title: META[type].title,
    instruction: META[type].instruction,
    items,
    solutionItems: items.map(item => `${item.prefix} ${item.solution}`),
  }
}
