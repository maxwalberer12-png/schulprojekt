import type { GeneratedTask } from '@/types/tools'
import { estimateTaskPoints } from './probearbeitScoring'
import { extractCompactAnswersForTasks } from './worksheetEnhancements'
import {
  evaluateClassScores,
  getRegionalProfile,
  gradeForPoints,
  type RegionId,
} from './regionalProfile'

type ClassEvaluationSummary = ReturnType<typeof evaluateClassScores>

export type CorrectionSubject =
  | 'Mathematik'
  | 'Deutsch'
  | 'Sachunterricht (HSU)'
  | 'Englisch'

export type CorrectionMode = 'tasks' | 'dictation' | 'essay'

export type FeedbackTone = 'ermutigend' | 'sachlich' | 'elternhinweis'

export interface ErrorTag {
  id: string
  label: string
  shortTip: string
  remedialHint: string
}

export const ERROR_TAGS_BY_SUBJECT: Record<CorrectionSubject, ErrorTag[]> = {
  Mathematik: [
    {
      id: 'zehneruebergang',
      label: 'Zehnerübergang',
      shortTip: 'Schritt über den Zehner üben (erst bis zur 10, dann weiter)',
      remedialHint: 'Zehnerstopp & Zerlegung',
    },
    {
      id: 'uebertrag',
      label: 'Übertrag vergessen',
      shortTip: 'Beim schriftlichen Rechnen die kleine Übertragszahl mitnotieren',
      remedialHint: 'Schriftliches Rechnen mit Übertrag',
    },
    {
      id: 'stellenwert',
      label: 'Stellenwert',
      shortTip: 'Hunderter, Zehner und Einer sauber untereinanderschreiben',
      remedialHint: 'Stellenwerttafel (H/Z/E)',
    },
    {
      id: 'rechenzeichen',
      label: 'Rechenzeichen',
      shortTip: 'Vor dem Rechnen kurz prüfen, ob +, −, · oder : steht',
      remedialHint: 'Gemischte Rechenaufgaben',
    },
    {
      id: 'einheit_fehlt',
      label: 'Einheit fehlt',
      shortTip: 'Beim Ergebnis immer die passende Einheit (€, cm, kg …) notieren',
      remedialHint: 'Größen & Einheiten',
    },
    {
      id: 'antwortsatz_fehlt',
      label: 'Antwortsatz fehlt',
      shortTip: 'Bei Sachaufgaben zum Schluss einen kurzen Antwortsatz schreiben',
      remedialHint: 'Sachaufgaben (Frage–Rechnung–Antwort)',
    },
  ],
  Deutsch: [
    {
      id: 'gross_klein',
      label: 'Groß-/Kleinschreibung',
      shortTip: 'Nomen und Satzanfänge konsequent großschreiben',
      remedialHint: 'Groß- und Kleinschreibung',
    },
    {
      id: 'dehnung_schaerfung',
      label: 'Dehnung / Schärfung',
      shortTip: 'Langen und kurzen Vokal genau abhören (Doppelkonsonant / Dehnungs-h)',
      remedialHint: 'Doppelkonsonanten & Dehnung',
    },
    {
      id: 'das_dass',
      label: 'das / dass',
      shortTip: 'Ersatzprobe anwenden: Passt „dieses/welches“, schreibt man „das“',
      remedialHint: 'das oder dass mit Ersatzprobe',
    },
    {
      id: 'satzzeichen',
      label: 'Satzzeichen',
      shortTip: 'Am Satzende kurz stoppen und Punkt, Frage- oder Ausrufezeichen setzen',
      remedialHint: 'Satzarten & Satzzeichen',
    },
    {
      id: 'auslaut',
      label: 'Auslautverhärtung',
      shortTip: 'Wörter verlängern (z. B. Hund → Hunde), um d/t oder b/p zu hören',
      remedialHint: 'Wörter verlängern (b/p, d/t, g/k)',
    },
    {
      id: 'satzbau',
      label: 'Satzbau',
      shortTip: 'Den Satz beim Kontrolllesen laut vorlesen, ob alles zusammenpasst',
      remedialHint: 'Satzglieder & Umstellprobe',
    },
  ],
  'Sachunterricht (HSU)': [
    {
      id: 'fachbegriff',
      label: 'Fachbegriff',
      shortTip: 'Die wichtigsten Fachwörter aus dem Wortspeicher kurz wiederholen',
      remedialHint: 'Fachbegriffe zuordnen',
    },
    {
      id: 'beschriftung',
      label: 'Beschriftung',
      shortTip: 'Bei Schaubildern alle Linien genau bis zum passenden Teil verfolgen',
      remedialHint: 'Schaubild beschriften',
    },
    {
      id: 'erklaerung_kurz',
      label: 'Begründung zu kurz',
      shortTip: 'In einem klaren Satz erklären, warum etwas passiert',
      remedialHint: 'Sachwissen erklären',
    },
  ],
  Englisch: [
    {
      id: 'vokabel',
      label: 'Wortschatz (en-GB)',
      shortTip: 'Neue englische Wörter mit kleinen Bild- oder Merkkarten wiederholen',
      remedialHint: 'Vocabulary Matching (en-GB)',
    },
    {
      id: 'rechtschreibung_en',
      label: 'Rechtschreibung EN',
      shortTip: 'Besondere englische Schreibweisen (z. B. colour, favourite) vergleichen',
      remedialHint: 'Wörter abschreiben & zuordnen',
    },
    {
      id: 'satzmuster',
      label: 'Satzmuster',
      shortTip: 'Kurze Grundsätze (I like …, It is …) noch einmal gemeinsam sprechen',
      remedialHint: 'Sätze vervollständigen (en-GB)',
    },
  ],
}

