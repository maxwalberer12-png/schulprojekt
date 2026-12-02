import Image from 'next/image'
import styles from './landing.module.css'
import { DoodleSpiral, FlightTrail } from './HandDrawnAccents'

const STEPS = [
  {
    number: '1',
    title: 'Fach & Klasse aussuchen',
    description:
      'Öffne den Generator und wähle dort entspannt Fach und Jahrgangsstufe für deine Lerngruppe oder dein Kind.',
    bgClass: 'bg-[#F7EDB8]',
    tapeClass: styles.washiTape,
    tiltClass: '-rotate-[1.2deg]',
  },
  {
    number: '2',
    title: 'Thema eingeben',
    description:
      'Wähle das passende Thema, die Aufgabentypen und den Umfang – genau abgestimmt auf den aktuellen Lernstand.',
    bgClass: 'bg-[#D8C3AD]',
    tapeClass: styles.washiTapeBlue,
    tiltClass: 'rotate-[1deg]',
  },
  {
    number: '3',
    title: 'Direkt nutzen & drucken',
    description:
      'Prüfe Schüler- und Lösungsblatt in der Vorschau und drucke dein DIN-A4-Arbeitsblatt sofort aus oder speichere es als PDF.',
    bgClass: 'bg-[#F7EDB8]',
    tapeClass: styles.washiTapeGreen,
    tiltClass: '-rotate-[1deg]',
  },
]

export function LandingHowItWorks() {
  return (
    <section
      id="so-einfach-gehts"
      className="relative scroll-mt-24 overflow-hidden border-b-[3px] border-[#2B1413] py-20 sm:py-24"
    >
      <Image
        src="/stickers/star-striped-beige.png"
        alt=""
        width={72}
        height={70}
        aria-hidden="true"
        className={`${styles.stickerShadow} pointer-events-none absolute left-6 top-10 hidden w-12 rotate-[-14deg] lg:block`}
      />
      <DoodleSpiral className="pointer-events-none absolute right-10 top-14 hidden h-11 w-11 opacity-80 lg:block" />

      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span
              className={`${styles.retroCard} inline-block -rotate-[2deg] rounded-full bg-[#D8C3AD] px-4 py-1 text-xs font-extrabold uppercase tracking-wider text-[#2B1413]`}
            >
              3 Schritte zum Blatt
            </span>
            <h2
              className={`${styles.oiFont} ${styles.retroTextShadowLg} mt-4 text-3xl text-[#F7EDB8] sm:text-5xl`}
            >
              So einfach geht&apos;s
            </h2>
          </div>

          <div className="hidden items-center gap-2 sm:flex">
            <FlightTrail className="h-12 w-24 opacity-90" />
            <Image
              src="/stickers/paper-plane-small.png"
              alt=""
              width={65}
              height={58}
              aria-hidden="true"
              className={`${styles.stickerShadow} w-14 rotate-[6deg]`}
            />
          </div>
        </div>

        <div className="relative mt-14 grid gap-8 md:grid-cols-3 lg:gap-10">
          <Image
            src="/stickers/backpack-green.png"
            alt="Cooler grüner Rucksack mit Beinen"
            width={202}
            height={344}
            className={`${styles.stickerShadow} pointer-events-none absolute -left-8 -top-16 z-20 hidden w-24 -rotate-[8deg] md:block lg:-left-12 lg:w-28`}
          />

          <Image
            src="/stickers/apple.png"
            alt="Lachender roter Apfel"
            width={157}
            height={192}
            className={`${styles.stickerShadow} pointer-events-none absolute -bottom-12 -right-4 z-20 hidden w-24 rotate-[10deg] md:block lg:-right-8 lg:w-28`}
          />

          {STEPS.map((step) => (
            <article
              key={step.number}
              className={`${styles.retroCardLg} ${step.bgClass} ${step.tiltClass} relative flex flex-col rounded-3xl p-7 pt-9 sm:p-8 sm:pt-10`}
            >
              <div
                aria-hidden="true"
                className={`${step.tapeClass} absolute -top-3.5 left-1/2 h-6 w-24 -translate-x-1/2 rotate-[2deg]`}
              />

              <div className="flex items-center justify-between">
                <span
                  className={`${styles.oiFont} ${styles.retroCard} inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-[#D64545] text-4xl text-[#F7EDB8]`}
                >
                  {step.number}
                </span>

                <Image
                  src={
                    step.number === '2'
                      ? '/stickers/star-tan.png'
                      : '/stickers/star-wine-1.png'
                  }
                  alt=""
                  width={195}
                  height={188}
                  aria-hidden="true"
                  className={`${styles.stickerShadow} w-14 rotate-[12deg]`}
                />
              </div>

              <h3
                className={`${styles.frauncesFont} mt-6 text-2xl font-black leading-snug text-[#2B1413]`}
              >
                {step.title}
              </h3>

              <p
                className={`${styles.frauncesFont} mt-3 text-base font-semibold leading-relaxed text-[#2B1413]/90`}
              >
                {step.description}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
