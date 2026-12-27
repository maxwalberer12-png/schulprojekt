import { generateHsuQuiz } from './generators/sachunterricht/quizZeitstrahl'

export interface SubstituteStation {
  number: 1 | 2 | 3
  durationLabel: string
  subject: 'Mathematik' | 'Deutsch' | 'Sachunterricht (HSU)'
  title: string
  teacherNote: string
  instruction: string
  items: { prompt: string; answer: string }[]
  deepLink: string
}

export interface SubstitutePack {
  grade: 1 | 2 | 3 | 4
  duration: 45 | 90
  seed: number
  title: string
  overviewSteps: string[]
  stations: SubstituteStation[]
  createdLabel: string
}

function createMulberry32(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1))
}

function shuffle<T>(items: readonly T[], rng: () => number): T[] {
  const arr = [...items]
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = arr[i]
    arr[i] = arr[j]
    arr[j] = tmp
  }
  return arr
}

function formatDeInt(n: number): string {
  const abs = Math.abs(Math.round(n))
  const formatted = String(abs).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
  return n < 0 ? `-${formatted}` : formatted
}

function formatDeDecimal(n: number, decimals = 1): string {
  return n.toFixed(decimals).replace('.', ',')
}

function makeDeepLink(
  fach: 'Mathematik' | 'Deutsch' | 'Sachunterricht (HSU)',
  grade: 1 | 2 | 3 | 4,
  topic: string,
  cards: string[]
): string {
  const params = new URLSearchParams()
  params.set('fach', fach)
  params.set('klasse', `${grade}. Klasse`)
  params.set('topic', topic)
  if (cards.length > 0) params.set('cards', cards.join(','))
  return `/dashboard/tool/aufgaben-differenziert?${params.toString()}`
}

