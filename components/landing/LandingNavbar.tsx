'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import styles from './landing.module.css'

interface LandingNavbarProps {
  generatorHref: string
}

const NAV_LINKS = [
  { href: '#so-einfach-gehts', label: "So geht's" },
  { href: '#vorteile', label: 'Vorteile' },
  { href: '#fragen', label: 'Fragen' },
]

export function LandingNavbar({ generatorHref }: LandingNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)

  return (
    <header className="sticky top-0 z-50 border-b-[3px] border-[#2B1413] bg-[#5B2C2A]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[48px] items-center gap-2 focus-visible:rounded-xl"
          aria-label="Blattwerk Startseite"
        >
          <span
            className={`${styles.oiFont} ${styles.retroTextShadow} text-2xl text-[#F7EDB8] sm:text-[1.7rem]`}
          >
            Blattwerk
          </span>
        </Link>

        <div className="hidden items-center gap-7 md:flex">
          <nav aria-label="Hauptnavigation" className="flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={`${styles.frauncesFont} text-base font-bold text-[#F7EDB8] underline-offset-4 hover:underline`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <Link
            href={generatorHref}
            className={`${styles.retroButton} ${styles.frauncesFont} inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#D64545] px-6 py-2.5 text-sm font-extrabold text-[#F7EDB8] hover:bg-[#C23939]`}
          >
            Erstelle dein Arbeitsblatt
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className={`${styles.retroButton} inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F7EDB8] text-[#2B1413] md:hidden`}
          aria-label={mobileOpen ? 'Menü schließen' : 'Menü öffnen'}
          aria-expanded={mobileOpen}
          aria-controls="mobile-landing-nav"
        >
          {mobileOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </div>

      {mobileOpen && (
        <div
          id="mobile-landing-nav"
          className="border-t-[3px] border-[#2B1413] bg-[#5B2C2A] px-4 pb-5 pt-3 md:hidden"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-2">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className={`${styles.frauncesFont} flex min-h-[48px] items-center rounded-2xl px-4 text-base font-bold text-[#F7EDB8] hover:bg-[#6B3634]`}
              >
                {link.label}
              </a>
            ))}
            <Link
              href={generatorHref}
              onClick={() => setMobileOpen(false)}
              className={`${styles.retroButton} ${styles.frauncesFont} mt-2 inline-flex min-h-[50px] items-center justify-center rounded-full bg-[#D64545] px-5 py-3 text-base font-extrabold text-[#F7EDB8] hover:bg-[#C23939]`}
            >
              Erstelle dein Arbeitsblatt
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