export interface EssayRubricCriterion {
  id: string
  label: string
  description: string
  weight: number
  levels: [string, string, string, string]
}

export const ESSAY_RUBRIC_CRITERIA: EssayRubricCriterion[] = [
  {
    id: 'inhalt',
    label: 'Idee & Inhalt',
    description: 'Passt der Text zur Aufgabenstellung? Sind alle wichtigen Details enthalten?',
    weight: 4,
    levels: [
      'Ansatz erkennbar, zentrale Punkte fehlen noch',
      'Passende Idee, teilweise noch knapp ausgeführt',
      'Stimmige Idee, klar und verständlich erzählt',
      'Besonders lebendig, genau beobachtet und vollständig',
    ],
  },
  {
    id: 'aufbau',
    label: 'Aufbau & roter Faden',
    description: 'Einleitung, Hauptteil, Schluss erkennbar und sinnvoll geordnet?',
    weight: 3,
    levels: [
      'Reihenfolge noch sprunghaft',
      'Grundstruktur erkennbar, Übergänge noch offen',
      'Gut gegliedert mit klarem Ablauf',
      'Sehr schlüssig aufgebaut, spannender Bogen',
    ],
  },
  {
    id: 'sprache',
    label: 'Satzanfänge & Wortwahl',
    description: 'Abwechslungsreiche Satzanfänge und treffende Verben/Adjektive?',
    weight: 3,
    levels: [
      'Wiederholt oft denselben Satzanfang',
      'Einige abwechslungsreiche Wörter und Sätze',
      'Passende Wortwahl, wenige Wiederholungen',
      'Tolle Ausdrucksweise mit lebendigen Verben',
    ],
  },
  {
    id: 'form',
    label: 'Rechtschreibung & Schrift',
    description: 'Lesbar geschrieben, Groß-/Kleinschreibung und Satzzeichen beachtet?',
    weight: 2,
    levels: [
      'Viele Stolperstellen erschweren noch das Lesen',
      'Gut lesbar, mehrere Flüchtigkeitsfehler',
      'Sauber geschrieben und weitgehend korrekt',
      'Sehr ordentlich, sicher bei Großschreibung & Zeichen',
    ],
  },
]

export interface DictationCategory {
  id: string
  label: string
  shortTip: string
}

export const DICTATION_CATEGORIES: DictationCategory[] = [
  { id: 'gross_klein', label: 'Groß-/Kleinschreibung', shortTip: 'Nomen & Satzanfänge prüfen' },
  { id: 'dehnung_schaerfung', label: 'Dehnung / Schärfung', shortTip: 'kurz/lang gesprochenen Vokal hören' },
  { id: 'auslaut', label: 'Auslautverhärtung (b/p, d/t, g/k)', shortTip: 'Wort verlängern (Hand → Hände)' },
  { id: 'satzzeichen', label: 'Satzzeichen', shortTip: 'Satzschlusszeichen kontrollieren' },
  { id: 'auslassung', label: 'Ausgelassene Wörter / Buchstaben', shortTip: 'Am Ende Wort für Wort nachlesen' },
]