function buildMathItems(
  grade: 1 | 2 | 3 | 4,
  count: number,
  rng: () => number
): { prompt: string; answer: string }[] {
  const items: { prompt: string; answer: string }[] = []

  for (let i = 0; i < count; i += 1) {
    if (grade === 1) {
      const kind = i % 3
      if (kind === 0) {
        const a = randInt(rng, 1, 9)
        items.push({ prompt: `${a} + ___ = 10`, answer: `${10 - a}` })
      } else if (kind === 1) {
        const a = randInt(rng, 3, 12)
        const b = randInt(rng, 1, 20 - a)
        items.push({ prompt: `${a} + ${b} = ___`, answer: `${a + b}` })
      } else {
        const a = randInt(rng, 7, 20)
        const b = randInt(rng, 1, a - 1)
        items.push({ prompt: `${a} - ${b} = ___`, answer: `${a - b}` })
      }
      continue
    }

    if (grade === 2) {
      const kind = i % 3
      if (kind === 0) {
        const a = randInt(rng, 15, 65)
        const b = randInt(rng, 8, Math.min(34, 100 - a))
        items.push({ prompt: `${a} + ${b} = ___`, answer: `${a + b}` })
      } else if (kind === 1) {
        const a = randInt(rng, 35, 99)
        const b = randInt(rng, 6, Math.min(34, a - 5))
        items.push({ prompt: `${a} - ${b} = ___`, answer: `${a - b}` })
      } else {
        const coreFactors = [2, 5, 10]
        const a = coreFactors[randInt(rng, 0, coreFactors.length - 1)]
        const b = randInt(rng, 2, 9)
        items.push({ prompt: `${a} · ${b} = ___`, answer: `${a * b}` })
      }
      continue
    }

    if (grade === 3) {
      const kind = i % 4
      if (kind === 0) {
        const a = randInt(rng, 120, 620)
        const b = randInt(rng, 40, Math.min(350, 999 - a))
        items.push({
          prompt: `${formatDeInt(a)} + ${formatDeInt(b)} = ___`,
          answer: formatDeInt(a + b),
        })
      } else if (kind === 1) {
        const a = randInt(rng, 350, 990)
        const b = randInt(rng, 50, Math.min(340, a - 40))
        items.push({
          prompt: `${formatDeInt(a)} - ${formatDeInt(b)} = ___`,
          answer: formatDeInt(a - b),
        })
      } else if (kind === 2) {
        const a = randInt(rng, 2, 9)
        const b = randInt(rng, 2, 9) * 10
        items.push({
          prompt: `${a} · ${b} = ___`,
          answer: formatDeInt(a * b),
        })
      } else {
        const divisor = randInt(rng, 2, 9)
        const quotient = randInt(rng, 2, 9) * 10
        const dividend = divisor * quotient
        items.push({
          prompt: `${formatDeInt(dividend)} : ${divisor} = ___`,
          answer: `${quotient}`,
        })
      }
      continue
    }

    // Klasse 4: halbschriftliches Rechnen, große Zahlen & Einheiten-Umrechnen
    const kind = i % 5
    if (kind === 0) {
      const a = randInt(rng, 1200, 6400)
      const b = randInt(rng, 350, 2900)
      items.push({
        prompt: `${formatDeInt(a)} + ${formatDeInt(b)} = ___`,
        answer: formatDeInt(a + b),
      })
    } else if (kind === 1) {
      const a = randInt(rng, 3500, 9800)
      const b = randInt(rng, 450, 2800)
      items.push({
        prompt: `${formatDeInt(a)} - ${formatDeInt(b)} = ___`,
        answer: formatDeInt(a - b),
      })
    } else if (kind === 2) {
      const a = randInt(rng, 12, 49)
      const b = randInt(rng, 3, 9)
      items.push({
        prompt: `${a} · ${b} = ___`,
        answer: formatDeInt(a * b),
      })
    } else if (kind === 3) {
      const divisor = randInt(rng, 3, 9)
      const quotient = randInt(rng, 12, 48)
      const dividend = divisor * quotient
      items.push({
        prompt: `${formatDeInt(dividend)} : ${divisor} = ___`,
        answer: `${quotient}`,
      })
    } else {
      const unitKind = Math.floor(i / 5) % 4
      if (unitKind === 0) {
        const tenths = randInt(rng, 11, 49)
        const km = tenths / 10
        items.push({
          prompt: `${formatDeDecimal(km, 1)} km = ___ m`,
          answer: `${formatDeInt(tenths * 100)} m`,
        })
      } else if (unitKind === 1) {
        const tenths = randInt(rng, 12, 65)
        const m = tenths / 10
        items.push({
          prompt: `${formatDeDecimal(m, 1)} m = ___ cm`,
          answer: `${formatDeInt(tenths * 10)} cm`,
        })
      } else if (unitKind === 2) {
        const tenths = randInt(rng, 15, 55)
        const kg = tenths / 10
        items.push({
          prompt: `${formatDeDecimal(kg, 1)} kg = ___ g`,
          answer: `${formatDeInt(tenths * 100)} g`,
        })
      } else {
        const cents = randInt(rng, 125, 895)
        const euros = cents / 100
        items.push({
          prompt: `${formatDeDecimal(euros, 2)} € = ___ ct`,
          answer: `${formatDeInt(cents)} ct`,
        })
      }
    }
  }

  return items
}

