import type { GeneratedTask } from '@/types/tools'
import { extractCompactAnswersForTasks } from '../worksheetEnhancements'

export type LiveQuizSubject =
  | 'Mathematik'
  | 'Deutsch'
  | 'Sachunterricht (HSU)'
  | 'Englisch'

export interface LiveQuizQuestion {
  id: string
  prompt: string
  options: [string, string, string, string]
  correctIndex: 0 | 1 | 2 | 3
  explanation: string
  taskTypeLabel: string
  sourceDeepLink?: string
}

export interface LiveQuizDeck {
  id: string
  title: string
  subject: LiveQuizSubject
  grade: 1 | 2 | 3 | 4
  questions: LiveQuizQuestion[]
  sourceDeepLink: string
}

export const LIVEROOM_TRANSFER_KEY = 'schul-assistent.liveroom-transfer.v1'

function hashString(input: string): number {
  let h = 2166136261 >>> 0
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function shuffleWithRng<T>(items: T[], rng: () => number): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = arr[i]
    arr[i] = arr[j]
    arr[j] = tmp
  }
  return arr
}

/**
 * Generates 3 unique, pedagogically plausible distractors for primary-school numeric answers
 * (e.g., ±1, ±10, digit swap, missing carry) while avoiding negative numbers.
 */
export function buildMathDistractors(correct: number, rng: () => number): [number, number, number] {
  const candidates = new Set<number>()
  const rounded = Math.round(correct)
  const diffs =
    Math.abs(rounded) >= 100
      ? [10, -10, 100, -100, 1, -1, 20, -20]
      : Math.abs(rounded) >= 20
        ? [10, -10, 1, -1, 2, -2, 9, -9, 11, -11]
        : [1, -1, 2, -2, 3, -3, 10]

  // Digit swap for 2-digit numbers (classic transposition error)
  if (rounded >= 12 && rounded <= 98) {
    const tens = Math.floor(rounded / 10)
    const ones = rounded % 10
    if (tens !== ones) {
      candidates.add(ones * 10 + tens)
    }
  }

  for (const d of shuffleWithRng(diffs, rng)) {
    const cand = rounded + d
    if (cand >= 0 && cand !== rounded) {
      candidates.add(cand)
    }
  }

  const out: number[] = []
  candidates.forEach(v => {
    if (out.length < 3 && v >= 0 && v !== rounded) out.push(v)
  })
  let bump = 1
  while (out.length < 3) {
    const cand = rounded + bump
    if (cand !== rounded && !out.includes(cand)) out.push(cand)
    bump += 1
  }
  return [out[0], out[1], out[2]]
}

function packOptions(
  correct: string,
  distractors: [string, string, string],
  rng: () => number
): { options: [string, string, string, string]; correctIndex: 0 | 1 | 2 | 3 } {
  const unique = [correct]
  for (const d of distractors) {
    if (!unique.includes(d)) unique.push(d)
  }
  let fallbackIdx = 1
  while (unique.length < 4) {
    const cand = `${correct} (${fallbackIdx})`
    if (!unique.includes(cand)) unique.push(cand)
    fallbackIdx += 1
  }
  const shuffled = shuffleWithRng(unique.slice(0, 4), rng)
  const correctIndex = Math.max(0, shuffled.indexOf(correct)) as 0 | 1 | 2 | 3
  return {
    options: [shuffled[0], shuffled[1], shuffled[2], shuffled[3]],
    correctIndex,
  }
}

