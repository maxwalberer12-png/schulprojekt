import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { WorksheetMockup } from './WorksheetMockup'
import { LoopyArrowRight } from './HandDrawnAccents'
import styles from './landing.module.css'

interface LandingHeroProps {
  generatorHref: string
}

export function LandingHero({ generatorHref }: LandingHeroProps) {
  return (
    <section className="relative overflow-hidden border-b-[3px] border-[#2B1413]">
      <div className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pb-24 sm:pt-14 lg:px-8 lg:pb-28 lg:pt-16">
        <div className="grid items-center gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="relative lg:col-span-6">
            <div className="mb-4 flex items-end justify-between gap-4 sm:mb-2">
              <div className="flex items-center gap-3">
                <Image
                  src="/stickers/notebook.png"
                  alt="Winkendes weinrotes Notizbuch-Maskottchen"
                  width={266}
                  height={329}
                  priority
                  className={`${styles.stickerShadow} h-auto w-24 -rotate-[6deg] sm:w-28`}
                />
                <span
                  className={`${styles.retroCard} ${styles.frauncesFont} inline-block -rotate-[2deg] rounded-2xl bg-[#F7EDB8] px-4 py-2 text-xs font-extrabold text-[#2B1413] sm:text-sm`}
                >
                  Grundschule · Klassen 1–4
                </span>
              </div>

              <Image
                src="/stickers/pencil.png"
                alt="Lachender gelber Bleistift"
                width={131}
                height={304}
                priority
                className={`${styles.stickerShadow} h-auto w-14 rotate-[10deg] sm:w-[70px]`}
              />
            </div>

            <h1 className="mt-2">
              <span
                className={`${styles.oiFont} ${styles.retroTextShadowLg} block text-[1.85rem] leading-[1.2] text-[#F7EDB8] sm:text-[2.35rem] lg:text-[2.2rem] xl:text-[2.45rem]`}
              >
                Arbeitsblätter
              </span>
              <span
                className={`${styles.frauncesFont} ${styles.retroTextShadow} mt-2 block text-3xl font-black leading-[1.12] text-[#D8C3AD] sm:text-4xl lg:text-[2.45rem]`}
              >
                die direkt sitzen – ganz ohne Bastel-Frust.
              </span>
            </h1>

            <div
              className={`${styles.retroCard} relative mt-6 max-w-lg -rotate-[0.6deg] rounded-3xl bg-[#D8C3AD] p-5 sm:p-6`}
            >
              <div
                aria-hidden="true"
                className={`${styles.washiTapeGreen} absolute -top-3 right-8 h-5 w-20 rotate-[4deg]`}
              />
              <p
                className={`${styles.frauncesFont} text-base font-bold leading-relaxed text-[#2B1413] sm:text-lg`}
              >
                In ein paar Klicks entsteht dein fertiges Grundschul-Blatt mit
                passendem Lösungsblatt – sauber im DIN-A4-Format und sofort
                bereit für den Drucker.
              </p>
            </div>

            <div className="relative mt-8 flex flex-wrap items-center gap-3 sm:flex-nowrap">
              <LoopyArrowRight className="pointer-events-none hidden h-11 w-20 shrink-0 sm:block" />

              <Link
                href={generatorHref}
                className={`${styles.retroButton} ${styles.frauncesFont} inline-flex min-h-[56px] shrink-0 items-center justify-center gap-2.5 rounded-full bg-[#D64545] px-7 py-3.5 text-base font-black text-[#F7EDB8] hover:bg-[#C23939] sm:text-lg`}
              >
                Erstelle dein Arbeitsblatt
                <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </Link>

              <Image
                src="/stickers/star-newsprint-yellow.png"
                alt=""
                width={216}
                height={215}
                aria-hidden="true"
                className={`${styles.stickerShadow} pointer-events-none w-16 shrink-0 rotate-[12deg] sm:w-20`}
              />
            </div>
          </div>

          <div className="lg:col-span-6">
            <WorksheetMockup />
          </div>
        </div>
      </div>
    </section>
  )
}