const DEUTSCH_BANKS: Record<1 | 2 | 3 | 4, { prompt: string; answer: string }[]> = {
  1: [
    { prompt: 'Trenne in Silben: Banane', answer: 'Ba-na-ne (3 Silben)' },
    { prompt: 'Trenne in Silben: Sofa', answer: 'So-fa (2 Silben)' },
    { prompt: 'Trenne in Silben: Tomate', answer: 'To-ma-te (3 Silben)' },
    { prompt: 'Trenne in Silben: Schule', answer: 'Schu-le (2 Silben)' },
    { prompt: 'Trenne in Silben: Tiger', answer: 'Ti-ger (2 Silben)' },
    { prompt: 'Finde ein Reimwort zu: Haus', answer: 'Maus (oder: Laus, raus)' },
    { prompt: 'Finde ein Reimwort zu: Fisch', answer: 'Tisch (oder: frisch)' },
    { prompt: 'Finde ein Reimwort zu: Hund', answer: 'Mund (oder: rund, bunt)' },
    { prompt: 'Finde ein Reimwort zu: Ball', answer: 'Stall (oder: Knall, Fall)' },
    { prompt: 'Finde ein Reimwort zu: Hut', answer: 'Mut (oder: gut, Blut)' },
  ],
  2: [
    { prompt: 'Bestimme die Wortart: rennen', answer: 'Verb (Tunwort)' },
    { prompt: 'Bestimme die Wortart: der Garten', answer: 'Nomen (Namenwort)' },
    { prompt: 'Bestimme die Wortart: fröhlich', answer: 'Adjektiv (Wiewort)' },
    { prompt: 'Bestimme die Wortart: schreiben', answer: 'Verb (Tunwort)' },
    { prompt: 'Bestimme die Wortart: die Katze', answer: 'Nomen (Namenwort)' },
    { prompt: 'Bestimme die Wortart: laut', answer: 'Adjektiv (Wiewort)' },
    { prompt: 'Bestimme die Wortart: kochen', answer: 'Verb (Tunwort)' },
    { prompt: 'Bestimme die Wortart: der Apfel', answer: 'Nomen (Namenwort)' },
    { prompt: 'Bestimme die Wortart: schnell', answer: 'Adjektiv (Wiewort)' },
    { prompt: 'Bestimme die Wortart: die Brücke', answer: 'Nomen (Namenwort)' },
  ],
  3: [
    { prompt: 'Unterstreiche das Subjekt: Der kleine Hund bellt laut.', answer: 'Der kleine Hund' },
    { prompt: 'Bestimme das Prädikat: Lena liest ein spannendes Buch.', answer: 'liest' },
    { prompt: 'Bestimme die Ortsangabe: Die Kinder spielen im Park.', answer: 'im Park' },
    { prompt: 'Bestimme die Zeitangabe: Am Morgen singen die Vögel.', answer: 'Am Morgen' },
    { prompt: 'Unterstreiche das Subjekt: Mein Bruder backt heute Kuchen.', answer: 'Mein Bruder' },
    { prompt: 'Nenne zwei Wörter zur Wortfamilie „fahren“.', answer: 'z. B. Fahrt, Fahrer, Fahrrad, abfahren' },
    { prompt: 'Nenne zwei Wörter zur Wortfamilie „spielen“.', answer: 'z. B. Spiel, Spieler, Spielplatz, mitspielen' },
    { prompt: 'Nenne zwei Wörter zur Wortfamilie „bauen“.', answer: 'z. B. Bau, Baustelle, Gebäude, aufbauen' },
    { prompt: 'Bestimme das Prädikat: Der Zug fährt pünktlich ab.', answer: 'fährt … ab' },
    { prompt: 'Bestimme die Zeitangabe: Gestern regnete es den ganzen Tag.', answer: 'Gestern' },
  ],
  4: [
    { prompt: 'Setze „das“ oder „dass“ ein: Ich freue mich, ___ du kommst.', answer: 'dass' },
    { prompt: 'Setze „das“ oder „dass“ ein: Dort steht ___ blaue Fahrrad.', answer: 'das' },
    { prompt: 'Setze „das“ oder „dass“ ein: Sie hofft, ___ die Sonne scheint.', answer: 'dass' },
    { prompt: 'Setze „das“ oder „dass“ ein: Er liest ___ Buch mit Begeisterung.', answer: 'das' },
    { prompt: 'Setze „das“ oder „dass“ ein: Ich weiß, ___ wir das schaffen.', answer: 'dass' },
    { prompt: 'Setze ins Präteritum: Der Junge geht nach Hause.', answer: 'Der Junge ging nach Hause.' },
    { prompt: 'Setze ins Präteritum: Wir schreiben einen Aufsatz.', answer: 'Wir schrieben einen Aufsatz.' },
    { prompt: 'Setze ins Perfekt: Emma malt ein Bild.', answer: 'Emma hat ein Bild gemalt.' },
    { prompt: 'Setze ins Perfekt: Die Schüler fahren mit dem Bus.', answer: 'Die Schüler sind mit dem Bus gefahren.' },
    { prompt: 'Setze ins Präteritum: Der Wind weht stark.', answer: 'Der Wind wehte stark.' },
  ],
}

const DEUTSCH_META: Record<
  1 | 2 | 3 | 4,
  { title: string; instruction: string; topic: string; cards: string[] }