export function buildCuratedStarterQuiz(
  subject: LiveQuizSubject,
  grade: 1 | 2 | 3 | 4,
  seed = 1
): LiveQuizDeck {
  const rng = mulberry32(seed * 4999 + grade * 317 + hashString(subject))
  const deepLink = `/dashboard/tool/aufgaben-differenziert?fach=${encodeURIComponent(subject)}&klasse=${grade}.+Klasse`

  if (subject === 'Mathematik') {
    const questions: LiveQuizQuestion[] = []
    if (grade === 1) {
      const pairs: Array<[string, number, string]> = [
        ['Welche Zahl fehlt? 6 + ___ = 10', 4, '6 und 4 sind verliebte Zahlen zur 10.'],
        ['Rechne aus: 8 + 7 = ___', 15, 'Erst 8 + 2 = 10, dann noch 5 dazu = 15.'],
        ['Rechne aus: 14 − 6 = ___', 8, 'Erst 14 − 4 = 10, dann noch 2 weg = 8.'],
        ['Das Doppelte von 7 ist ___', 14, '7 + 7 = 14.'],
        ['Die Hälfte von 16 ist ___', 8, '8 + 8 = 16.'],
        ['Welche Zahl ist der Nachfolger von 18?', 19, 'Nach der 18 kommt beim Zählen die 19.'],
      ]
      pairs.forEach(([prompt, ans, explanation], i) => {
        const dist = buildMathDistractors(ans, rng).map(String) as [string, string, string]
        const packed = packOptions(String(ans), dist, rng)
        questions.push({
          id: `m1-${i + 1}`,
          prompt,
          ...packed,
          explanation,
          taskTypeLabel: 'Zahlenraum 20',
          sourceDeepLink: `/dashboard/tool/aufgaben-differenziert?fach=Mathematik&klasse=1.+Klasse&topic=k1_zr20_mit_uebergang`,
        })
      })
    } else if (grade === 2) {
      const pairs: Array<[string, number, string]> = [
        ['Rechne aus: 38 + 27 = ___', 65, '38 + 20 = 58, 58 + 7 = 65.'],
        ['Rechne aus: 74 − 29 = ___', 45, '74 − 30 = 44, plus 1 = 45.'],
        ['Wie viel ist 6 · 5?', 30, 'Die 5er-Reihe: 5, 10, 15, 20, 25, 30.'],
        ['Wie viel ist 4 · 8?', 32, '4 · 8 = 32 (das Doppelte von 2 · 8 = 16).'],
        ['Teile gerecht: 35 : 5 = ___', 7, 'Weil 7 · 5 = 35 ist.'],
        ['Ergänze auf 100: 64 + ___ = 100', 36, '64 + 6 = 70, 70 + 30 = 100 → 36.'],
      ]
      pairs.forEach(([prompt, ans, explanation], i) => {
        const dist = buildMathDistractors(ans, rng).map(String) as [string, string, string]
        const packed = packOptions(String(ans), dist, rng)
        questions.push({
          id: `m2-${i + 1}`,
          prompt,
          ...packed,
          explanation,
          taskTypeLabel: 'ZR 100 & 1×1',
          sourceDeepLink: `/dashboard/tool/aufgaben-differenziert?fach=Mathematik&klasse=2.+Klasse&topic=k2_einmaleins_kern`,
        })
      })
    } else if (grade === 3) {
      const pairs: Array<[string, number, string]> = [
        ['Rechne im Kopf: 340 + 280 = ___', 620, '340 + 200 = 540, plus 80 = 620.'],
        ['Rechne aus: 750 − 360 = ___', 390, '750 − 300 = 450, minus 60 = 390.'],
        ['Zehner-1×1: 7 · 60 = ___', 420, '7 · 6 = 42, mal 10 = 420.'],
        ['Zehner-Division: 360 : 9 = ___', 40, '36 : 9 = 4, also 360 : 9 = 40.'],
        ['Wie viele Gramm sind 1 kg?', 1000, '1 Kilogramm (kg) = 1.000 Gramm (g).'],
        ['Wie viele Minuten hat 1 Stunde und 15 Min.?', 75, '60 Minuten + 15 Minuten = 75 Minuten.'],
      ]
      pairs.forEach(([prompt, ans, explanation], i) => {
        const dist = buildMathDistractors(ans, rng).map(String) as [string, string, string]
        const packed = packOptions(String(ans), dist, rng)
        questions.push({
          id: `m3-${i + 1}`,
          prompt,
          ...packed,
          explanation,
          taskTypeLabel: 'ZR 1.000 & Größen',
          sourceDeepLink: `/dashboard/tool/aufgaben-differenziert?fach=Mathematik&klasse=3.+Klasse&topic=k3_zr1000_halbschriftlich`,
        })
      })
    } else {
      const pairs: Array<[string, number, string]> = [
        ['Wie viel ist 250 · 4?', 1000, '25 · 4 = 100, also 250 · 4 = 1.000.'],
        ['Wie viele Meter sind 3 km 50 m?', 3050, '1 km = 1.000 m, also 3.000 + 50 = 3.050 m.'],
        ['Wie viel ist 1/4 von 100 €?', 25, '100 : 4 = 25 €.'],
        ['Runde 4.680 auf den nächsten Tausender:', 5000, 'Bei 6 Hundertern rundet man auf → 5.000.'],
        ['Umfang eines Quadrats mit Seite 6 cm (in cm):', 24, '4 · 6 cm = 24 cm.'],
        ['Durchschnitt von 10, 20 und 30:', 20, '(10 + 20 + 30) : 3 = 60 : 3 = 20.'],
      ]
      pairs.forEach(([prompt, ans, explanation], i) => {
        const dist = buildMathDistractors(ans, rng).map(String) as [string, string, string]
        const packed = packOptions(String(ans), dist, rng)
        questions.push({
          id: `m4-${i + 1}`,
          prompt,
          ...packed,
          explanation,
          taskTypeLabel: 'Klasse 4 Mix',
          sourceDeepLink: `/dashboard/tool/aufgaben-differenziert?fach=Mathematik&klasse=4.+Klasse&topic=k4_zr1m_schriftlich_add_sub`,
        })
      })
    }

    return {
      id: `starter-math-k${grade}`,
      title: `Mathe-Blitzrunde · ${grade}. Klasse`,
      subject,
      grade,
      questions,
      sourceDeepLink: deepLink,
    }
  }

  if (subject === 'Deutsch') {
    const raw: Array<[string, string, [string, string, string], string, string]> =
      grade <= 2
        ? [
            ['Wie viele Silben hat „To-ma-te“?', '3 Silben', ['1 Silbe', '2 Silben', '4 Silben'], 'To · ma · te hat genau 3 Silbenbögen.', 'Silben'],
            ['Welche Wortart ist „springen“?', 'Verb (Tuwort)', ['Nomen (Namenwort)', 'Adjektiv (Wiewort)', 'Artikel'], '„springen“ beschreibt, was jemand tut.', 'Wortarten'],
            ['Welche Wortart wird immer großgeschrieben?', 'Nomen (Namenwort)', ['Verb (Tuwort)', 'Adjektiv (Wiewort)', 'Zahlwort'], 'Nomen wie „die Blume“ oder „der Hund“ schreibt man groß.', 'Wortarten'],
            ['Wie lautet die Mehrzahl von „das Buch“?', 'die Bücher', ['die Buche', 'die Buchs', 'das Büchern'], 'Mit Umlaut: ein Buch → viele Bücher.', 'Mehrzahl'],
            ['Welches Wort reimt sich auf „Maus“?', 'Haus', ['Baum', 'Hand', 'Brot'], 'Maus und Haus klingen am Ende gleich.', 'Reime'],
            ['Welches Satzzeichen beendet eine Frage?', 'Fragezeichen (?)', ['Punkt (.)', 'Komma (,)', 'Ausrufezeichen (!)'], 'Bei Fragen steht am Ende immer ein ?.', 'Satzzeichen'],
          ]
        : [
            ['das oder dass? „Ich glaube, ___ es gleich regnet.“', 'dass', ['das', 'daß', 'des'], 'Ersatzprobe: „dieses/welches“ passt hier nicht → dass.', 'das / dass'],
            ['Bestimme das Subjekt: „Die Katze jagt die Maus.“', 'Die Katze', ['jagt', 'die Maus', 'Maus'], 'Frage: Wer oder was jagt die Maus? → Die Katze.', 'Satzglieder'],
            ['Präteritum von „gehen“ (er/sie/es):', 'ging', ['gehte', 'geht', 'gegangen'], 'Unregelmäßiges Verb: gehen → ging.', 'Zeitformen'],
            ['s, ss oder ß? „Die Stra___e ist sehr breit.“', 'ß', ['s', 'ss', 'z'], 'Nach langem Vokal „a“ folgt „ß“ (Straße).', 's-Laute'],
            ['Welches Wort gehört zur Wortfamilie „fahren“?', 'Abfahrt', ['Falle', 'Fahne', 'Farbe'], 'In „Abfahrt“ steckt der Wortstamm „fahr“.', 'Wortstamm'],
            ['3. Fall (Wem-Fall): „Wir helfen ___ Freund.“', 'dem', ['den', 'der', 'des'], 'Wem helfen wir? → dem Freund (Dativ).', 'Vier Fälle'],
          ]
    const questions: LiveQuizQuestion[] = raw.map(([prompt, correct, dist, explanation, taskTypeLabel], i) => ({
      id: `de${grade}-${i + 1}`,
      prompt,
      ...packOptions(correct, dist, rng),
      explanation,
      taskTypeLabel,
      sourceDeepLink: deepLink,
    }))
    return {
      id: `starter-de-k${grade}`,
      title: `Deutsch-Quiz · ${grade}. Klasse`,
      subject,
      grade,
      questions,
      sourceDeepLink: deepLink,
    }
  }

  if (subject === 'Sachunterricht (HSU)') {
    const raw: Array<[string, string, [string, string, string], string, string]> =
      grade <= 2
        ? [
            ['Mit welchem Sinnesorgan riechen wir?', 'Nase', ['Ohr', 'Zunge', 'Auge'], 'Unsere Nase nimmt Gerüche wahr.', 'Sinne'],
            ['Welcher Pflanzenteil nimmt Wasser aus der Erde auf?', 'Wurzel', ['Blüte', 'Blatt', 'Stängel'], 'Die Wurzel hält die Pflanze fest und saugt Wasser auf.', 'Blütenpflanze'],
            ['Welche Jahreszeit kommt nach dem Frühling?', 'Sommer', ['Herbst', 'Winter', 'April'], 'Reihenfolge: Frühling → Sommer → Herbst → Winter.', 'Jahreszeiten'],
            ['Wann darfst du an der Ampel losgehen?', 'Bei Grün', ['Bei Rot', 'Bei Gelb', 'Immer'], 'Nur bei Grün ist die Straße sicher freigegeben.', 'Schulweg'],
            ['Wie viele Tage hat eine ganze Woche?', '7 Tage', ['5 Tage', '6 Tage', '8 Tage'], 'Montag bis Sonntag sind 7 Tage.', 'Zeit'],
          ]
        : [
            ['Wie heißt die Landeshauptstadt von Bayern?', 'München', ['Nürnberg', 'Augsburg', 'Regensburg'], 'München liegt an der Isar und ist die Landeshauptstadt.', 'Bayern'],
            ['Wie heißt der Vorgang, wenn Wasser zu Dampf wird?', 'Verdunsten', ['Gefrieren', 'Schmelzen', 'Niederschlag'], 'Wärme lässt flüssiges Wasser verdunsten.', 'Wasserkreislauf'],
            ['Welches Teil gehört zu einem verkehrssicheren Fahrrad?', 'Zwei Bremsen', ['Nur eine Bremse', 'Ohne Klingel', 'Ohne Reflektoren'], 'Zwei voneinander unabhängige Bremsen sind Pflicht.', 'Fahrrad'],
            ['Welcher Stoff leitet elektrischen Strom?', 'Kupfer', ['Holz', 'Gummi', 'Plastik'], 'Metalle wie Kupfer sind gute elektrische Leiter.', 'Stromkreis'],
            ['Wie heißt der höchste Berg Deutschlands?', 'Zugspitze', ['Feldberg', 'Brocken', 'Watzmann'], 'Die Zugspitze ist 2.962 m hoch.', 'Bayern'],
          ]
    const questions: LiveQuizQuestion[] = raw.map(([prompt, correct, dist, explanation, taskTypeLabel], i) => ({
      id: `hsu${grade}-${i + 1}`,
      prompt,
      ...packOptions(correct, dist, rng),
      explanation,
      taskTypeLabel,
      sourceDeepLink: deepLink,
    }))
    return {
      id: `starter-hsu-k${grade}`,
      title: `Sachunterricht-Check · ${grade}. Klasse`,
      subject,
      grade,
      questions,
      sourceDeepLink: deepLink,
    }
  }

  // Englisch (en-GB)
  const raw: Array<[string, string, [string, string, string], string, string]> = [
    ['What does „rubber“ (en-GB) mean?', 'Radiergummi', ['Lineal', 'Bleistift', 'Rucksack'], 'Im britischen Englisch heißt Radiergummi „rubber“.', 'School'],
    ['What does „pencil case“ mean?', 'Federmäppchen', ['Schulheft', 'Tafel', 'Schere'], 'Im „pencil case“ liegen Stifte und Radiergummi.', 'School'],
    ['Which animal is „rabbit“?', 'Kaninchen', ['Igel', 'Fuchs', 'Schildkröte'], '„rabbit“ ist das Kaninchen.', 'Animals'],
    ['Complete: „My favourite colour ___ blue.“', 'is', ['are', 'am', 'be'], 'Einzahl („colour“) → is.', 'Grammar'],
    ['What is the English word for „Lineal“?', 'ruler', ['book', 'desk', 'chair'], '„ruler“ bedeutet Lineal.', 'School'],
  ]
  const questions: LiveQuizQuestion[] = raw.map(([prompt, correct, dist, explanation, taskTypeLabel], i) => ({
    id: `en${grade}-${i + 1}`,
    prompt,
    ...packOptions(correct, dist, rng),
    explanation,
    taskTypeLabel,
    sourceDeepLink: deepLink,
  }))
  return {
    id: `starter-en-k${grade}`,
    title: `English Live Quiz (en-GB) · ${grade}. Klasse`,
    subject: 'Englisch',
    grade: grade >= 3 ? grade : 3,
    questions,
    sourceDeepLink: deepLink,
  }
}

