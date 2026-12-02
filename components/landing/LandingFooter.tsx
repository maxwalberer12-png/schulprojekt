'use client'

import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { useSmoothScroll } from './SmoothScrollProvider'
import styles from './landing.module.css'

interface LandingFooterProps {
  generatorHref: string
}

export function LandingFooter({ generatorHref }: LandingFooterProps) {
  const { scrollToSection } = useSmoothScroll()

  return (
    <footer className="bg-[#552725]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        {/* Aufgeräumte Abschluss-Karte */}
        <div
          className={`${styles.editorialCard} flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#D8C3AD] p-7 sm:flex-row sm:items-center sm:p-9`}
        >
          <div>
            <h2
              className={`${styles.displayFont} text-2xl text-[#2B1413] sm:text-3xl`}
            >
              Bereit für dein nächstes Arbeitsblatt?
            </h2>
            <p
              className={`${styles.frauncesFont} mt-1.5 text-sm font-semibold text-[#2B1413]/80`}
            >
              Öffne den Generator und stelle dein Material direkt im Browser
              zusammen.
            </p>
          </div>

          <Link
            href={generatorHref}
            className={`${styles.editorialButton} ${styles.frauncesFont} inline-flex min-h-[50px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#D64545] px-6 py-3 text-sm font-bold text-[#F7EDB8] hover:bg-[#C13939]`}
          >
            Erstelle dein Arbeitsblatt
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        {/* Schlichte Footer-Zeile */}
        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-[#F7EDB8]/15 pt-8 sm:flex-row sm:items-center">
          <div>
            <p className={`${styles.displayFont} text-xl text-[#F7EDB8]`}>
              Blattwerk
            </p>
            <p
              className={`${styles.frauncesFont} mt-1 text-xs font-medium text-[#D8C3AD]`}
            >
              Grundschul-Arbeitsblätter – klar, aufgeräumt und druckfertig in
              DIN A4.
            </p>
          </div>

          <nav
            aria-label="Footer-Navigation"
            className={`${styles.frauncesFont} flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-semibold text-[#F7EDB8]/90`}
          >
            <a
              href="#arbeitsblaetter"
              onClick={(e) => {
                e.preventDefault()
                scrollToSection('#arbeitsblaetter')
              }}
              className="underline-offset-4 hover:text-[#F7EDB8] hover:underline"
            >
              Arbeitsblätter
            </a>
            <a
              href="#fragen"
              onClick={(e) => {
                e.preventDefault()
                scrollToSection('#fragen')
              }}
              className="underline-offset-4 hover:text-[#F7EDB8] hover:underline"
            >
              Fragen
            </a>
            <a
              href="#preise"
              onClick={(e) => {
                e.preventDefault()
                scrollToSection('#preise')
              }}
              className="underline-offset-4 hover:text-[#F7EDB8] hover:underline"
            >
              Preise / Abo
            </a>
            <Link
              href="/impressum"
              className="underline-offset-4 hover:text-[#F7EDB8] hover:underline"
            >
              Impressum
            </Link>
            <Link
              href="/datenschutz"
              className="underline-offset-4 hover:text-[#F7EDB8] hover:underline"
            >
              Datenschutz
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