> = {
  1: {
    title: 'Silben & Reimwörter',
    instruction: 'Schwinge die Silben leise mit und schreibe die Trennstriche oder Reimwörter ins Heft.',
    topic: 'k1_de_silben',
    cards: ['silbenboegen'],
  },
  2: {
    title: 'Wortarten erkennen',
    instruction: 'Bestimme zu jedem Wort die Wortart: Nomen (Namenwort), Verb (Tunwort) oder Adjektiv (Wiewort).',
    topic: 'k2_de_wortarten',
    cards: ['nomen_verb_adjektiv_k2'],
  },
  3: {
    title: 'Satzglieder & Wortfamilien',
    instruction: 'Lies jeden Satz genau, frage nach dem gesuchten Satzglied oder sammle verwandte Wörter.',
    topic: 'k3_de_satzglieder',
    cards: ['umstellprobe_3', 'subjekt_praedikat'],
  },
  4: {
    title: 'das/dass & Zeitformen',
    instruction: 'Prüfe die Ersatzprobe (dieses/jenes/welches) für das/dass und bilde die geforderte Zeitform.',
    topic: 'k4_de_rechtschreibung',
    cards: ['das_oder_dass'],
  },
}

const MATH_META: Record<
  1 | 2 | 3 | 4,
  { title: string; instruction: string; topic: string; cards: string[] }
> = {
  1: {
    title: 'Verliebte Zahlen & Rechnen bis 20',
    instruction: 'Rechne ruhig im Kopf oder nutze deine Finger bzw. das Zwanzigerfeld als Hilfe.',
    topic: 'k1_zr20_ohne_uebergang',
    cards: ['kopfrechnen'],
  },
  2: {
    title: 'Rechnen bis 100 & Kernaufgaben 1×1',
    instruction: 'Löse erst die Plus- und Minusaufgaben im Hunderterraum, danach die Kernaufgaben.',
    topic: 'k2_einmaleins_kern',
    cards: ['einmaleins_kernaufgaben'],
  },
  3: {
    title: 'Rechnen bis 1.000 & Zehner-1×1',
    instruction: 'Rechne geschickt in Schritten und achte bei den Zehneraufgaben auf die Nullen.',
    topic: 'k3_mult_div',
    cards: ['zehner_einmaleins'],
  },
  4: {
    title: 'Halbschriftlich rechnen & Einheiten',
    instruction: 'Notiere dir Zwischenschritte ordentlich im Heft und achte auf die richtige Einheit.',
    topic: 'k4_groessen_laengen',
    cards: ['laengen_umrechnen_k4', 'laengen_komma_k4'],
  },
}

const HSU_TOPICS_BY_GRADE: Record<1 | 2 | 3 | 4, string[]> = {
  1: ['sinne12', 'kalender12', 'schulweg12', 'zaehne12'],
  2: ['schulweg12', 'zaehne12', 'kalender12', 'sinne12'],
  3: ['wissen34', 'wasser34', 'bayern34', 'verkehr34'],
  4: ['strom_magnet34', 'verkehr34', 'bayern34', 'wasser34'],
}

function buildHsuItems(
  grade: 1 | 2 | 3 | 4,
  count: number,
  seed: number,
  rng: () => number
): { topicId: string; items: { prompt: string; answer: string }[] } {
  const poolTopics = HSU_TOPICS_BY_GRADE[grade]
  const topicIndex = Math.floor(rng() * poolTopics.length)
  const primaryTopic = poolTopics[topicIndex]
  const secondaryTopic = poolTopics[(topicIndex + 1) % poolTopics.length]

  const firstBatchCount = Math.min(count, 4)
  const firstQuiz = generateHsuQuiz({
    grade,
    topic: primaryTopic,
    count: firstBatchCount,
    seed,
  })

  const collected: { prompt: string; answer: string }[] = []
  const appendQuiz = (quiz: ReturnType<typeof generateHsuQuiz>) => {
    for (let i = 0; i < quiz.items.length; i += 1) {
      const q = quiz.items[i]
      const sol = quiz.solutionItems.find(s => s.id === q.id)
      const correctOpt = q.options.find(o => o.id === sol?.correctId)
      const optionLine = q.options
        .map((opt, idx) => `${['a', 'b', 'c'][idx] || idx + 1}) ${opt.text}`)
        .join('  ')
      collected.push({
        prompt: `${q.question} (${optionLine})`,
        answer: correctOpt
          ? `${correctOpt.text} – ${sol?.explanation || ''}`.replace(/\s+–\s*$/, '')
          : sol?.explanation || '',
      })
    }
  }

  appendQuiz(firstQuiz)

  if (collected.length < count) {
    const remaining = count - collected.length
    const secondQuiz = generateHsuQuiz({
      grade,
      topic: secondaryTopic,
      count: remaining,
      seed: seed + 3,
    })
    appendQuiz(secondQuiz)
  }

  return { topicId: primaryTopic, items: collected.slice(0, count) }
}