/**
 * Converts a generated worksheet into a playable LiveQuizDeck.
 * Falls back cleanly to subject/grade starter items when tasks contain open-ended drawings.
 */
export function buildQuizFromWorksheet(params: {
  title: string
  subject: LiveQuizSubject
  grade: 1 | 2 | 3 | 4
  tasks: GeneratedTask[]
  seed?: number
}): LiveQuizDeck {
  const starter = buildCuratedStarterQuiz(params.subject, params.grade, params.seed ?? 7)
  const rng = mulberry32((params.seed ?? 7) * 8191 + hashString(params.title || 'deck'))
  const logical = (params.tasks || []).filter(t => !/\(Fortsetzung\)/i.test(t.title || ''))
  const compact = extractCompactAnswersForTasks(logical)
  const questions: LiveQuizQuestion[] = []

  // Collect answer pool across worksheet for non-numeric distractors
  const allShortAnswers = compact
    .flatMap(g => g.answers)
    .map(a => a.trim())
    .filter(a => a.length > 0 && a.length <= 36)

  for (let tIdx = 0; tIdx < logical.length && questions.length < 10; tIdx++) {
    const task = logical[tIdx]
    const group = compact[tIdx]
    const items = Array.isArray(task.items) ? task.items : []
    for (let iIdx = 0; iIdx < items.length && questions.length < 10; iIdx++) {
      const rawAns = group?.answers?.[iIdx]
      if (!rawAns || rawAns.length > 36) continue
      const item = items[iIdx] as unknown as Record<string, unknown>
      const rawPrompt =
        (typeof item?.aufgabe === 'string' && item.aufgabe) ||
        (typeof item?.frage === 'string' && item.frage) ||
        (typeof item?.question === 'string' && item.question) ||
        (typeof item?.satz === 'string' && item.satz) ||
        (typeof item?.zielwort === 'string' && `Aufgabe zu „${item.zielwort}“`) ||
        (typeof item?.wort === 'string' && `${task.title}: „${item.wort}“`) ||
        `${task.title} – Teilaufgabe ${iIdx + 1}`

      const cleanAns = rawAns.trim()
      const numericMatch = cleanAns.replace(/\./g, '').match(/^-?\d+$/)
      let distractors: [string, string, string]
      if (numericMatch) {
        const val = Number(numericMatch[0])
        distractors = buildMathDistractors(val, rng).map(String) as [string, string, string]
      } else {
        const peers = shuffleWithRng(
          Array.from(new Set(allShortAnswers.filter(a => a.toLowerCase() !== cleanAns.toLowerCase()))),
          rng
        )
        const fallbacks = ['Etwas anderes', 'Keines davon', 'Nicht sicher']
        distractors = [
          peers[0] || fallbacks[0],
          peers[1] || fallbacks[1],
          peers[2] || fallbacks[2],
        ]
      }

      const packed = packOptions(cleanAns, distractors, rng)
      questions.push({
        id: `ws-${tIdx + 1}-${iIdx + 1}`,
        prompt: rawPrompt.replace(/_{3,}/g, '___'),
        ...packed,
        explanation: `Richtige Antwort: ${cleanAns}`,
        taskTypeLabel: task.title || params.subject,
        sourceDeepLink: starter.sourceDeepLink,
      })
    }
  }

  const finalQuestions = questions.length >= 3 ? questions : starter.questions
  return {
    id: `ws-deck-${hashString(params.title || 'sheet')}`,
    title: params.title?.trim() || starter.title,
    subject: params.subject,
    grade: params.grade,
    questions: finalQuestions,
    sourceDeepLink: starter.sourceDeepLink,
  }
}

