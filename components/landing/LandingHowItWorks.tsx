import styles from './landing.module.css'

const STEPS = [
  {
    number: '01',
    title: 'Fach & Klasse wählen',
    description:
      'Klicke oben direkt auf ein Fach oder starte den Generator und wähle dort die passende Jahrgangsstufe.',
    cardBg: 'bg-[#D8C3AD]',
  },
  {
    number: '02',
    title: 'Thema & Umfang festlegen',
    description:
      'Stelle Aufgabentypen, Schwierigkeitsgrad und Anzahl genau passend zu deiner Klasse oder Fördergruppe ein.',
    cardBg: 'bg-[#F7EDB8]',
  },
  {
    number: '03',
    title: 'Prüfen & als DIN A4 drucken',
    description:
      'Kontrolliere Schüler- und Lösungsblatt in der Druckvorschau und exportiere es direkt als druckfertiges PDF.',
    cardBg: 'bg-[#D8C3AD]',
  },
]

export function LandingHowItWorks() {
  return (
    <section
      id="so-einfach-gehts"
      className="scroll-mt-24 border-b-[1.5px] border-[#2B1413]/70 bg-[#62312F] py-20 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p
            className={`${styles.frauncesFont} text-xs font-bold uppercase tracking-[0.18em] text-[#D8C3AD]`}
          >
            Ablauf
          </p>
          <h2
            className={`${styles.displayFont} mt-3 text-balance text-3xl text-[#F7EDB8] sm:text-5xl`}
          >
            In drei Schritten zum fertigen Blatt.
          </h2>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-3 lg:gap-8">
          {STEPS.map((step) => (
            <article
              key={step.number}
              className={`${styles.editorialCard} ${step.cardBg} flex flex-col rounded-2xl p-7`}
            >
              <span
                className={`${styles.displayFont} text-3xl text-[#6B3634]`}
              >
                {step.number}
              </span>
              <h3
                className={`${styles.frauncesFont} mt-4 text-xl font-bold leading-snug text-[#2B1413]`}
              >
                {step.title}
              </h3>
              <p
                className={`${styles.frauncesFont} mt-2.5 text-sm font-medium leading-relaxed text-[#2B1413]/85`}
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