export function buildSubstitutePack(
  grade: 1 | 2 | 3 | 4,
  duration: 45 | 90,
  seed = 1
): SubstitutePack {
  const safeGrade = ([1, 2, 3, 4].includes(grade) ? grade : 1) as 1 | 2 | 3 | 4
  const safeDuration = (duration === 90 ? 90 : 45) as 45 | 90
  const safeSeed = Number.isFinite(seed) ? Math.floor(seed) : 1

  const combinedSeed = (safeGrade * 10007 + safeDuration * 313 + safeSeed * 7919) >>> 0
  const rng = createMulberry32(combinedSeed)

  const durationLabel = safeDuration === 90 ? '30 Min.' : '15 Min.'
  const mathCount = safeDuration === 90 ? 12 : 8
  const deutschCount = safeDuration === 90 ? 10 : 6
  const hsuCount = safeDuration === 90 ? 6 : 4

  const mathMeta = MATH_META[safeGrade]
  const deutschMeta = DEUTSCH_META[safeGrade]
  const mathItems = buildMathItems(safeGrade, mathCount, rng)
  const deutschItems = shuffle(DEUTSCH_BANKS[safeGrade], rng).slice(0, deutschCount)
  const hsuResult = buildHsuItems(safeGrade, hsuCount, Math.abs(safeSeed) + safeGrade * 5, rng)

  const stations: SubstituteStation[] = [
    {
      number: 1,
      durationLabel,
      subject: 'Mathematik',
      title: mathMeta.title,
      teacherNote: 'Station 1 als ruhigen Start nutzen; Lösungszettel für die Selbstkontrolle bereitlegen.',
      instruction: mathMeta.instruction,
      items: mathItems,
      deepLink: makeDeepLink('Mathematik', safeGrade, mathMeta.topic, mathMeta.cards),
    },
    {
      number: 2,
      durationLabel,
      subject: 'Deutsch',
      title: deutschMeta.title,
      teacherNote: 'Kinder dürfen halblaut für sich sprechen (z. B. Silben oder Ersatzprobe).',
      instruction: deutschMeta.instruction,
      items: deutschItems,
      deepLink: makeDeepLink('Deutsch', safeGrade, deutschMeta.topic, deutschMeta.cards),
    },
    {
      number: 3,
      durationLabel,
      subject: 'Sachunterricht (HSU)',
      title: 'Sachwissen-Quiz & Puffer für Schnelle',
      teacherNote: 'Dient als Abschlussrunde oder Puffer für Kinder, die früher fertig sind.',
      instruction: 'Lies jede Frage genau und entscheide dich für genau eine richtige Antwort.',
      items: hsuResult.items,
      deepLink: makeDeepLink('Sachunterricht (HSU)', safeGrade, hsuResult.topicId, ['hsu_quiz']),
    },
  ]

  return {
    grade: safeGrade,
    duration: safeDuration,
    seed: safeSeed,
    title: `Vertretungsstunden-Paket · Klasse ${safeGrade} (${safeDuration} Min.)`,
    overviewSteps: [
      `Ankommen (ca. 3 Min.): Kinder begrüßen, kurz den Ablauf mit 3 Stationen (${durationLabel} je Station) erklären und Hefte aufschlagen.`,
      `Arbeiten (3 × ${durationLabel}): Station 1 (Mathe), Station 2 (Deutsch) und Station 3 (Sachwissen/Puffer) nacheinander oder in Partnerarbeit lösen.`,
      'Selbstkontrolle & Abschluss (ca. 2 Min.): Lösungen gemeinsam vorlesen oder am Tisch abgleichen und eine kurze Rückmeldung zur Stunde geben.',
    ],
    stations,
    createdLabel: `Klasse ${safeGrade} · ${safeDuration} Min. · Aufgabensatz ${safeSeed}`,
  }
}
