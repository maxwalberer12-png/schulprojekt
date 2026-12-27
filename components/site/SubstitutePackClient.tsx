'use client'

import { useMemo, useState } from 'react'
import { ArrowUpRight, CheckSquare, FileText, Printer, Shuffle } from 'lucide-react'
import { buildSubstitutePack } from '@/lib/substitutePack'
import { GrundschulLineatur } from '@/components/deutsch/GrundschulLineatur'
import { siteConfig } from '@/lib/site/config'

function renderMathPromptWithBoxes(prompt: string) {
  const parts = prompt.split(/_{2,}/)
  if (parts.length === 1) return prompt
  return (
    <span className="inline-flex flex-wrap items-center gap-1.5">
      {parts.map((part, i) => (
        <span key={i} className="inline-flex items-center gap-1.5">
          {part ? <span>{part}</span> : null}
          {i < parts.length - 1 ? (
            <span
              className="inline-block h-[24px] min-w-[44px] rounded-[3px] border border-dashed border-[#14161a] bg-[#faf8f4] align-middle print:border-[#111111] print:bg-white"
              aria-label="Rechenkästchen"
            />
          ) : null}
        </span>
      ))}
    </span>
  )
}

const GRADES: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4]
const DURATIONS: (45 | 90)[] = [45, 90]

