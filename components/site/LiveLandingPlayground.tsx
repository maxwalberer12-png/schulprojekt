'use client'

import { useMemo, useState } from 'react'
import { ArrowUpRight, Shuffle } from 'lucide-react'

type PlaygroundSubject = 'Mathematik' | 'Deutsch' | 'Sachunterricht' | 'Englisch'

interface MiniTaskItem {
  prompt: string
  answer: string
  hint?: string
}

interface MiniWorksheet {
  title: string
  subtitle: string
  deepLink: string
  instruction: string
  items: MiniTaskItem[]
  note?: string
}

const SUBJECTS: PlaygroundSubject[] = ['Mathematik', 'Deutsch', 'Sachunterricht', 'Englisch']
const GRADES: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4]

// Deterministischer PRNG (mulberry32) – 100 % SSR-sicher
function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return function next() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function randInt(rng: () => number, min: number, max: number): number {
  return min + Math.floor(rng() * (max - min + 1))
}

function pickUnique<T>(rng: () => number, pool: T[], count: number): T[] {
  const copy = pool.slice()
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1))
    const tmp = copy[i]
    copy[i] = copy[j]
    copy[j] = tmp
  }
  return copy.slice(0, Math.min(count, copy.length))
}

// Deterministische Tausendertrennung (SSR-sicher, ohne Locale-Formatter)
function formatDeInt(n: number): string {
  const s = String(Math.trunc(n))
  const neg = s.startsWith('-')
  const digits = neg ? s.slice(1) : s
  let out = ''
  for (let i = 0; i < digits.length; i += 1) {
    if (i > 0 && (digits.length - i) % 3 === 0) out += '.'
    out += digits[i]
  }
  return neg ? `-${out}` : out
}

