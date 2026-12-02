'use client'

import Link from 'next/link'
import { ArrowDown, ArrowRight } from 'lucide-react'
import { useSmoothScroll } from './SmoothScrollProvider'
import styles from './landing.module.css'

interface LandingHeroProps {
  generatorHref: string
}

export function LandingHero({ generatorHref }: LandingHeroProps) {
  const { scrollToSection } = useSmoothScroll()

  return (
    <section className="relative border-b-[1.5px] border-[#2B1413]/70">
      <div className="mx-auto max-w-6xl px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:px-8 lg:pb-24 lg:pt-24">
        <div className="mx-auto max-w-3xl text-center">
          <span
            className={`${styles.editorialCardSoft} ${styles.frauncesFont} inline-flex items-center rounded-full bg-[#D8C3AD] px-4 py-1.5 text-xs font-bold tracking-wide text-[#2B1413] sm:text-sm`}
          >
            Grundschul-Arbeitsblätter · Klassen 1 bis 4
          </span>

          <h1
            className={`${styles.displayFont} mt-7 text-balance text-4xl leading-[1.1] text-[#F7EDB8] sm:text-6xl lg:text-[4rem]`}
          >
            Druckfertige Arbeitsblätter für deinen Grundschulalltag.
          </h1>

          <p
            className={`${styles.frauncesFont} mx-auto mt-6 max-w-2xl text-pretty text-lg font-medium leading-relaxed text-[#D8C3AD] sm:text-xl`}
          >
            Wähle ein Fach, stelle Aufgabentypen und Umfang zusammen und drucke
            dein sauberes DIN-A4-Blatt samt passendem Lösungsblatt direkt aus –
            ohne Formatierungs-Stress.
          </p>

          <div className="mt-9 flex flex-col items-center justify-center gap-3.5 sm:flex-row">
            <Link
              href={generatorHref}
              className={`${styles.editorialButton} ${styles.frauncesFont} inline-flex min-h-[54px] w-full items-center justify-center gap-2.5 rounded-full bg-[#D64545] px-8 py-3.5 text-base font-bold text-[#F7EDB8] hover:bg-[#C13939] sm:w-auto sm:text-lg`}
            >
              Erstelle dein Arbeitsblatt
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </Link>

            <a
              href="#arbeitsblaetter"
              onClick={(e) => {
                e.preventDefault()
                scrollToSection('#arbeitsblaetter')
              }}
              className={`${styles.editorialButton} ${styles.frauncesFont} inline-flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#F7EDB8] px-7 py-3.5 text-base font-bold text-[#2B1413] hover:bg-[#EFE2A0] sm:w-auto`}
            >
              Fächer &amp; Beispiele ansehen
              <ArrowDown className="h-4 w-4" aria-hidden="true" />
            </a>
          </div>

          <div
            className={`${styles.frauncesFont} mt-9 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm font-medium text-[#D8C3AD]/90`}
          >
            <span>Sauberes DIN-A4-Drucklayout</span>
            <span aria-hidden="true" className="text-[#F7EDB8]/50">
              •
            </span>
            <span>Schüler- &amp; Lösungsblatt</span>
            <span aria-hidden="true" className="text-[#F7EDB8]/50">
              •
            </span>
            <span>Ohne Schülerdaten nutzbar</span>
          </div>
        </div>
      </div>
    </section>
  )
}