function toBase64Url(str: string): string {
  const bytes = new TextEncoder().encode(str)
  let bin = ''
  for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i])
  const b64 = typeof btoa === 'function' ? btoa(bin) : Buffer.from(bytes).toString('base64')
  return b64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '')
}

function fromBase64Url(token: string): string {
  const norm = token.replace(/-/g, '+').replace(/_/g, '/')
  const padded = norm + '='.repeat((4 - (norm.length % 4)) % 4)
  if (typeof atob === 'function') {
    const bin = atob(padded)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
    return new TextDecoder().decode(bytes)
  }
  return Buffer.from(padded, 'base64').toString('utf8')
}

export function encodeSelfPacedQuiz(deck: LiveQuizDeck): string {
  const build = (includeExp: boolean, maxQ: number, expLimit: number) => ({
    t: deck.title.slice(0, 48),
    s: deck.subject,
    g: deck.grade,
    q: deck.questions.slice(0, maxQ).map(q => {
      const entry: { p: string; o: string[]; c: number; e?: string; l?: string } = {
        p: q.prompt,
        o: q.options,
        c: q.correctIndex,
      }
      if (includeExp && q.explanation) entry.e = q.explanation.slice(0, expLimit)
      return entry
    }),
  })
  // Try full compact quiz first; shrink explanations/count if needed so URL stays QR-friendly (< 1200 chars)
  const attempts: Array<[boolean, number, number]> = [
    [true, 10, 64],
    [true, 8, 48],
    [false, 8, 0],
    [false, 6, 0],
  ]
  for (const [inc, maxQ, expLen] of attempts) {
    const token = `#q=${toBase64Url(JSON.stringify(build(inc, maxQ, expLen)))}`
    if (token.length <= 1180) return token
  }
  return `#q=${toBase64Url(JSON.stringify(build(false, 6, 0)))}`
}