export function SubstitutePackClient() {
  const [grade, setGrade] = useState<1 | 2 | 3 | 4>(2)
  const [duration, setDuration] = useState<45 | 90>(45)
  const [seed, setSeed] = useState<number>(1)
  const [viewMode, setViewMode] = useState<'student' | 'solution'>('student')

  const pack = useMemo(
    () => buildSubstitutePack(grade, duration, seed),
    [grade, duration, seed]
  )
  const isSolution = viewMode === 'solution'

  return (
    <div className="space-y-8 print:space-y-0">
      <style>{`
        @media print {
          @page {
            size: A4 portrait;
            margin: 11mm 13mm;
          }
          .site-root::before,
          .site-header,
          .page-intro,
          .closing,
          .site-footer,
          .skip,
          .no-print {
            display: none !important;
          }
          .site-root,
          #inhalt {
            background: #ffffff !important;
            padding: 0 !important;
            margin: 0 !important;
            min-height: 0 !important;
          }
          #arbeitsblatt-print-area,
          #arbeitsblatt-print-area * {
            visibility: visible !important;
          }
          #arbeitsblatt-print-area {
            display: block !important;
            position: static !important;
            width: 100% !important;
            color: #000000 !important;
            background: #ffffff !important;
            border: 0 !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
          }
          #arbeitsblatt-print-area header {
            display: block !important;
          }
        }
      `}</style>

      {/* Bedienfeld (im Druck ausgeblendet) */}
      <section
        aria-label="Vertretungspaket konfigurieren"
        className="no-print rounded-xl border border-[#c5bfb3] bg-[#faf8f4] p-5 sm:p-6"
      >
        <div className="grid gap-5 md:grid-cols-3">
          {/* Klasse */}
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a746c]">
              Jahrgangsstufe
            </p>
            <div className="mt-2 grid grid-cols-4 gap-1.5" role="group" aria-label="Klasse wählen">
              {GRADES.map((g) => {
                const active = grade === g
                return (
                  <button
                    key={g}
                    type="button"
                    onClick={() => setGrade(g)}
                    aria-pressed={active}
                    className={`rounded-lg border py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4]'
                        : 'border-[#dcd7cd] bg-white text-[#14161a] hover:border-[#14161a]'
                    }`}
                  >
                    Kl. {g}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Dauer */}
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a746c]">
              Stundendauer
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5" role="group" aria-label="Dauer wählen">
              {DURATIONS.map((d) => {
                const active = duration === d
                return (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDuration(d)}
                    aria-pressed={active}
                    className={`rounded-lg border py-2.5 text-sm font-semibold transition-colors ${
                      active
                        ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4]'
                        : 'border-[#dcd7cd] bg-white text-[#14161a] hover:border-[#14161a]'
                    }`}
                  >
                    {d} Min.
                  </button>
                )
              })}
            </div>
          </div>

          {/* Ansicht */}
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a746c]">
              Ansicht / Druckmodus
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5" role="group" aria-label="Ansicht umschalten">
              <button
                type="button"
                onClick={() => setViewMode('student')}
                aria-pressed={!isSolution}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  !isSolution
                    ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4]'
                    : 'border-[#dcd7cd] bg-white text-[#14161a] hover:border-[#14161a]'
                }`}
              >
                <FileText className="h-4 w-4" aria-hidden="true" />
                Schülerblätter
              </button>
              <button
                type="button"
                onClick={() => setViewMode('solution')}
                aria-pressed={isSolution}
                className={`inline-flex items-center justify-center gap-1.5 rounded-lg border px-2 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                  isSolution
                    ? 'border-[#b83724] bg-[#b83724] text-white'
                    : 'border-[#dcd7cd] bg-white text-[#14161a] hover:border-[#14161a]'
                }`}
              >
                <CheckSquare className="h-4 w-4" aria-hidden="true" />
                Lösungen
              </button>
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#dcd7cd] pt-5">
          <button
            type="button"
            onClick={() => setSeed((s) => s + 1)}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-[7px] border border-[#14161a] bg-white px-4 py-2.5 text-sm font-semibold text-[#14161a] hover:bg-[#f4f1ea]"
          >
            <Shuffle className="h-4 w-4" aria-hidden="true" />
            Neue Aufgaben mischen
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="atelier-cta inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold shadow-sm transition-colors"
          >
            <Printer className="h-4 w-4" aria-hidden="true" />
            {isSolution ? 'Lehrer- & Lösungsblatt drucken / PDF' : 'Schülerpaket drucken / PDF'}
          </button>
          <a
            href={siteConfig.generatorPath}
            className="inline-flex min-h-[44px] items-center gap-1.5 px-2 text-sm font-semibold text-[#54504a] underline-offset-4 hover:text-[#14161a] hover:underline"
          >
            Atelier öffnen
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </a>
          <span className="ml-auto font-mono text-[11px] text-[#7a746c]">
            Aufgabensatz {pack.seed}
          </span>
        </div>
      </section>

      {/* Druckbares Paket */}
      <article
        id="arbeitsblatt-print-area"
        className="arbeitsblatt-page rounded-xl border border-[#c5bfb3] bg-white p-6 shadow-sm sm:p-8 print:rounded-none print:border-0 print:p-0 print:shadow-none"
      >
        <header className="border-b-2 border-[#14161a] pb-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#54504a] print:text-black">
              {pack.createdLabel} · {isSolution ? 'LÖSUNGSBLATT' : 'SCHÜLERPAKET'}
            </p>
            {isSolution ? (
              <span className="rounded border border-[#b83724] px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[#b83724] print:border-black print:text-black">
                Lösungen für die Lehrkraft
              </span>
            ) : (
              <span className="text-xs text-[#54504a] print:text-black">
                Name: _____________________ &nbsp; Datum: ____________
              </span>
            )}
          </div>
          <h2 className="mt-1.5 font-serif text-2xl font-normal text-[#14161a] print:text-black sm:text-3xl">
            {pack.title}
          </h2>
        </header>

        {/* 3-Zeilen-Ablaufplan für die Vertretungskraft (nicht auf gedrucktem Schülerblatt) */}
        <section
          aria-label="Ablaufplan für die Vertretungskraft"
          className={`task-block mt-5 rounded-lg border border-[#c5bfb3] bg-[#faf8f4] p-4 print:border-[#111111] print:bg-white ${
            !isSolution ? 'no-print' : ''
          }`}
        >
          <h3 className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#14161a] print:text-black">
            Kurz-Ablaufplan für die Vertretungskraft (3 Schritte)
          </h3>
          <ol className="mt-2.5 space-y-1.5 pl-5 text-sm leading-relaxed text-[#14161a] print:text-black list-decimal">
            {pack.overviewSteps.map((step, index) => (
              <li key={index}>{step}</li>
            ))}
          </ol>
        </section>

        {/* 3 Stationen */}
        <div className="mt-6 space-y-6">
          {pack.stations.map((station) => (
            <section
              key={station.number}
              className="task-block rounded-lg border border-[#dcd7cd] p-5 print:border-[#111111]"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[#dcd7cd] pb-3 print:border-[#111111]">
                <div>
                  <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-[#54504a] print:text-black">
                    Station {station.number} · {station.subject} · {station.durationLabel}
                  </p>
                  <h3 className="mt-0.5 text-lg font-semibold text-[#14161a] print:text-black">
                    {station.title}
                  </h3>
                </div>
                <a
                  href={station.deepLink}
                  className="no-print inline-flex items-center gap-1 rounded-md border border-[#c5bfb3] bg-[#faf8f4] px-3 py-1.5 text-xs font-semibold text-[#14161a] hover:border-[#14161a]"
                >
                  Im Atelier weiterbearbeiten
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>

              <p className="mt-3 text-sm font-medium text-[#14161a] print:text-black">
                {station.instruction}
              </p>
              <p
                className={`mt-1.5 text-xs italic text-[#54504a] print:text-black ${
                  !isSolution ? 'no-print' : ''
                }`}
              >
                Hinweis für die Vertretungskraft: {station.teacherNote}
              </p>

              <ol
                className={`mt-4 grid gap-x-6 gap-y-3 text-sm text-[#14161a] print:text-black ${
                  station.subject === 'Mathematik' ? 'sm:grid-cols-2' : 'grid-cols-1'
                }`}
              >
                {station.items.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex gap-2.5 border-b border-dotted border-[#dcd7cd] pb-2 print:border-[#555555]"
                  >
                    <span className="font-mono text-xs font-semibold text-[#54504a] print:text-black">
                      {idx + 1}.
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="leading-snug">
                        {station.subject === 'Mathematik' && !isSolution
                          ? renderMathPromptWithBoxes(item.prompt)
                          : item.prompt}
                      </p>
                      {isSolution ? (
                        <p className="mt-1 text-xs font-bold text-[#166534] print:text-black">
                          Lösung: {item.answer}
                        </p>
                      ) : station.subject === 'Deutsch' ? (
                        <div className="mt-2">
                          <GrundschulLineatur
                            jahrgangsstufe={grade}
                            isBwMode={true}
                            height={grade <= 2 ? 36 : 26}
                          />
                        </div>
                      ) : station.subject === 'Sachunterricht (HSU)' ? (
                        <div className="mt-2 flex flex-wrap items-center gap-4 text-xs text-[#14161a] print:text-black">
                          {['a', 'b', 'c'].map(opt => (
                            <span key={opt} className="inline-flex items-center gap-1.5">
                              <span
                                className="inline-block h-4 w-4 rounded-[2px] border-[1.5px] border-[#14161a] print:border-black"
                                aria-hidden="true"
                              />
                              <span className="font-mono font-semibold">{opt}</span>
                            </span>
                          ))}
                        </div>
                      ) : null}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          ))}
        </div>
      </article>
    </div>
  )
}