export interface CorrectionTaskSpec {
  id: string
  number: number
  title: string
  maxPoints: number
  solutionPreview: string
  groupBSolutionPreview?: string
  topicHint?: string
}

export interface CorrectionSpec {
  title: string
  subject: CorrectionSubject
  grade: 1 | 2 | 3 | 4
  mode: CorrectionMode
  regionId: RegionId
  dictationWordCount: number
  tasks: CorrectionTaskSpec[]
  sourceDeepLink?: string
}

export interface AnonymousPaperEntry {
  paperNo: number
  group: 'A' | 'B'
  scores: Record<string, number>
  errorTags: string[]
  rubricLevels?: Record<string, 1 | 2 | 3 | 4>
  dictationCounts?: Record<string, number>
  customNote?: string
}

export interface PaperEvaluationResult {
  paperNo: number
  group: 'A' | 'B'
  points: number
  maxPoints: number
  percent: number
  grade: number
  gradeDirection: '1-6' | '1-5' | '6-1'
  strongestTask?: CorrectionTaskSpec
  weakestTask?: CorrectionTaskSpec
  errorCount?: number
  feedbackText: string
}

export interface TaskHeatmapRow {
  taskId: string
  number: number
  title: string
  maxPoints: number
  avgPoints: number
  errorRatePercent: number
}

export interface ClassDiagnosisSummary {
  count: number
  evaluation: ClassEvaluationSummary
  averagePercent: number
  heatmap: TaskHeatmapRow[]
  topErrorTags: Array<{ tag: ErrorTag; count: number; sharePercent: number }>
  remedialDeepLink: string
  remedialFocusLabel: string
}

export const CORRECTION_TRANSFER_KEY = 'schul-assistent.correction-transfer.v1'

export function buildDefaultCorrectionSpec(
  subject: CorrectionSubject = 'Mathematik',
  grade: 1 | 2 | 3 | 4 = 2,
  regionId: RegionId = 'BY',
  mode: CorrectionMode = 'tasks'
): CorrectionSpec {
  if (subject === 'Deutsch') {
    return {
      title: mode === 'dictation' ? `Diktat · ${grade}. Klasse` : mode === 'essay' ? `Aufsatz · ${grade}. Klasse` : `Deutsch-Probe · ${grade}. Klasse`,
      subject,
      grade,
      mode,
      regionId,
      dictationWordCount: grade === 1 ? 25 : grade === 2 ? 45 : grade === 3 ? 65 : 85,
      tasks: [
        { id: 't1', number: 1, title: 'Wortarten bestimmen', maxPoints: 6, solutionPreview: 'Nomen / Verb / Adjektiv' },
        { id: 't2', number: 2, title: 'Rechtschreibung & Großschreibung', maxPoints: 6, solutionPreview: 'Satzanfang und Nomen groß' },
        { id: 't3', number: 3, title: 'Satzzeichen & Sätze bauen', maxPoints: 4, solutionPreview: '., ! oder ? am Satzende' },
        { id: 't4', number: 4, title: 'Kurzes Textverständnis', maxPoints: 4, solutionPreview: 'Sinngemäßer Antwortsatz' },
      ],
      sourceDeepLink: `/dashboard/tool/aufgaben-differenziert?fach=Deutsch&klasse=${grade}.+Klasse`,
    }
  }
  if (subject === 'Sachunterricht (HSU)') {
    return {
      title: `Sachunterricht-Probe · ${grade}. Klasse`,
      subject,
      grade,
      mode,
      regionId,
      dictationWordCount: 50,
      tasks: [
        { id: 't1', number: 1, title: 'Schaubild beschriften', maxPoints: 6, solutionPreview: 'Alle Fachbegriffe korrekt zugeordnet' },
        { id: 't2', number: 2, title: 'Wissensfragen ankreuzen', maxPoints: 5, solutionPreview: 'Richtige Auswahl pro Frage' },
        { id: 't3', number: 3, title: 'Zusammenhang kurz erklären', maxPoints: 4, solutionPreview: 'Fachbegriff + eigene Begründung' },
      ],
      sourceDeepLink: `/dashboard/tool/aufgaben-differenziert?fach=Sachunterricht+%28HSU%29&klasse=${grade}.+Klasse`,
    }
  }
  if (subject === 'Englisch') {
    const enGrade = grade >= 3 ? grade : 3
    return {
      title: `English Check (en-GB) · ${enGrade}. Klasse`,
      subject,
      grade: enGrade,
      mode,
      regionId,
      dictationWordCount: 40,
      tasks: [
        { id: 't1', number: 1, title: 'Vocabulary Matching', maxPoints: 6, solutionPreview: 'Alle Paare richtig zugeordnet' },
        { id: 't2', number: 2, title: 'Complete the sentences', maxPoints: 4, solutionPreview: 'Passendes en-GB Wort eingesetzt' },
        { id: 't3', number: 3, title: 'Reading (True / False)', maxPoints: 4, solutionPreview: 'Aussagen korrekt markiert' },
      ],
      sourceDeepLink: `/dashboard/tool/aufgaben-differenziert?fach=Englisch&klasse=${enGrade}.+Klasse`,
    }
  }
  return {
    title: `Mathe-Probearbeit · ${grade}. Klasse`,
    subject: 'Mathematik',
    grade,
    mode,
    regionId,
    dictationWordCount: 50,
    tasks: [
      { id: 't1', number: 1, title: 'Kopfrechnen', maxPoints: 6, solutionPreview: '6 Aufgaben à 1 P.' },
      { id: 't2', number: 2, title: 'Zahlenmauern / Rechenhäuser', maxPoints: 6, solutionPreview: 'Alle Bausteine / Etagen korrekt' },
      { id: 't3', number: 3, title: 'Rechnen mit Zehnerübergang', maxPoints: 4, solutionPreview: 'Zwischenschritt & Ergebnis' },
      { id: 't4', number: 4, title: 'Sachaufgabe (F-R-A)', maxPoints: 4, solutionPreview: 'Rechnung + Einheit + Antwortsatz' },
    ],
    sourceDeepLink: `/dashboard/tool/aufgaben-differenziert?fach=Mathematik&klasse=${grade}.+Klasse`,
  }
}

