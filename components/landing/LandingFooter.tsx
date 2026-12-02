import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import styles from './landing.module.css'

interface LandingFooterProps {
  generatorHref: string
}

export function LandingFooter({ generatorHref }: LandingFooterProps) {
  return (
    <footer className="border-t-[3px] border-[#2B1413] bg-[#552725]">
      <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div
          className={`${styles.retroCardLg} relative flex flex-col items-start justify-between gap-6 rounded-3xl bg-[#F7EDB8] p-7 sm:flex-row sm:items-center sm:p-9`}
        >
          <div
            aria-hidden="true"
            className={`${styles.washiTape} absolute -top-3.5 left-10 h-6 w-24 -rotate-[3deg]`}
          />
          <Image
            src="/stickers/star-newsprint-yellow.png"
            alt=""
            width={216}
            height={215}
            aria-hidden="true"
            className={`${styles.stickerShadow} pointer-events-none absolute -right-5 -top-8 hidden w-20 rotate-[15deg] sm:block`}
          />

          <div>
            <h2
              className={`${styles.oiFont} text-2xl text-[#2B1413] sm:text-3xl`}
            >
              Lust auf dein erstes Blatt?
            </h2>
            <p
              className={`${styles.frauncesFont} mt-2 text-base font-bold text-[#2B1413]/85`}
            >
              Klick auf den Button und leg im Generator direkt los.
            </p>
          </div>

          <Link
            href={generatorHref}
            className={`${styles.retroButton} ${styles.frauncesFont} inline-flex min-h-[54px] shrink-0 items-center justify-center gap-2 rounded-full bg-[#D64545] px-7 py-3.5 text-base font-black text-[#F7EDB8] hover:bg-[#C23939]`}
          >
            Erstelle dein Arbeitsblatt
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t-2 border-[#F7EDB8]/20 pt-8 sm:flex-row sm:items-center">
          <div>
            <p
              className={`${styles.oiFont} ${styles.retroTextShadow} text-xl text-[#F7EDB8]`}
            >
              Blattwerk
            </p>
            <p
              className={`${styles.frauncesFont} mt-1 text-sm font-semibold text-[#D8C3AD]`}
            >
              Grundschul-Arbeitsblätter mit Charme – druckfertig in DIN A4.
            </p>
          </div>

          <nav
            aria-label="Footer-Navigation"
            className={`${styles.frauncesFont} flex flex-wrap items-center gap-x-6 gap-y-2 text-sm font-bold text-[#F7EDB8]`}
          >
            <a href="#so-einfach-gehts" className="underline-offset-4 hover:underline">
              So geht&apos;s
            </a>
            <a href="#vorteile" className="underline-offset-4 hover:underline">
              Vorteile
            </a>
            <a href="#fragen" className="underline-offset-4 hover:underline">
              Fragen
            </a>
            <Link href="/impressum" className="underline-offset-4 hover:underline">
              Impressum
            </Link>
            <Link href="/datenschutz" className="underline-offset-4 hover:underline">
              Datenschutz
            </Link>
          </nav>
        </div>
      </div>
    </footer>
  )
}