function buildDeepLink(
  fach: string,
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

function buildMathWorksheet(grade: 1 | 2 | 3 | 4, rng: () => number): MiniWorksheet {
  const items: MiniTaskItem[] = []

  if (grade === 1) {
    const a1 = randInt(rng, 2, 8)
    items.push({ prompt: `${a1} + ___ = 10`, answer: String(10 - a1) })
    const b1 = randInt(rng, 3, 11)
    const b2 = randInt(rng, 2, 19 - b1)
    items.push({ prompt: `${b1} + ${b2} = ___`, answer: String(b1 + b2) })
    const c1 = randInt(rng, 10, 19)
    const c2 = randInt(rng, 2, Math.min(8, c1 - 1))
    items.push({ prompt: `${c1} - ${c2} = ___`, answer: String(c1 - c2) })
    const d1 = randInt(rng, 4, 9)
    const d2 = randInt(rng, 1, 10 - d1)
    items.push({ prompt: `${d1} + ${d2} = ___`, answer: String(d1 + d2) })
    return {
      title: 'Plus & Minus im Zahlenraum 20',
      subtitle: 'Mathematik · 1. Klasse',
      instruction: 'Rechne aus und trage die fehlende Zahl ein.',
      deepLink: buildDeepLink('Mathematik', 1, 'k1_zr20_ohne_uebergang', [
        'kopfrechnen',
      ]),
      items,
    }
  }

  if (grade === 2) {
    const a1 = randInt(rng, 18, 65)
    const a2 = randInt(rng, 11, 95 - a1)
    items.push({ prompt: `${a1} + ${a2} = ___`, answer: String(a1 + a2) })
    const b1 = randInt(rng, 42, 96)
    const b2 = randInt(rng, 12, b1 - 15)
    items.push({ prompt: `${b1} - ${b2} = ___`, answer: String(b1 - b2) })
    const m1 = randInt(rng, 2, 9)
    const m2 = randInt(rng, 2, 10)
    items.push({ prompt: `${m1} · ${m2} = ___`, answer: String(m1 * m2) })
    const q = randInt(rng, 2, 9)
    const div = randInt(rng, 2, 5)
    items.push({ prompt: `${q * div} : ${div} = ___`, answer: String(q) })
    return {
      title: 'Rechnen bis 100 & kleines 1×1',
      subtitle: 'Mathematik · 2. Klasse',
      instruction: 'Löse alle vier Aufgaben sorgfältig.',
      deepLink: buildDeepLink('Mathematik', 2, 'k2_einmaleins_kern', [
        'einmaleins_punktefeld',
        'einmaleins_tauschaufgaben',
      ]),
      items,
    }
  }

  if (grade === 3) {
    const a1 = randInt(rng, 140, 520)
    const a2 = randInt(rng, 120, 420)
    items.push({
      prompt: `${formatDeInt(a1)} + ${formatDeInt(a2)} = ___`,
      answer: formatDeInt(a1 + a2),
    })
    const b1 = randInt(rng, 520, 950)
    const b2 = randInt(rng, 130, 390)
    items.push({
      prompt: `${formatDeInt(b1)} - ${formatDeInt(b2)} = ___`,
      answer: formatDeInt(b1 - b2),
    })
    const m1 = randInt(rng, 6, 9)
    const m2 = randInt(rng, 4, 9)
    items.push({ prompt: `${m1} · ${m2} = ___`, answer: String(m1 * m2) })
    const q = randInt(rng, 3, 9)
    const div = randInt(rng, 3, 8)
    items.push({ prompt: `${q * div} : ${div} = ___`, answer: String(q) })
    return {
      title: 'Zahlenraum 1.000 & Einmaleins',
      subtitle: 'Mathematik · 3. Klasse',
      instruction: 'Rechne im Kopf oder mit Zwischenschritt.',
      deepLink: buildDeepLink('Mathematik', 3, 'k3_zr1000_halbschriftlich', [
        'halbschriftlich_addition_k3',
        'halbschriftlich_subtraktion_k3',
      ]),
      items,
    }
  }

  // Grade 4
  const a1 = randInt(rng, 12500, 48000)
  const a2 = randInt(rng, 3400, 21000)
  items.push({
    prompt: `${formatDeInt(a1)} + ${formatDeInt(a2)} = ___`,
    answer: formatDeInt(a1 + a2),
  })
  const b1 = randInt(rng, 55000, 98000)
  const b2 = randInt(rng, 12000, 34000)
  items.push({
    prompt: `${formatDeInt(b1)} - ${formatDeInt(b2)} = ___`,
    answer: formatDeInt(b1 - b2),
  })
  const km = randInt(rng, 2, 12)
  items.push({
    prompt: `${km} km = ___ m`,
    answer: formatDeInt(km * 1000),
  })
  const div = randInt(rng, 4, 9)
  const q = randInt(rng, 11, 25)
  items.push({ prompt: `${q * div} : ${div} = ___`, answer: String(q) })
  return {
    title: 'Große Zahlen & Größen umrechnen',
    subtitle: 'Mathematik · 4. Klasse',
    instruction: 'Rechne sicher und achte auf die Einheiten.',
    deepLink: buildDeepLink('Mathematik', 4, 'k4_zr1m_schriftlich_add_sub', [
      'schriftlich_addition',
      'schriftlich_subtraktion',
    ]),
    items,
  }
}

function buildDeutschWorksheet(grade: 1 | 2 | 3 | 4, rng: () => number): MiniWorksheet {
  if (grade === 1) {
    const pool: MiniTaskItem[] = [
      { prompt: 'Silben schwingen: To · ma · te (wie viele Silben?)', answer: '3 Silben' },
      { prompt: 'Silben schwingen: So · fa (wie viele Silben?)', answer: '2 Silben' },
      { prompt: 'Silben schwingen: E · le · fant (wie viele Silben?)', answer: '3 Silben' },
      { prompt: 'Königsbuchstabe in „Hut“?', answer: 'u' },
      { prompt: 'Welches Wort reimt sich auf „Maus“?', answer: 'Haus' },
      { prompt: 'Silben schwingen: Ka · mel (wie viele Silben?)', answer: '2 Silben' },
    ]
    return {
      title: 'Silben, Vokale & Reime',
      subtitle: 'Deutsch · 1. Klasse',
      instruction: 'Schwinge die Wörter laut mit und trage deine Lösung ein.',
      deepLink: buildDeepLink('Deutsch', 1, 'k1_de_silben', ['silbenboegen']),
      items: pickUnique(rng, pool, 4),
    }
  }

  if (grade === 2) {
    const pool: MiniTaskItem[] = [
      { prompt: 'Wortart von „springen“:', answer: 'Verb (Tuwort)' },
      { prompt: 'Wortart von „Blume“:', answer: 'Nomen (Namenwort)' },
      { prompt: 'Wortart von „schnell“:', answer: 'Adjektiv (Wiewort)' },
      { prompt: 'Mehrzahl von „das Buch“:', answer: 'die Bücher' },
      { prompt: 'Wortart von „Schule“:', answer: 'Nomen (Namenwort)' },
      { prompt: 'Wortart von „freundlich“:', answer: 'Adjektiv (Wiewort)' },
    ]
    return {
      title: 'Wortarten sicher bestimmen',
      subtitle: 'Deutsch · 2. Klasse',
      instruction: 'Bestimme die Wortart oder bilde die richtige Form.',
      deepLink: buildDeepLink('Deutsch', 2, 'k2_de_wortarten', ['nomen_verb_adjektiv_k2']),
      items: pickUnique(rng, pool, 4),
    }
  }

  if (grade === 3) {
    const pool: MiniTaskItem[] = [
      {
        prompt: 'Subjekt in „Die Katze fängt eine Maus.“:',
        answer: 'Die Katze',
        hint: 'Frage: Wer oder was?',
      },
      {
        prompt: 'Prädikat in „Morgen backt Papa Kuchen.“:',
        answer: 'backt',
        hint: 'Frage: Was tut jemand?',
      },
      {
        prompt: 'Präteritum von „gehen“ (er/sie/es):',
        answer: 'ging',
      },
      {
        prompt: 'Wortstamm von „Fahrer, abfahren, Fahrt“:',
        answer: 'fahr',
      },
      {
        prompt: '4. Fall (Wen-Fall): „Ich sehe ___ (der Hund).“',
        answer: 'den Hund',
      },
      {
        prompt: 'Subjekt in „Heute spielen wir Fußball.“:',
        answer: 'wir',
      },
    ]
    return {
      title: 'Satzglieder & Zeitformen',
      subtitle: 'Deutsch · 3. Klasse',
      instruction: 'Nutze die Umstellprobe oder die passende Frageprobe.',
      deepLink: buildDeepLink('Deutsch', 3, 'k3_de_satzglieder', [
        'subjekt_praedikat',
        'umstellprobe_3',
      ]),
      items: pickUnique(rng, pool, 4),
    }
  }

  const pool: MiniTaskItem[] = [
    {
      prompt: 'das oder dass? „Ich hoffe, ___ die Sonne scheint.“',
      answer: 'dass',
      hint: 'Nicht durch „dieses/welches“ ersetzbar',
    },
    {
      prompt: 'das oder dass? „___ Fahrrad steht im Hof.“',
      answer: 'Das',
    },
    {
      prompt: 's, ss oder ß? „Die Stra___e ist breit.“',
      answer: 'ß (Straße)',
    },
    {
      prompt: 's, ss oder ß? „Das Wa___er ist kalt.“',
      answer: 'ss (Wasser)',
    },
    {
      prompt: '3. Fall (Wem-Fall): „Wir helfen ___ (die Nachbarin).“',
      answer: 'der Nachbarin',
    },
    {
      prompt: 'Wörtliche Rede: Mia ruft ___ Komm schnell ___',
      answer: 'Mia ruft: „Komm schnell!“',
    },
  ]
  return {
    title: 'Rechtschreib-Check: das/dass & s-Laute',
    subtitle: 'Deutsch · 4. Klasse',
    instruction: 'Entscheide begründet und nutze die Ersatzprobe.',
    deepLink: buildDeepLink('Deutsch', 4, 'k4_de_rechtschreibung', ['das_oder_dass', 's_laute_4']),
    items: pickUnique(rng, pool, 4),
  }
}

function buildHsuWorksheet(grade: 1 | 2 | 3 | 4, rng: () => number): MiniWorksheet {
  if (grade === 1) {
    const pool: MiniTaskItem[] = [
      { prompt: 'Mit welchem Sinnesorgan riechen wir?', answer: 'Mit der Nase' },
      { prompt: 'Mit welchem Sinnesorgan hören wir Musik?', answer: 'Mit den Ohren' },
      { prompt: 'Nenne ein gesundes Obst für die Pause:', answer: 'z. B. Apfel, Birne, Banane' },
      { prompt: 'Welche Farbe hat ein Stopp-Schild?', answer: 'Rot mit weißer Schrift' },
      { prompt: 'Wie viele Sinne hat der Mensch?', answer: '5 Sinne' },
    ]
    return {
      title: 'Unsere Sinne & Gesundheit',
      subtitle: 'Sachunterricht · 1. Klasse',
      instruction: 'Lies die Fragen genau und beantworte sie kurz.',
      deepLink: buildDeepLink('Sachunterricht (HSU)', 1, 'sinne12', [
        'hsu_quiz',
        'hsu_lueckentext',
      ]),
      items: pickUnique(rng, pool, 4),
    }
  }

  if (grade === 2) {
    const pool: MiniTaskItem[] = [
      { prompt: 'Nenne drei Teile einer Blütenpflanze:', answer: 'Wurzel, Stängel, Blatt, Blüte' },
      { prompt: 'Welche Jahreszeit kommt nach dem Frühling?', answer: 'Sommer' },
      { prompt: 'Wie viele Tage hat eine ganze Woche?', answer: '7 Tage' },
      { prompt: 'Wann überquerst du die Ampel sicher?', answer: 'Wenn sie Grün zeigt' },
      { prompt: 'Welches Tier hält im Winter Winterschlaf?', answer: 'z. B. Igel oder Murmeltier' },
    ]
    return {
      title: 'Natur, Zeit & Schulweg',
      subtitle: 'Sachunterricht · 2. Klasse',
      instruction: 'Beantworte die Sachfragen in ganzen Sätzen oder Stichworten.',
      deepLink: buildDeepLink('Sachunterricht (HSU)', 2, 'pflanze', ['hsu_beschriftung']),
      items: pickUnique(rng, pool, 4),
    }
  }

  if (grade === 3) {
    const pool: MiniTaskItem[] = [
      {
        prompt: 'Wie heißt es, wenn flüssiges Wasser zu Wasserdampf wird?',
        answer: 'Verdunsten',
      },
      {
        prompt: 'Aus welchem Teil des Wasserkreislaufs entstehen Wolken?',
        answer: 'Aus abgekühltem Wasserdampf (Kondensation)',
      },
      {
        prompt: 'Nenne zwei Nadelbäume im heimischen Wald:',
        answer: 'z. B. Fichte, Kiefer, Tanne',
      },
      {
        prompt: 'Welche Aufgabe hat der Klassensprecher?',
        answer: 'Die Klasse vertreten & Ideen einbringen',
      },
      {
        prompt: 'Welches Messgerät misst die Temperatur?',
        answer: 'Thermometer',
      },
    ]
    return {
      title: 'Wasserkreislauf, Wald & Zusammenleben',
      subtitle: 'Sachunterricht · 3. Klasse',
      instruction: 'Nutze dein Sachwissen und schreibe die Fachbegriffe auf.',
      deepLink: buildDeepLink('Sachunterricht (HSU)', 3, 'wasser34', ['hsu_beschriftung']),
      items: pickUnique(rng, pool, 4),
    }
  }

  const pool: MiniTaskItem[] = [
    {
      prompt: 'Wie heißt die Hauptstadt von Bayern?',
      answer: 'München',
    },
    {
      prompt: 'Nenne zwei Pflichtteile eines verkehrssicheren Fahrrads:',
      answer: 'z. B. zwei Bremsen, Klingel, Licht, Reflektoren',
    },
    {
      prompt: 'Wie heißt der höchste Berg Deutschlands (in Bayern)?',
      answer: 'Zugspitze (2.962 m)',
    },
    {
      prompt: 'Wofür steht die Vorfahrtsregel „rechts vor links“?',
      answer: 'Wer von rechts kommt, darf zuerst fahren',
    },
    {
      prompt: 'Welche Materialien leiten elektrischen Strom gut?',
      answer: 'Metalle (z. B. Kupfer, Eisen, Aluminium)',
    },
  ]
  return {
    title: 'Fahrrad, Bayern & Strom',
    subtitle: 'Sachunterricht · 4. Klasse',
    instruction: 'Überprüfe dein Wissen für die HSU-Probe.',
    deepLink: buildDeepLink('Sachunterricht (HSU)', 4, 'verkehr34', ['hsu_beschriftung']),
    items: pickUnique(rng, pool, 4),
  }
}

function buildEnglishWorksheet(grade: 1 | 2 | 3 | 4, rng: () => number): MiniWorksheet {
  const starterPool: MiniTaskItem[] = [
    { prompt: 'Übersetze: „red“', answer: 'rot' },
    { prompt: 'Übersetze: „cat“', answer: 'Katze' },
    { prompt: 'Übersetze: „dog“', answer: 'Hund' },
    { prompt: 'Übersetze: „blue“', answer: 'blau' },
    { prompt: 'Übersetze: „green“', answer: 'grün' },
    { prompt: 'Übersetze: „book“', answer: 'Buch' },
  ]
  const schoolPool: MiniTaskItem[] = [
    { prompt: 'Match: „pencil case“ → Deutsch', answer: 'Federmäppchen' },
    { prompt: 'Match: „ruler“ → Deutsch', answer: 'Lineal' },
    { prompt: 'Complete: My favourite colour is ___.', answer: 'z. B. blue / green / red' },
    { prompt: 'Translate (en-GB): „rubber“', answer: 'Radiergummi' },
    { prompt: 'Complete: Good morning! How ___ you?', answer: 'are' },
    { prompt: 'Translate: „maths“', answer: 'Mathematik' },
  ]

  const isStarter = grade <= 2
  const pool = isStarter ? starterPool : schoolPool
  return {
    title: isStarter ? 'First Words: Colours & Animals (en-GB)' : 'School & Everyday English (en-GB)',
    subtitle: `Englisch (en-GB) · ${grade}. Klasse`,
    instruction: 'Match or complete the British English (en-GB) words.',
    deepLink: buildDeepLink('Englisch', grade >= 3 ? grade : 3, 'school', [
      'english_matching',
      'english_sentences',
    ]),
    note: isStarter
      ? 'Schnupper-Vorschau aus dem Wortschatz (regulärer Englisch-Lehrplan ab Klasse 3).'
      : undefined,
    items: pickUnique(rng, pool, 4),
  }
}

export function LiveLandingPlayground() {
  const [subject, setSubject] = useState<PlaygroundSubject>('Mathematik')
  const [grade, setGrade] = useState<1 | 2 | 3 | 4>(2)
  const [seed, setSeed] = useState<number>(1)
  const [mode, setMode] = useState<'student' | 'solution'>('student')

  const worksheet = useMemo(() => {
    const subjectIndex = SUBJECTS.indexOf(subject) + 1
    const rng = mulberry32(seed * 7919 + grade * 313 + subjectIndex * 97)
    if (subject === 'Mathematik') return buildMathWorksheet(grade, rng)
    if (subject === 'Deutsch') return buildDeutschWorksheet(grade, rng)
    if (subject === 'Sachunterricht') return buildHsuWorksheet(grade, rng)
    return buildEnglishWorksheet(grade, rng)
  }, [subject, grade, seed])

  const isSolution = mode === 'solution'

  return (
    <section
      aria-label="Interaktive Arbeitsblatt-Vorschau"
      className="llp-root rounded-2xl border border-[#c5bfb3] bg-[#f4f0e8] p-4 sm:p-6"
    >
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .llp-root {
              min-width: 0;
              max-width: 100%;
              overflow: hidden;
            }
            .llp-paper {
              background: #ffffff;
              border: 1px solid #c5bfb3;
              box-shadow: 0 10px 28px -18px rgba(20, 22, 26, 0.35);
            }
          `,
        }}
      />

      {/* Kopf (bewusst h2 – kein h1 auf der Startseite!) */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a746c]">
            Live ausprobieren · ohne Anmeldung
          </p>
          <h2 className="mt-1 text-xl font-bold tracking-tight text-[#14161a] sm:text-2xl">
            Ein Klick, ein echtes Mini-Blatt
          </h2>
        </div>

        <button
          type="button"
          onClick={() => setSeed((s) => s + 1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[#14161a] bg-white px-3.5 py-2 text-xs font-semibold text-[#14161a] transition-colors hover:bg-[#14161a] hover:text-[#faf8f4] sm:text-sm"
        >
          <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Neu würfeln</span>
        </button>
      </div>

      {/* Steuerleiste */}
      <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_auto_auto]">
        {/* Fach */}
        <div className="grid grid-cols-2 gap-1.5 sm:grid-cols-4" role="group" aria-label="Fach wählen">
          {SUBJECTS.map((sub) => {
            const active = subject === sub
            return (
              <button
                key={sub}
                type="button"
                onClick={() => setSubject(sub)}
                aria-pressed={active}
                className={`truncate rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4]'
                    : 'border-[#dcd7cd] bg-[#faf8f4] text-[#14161a] hover:border-[#14161a]'
                }`}
              >
                {sub}
              </button>
            )
          })}
        </div>

        {/* Klasse */}
        <div className="grid grid-cols-4 gap-1" role="group" aria-label="Klasse wählen">
          {GRADES.map((g) => {
            const active = grade === g
            return (
              <button
                key={g}
                type="button"
                onClick={() => setGrade(g)}
                aria-pressed={active}
                className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                  active
                    ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4]'
                    : 'border-[#dcd7cd] bg-[#faf8f4] text-[#14161a] hover:border-[#14161a]'
                }`}
              >
                Kl. {g}
              </button>
            )
          })}
        </div>

        {/* Schüler | Lösung */}
        <div
          className="inline-flex rounded-lg border border-[#c5bfb3] bg-[#faf8f4] p-0.5"
          role="group"
          aria-label="Ansicht wechseln"
        >
          <button
            type="button"
            onClick={() => setMode('student')}
            aria-pressed={!isSolution}
            className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              !isSolution ? 'bg-[#14161a] text-[#faf8f4]' : 'text-[#54504a] hover:text-[#14161a]'
            }`}
          >
            Schüler
          </button>
          <button
            type="button"
            onClick={() => setMode('solution')}
            aria-pressed={isSolution}
            className={`flex-1 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              isSolution ? 'bg-[#14161a] text-[#faf8f4]' : 'text-[#54504a] hover:text-[#14161a]'
            }`}
          >
            Lösung
          </button>
        </div>
      </div>

      {/* Papier-Atelier-Vorschau */}
      <div className="llp-paper mt-4 rounded-xl p-4 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#14161a] pb-3">
          <div className="min-w-0">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#7a746c]">
              {worksheet.subtitle} · Satz #{seed}
            </p>
            <h3 className="mt-0.5 text-base font-bold text-[#14161a] sm:text-lg">
              {worksheet.title}
            </h3>
          </div>
          <span
            className={`rounded border px-2 py-0.5 font-mono text-[10px] font-semibold uppercase tracking-[0.08em] ${
              isSolution
                ? 'border-[#1d6b43] bg-[#eaf5ef] text-[#175434]'
                : 'border-[#c5bfb3] bg-[#faf8f4] text-[#54504a]'
            }`}
          >
            {isSolution ? 'Lösungsblatt' : 'Schülerblatt'}
          </span>
        </div>

        <p className="mt-3 text-xs text-[#54504a] sm:text-sm">{worksheet.instruction}</p>
        {worksheet.note && (
          <p className="mt-1.5 rounded-md border border-[#e6e1d7] bg-[#faf8f4] px-2.5 py-1.5 text-[11px] text-[#54504a]">
            {worksheet.note}
          </p>
        )}

        <ol className="mt-4 grid gap-2.5 sm:grid-cols-2">
          {worksheet.items.map((item, idx) => (
            <li
              key={`${subject}-${grade}-${seed}-${idx}`}
              className="rounded-lg border border-[#e1dcd2] bg-[#fcfbf8] px-3 py-2.5"
            >
              <div className="flex items-start gap-2">
                <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#14161a] font-mono text-[10px] font-bold text-[#14161a]">
                  {idx + 1}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-[#14161a]">{item.prompt}</p>
                  {item.hint && !isSolution && (
                    <p className="mt-1 text-[11px] text-[#7a746c]">{item.hint}</p>
                  )}
                  {isSolution ? (
                    <p className="mt-1.5 text-xs font-semibold text-[#175434]">→ {item.answer}</p>
                  ) : (
                    <div className="mt-2 h-4 border-b border-dashed border-[#a59f94]" aria-hidden="true" />
                  )}
                </div>
              </div>
            </li>
          ))}
        </ol>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-[#e6e1d7] pt-3.5">
          <span className="font-mono text-[11px] text-[#7a746c]">
            Deterministisches Vorschau-Set #{seed}
          </span>
          <a
            href={worksheet.deepLink}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#14161a] px-4 py-2 text-xs font-semibold text-[#faf8f4] transition-colors hover:bg-[#2a2e35] sm:text-sm"
          >
            <span>Genau dieses Blatt im Atelier öffnen</span>
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </div>
    </section>
  )
}
