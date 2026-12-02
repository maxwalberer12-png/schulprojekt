import Image from 'next/image'
import styles from './landing.module.css'
import { DoodleSpiral, FlightTrail } from './HandDrawnAccents'

export function WorksheetMockup() {
  return (
    <div
      className="relative mx-auto flex min-h-[430px] w-full max-w-[540px] items-center justify-center py-8 sm:min-h-[490px]"
      aria-label="Collage aus pastellfarbenen Grundschul-Arbeitsblättern in Mathematik, Deutsch und HSU mit Stickern"
    >
      {/* Gestrichelte Flugbahn + Papierflieger oben rechts */}
      <FlightTrail className="pointer-events-none absolute -top-2 right-12 h-16 w-32 opacity-90 sm:right-16" />
      <Image
        src="/stickers/paper-plane.png"
        alt=""
        width={104}
        height={75}
        aria-hidden="true"
        className={`${styles.stickerShadow} pointer-events-none absolute -top-4 right-2 z-30 w-16 rotate-[12deg] sm:w-20`}
      />

      {/* Kritzel-Kringel links unten */}
      <DoodleSpiral className="pointer-events-none absolute bottom-6 left-2 h-10 w-10 opacity-85" />

      {/* Blatt links hinten: Deutsch (Pastellrot) */}
      <article
        aria-hidden="true"
        className={`${styles.retroCard} absolute left-0 top-14 hidden w-[215px] -rotate-[9deg] rounded-2xl bg-[#F0C6C4] p-4 sm:block sm:left-2`}
      >
        <div
          className={`${styles.washiTapeBlue} absolute -top-3 left-10 h-5 w-16 -rotate-[4deg]`}
        />
        <div className="flex items-center justify-between border-b-2 border-[#2B1413]/30 pb-2">
          <span className="rounded-full border-2 border-[#2B1413] bg-[#F7EDB8] px-2.5 py-0.5 text-[10px] font-extrabold text-[#2B1413]">
            Deutsch · Kl. 2
          </span>
        </div>
        <p className={`${styles.frauncesFont} mt-2.5 text-sm font-extrabold text-[#2B1413]`}>
          Nomen-Detektive
        </p>
        <p className="mt-1 text-[11px] font-semibold text-[#2B1413]/85">
          Kreise alle Nomen ein:
        </p>
        <div className="mt-2.5 space-y-2 text-[11px] font-bold text-[#2B1413]">
          <div className="rounded-xl border-2 border-[#2B1413] bg-[#F7EDB8]/80 px-2.5 py-1.5">
            Der Hund schläft im Korb.
          </div>
          <div className="rounded-xl border-2 border-[#2B1413] bg-[#F7EDB8]/80 px-2.5 py-1.5">
            Lina packt ihren Rucksack.
          </div>
        </div>
      </article>

      {/* Blatt rechts hinten: HSU (Pastellgrün) */}
      <article
        aria-hidden="true"
        className={`${styles.retroCard} absolute right-0 top-16 hidden w-[215px] rotate-[8deg] rounded-2xl bg-[#C5DEC8] p-4 sm:block sm:right-2`}
      >
        <div
          className={`${styles.washiTape} absolute -top-3 right-10 h-5 w-16 rotate-[6deg]`}
        />
        <div className="flex items-center justify-between border-b-2 border-[#2B1413]/30 pb-2">
          <span className="rounded-full border-2 border-[#2B1413] bg-[#F7EDB8] px-2.5 py-0.5 text-[10px] font-extrabold text-[#2B1413]">
            HSU · Kl. 3
          </span>
        </div>
        <p className={`${styles.frauncesFont} mt-2.5 text-sm font-extrabold text-[#2B1413]`}>
          Unser Wald
        </p>
        <p className="mt-1 text-[11px] font-semibold text-[#2B1413]/85">
          Verbinde Baum &amp; Blatt:
        </p>
        <div className="mt-2.5 space-y-2 text-[11px] font-bold text-[#2B1413]">
          {['Eiche', 'Buche', 'Ahorn'].map((tree) => (
            <div
              key={tree}
              className="flex items-center gap-2 rounded-xl border-2 border-[#2B1413] bg-[#D8C3AD]/80 px-2.5 py-1.5"
            >
              <span className="h-3 w-3 rounded-full border-2 border-[#2B1413] bg-[#F7EDB8]" />
              <span>{tree}</span>
            </div>
          ))}
        </div>
      </article>

      {/* Hauptblatt vorne mittig: Mathe (Pastellblau) */}
      <article
        className={`${styles.retroCardLg} relative z-10 w-full max-w-[305px] -rotate-[2deg] rounded-3xl bg-[#C5DCF0] p-5 sm:max-w-[325px] sm:p-6`}
      >
        <div
          aria-hidden="true"
          className={`${styles.washiTape} absolute -top-3.5 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-[3deg]`}
        />

        <div className="flex items-start justify-between gap-2 border-b-[2.5px] border-[#2B1413] pb-3">
          <div>
            <span className="inline-block rounded-full border-2 border-[#2B1413] bg-[#F7EDB8] px-3 py-0.5 text-[11px] font-extrabold text-[#2B1413]">
              Mathe · Klasse 2
            </span>
            <h2
              className={`${styles.frauncesFont} mt-2 text-lg font-black leading-tight text-[#2B1413]`}
            >
              Rechenmauern bis 100
            </h2>
          </div>
          <div className="text-right text-[10px] font-bold leading-4 text-[#2B1413]/80">
            <p>Name: _______</p>
            <p>Datum: ______</p>
          </div>
        </div>

        <div className="mt-4">
          <p className="text-xs font-extrabold text-[#2B1413]">
            1. Bau die Rechenmauer fertig!
          </p>
          <div className="mt-3 flex flex-col items-center gap-1.5 font-mono text-xs font-extrabold text-[#2B1413]">
            <div className="flex h-8 w-20 items-center justify-center rounded-xl border-2 border-dashed border-[#2B1413] bg-[#F7EDB8]">
              ?
            </div>
            <div className="flex gap-1.5">
              <div className="flex h-8 w-20 items-center justify-center rounded-xl border-2 border-[#2B1413] bg-[#D8C3AD]">
                36
              </div>
              <div className="flex h-8 w-20 items-center justify-center rounded-xl border-2 border-dashed border-[#2B1413] bg-[#F7EDB8]">
                ?
              </div>
            </div>
            <div className="flex gap-1.5">
              <div className="flex h-8 w-20 items-center justify-center rounded-xl border-2 border-[#2B1413] bg-[#D8C3AD]">
                15
              </div>
              <div className="flex h-8 w-20 items-center justify-center rounded-xl border-2 border-[#2B1413] bg-[#D8C3AD]">
                21
              </div>
              <div className="flex h-8 w-20 items-center justify-center rounded-xl border-2 border-[#2B1413] bg-[#D8C3AD]">
                18
              </div>
            </div>
          </div>
        </div>

        <div className="mt-4 border-t-2 border-[#2B1413]/30 pt-3">
          <p className="text-xs font-extrabold text-[#2B1413]">
            2. Schnelle Kopfrechner:
          </p>
          <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-xs font-extrabold text-[#2B1413]">
            {['24 + 13 = __', '58 − 16 = __', '35 + 27 = __', '81 − 29 = __'].map(
              (task) => (
                <div
                  key={task}
                  className="rounded-xl border-2 border-[#2B1413] bg-[#F7EDB8] px-2.5 py-1.5"
                >
                  {task}
                </div>
              )
            )}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-between pt-1 text-[11px] font-extrabold text-[#2B1413]">
          <span>DIN A4 · Druckfertig</span>
          <span className="rounded-full border-2 border-[#2B1413] bg-[#D64545] px-2.5 py-0.5 text-[#F7EDB8]">
            + Lösungen
          </span>
        </div>
      </article>

      {/* Aufgeklebte Sticker auf der Collage */}
      <Image
        src="/stickers/heart-red.png"
        alt=""
        width={96}
        height={95}
        aria-hidden="true"
        className={`${styles.stickerShadow} pointer-events-none absolute -bottom-2 right-6 z-20 w-16 rotate-[12deg] sm:right-10 sm:w-[72px]`}
      />
      <Image
        src="/stickers/star-newsprint-beige.png"
        alt=""
        width={216}
        height={222}
        aria-hidden="true"
        className={`${styles.stickerShadow} pointer-events-none absolute -bottom-5 left-4 z-20 w-24 -rotate-[14deg] sm:left-8 sm:w-28`}
      />
      <Image
        src="/stickers/star-striped-blue.png"
        alt=""
        width={73}
        height={71}
        aria-hidden="true"
        className={`${styles.stickerShadow} pointer-events-none absolute left-6 top-2 z-20 w-12 rotate-[10deg] sm:w-14`}
      />
    </div>
  )
}