export function extractCorrectionSpecFromWorksheet(params: {
  title: string
  subject: CorrectionSubject
  grade: 1 | 2 | 3 | 4
  regionId: RegionId
  tasks: GeneratedTask[]
  groupBTasks?: GeneratedTask[]
  sourceDeepLink?: string
}): CorrectionSpec {
  const logical = (params.tasks || []).filter(t => !/\(Fortsetzung\)/i.test(t.title || ''))
  if (logical.length === 0) {
    return buildDefaultCorrectionSpec(params.subject, params.grade, params.regionId, 'tasks')
  }
  const compactA = extractCompactAnswersForTasks(logical)
  const logicalB = (params.groupBTasks || []).filter(t => !/\(Fortsetzung\)/i.test(t.title || ''))
  const compactB = logicalB.length > 0 ? extractCompactAnswersForTasks(logicalB) : []

  const tasks: CorrectionTaskSpec[] = logical.map((t, idx) => {
    const solA = compactA[idx]?.answers?.slice(0, 6).join(' · ') || 'Siehe Lösungsblatt'
    const solB = compactB[idx]?.answers?.slice(0, 6).join(' · ')
    return {
      id: String(t.id ?? `task-${idx + 1}`),
      number: idx + 1,
      title: (t.title || `Aufgabe ${idx + 1}`).trim(),
      maxPoints: Math.max(1, estimateTaskPoints(t) || 2),
      solutionPreview: solA,
      ...(solB ? { groupBSolutionPreview: solB } : {}),
      topicHint: t.type,
    }
  })

  return {
    title: params.title?.trim() || `${params.subject}-Probe · ${params.grade}. Klasse`,
    subject: params.subject,
    grade: params.grade,
    mode: 'tasks',
    regionId: params.regionId,
    dictationWordCount: params.grade === 1 ? 25 : params.grade === 2 ? 45 : params.grade === 3 ? 65 : 85,
    tasks,
    sourceDeepLink: params.sourceDeepLink,
  }
}

