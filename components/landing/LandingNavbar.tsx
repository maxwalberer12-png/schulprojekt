'use client'

import { useState, type MouseEvent } from 'react'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { useSmoothScroll } from './SmoothScrollProvider'
import styles from './landing.module.css'

interface LandingNavbarProps {
  generatorHref: string
}

const NAV_LINKS = [
  { href: '#arbeitsblaetter', label: 'Arbeitsblätter' },
  { href: '#so-einfach-gehts', label: 'Ablauf' },
  { href: '#fragen', label: 'Fragen' },
  { href: '#preise', label: 'Preise / Abo' },
]

export function LandingNavbar({ generatorHref }: LandingNavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const { scrollToSection } = useSmoothScroll()

  const handleAnchorClick = (
    event: MouseEvent<HTMLAnchorElement>,
    href: string
  ) => {
    event.preventDefault()
    setMobileOpen(false)
    scrollToSection(href)
  }

  return (
    <header className="sticky top-0 z-50 border-b-[1.5px] border-[#2B1413] bg-[#5B2C2A]/95 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex min-h-[48px] items-center gap-2 focus-visible:rounded-xl"
          aria-label="Blattwerk Startseite"
        >
          <span
            className={`${styles.displayFont} text-2xl text-[#F7EDB8] sm:text-[1.75rem]`}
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
                onClick={(e) => handleAnchorClick(e, link.href)}
                className={`${styles.frauncesFont} text-[15px] font-semibold text-[#F7EDB8]/90 underline-offset-4 hover:text-[#F7EDB8] hover:underline`}
              >
                {link.label}
              </a>
            ))}
          </nav>

          <Link
            href={generatorHref}
            className={`${styles.editorialButton} ${styles.frauncesFont} inline-flex min-h-[46px] items-center justify-center rounded-full bg-[#D64545] px-5 py-2.5 text-sm font-bold text-[#F7EDB8] hover:bg-[#C13939]`}
          >
            Erstelle dein Arbeitsblatt
          </Link>
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className={`${styles.editorialButton} inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#F7EDB8] text-[#2B1413] md:hidden`}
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
          className="border-t-[1.5px] border-[#2B1413] bg-[#5B2C2A] px-4 pb-5 pt-3 md:hidden"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1.5">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                onClick={(e) => handleAnchorClick(e, link.href)}
                className={`${styles.frauncesFont} flex min-h-[48px] items-center rounded-xl px-4 text-base font-semibold text-[#F7EDB8] hover:bg-[#6B3634]`}
              >
                {link.label}
              </a>
            ))}
            <Link
              href={generatorHref}
              onClick={() => setMobileOpen(false)}
              className={`${styles.editorialButton} ${styles.frauncesFont} mt-2 inline-flex min-h-[48px] items-center justify-center rounded-full bg-[#D64545] px-5 py-3 text-base font-bold text-[#F7EDB8] hover:bg-[#C13939]`}
            >
              Erstelle dein Arbeitsblatt
            </Link>
          </nav>
        </div>
      )}
    </header>
  )
}