export function decodeSelfPacedQuiz(hash: string): LiveQuizDeck | null {
  try {
    const clean = hash.trim().replace(/^#/, '')
    const token = clean.startsWith('q=') ? clean.slice(2) : clean
    if (!token || token.length > 12000) return null
    const parsed = JSON.parse(fromBase64Url(token)) as {
      t?: string
      s?: LiveQuizSubject
      g?: 1 | 2 | 3 | 4
      q?: Array<{ p?: string; o?: string[]; c?: number; e?: string; l?: string }>
    }
    if (!parsed || !Array.isArray(parsed.q) || parsed.q.length === 0) return null
    const subject: LiveQuizSubject =
      parsed.s === 'Deutsch' || parsed.s === 'Sachunterricht (HSU)' || parsed.s === 'Englisch'
        ? parsed.s
        : 'Mathematik'
    const grade = ([1, 2, 3, 4].includes(Number(parsed.g)) ? Number(parsed.g) : 2) as 1 | 2 | 3 | 4
    const questions: LiveQuizQuestion[] = parsed.q
      .filter(item => item && typeof item.p === 'string' && Array.isArray(item.o) && item.o.length === 4)
      .map((item, idx) => ({
        id: `sp-${idx + 1}`,
        prompt: String(item.p),
        options: [String(item.o![0]), String(item.o![1]), String(item.o![2]), String(item.o![3])],
        correctIndex: (Math.min(3, Math.max(0, Number(item.c) || 0))) as 0 | 1 | 2 | 3,
        explanation: String(item.e || ''),
        taskTypeLabel: String(item.l || subject),
      }))
    if (questions.length === 0) return null
    return {
      id: `self-paced-${hashString(parsed.t || 'quiz')}`,
      title: String(parsed.t || 'Selbstlern-Quiz'),
      subject,
      grade,
      questions,
      sourceDeepLink: `/dashboard/tool/aufgaben-differenziert?fach=${encodeURIComponent(subject)}&klasse=${grade}.+Klasse`,
    }
  } catch {
    return null
  }
}
