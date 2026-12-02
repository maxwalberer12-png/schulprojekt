import Image from 'next/image'
import styles from './landing.module.css'

const BENEFITS = [
  {
    tag: 'Zeit gespart',
    title: 'Feierabend statt Kästchen-Schieben',
    description:
      'Schluss mit verrutschten Tabellen und krummen Rändern am Abend. In ein paar Minuten steht das komplette Blatt.',
    bgClass: 'bg-[#D8C3AD]',
    tapeClass: styles.washiTape,
    tiltClass: '-rotate-[1deg]',
  },
  {
    tag: 'Schule & Zuhause',
    title: 'Für Lehrkräfte und Eltern gemacht',
    description:
      'Ob für die ganze Klasse, das Referendariat oder eine ruhige Übungsrunde am Küchentisch – Umfang und Niveau bestimmst du.',
    bgClass: 'bg-[#F7EDB8]',
    tapeClass: styles.washiTapeBlue,
    tiltClass: 'rotate-[1.2deg]',
  },
  {
    tag: 'Druckfertig',
    title: 'Sauber auf echtem DIN A4',
    description:
      'Klare Schrift, übersichtlicher Aufbau und das passende Lösungsblatt gleich mit dabei – einfach drucken oder als PDF sichern.',
    bgClass: 'bg-[#C5DEC8]',
    tapeClass: styles.washiTapeGreen,
    tiltClass: '-rotate-[0.8deg]',
  },
]

export function LandingFeatures() {
  return (
    <section
      id="vorteile"
      className="relative scroll-mt-24 overflow-hidden border-b-[3px] border-[#2B1413] bg-[#5F2E2C] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span
              className={`${styles.retroCard} inline-block rotate-[1.5deg] rounded-full bg-[#F7EDB8] px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2B1413]`}
            >
              Schulbank-Vorteile
            </span>
            <h2
              className={`${styles.oiFont} ${styles.retroTextShadowLg} mt-4 text-3xl text-[#F7EDB8] sm:text-5xl`}
            >
              Warum alle es lieben
            </h2>
          </div>

          <div className="hidden items-center gap-3 sm:flex">
            <Image
              src="/stickers/taped-note.png"
              alt=""
              width={104}
              height={96}
              aria-hidden="true"
              className={`${styles.stickerShadow} w-20 -rotate-[6deg]`}
            />
            <Image
              src="/stickers/backpack-waving.png"
              alt="Winkender Rucksack"
              width={198}
              height={268}
              className={`${styles.stickerShadow} w-20 rotate-[6deg]`}
            />
          </div>
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {BENEFITS.map((benefit) => (
            <article
              key={benefit.title}
              className={`${styles.retroCardLg} ${benefit.bgClass} ${benefit.tiltClass} relative flex flex-col rounded-3xl p-7 pt-9`}
            >
              <div
                aria-hidden="true"
                className={`${benefit.tapeClass} absolute -top-3.5 left-8 h-6 w-20 -rotate-[5deg]`}
              />

              <span className="inline-block w-fit rounded-full border-2 border-[#2B1413] bg-[#D64545] px-3 py-1 text-xs font-extrabold text-[#F7EDB8]">
                {benefit.tag}
              </span>

              <h3
                className={`${styles.frauncesFont} mt-5 text-2xl font-black leading-snug text-[#2B1413]`}
              >
                {benefit.title}
              </h3>

              <p
                className={`${styles.frauncesFont} mt-3 text-base font-semibold leading-relaxed text-[#2B1413]/90`}
              >
                {benefit.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