export function getSpecMaxPoints(spec: CorrectionSpec): number {
  if (spec.mode === 'essay') {
    return ESSAY_RUBRIC_CRITERIA.reduce((sum, c) => sum + c.weight * 4, 0)
  }
  if (spec.mode === 'dictation') {
    // Classic primary-school dictation scale: 1 error deducts 1 point from maxPoints (capped at 0)
    return Math.max(10, Math.round(spec.dictationWordCount * 0.25))
  }
  return Math.max(
    1,
    spec.tasks.reduce((sum, t) => sum + Math.max(0, Number(t.maxPoints) || 0), 0)
  )
}

function findErrorTag(subject: CorrectionSubject, tagId: string): ErrorTag | undefined {
  return ERROR_TAGS_BY_SUBJECT[subject]?.find(tag => tag.id === tagId)
}

export function buildChildFriendlyFeedback(
  evalInfo: {
    points: number
    maxPoints: number
    percent: number
    strongestTask?: CorrectionTaskSpec
    weakestTask?: CorrectionTaskSpec
    errorTags: string[]
  },
  spec: CorrectionSpec,
  tone: FeedbackTone = 'ermutigend'
): string {
  const pct = evalInfo.percent
  const strengthPart = evalInfo.strongestTask
    ? `Bei „${evalInfo.strongestTask.title}“ hast du schon sehr sicher gearbeitet.`
    : pct >= 80
      ? 'Du hast die Aufgaben sorgfältig und sicher gelöst.'
      : 'Du bist gut drangeblieben und hast viele Aufgaben angegangen.'

  const firstTag = evalInfo.errorTags.map(id => findErrorTag(spec.subject, id)).find(Boolean)
  const tipPart = firstTag
    ? `${firstTag.shortTip}.`
    : evalInfo.weakestTask && pct < 92
      ? `Schau dir „${evalInfo.weakestTask.title}“ noch einmal in Ruhe an.`
      : 'Mach weiter so!'

  if (tone === 'sachlich') {
    return `${evalInfo.points} von ${evalInfo.maxPoints} Punkten (${Math.round(pct)} %). Schwerpunkt zum Weiterüben: ${firstTag ? firstTag.label : evalInfo.weakestTask?.title || 'Sicherheit festigen'}.`
  }
  if (tone === 'elternhinweis') {
    const focus = firstTag ? firstTag.shortTip : 'die letzten Aufgaben gemeinsam kurz durchgehen'
    return `Liebe Eltern, Ihr Kind hat ${evalInfo.points} von ${evalInfo.maxPoints} Punkten erreicht. Zu Hause hilft es, ${focus.charAt(0).toLowerCase() + focus.slice(1)}.`
  }
  return `${strengthPart} Kleiner Tipp für das nächste Mal: ${tipPart}`
}

export function computePaperEvaluation(
  paper: AnonymousPaperEntry,
  spec: CorrectionSpec,
  tone: FeedbackTone = 'ermutigend'
): PaperEvaluationResult {
  const profile = getRegionalProfile(spec.regionId)
  const maxPoints = getSpecMaxPoints(spec)

  let points = 0
  let errorCount: number | undefined
  let strongestTask: CorrectionTaskSpec | undefined
  let weakestTask: CorrectionTaskSpec | undefined

  if (spec.mode === 'essay') {
    const levels = paper.rubricLevels || {}
    points = ESSAY_RUBRIC_CRITERIA.reduce((sum, crit) => {
      const lvl = Math.min(4, Math.max(1, Number(levels[crit.id] ?? 2)))
      return sum + lvl * crit.weight
    }, 0)
  } else if (spec.mode === 'dictation') {
    const counts = paper.dictationCounts || {}
    errorCount = Object.values(counts).reduce((sum, v) => sum + Math.max(0, Math.floor(Number(v) || 0)), 0)
    points = Math.max(0, maxPoints - errorCount)
  } else {
    let bestRatio = -1
    let worstRatio = 2
    for (const task of spec.tasks) {
      const raw = paper.scores[task.id]
      const clamped = Number.isFinite(raw) ? Math.max(0, Math.min(task.maxPoints, raw)) : 0
      points += clamped
      const ratio = task.maxPoints > 0 ? clamped / task.maxPoints : 0
      if (ratio > bestRatio) {
        bestRatio = ratio
        strongestTask = task
      }
      if (ratio < worstRatio) {
        worstRatio = ratio
        weakestTask = task
      }
    }
  }

  points = Math.round(points * 2) / 2
  const percent = maxPoints > 0 ? Math.min(100, Math.max(0, (points / maxPoints) * 100)) : 0
  const grade = gradeForPoints(points, maxPoints, spec.regionId)

  const autoFeedback = buildChildFriendlyFeedback(
    { points, maxPoints, percent, strongestTask, weakestTask, errorTags: paper.errorTags || [] },
    spec,
    tone
  )

  return {
    paperNo: paper.paperNo,
    group: paper.group,
    points,
    maxPoints,
    percent,
    grade,
    gradeDirection: profile.gradeDirection,
    strongestTask,
    weakestTask,
    errorCount,
    feedbackText: paper.customNote?.trim() ? paper.customNote.trim() : autoFeedback,
  }
}

