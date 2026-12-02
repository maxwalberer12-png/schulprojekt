'use client'

import { useState } from 'react'
import Image from 'next/image'
import { MessageCircleQuestion, RotateCcw } from 'lucide-react'
import styles from './landing.module.css'

interface OwlQuestion {
  id: string
  question: string
  answer: string
}

const OWL_QUESTIONS: OwlQuestion[] = [
  {
    id: 'wie-funktioniert',
    question: 'Wie funktioniert der Generator?',
    answer:
      'Du wählst im Generator einfach Fach, Klassenstufe, Thema und gewünschte Aufgabentypen aus. Mit einem Klick entsteht sofort ein fertig gesetztes DIN-A4-Arbeitsblatt, das du vor dem Drucken in Ruhe prüfen kannst.',
  },
  {
    id: 'direkt-drucken',
    question: 'Kann ich die Blätter direkt drucken?',
    answer:
      'Ja! Jedes Arbeitsblatt ist im klaren Schwarz-Weiß-Drucklayout für DIN A4 gestaltet. Über den Druckbutton im Generator kannst du es direkt ausdrucken oder im Browser als PDF speichern.',
  },
  {
    id: 'welche-klassen',
    question: 'Für welche Klassen ist das?',
    answer:
      'Blattwerk ist speziell für die Grundschule (Klassen 1 bis 4) entwickelt – ideal für Grundschullehrkräfte, Referendar:innen, Nachhilfe und das gemeinsame Üben zu Hause.',
  },
  {
    id: 'was-kostet',
    question: 'Was kostet das?',
    answer:
      'Du kannst den Generator aktuell kostenlos ausprobieren – ganz ohne Anmeldung oder Zahlungsdaten. Später wird es zusätzlich ein faires Monatsabo für Lehrkräfte geben.',
  },
  {
    id: 'loesungsblatt',
    question: 'Gibt es auch Lösungsblätter?',
    answer:
      'Klar! Im Generator kannst du jederzeit zwischen Schülerblatt und Lösungsblatt umschalten und auf Wunsch beide Varianten sauber getrennt ausdrucken.',
  },
]

const DEFAULT_GREETING =
  'Hallo! Ich bin die Lerneule von Blattwerk. Wähle einfach ein Fach, passe Thema und Umfang an – und drucke dein sauberes DIN-A4-Arbeitsblatt direkt aus.'

export function OwlFaqSection() {
  const [questionsOpen, setQuestionsOpen] = useState(false)
  const [activeId, setActiveId] = useState<string | null>(null)

  const activeQuestion = OWL_QUESTIONS.find((q) => q.id === activeId) ?? null

  const handleToggleQuestions = () => {
    if (!questionsOpen) {
      setQuestionsOpen(true)
    } else {
      setActiveId(null)
    }
  }

  return (
    <section
      id="fragen"
      className="scroll-mt-24 border-b-[1.5px] border-[#2B1413]/70 py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p
            className={`${styles.frauncesFont} text-xs font-bold uppercase tracking-[0.18em] text-[#D8C3AD]`}
          >
            Fragen &amp; Antworten
          </p>
          <h2
            className={`${styles.displayFont} mt-3 text-balance text-3xl text-[#F7EDB8] sm:text-5xl`}
          >
            Frag unsere Lerneule.
          </h2>
        </div>

        <div className="mt-10 grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Linke Hälfte (~50 %): Große interaktive Lerneule */}
          <div className="flex flex-col items-center lg:col-span-6">
            <button
              type="button"
              onClick={() => setQuestionsOpen(true)}
              className="group relative flex w-full max-w-[430px] flex-col items-center rounded-3xl p-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F7EDB8]"
              aria-label="Lerneule anklicken, um häufige Fragen anzuzeigen"
              aria-expanded={questionsOpen}
            >
              <div className="relative aspect-square w-full overflow-hidden rounded-3xl">
                <Image
                  src="/lerneule.jpg"
                  alt="Freundliche Lerneule mit Brille und Zeigestock"
                  fill
                  sizes="(max-width: 1024px) 90vw, 430px"
                  className="object-contain transition-transform duration-300 ease-out group-hover:scale-[1.03]"
                />
              </div>
            </button>

            <button
              type="button"
              onClick={handleToggleQuestions}
              className={`${styles.editorialButton} ${styles.frauncesFont} mt-2 inline-flex min-h-[48px] items-center gap-2 rounded-full bg-[#F7EDB8] px-6 py-2.5 text-sm font-bold text-[#2B1413] hover:bg-[#EFE2A0]`}
            >
              {questionsOpen && activeQuestion ? (
                <>
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Begrüßung anzeigen
                </>
              ) : (
                <>
                  <MessageCircleQuestion className="h-4 w-4" aria-hidden="true" />
                  Frag die Eule
                </>
              )}
            </button>
          </div>

          {/* Rechte Hälfte (~50 %): Sprechblase & animierte Fragen-Pills */}
          <div className="lg:col-span-6">
            {/* Sprechblase */}
            <div
              key={activeQuestion ? activeQuestion.id : 'greeting'}
              className={`${styles.editorialCard} ${styles.bubbleFade} relative rounded-3xl bg-[#F7EDB8] p-6 sm:p-8`}
              role="status"
              aria-live="polite"
            >
              {/* Kleiner Sprechblasen-Zeiger Richtung Eule (Desktop) */}
              <div
                aria-hidden="true"
                className="absolute -left-2.5 top-10 hidden h-5 w-5 rotate-45 border-b-[1.5px] border-l-[1.5px] border-[#2B1413] bg-[#F7EDB8] lg:block"
              />

              <p
                className={`${styles.frauncesFont} text-xs font-bold uppercase tracking-[0.14em] text-[#6B3634]`}
              >
                {activeQuestion
                  ? activeQuestion.question
                  : 'Die Lerneule sagt:'}
              </p>

              <p
                className={`${styles.frauncesFont} mt-3 text-lg font-medium leading-relaxed text-[#2B1413] sm:text-xl`}
              >
                {activeQuestion ? activeQuestion.answer : DEFAULT_GREETING}
              </p>

              {!questionsOpen && (
                <p
                  className={`${styles.frauncesFont} mt-4 text-sm font-semibold text-[#6B3634]`}
                >
                  Klicke auf die Eule oder auf „Frag die Eule“, um Fragen zu
                  stellen.
                </p>
              )}
            </div>

            {/* Animiert aufploppende Fragen-Pills */}
            {questionsOpen && (
              <div className="mt-6">
                <p
                  className={`${styles.frauncesFont} mb-3 text-xs font-bold uppercase tracking-[0.14em] text-[#D8C3AD]`}
                >
                  Wähle eine Frage aus:
                </p>
                <div className="flex flex-wrap gap-2.5">
                  {OWL_QUESTIONS.map((item, idx) => {
                    const isSelected = activeId === item.id
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveId(item.id)}
                        style={{ animationDelay: `${idx * 55}ms` }}
                        aria-pressed={isSelected}
                        className={`${styles.pillPop} ${styles.editorialButton} ${styles.frauncesFont} min-h-[46px] rounded-full px-4 py-2 text-left text-sm font-bold ${
                          isSelected
                            ? 'bg-[#D64545] text-[#F7EDB8]'
                            : 'bg-[#D8C3AD] text-[#2B1413] hover:bg-[#F7EDB8]'
                        }`}
                      >
                        {item.question}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
