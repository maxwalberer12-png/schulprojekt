'use client'

import { useState } from 'react'
import Image from 'next/image'
import { ChevronDown } from 'lucide-react'
import styles from './landing.module.css'
import { DoodleSpiral } from './HandDrawnAccents'

const FAQ_ITEMS = [
  {
    question: 'Für welche Klassenstufen sind die Arbeitsblätter gedacht?',
    answer:
      'Alle Inhalte sind speziell für die Grundschule (Klassen 1 bis 4) aufgebaut – passend für Unterricht, Referendariat, Förderstunden und das Üben zu Hause.',
    cardBg: 'bg-[#F7EDB8]',
  },
  {
    question: 'Wie drucke ich mein fertiges Arbeitsblatt aus?',
    answer:
      'Direkt im Generator gibt es eine DIN-A4-Druckfunktion. Im Druckdialog deines Browsers kannst du sofort ausdrucken oder das Blatt als PDF abspeichern.',
    cardBg: 'bg-[#D8C3AD]',
  },
  {
    question: 'Bekomme ich auch ein Lösungsblatt dazu?',
    answer:
      'Ja! Du kannst im Generator jederzeit zwischen Schülerblatt und Lösungsblatt umschalten und beide sauber getrennt oder gemeinsam ausdrucken.',
    cardBg: 'bg-[#F7EDB8]',
  },
  {
    question: 'Werden Namen oder Daten von Kindern gespeichert?',
    answer:
      'Nein. Für die Erstellung deiner Arbeitsblätter werden keinerlei persönliche Schülerdaten benötigt – einfach Thema wählen und loslegen.',
    cardBg: 'bg-[#D8C3AD]',
  },
]

export function LandingFaq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0)

  return (
    <section id="fragen" className="relative scroll-mt-24 overflow-hidden py-20 sm:py-24">
      <Image
        src="/stickers/star-wine-2.png"
        alt=""
        width={210}
        height={216}
        aria-hidden="true"
        className={`${styles.stickerShadow} pointer-events-none absolute -left-6 top-20 hidden w-28 -rotate-[12deg] lg:block`}
      />
      <Image
        src="/stickers/heart-red.png"
        alt=""
        width={96}
        height={95}
        aria-hidden="true"
        className={`${styles.stickerShadow} pointer-events-none absolute bottom-16 right-8 hidden w-20 rotate-[14deg] lg:block`}
      />
      <DoodleSpiral className="pointer-events-none absolute right-14 top-16 hidden h-10 w-10 opacity-85 lg:block" />

      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span
            className={`${styles.retroCard} inline-block -rotate-[2deg] rounded-full bg-[#D8C3AD] px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2B1413]`}
          >
            Noch Fragen?
          </span>
          <h2
            className={`${styles.oiFont} ${styles.retroTextShadowLg} mt-4 text-3xl text-[#F7EDB8] sm:text-5xl`}
          >
            Kurz geklärt
          </h2>
        </div>

        <div className="mt-12 space-y-5">
          {FAQ_ITEMS.map((item, index) => {
            const isOpen = openIndex === index
            const panelId = `faq-panel-${index}`
            const buttonId = `faq-button-${index}`

            return (
              <div
                key={item.question}
                className={`${styles.retroCard} ${item.cardBg} overflow-hidden rounded-3xl`}
              >
                <h3>
                  <button
                    id={buttonId}
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => setOpenIndex(isOpen ? null : index)}
                    className={`${styles.frauncesFont} flex min-h-[64px] w-full items-center justify-between gap-4 px-6 py-4 text-left text-lg font-black text-[#2B1413]`}
                  >
                    <span>{item.question}</span>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2 border-[#2B1413] bg-[#D64545] text-[#F7EDB8]">
                      <ChevronDown
                        className={`h-5 w-5 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                    </span>
                  </button>
                </h3>
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={buttonId}
                  hidden={!isOpen}
                  className={`${styles.frauncesFont} border-t-2 border-[#2B1413]/25 px-6 pb-5 pt-3 text-base font-semibold leading-relaxed text-[#2B1413]/90`}
                >
                  {item.answer}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