export function buildRemedialDeepLink(
  spec: CorrectionSpec,
  weakestTask?: CorrectionTaskSpec,
  topTag?: ErrorTag
): string {
  const params = new URLSearchParams()
  params.set('fach', spec.subject)
  params.set('klasse', `${spec.grade}. Klasse`)
  const tagId = topTag?.id || ''

  if (spec.subject === 'Mathematik') {
    if (tagId === 'zehneruebergang') {
      params.set('topic', spec.grade === 1 ? 'k1_zr20_mit_uebergang' : spec.grade === 2 ? 'k2_zr100_addition_subtraktion' : 'k3_zr1000_addition_subtraktion')
      if (spec.grade === 1) params.set('cards', 'zehnerstopp,kopfrechnen')
    } else if (tagId === 'uebertrag' && spec.grade >= 3) {
      params.set('topic', spec.grade === 3 ? 'k3_zr1000_schriftlich' : 'k4_zr1000000_schriftlich')
      params.set('cards', 'schriftlich_addition,schriftlich_subtraktion')
    } else if (tagId === 'stellenwert' && spec.grade === 2) {
      params.set('topic', 'k2_zr100_orientierung')
      params.set('cards', 'stellenwert_ze_einzeln')
    } else if (tagId === 'stellenwert' && spec.grade >= 3) {
      params.set('topic', spec.grade === 3 ? 'k3_zr1000_orientierung' : 'k4_zr1000000_orientierung')
      params.set('cards', spec.grade === 3 ? 'stellenwert_hze_einzeln' : 'stellenwerttafel_k4')
    } else if (tagId === 'antwortsatz_fehlt') {
      params.set('topic', spec.grade === 1 ? 'k1_sachaufgaben' : spec.grade === 2 ? 'k2_sachaufgaben' : spec.grade === 3 ? 'k3_sachaufgaben' : 'k4_sachaufgaben_komplex')
    } else if (weakestTask?.topicHint) {
      params.set('cards', weakestTask.topicHint)
    }
  } else if (spec.subject === 'Deutsch') {
    if (tagId === 'das_dass') {
      params.set('klasse', '4. Klasse')
      params.set('topic', 'k4_de_rechtschreibung')
      params.set('cards', 'das_oder_dass')
    } else if (tagId === 'gross_klein') {
      if (spec.grade === 1) {
        params.set('topic', 'k1_de_gross_kleinschreibung')
      } else if (spec.grade === 2) {
        params.set('topic', 'k2_de_lautbuchstabe')
      } else {
        params.set('topic', spec.grade === 3 ? 'k3_de_rechtschreibung' : 'k4_de_rechtschreibung')
      }
    } else if (tagId === 'satzbau') {
      params.set('klasse', '3. Klasse')
      params.set('topic', 'k3_de_satzglieder')
      params.set('cards', 'umstellprobe_3')
    }
  }

  return `/dashboard/tool/aufgaben-differenziert?${params.toString()}`
}

