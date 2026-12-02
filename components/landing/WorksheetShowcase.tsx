import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import styles from './landing.module.css'

function MathPrintPreview() {
  return (
    <div className="space-y-3 text-[#18181B]">
      {/* Aufgabe 1: Rechenhaus & Rechendreieck im klaren S/W-Vektorstil */}
      <div>
        <p className="text-[10px] font-bold tracking-tight">
          1. Ergänze das Rechenhaus und das Rechendreieck.
        </p>
        <div className="mt-2 grid grid-cols-2 items-end gap-2">
          {/* Rechenhaus SVG */}
          <svg
            viewBox="0 0 110 92"
            className="mx-auto h-[84px] w-auto"
            aria-hidden="true"
          >
            <polygon
              points="55,6 102,32 8,32"
              fill="#F4F4F5"
              stroke="#18181B"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <text
              x="55"
              y="26"
              textAnchor="middle"
              fontSize="12"
              fontWeight="700"
              fill="#18181B"
            >
              10
            </text>
            <rect
              x="14"
              y="32"
              width="82"
              height="54"
              fill="#FFFFFF"
              stroke="#18181B"
              strokeWidth="1.8"
            />
            <line x1="55" y1="32" x2="55" y2="86" stroke="#18181B" strokeWidth="1.5" />
            <line x1="14" y1="50" x2="96" y2="50" stroke="#18181B" strokeWidth="1.2" />
            <line x1="14" y1="68" x2="96" y2="68" stroke="#18181B" strokeWidth="1.2" />
            <text x="34" y="45" textAnchor="middle" fontSize="11" fontWeight="600" fill="#18181B">3</text>
            <text x="75" y="63" textAnchor="middle" fontSize="11" fontWeight="600" fill="#18181B">6</text>
            <text x="34" y="81" textAnchor="middle" fontSize="11" fontWeight="600" fill="#18181B">8</text>
          </svg>

          {/* Rechendreieck SVG */}
          <svg
            viewBox="0 0 116 92"
            className="mx-auto h-[84px] w-auto"
            aria-hidden="true"
          >
            <polygon
              points="58,14 98,78 18,78"
              fill="#FFFFFF"
              stroke="#18181B"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
            <line x1="58" y1="14" x2="58" y2="56" stroke="#18181B" strokeWidth="1.3" />
            <line x1="18" y1="78" x2="58" y2="56" stroke="#18181B" strokeWidth="1.3" />
            <line x1="98" y1="78" x2="58" y2="56" stroke="#18181B" strokeWidth="1.3" />
            <text x="45" y="51" textAnchor="middle" fontSize="10" fontWeight="700" fill="#18181B">4</text>
            <text x="71" y="51" textAnchor="middle" fontSize="10" fontWeight="700" fill="#18181B">3</text>
            <text x="58" y="72" textAnchor="middle" fontSize="10" fontWeight="700" fill="#18181B">5</text>
            {/* Außenfelder */}
            <rect x="10" y="34" width="18" height="14" rx="2" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.2" />
            <rect x="88" y="34" width="18" height="14" rx="2" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.2" />
            <rect x="49" y="80" width="18" height="11" rx="2" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.2" />
          </svg>
        </div>
      </div>

      {/* Aufgabe 2: Schüttelbox */}
      <div className="border-t border-zinc-200 pt-2.5">
        <p className="text-[10px] font-bold tracking-tight">
          2. Schüttelbox: Schreibe die passende Plusaufgabe.
        </p>
        <div className="mt-2 flex items-center justify-between gap-2">
          <svg
            viewBox="0 0 100 38"
            className="h-9 w-24 shrink-0"
            aria-hidden="true"
          >
            <rect
              x="2"
              y="3"
              width="96"
              height="32"
              rx="4"
              fill="#FFFFFF"
              stroke="#18181B"
              strokeWidth="1.6"
            />
            <line x1="50" y1="3" x2="50" y2="35" stroke="#18181B" strokeWidth="1.6" />
            <circle cx="18" cy="14" r="3.5" fill="#18181B" />
            <circle cx="32" cy="14" r="3.5" fill="#18181B" />
            <circle cx="25" cy="25" r="3.5" fill="#18181B" />
            <circle cx="64" cy="13" r="3.5" fill="#18181B" />
            <circle cx="78" cy="13" r="3.5" fill="#18181B" />
            <circle cx="64" cy="25" r="3.5" fill="#18181B" />
            <circle cx="78" cy="25" r="3.5" fill="#18181B" />
            <circle cx="88" cy="19" r="3.5" fill="#18181B" />
          </svg>
          <span className="font-mono text-[11px] font-semibold text-zinc-800">
            ___ + ___ = 8
          </span>
        </div>
      </div>
    </div>
  )
}

