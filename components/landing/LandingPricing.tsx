'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import styles from './landing.module.css'

interface LandingPricingProps {
  generatorHref: string
}

const FREE_FEATURES = [
  'Direkter Einstieg ohne Registrierung',
  'Ausgewählte Grundschul-Themen ausprobieren',
  'Saubere DIN-A4-Druckvorschau',
  'Schüler- & Lösungsblatt inklusive',
]

const PRO_FEATURES = [
  'Unbegrenzte Arbeitsblätter erstellen',
  'Alle 4 Fächer & Klassenstufen 1 bis 4',
  'Direkter PDF-Druck & Differenzierung',
  'Neue Aufgabenformate automatisch dabei',
]

export function LandingPricing({ generatorHref }: LandingPricingProps) {
  const [aboNoticeVisible, setAboNoticeVisible] = useState(false)

  return (
    <section
      id="preise"
      className="scroll-mt-24 border-b-[1.5px] border-[#2B1413]/70 bg-[#62312F] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p
            className={`${styles.frauncesFont} text-xs font-bold uppercase tracking-[0.18em] text-[#D8C3AD]`}
          >
            Preise &amp; Abo
          </p>
          <h2
            className={`${styles.displayFont} mt-3 text-balance text-3xl text-[#F7EDB8] sm:text-5xl`}
          >
            Klar, fair und ohne Überraschungen.
          </h2>
          <p
            className={`${styles.frauncesFont} mt-3 text-pretty text-base font-medium text-[#D8C3AD]`}
          >
            Starte sofort kostenlos im Browser. Das monatliche Lehrer-Abo
            bereiten wir gerade für den offiziellen Start vor.
          </p>
        </div>

        <div className="mt-12 grid gap-7 md:grid-cols-2 lg:gap-8">
          {/* Karte 1: Kostenlos testen (Warmes Beige) */}
          <article
            className={`${styles.editorialCard} flex flex-col justify-between rounded-3xl bg-[#D8C3AD] p-7 sm:p-8`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3
                  className={`${styles.displayFont} text-2xl text-[#2B1413]`}
                >
                  Kostenlos testen
                </h3>
                <span className="rounded-full border border-[#2B1413]/40 bg-[#F7EDB8]/70 px-3 py-1 text-xs font-bold text-[#2B1413]">
                  Sofort verfügbar
                </span>
              </div>

              <p
                className={`${styles.frauncesFont} mt-2 text-sm font-medium text-[#2B1413]/80`}
              >
                Ideal, um den Generator in Ruhe kennenzulernen.
              </p>

              <div className="mt-6 flex items-baseline gap-1.5 border-y border-[#2B1413]/20 py-5">
                <span
                  className={`${styles.displayFont} text-4xl text-[#2B1413]`}
                >
                  0 €
                </span>
                <span
                  className={`${styles.frauncesFont} text-sm font-semibold text-[#2B1413]/75`}
                >
                  / Monat
                </span>
              </div>

              <ul className="mt-6 space-y-3">
                {FREE_FEATURES.map((item) => (
                  <li
                    key={item}
                    className={`${styles.frauncesFont} flex items-start gap-2.5 text-sm font-semibold text-[#2B1413]`}
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#6B3634]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <Link
                href={generatorHref}
                className={`${styles.editorialButton} ${styles.frauncesFont} inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#2B1413] px-6 py-3 text-sm font-bold text-[#F7EDB8] hover:bg-[#3F1F1D]`}
              >
                Jetzt kostenlos starten
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </article>

          {/* Karte 2: Lehrer-Abo (Hervorgehoben in Butter Yellow) */}
          <article
            className={`${styles.editorialCard} flex flex-col justify-between rounded-3xl bg-[#F7EDB8] p-7 sm:p-8`}
          >
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3
                  className={`${styles.displayFont} text-2xl text-[#2B1413]`}
                >
                  Lehrer-Abo
                </h3>
                <span className="rounded-full border border-[#2B1413] bg-[#D64545] px-3 py-1 text-xs font-bold text-[#F7EDB8]">
                  Empfohlen
                </span>
              </div>

              <p
                className={`${styles.frauncesFont} mt-2 text-sm font-medium text-[#2B1413]/80`}
              >
                Für Lehrkräfte, Referendar:innen &amp; regelmäßige
                Unterrichtsvorbereitung.
              </p>

              <div className="mt-6 flex items-baseline gap-1.5 border-y border-[#2B1413]/20 py-5">
                <span
                  className={`${styles.displayFont} text-4xl text-[#2B1413]`}
                >
                  9,90 €
                </span>
                <span
                  className={`${styles.frauncesFont} text-sm font-semibold text-[#2B1413]/75`}
                >
                  / Monat · monatlich kündbar
                </span>
              </div>

              <ul className="mt-6 space-y-3">
                {PRO_FEATURES.map((item) => (
                  <li
                    key={item}
                    className={`${styles.frauncesFont} flex items-start gap-2.5 text-sm font-semibold text-[#2B1413]`}
                  >
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-[#D64545]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => setAboNoticeVisible((prev) => !prev)}
                className={`${styles.editorialButton} ${styles.frauncesFont} inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-[#D64545] px-6 py-3 text-sm font-bold text-[#F7EDB8] hover:bg-[#C13939]`}
              >
                Bald verfügbar
              </button>

              {aboNoticeVisible && (
                <p
                  role="status"
                  className={`${styles.frauncesFont} mt-3 rounded-xl border border-[#2B1413]/25 bg-[#D8C3AD]/60 px-3.5 py-2.5 text-center text-xs font-semibold text-[#2B1413]`}
                >
                  Das Lehrer-Abo befindet sich in Vorbereitung – aktuell kannst
                  du den Generator kostenlos testen.
                </p>
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}