export function computeClassDiagnosis(
  papers: AnonymousPaperEntry[],
  spec: CorrectionSpec
): ClassDiagnosisSummary {
  const maxPoints = getSpecMaxPoints(spec)
  const evals = papers.map(p => computePaperEvaluation(p, spec))
  const scoreList = evals.map(e => e.points)
  const evaluation = evaluateClassScores(scoreList, maxPoints, spec.regionId)
  const averagePercent =
    evals.length > 0
      ? evals.reduce((sum, e) => sum + e.percent, 0) / evals.length
      : 0

  const heatmap: TaskHeatmapRow[] =
    spec.mode === 'tasks'
      ? spec.tasks
          .map(task => {
            const avg =
              papers.length > 0
                ? papers.reduce((sum, p) => {
                    const val = p.scores[task.id]
                    return sum + (Number.isFinite(val) ? Math.max(0, Math.min(task.maxPoints, val)) : 0)
                  }, 0) / papers.length
                : task.maxPoints
            const errorRate = task.maxPoints > 0 ? Math.max(0, Math.min(100, ((task.maxPoints - avg) / task.maxPoints) * 100)) : 0
            return {
              taskId: task.id,
              number: task.number,
              title: task.title,
              maxPoints: task.maxPoints,
              avgPoints: Math.round(avg * 10) / 10,
              errorRatePercent: Math.round(errorRate),
            }
          })
          .sort((a, b) => b.errorRatePercent - a.errorRatePercent)
      : []

  const tagCounts = new Map<string, number>()
  const affectedPapersByTag = new Map<string, number>()
  for (const paper of papers) {
    const seenThisPaper = new Set<string>()
    for (const tid of paper.errorTags || []) {
      tagCounts.set(tid, (tagCounts.get(tid) ?? 0) + 1)
      if (!seenThisPaper.has(tid)) {
        seenThisPaper.add(tid)
        affectedPapersByTag.set(tid, (affectedPapersByTag.get(tid) ?? 0) + 1)
      }
    }
    if (spec.mode === 'dictation' && paper.dictationCounts) {
      for (const [cid, count] of Object.entries(paper.dictationCounts)) {
        if (count > 0) {
          tagCounts.set(cid, (tagCounts.get(cid) ?? 0) + count)
          if (!seenThisPaper.has(cid)) {
            seenThisPaper.add(cid)
            affectedPapersByTag.set(cid, (affectedPapersByTag.get(cid) ?? 0) + 1)
          }
        }
      }
    }
  }

  const catalog = ERROR_TAGS_BY_SUBJECT[spec.subject] || []
  const topErrorTags = Array.from(tagCounts.entries())
    .map(([id, count]) => {
      const tag =
        catalog.find(t => t.id === id) ||
        (() => {
          const d = DICTATION_CATEGORIES.find(c => c.id === id)
          return d ? { id: d.id, label: d.label, shortTip: d.shortTip, remedialHint: d.label } : undefined
        })()
      if (!tag) return null
      const affected = affectedPapersByTag.get(id) ?? 0
      return {
        tag,
        count,
        sharePercent: papers.length > 0 ? Math.min(100, Math.round((affected / papers.length) * 100)) : 0,
      }
    })
    .filter((entry): entry is { tag: ErrorTag; count: number; sharePercent: number } => entry !== null)
    .sort((a, b) => b.count - a.count)
    .slice(0, 4)

  const weakestRow = heatmap[0]
  const weakestTask = weakestRow
    ? spec.tasks.find(t => t.id === weakestRow.taskId)
    : undefined
  const topTag = topErrorTags[0]?.tag
  const remedialDeepLink = buildRemedialDeepLink(spec, weakestTask, topTag)
  const remedialFocusLabel = topTag
    ? `${topTag.label} (${topTag.remedialHint})`
    : weakestTask
      ? `Aufgabe ${weakestTask.number}: ${weakestTask.title}`
      : `${spec.subject} · Klasse ${spec.grade}`

  return {
    count: papers.length,
    evaluation,
    averagePercent: Math.round(averagePercent * 10) / 10,
    heatmap,
    topErrorTags,
    remedialDeepLink,
    remedialFocusLabel,
  }
}

export function encodeCorrectionTransferPayload(spec: CorrectionSpec): string {
  return JSON.stringify({ v: 1, savedAt: Date.now(), spec })
}

export function decodeCorrectionTransferPayload(raw: string | null): CorrectionSpec | null {
  if (!raw) return null
  try {
    const parsed = JSON.parse(raw) as { v?: number; spec?: CorrectionSpec }
    if (parsed?.v !== 1 || !parsed.spec || !Array.isArray(parsed.spec.tasks)) return null
    return parsed.spec
  } catch {
    return null
  }
}