function GermanPrintPreview() {
  return (
    <div className="space-y-3 text-[#18181B]">
      {/* Aufgabe 1: Silbenbögen */}
      <div>
        <p className="text-[10px] font-bold tracking-tight">
          1. Zeichne die Silbenbögen unter die Wörter.
        </p>
        <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
          {[
            { word: 'So · fa', arcs: 2 },
            { word: 'Schu · le', arcs: 2 },
            { word: 'Blu · me', arcs: 2 },
          ].map((item) => (
            <div key={item.word} className="rounded border border-zinc-200 px-1 py-1.5">
              <p className="font-sans text-[11px] font-semibold tracking-tight">
                {item.word}
              </p>
              <svg
                viewBox="0 0 60 12"
                className="mx-auto mt-0.5 h-3 w-12"
                aria-hidden="true"
              >
                <path
                  d="M4 2 Q16 11 28 2 M32 2 Q44 11 56 2"
                  fill="none"
                  stroke="#18181B"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          ))}
        </div>
      </div>

      {/* Aufgabe 2: Grundschul-Schreibzeilen (4-Linien-Lineatur) */}
      <div className="border-t border-zinc-200 pt-2.5">
        <p className="text-[10px] font-bold tracking-tight">
          2. Schreibe die Wörter sauber in die Zeilen.
        </p>
        <div className="mt-2 space-y-2.5">
          {['Sonne', ''].map((sample, idx) => (
            <div key={idx} className="relative h-7 w-full">
              <div className="absolute inset-x-0 top-0 border-t border-zinc-400" />
              <div className="absolute inset-x-0 top-[9px] h-[10px] border-y border-zinc-500 bg-zinc-100" />
              <div className="absolute inset-x-0 bottom-0 border-b border-zinc-400" />
              {sample && (
                <span className="relative z-10 pl-1.5 font-sans text-[11px] font-medium leading-[26px] text-zinc-700">
                  {sample}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Aufgabe 3: Lückentext */}
      <div className="border-t border-zinc-200 pt-2">
        <p className="text-[10px] font-bold tracking-tight">
          3. Setze das passende Nomen ein:
        </p>
        <p className="mt-1 font-sans text-[10px] leading-relaxed text-zinc-800">
          Im Garten liegt ein kleiner _______.
        </p>
      </div>
    </div>
  )
}

function EnglishPrintPreview() {
  return (
    <div className="space-y-3 text-[#18181B]">
      {/* Task 1: Vocabulary Matching in S/W */}
      <div>
        <p className="text-[10px] font-bold tracking-tight">
          1. Match the picture with the right word.
        </p>
        <div className="mt-2 space-y-2">
          {[
            { icon: 'apple', word: 'book' },
            { icon: 'book', word: 'pencil' },
            { icon: 'pencil', word: 'apple' },
          ].map((row) => (
            <div
              key={row.icon}
              className="flex items-center justify-between px-1"
            >
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded border border-zinc-800 bg-white">
                  {row.icon === 'apple' && (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="#18181B" strokeWidth="1.7" aria-hidden="true">
                      <path d="M12 7c-3-2-6 0-6 4 0 4 3 8 6 8s6-4 6-8c0-4-3-6-6-4Z" />
                      <path d="M12 7V4m0 0c1.5-1 3-1 3.5 0" strokeLinecap="round" />
                    </svg>
                  )}
                  {row.icon === 'book' && (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="#18181B" strokeWidth="1.7" aria-hidden="true">
                      <path d="M5 5h11a2 2 0 0 1 2 2v12H7a2 2 0 0 1-2-2V5Z" />
                      <path d="M8 9h7M8 13h5" strokeLinecap="round" />
                    </svg>
                  )}
                  {row.icon === 'pencil' && (
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="#18181B" strokeWidth="1.7" aria-hidden="true">
                      <path d="M15 5l4 4L9 19H5v-4L15 5Z" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span className="h-2 w-2 rounded-full border border-zinc-900 bg-white" />
              </div>

              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full border border-zinc-900 bg-white" />
                <span className="w-14 rounded border border-zinc-300 px-1.5 py-0.5 text-center font-sans text-[10px] font-semibold">
                  {row.word}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Task 2: Fill in the blank */}
      <div className="border-t border-zinc-200 pt-2.5">
        <p className="text-[10px] font-bold tracking-tight">
          2. Write the missing word.
        </p>
        <p className="mt-1.5 font-sans text-[10px] leading-relaxed text-zinc-800">
          This is my red ____________.
        </p>
        <p className="mt-1 font-sans text-[10px] leading-relaxed text-zinc-800">
          I have a blue ____________.
        </p>
      </div>
    </div>
  )
}

function HsuPrintPreview() {
  return (
    <div className="space-y-2.5 text-[#18181B]">
      <div>
        <p className="text-[10px] font-bold tracking-tight">
          1. Beschrifte die Teile der Pflanze.
        </p>

        {/* Klare S/W-Pflanzen-Skizze mit Beschriftungszeilen */}
        <svg
          viewBox="0 0 200 108"
          className="mx-auto mt-1.5 h-[104px] w-full"
          aria-hidden="true"
        >
          {/* Pflanze links-mittig */}
          <line x1="68" y1="30" x2="68" y2="82" stroke="#18181B" strokeWidth="2" />
          {/* Blüte */}
          <circle cx="68" cy="22" r="5" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
          <circle cx="68" cy="12" r="4.5" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.4" />
          <circle cx="77" cy="19" r="4.5" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.4" />
          <circle cx="74" cy="29" r="4.5" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.4" />
          <circle cx="62" cy="29" r="4.5" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.4" />
          <circle cx="59" cy="19" r="4.5" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.4" />
          {/* Blätter */}
          <path d="M68 56 C52 50, 44 40, 56 38 C64 38, 67 48, 68 56Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
          <path d="M68 64 C84 58, 92 48, 80 46 C72 46, 69 56, 68 64Z" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.5" />
          {/* Bodenlinie & Wurzeln */}
          <line x1="34" y1="82" x2="104" y2="82" stroke="#18181B" strokeWidth="1.2" strokeDasharray="3 2" />
          <path d="M68 82 C62 90, 54 96, 48 102 M68 82 C68 92, 66 98, 64 104 M68 82 C75 90, 82 96, 88 101" fill="none" stroke="#18181B" strokeWidth="1.4" strokeLinecap="round" />

          {/* Zeigelinien + Schreibfelder rechts */}
          <line x1="84" y1="18" x2="120" y2="18" stroke="#18181B" strokeWidth="1.1" />
          <rect x="122" y="10" width="72" height="15" rx="2" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.2" />

          <line x1="89" y1="50" x2="120" y2="44" stroke="#18181B" strokeWidth="1.1" />
          <rect x="122" y="36" width="72" height="15" rx="2" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.2" />

          <line x1="72" y1="70" x2="120" y2="70" stroke="#18181B" strokeWidth="1.1" />
          <rect x="122" y="62" width="72" height="15" rx="2" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.2" />

          <line x1="82" y1="95" x2="120" y2="95" stroke="#18181B" strokeWidth="1.1" />
          <rect x="122" y="88" width="72" height="15" rx="2" fill="#FFFFFF" stroke="#18181B" strokeWidth="1.2" />
        </svg>
      </div>

      {/* Wortkasten */}
      <div className="rounded border border-zinc-800 bg-zinc-50 px-2 py-1.5 text-center font-sans text-[10px] font-semibold tracking-tight">
        Blüte · Blatt · Stängel · Wurzel
      </div>
    </div>
  )
}

const WORKSHEET_CARDS = [
  {
    fach: 'Mathematik',
    label: 'Mathematik',
    grade: 'Klasse 1–4',
    title: 'Zahlenzerlegung & Rechnen',
    href: '/generator?fach=Mathematik',
    tabBg: 'bg-[#DCEAF7]',
    tabText: 'text-[#1E4E79]',
    preview: <MathPrintPreview />,
  },
  {
    fach: 'Deutsch',
    label: 'Deutsch',
    grade: 'Klasse 1–4',
    title: 'Silben, Zeilen & Sprache',
    href: '/generator?fach=Deutsch',
    tabBg: 'bg-[#F7DCDC]',
    tabText: 'text-[#7F2929]',
    preview: <GermanPrintPreview />,
  },
  {
    fach: 'Englisch',
    label: 'Englisch',
    grade: 'Klasse 3–4',
    title: 'Vokabeln & erste Sätze',
    href: '/generator?fach=Englisch',
    tabBg: 'bg-[#FCE5CC]',
    tabText: 'text-[#8A4B14]',
    preview: <EnglishPrintPreview />,
  },
  {
    fach: 'HSU',
    label: 'HSU / Sachkunde',
    grade: 'Klasse 1–4',
    title: 'Natur & Lebenswelt',
    href: '/generator?fach=HSU',
    tabBg: 'bg-[#DCEBDD]',
    tabText: 'text-[#255330]',
    preview: <HsuPrintPreview />,
  },
]

export function WorksheetShowcase() {
  return (
    <section
      id="arbeitsblaetter"
      className="scroll-mt-24 border-b-[1.5px] border-[#2B1413]/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div className="max-w-2xl">
            <p
              className={`${styles.frauncesFont} text-xs font-bold uppercase tracking-[0.18em] text-[#D8C3AD]`}
            >
              Echte Druckvorschau · 4 Fächer
            </p>
            <h2
              className={`${styles.displayFont} mt-3 text-balance text-3xl text-[#F7EDB8] sm:text-5xl`}
            >
              Klicke ein Blatt an und starte direkt.
            </h2>
          </div>
          <p
            className={`${styles.frauncesFont} max-w-sm text-sm font-medium leading-relaxed text-[#D8C3AD]`}
          >
            Jede Vorschau entspricht dem klaren Schwarz-Weiß-Druckstil des
            Generators – sauber formatiert für DIN A4.
          </p>
        </div>

        <div className="mt-12 grid gap-7 sm:grid-cols-2 lg:grid-cols-4">
          {WORKSHEET_CARDS.map((card) => (
            <Link
              key={card.fach}
              href={card.href}
              className={`${styles.a4Sheet} group relative flex flex-col justify-between overflow-hidden rounded-2xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7EDB8]`}
              aria-label={`${card.label}-Arbeitsblatt direkt im Generator erstellen`}
            >
              {/* Oberer Reiter + DIN-A4-Blattkopf */}
              <div>
                <div className="flex items-center justify-between gap-2 border-b border-zinc-300 pb-2.5">
                  <span
                    className={`${card.tabBg} ${card.tabText} inline-flex items-center rounded-md border border-[#2B1413]/25 px-2.5 py-0.5 font-sans text-[11px] font-bold`}
                  >
                    {card.label}
                  </span>
                  <span className="font-sans text-[10px] font-medium text-zinc-500">
                    {card.grade}
                  </span>
                </div>

                <div className="mt-2.5 flex items-baseline justify-between gap-2 border-b border-zinc-200 pb-2">
                  <h3 className="font-sans text-xs font-bold text-zinc-900">
                    {card.title}
                  </h3>
                  <span className="shrink-0 font-sans text-[9px] text-zinc-400">
                    Name: ______
                  </span>
                </div>

                {/* Druckechter S/W-Aufgabeninhalt */}
                <div className="mt-3">{card.preview}</div>
              </div>

              {/* Hover-Hinweis unten */}
              <div className="mt-4 flex items-center justify-between border-t border-zinc-200 pt-3">
                <span className="font-sans text-[10px] font-medium text-zinc-500">
                  DIN A4 · S/W-Druck
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#2B1413] px-2.5 py-1 font-sans text-[11px] font-semibold text-[#F7EDB8] transition-colors group-hover:bg-[#D64545]">
                  Direkt erstellen
                  <ArrowRight
                    className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}
