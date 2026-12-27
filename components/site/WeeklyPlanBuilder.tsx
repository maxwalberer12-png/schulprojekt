'use client'

import { useEffect, useMemo, useState } from 'react'
import { ArrowUpRight, Printer, RotateCcw } from 'lucide-react'
import {
  WEEKLY_PLAN_PRESETS,
  buildWeeklyPlan,
  getWeeklyPlanTopicOptions,
  type WeeklyPlanItem,
  type WeeklyPlanPresetId,
} from '@/lib/weeklyPlan'
import { loadClassDna } from '@/lib/teacherProfile'

const GRADES: (1 | 2 | 3 | 4)[] = [1, 2, 3, 4]

function SelfCheckSmileys() {
  return (
    <div className="flex flex-wrap items-center gap-4">
      <span className="text-xs font-semibold text-[#14161a]">So ging es mir diese Woche:</span>
      <div className="flex items-center gap-3">
        {[
          { label: 'super', mouth: 'M 9 16 Q 14 21 19 16' },
          { label: 'okay', mouth: 'M 9 17 L 19 17' },
          { label: 'noch üben', mouth: 'M 9 19 Q 14 14 19 19' },
        ].map((item) => (
          <span key={item.label} className="inline-flex items-center gap-1.5 text-xs text-[#54504a]">
            <svg
              width="24"
              height="24"
              viewBox="0 0 28 28"
              fill="none"
              stroke="#14161a"
              strokeWidth="1.7"
              aria-hidden="true"
            >
              <circle cx="14" cy="14" r="11" />
              <circle cx="10.2" cy="11.2" r="1.2" fill="#14161a" stroke="none" />
              <circle cx="17.8" cy="11.2" r="1.2" fill="#14161a" stroke="none" />
              <path d={item.mouth} strokeLinecap="round" />
            </svg>
            <span>{item.label}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

export function WeeklyPlanBuilder() {
  const [grade, setGrade] = useState<1 | 2 | 3 | 4>(2)
  const [preset, setPreset] = useState<WeeklyPlanPresetId>('mixed')
  const [weekTitle, setWeekTitle] = useState<string>('Mein Wochenplan (vom ___ bis ___)')
  const [classLabel, setClassLabel] = useState<string>('')
  const [showStars, setShowStars] = useState<boolean>(true)
  const [showCheckedCol, setShowCheckedCol] = useState<boolean>(true)
  const [overrides, setOverrides] = useState<Record<string, string>>({})
  const [hydratedPlan, setHydratedPlan] = useState<boolean>(false)

  // Clientseitig Klassen-DNA & gespeicherten Wochenplan laden (SSR-sicher)
  useEffect(() => {
    const dna = loadClassDna()
    if (dna.classLabel) setClassLabel(dna.classLabel)
    try {
      const saved = localStorage.getItem('schul-assistent.weekly-plan.v1')
      if (saved) {
        const parsed = JSON.parse(saved) as {
          grade?: 1 | 2 | 3 | 4
          preset?: WeeklyPlanPresetId
          weekTitle?: string
          classLabel?: string
          overrides?: Record<string, string>
        }
        if (parsed.grade && [1, 2, 3, 4].includes(parsed.grade)) setGrade(parsed.grade)
        if (parsed.preset) setPreset(parsed.preset)
        if (typeof parsed.weekTitle === 'string') setWeekTitle(parsed.weekTitle)
        if (typeof parsed.classLabel === 'string') setClassLabel(parsed.classLabel)
        if (parsed.overrides && typeof parsed.overrides === 'object') setOverrides(parsed.overrides)
      }
    } catch {
      // Ignore unavailable storage
    }
    setHydratedPlan(true)
  }, [])

  useEffect(() => {
    if (!hydratedPlan) return
    try {
      localStorage.setItem(
        'schul-assistent.weekly-plan.v1',
        JSON.stringify({ grade, preset, weekTitle, classLabel, overrides })
      )
    } catch {
      // Ignore storage quota errors
    }
  }, [hydratedPlan, grade, preset, weekTitle, classLabel, overrides])

  const topicOptions = useMemo(() => getWeeklyPlanTopicOptions(grade), [grade])

  const optionBySlug = useMemo(() => {
    const map: Record<string, (typeof topicOptions)[number]> = {}
    for (let i = 0; i < topicOptions.length; i += 1) {
      map[topicOptions[i].slug] = topicOptions[i]
    }
    return map
  }, [topicOptions])

  const baseItems = useMemo(() => buildWeeklyPlan(grade, preset), [grade, preset])

  const items: WeeklyPlanItem[] = useMemo(() => {
    const replaced = baseItems.map((item) => {
      const overrideSlug = overrides[item.id]
      const opt = overrideSlug ? optionBySlug[overrideSlug] : undefined
      if (!opt) return item
      return {
        ...item,
        subject: opt.subject,
        topicTitle: opt.title,
        slug: opt.slug,
        generatorHref: opt.generatorHref,
      }
    })
    return showStars ? replaced : replaced.filter((item) => item.taskKind === 'mandatory')
  }, [baseItems, overrides, optionBySlug, showStars])

  const totalMinutes = useMemo(() => {
    let sum = 0
    for (let i = 0; i < items.length; i += 1) {
      sum += items[i].minutes
    }
    return sum
  }, [items])

  const mandatoryCount = useMemo(
    () => items.filter((item) => item.taskKind === 'mandatory').length,
    [items]
  )
  const starCount = items.length - mandatoryCount

  const handleGradeChange = (nextGrade: 1 | 2 | 3 | 4) => {
    setGrade(nextGrade)
    setOverrides({})
  }

  const handlePresetChange = (nextPreset: WeeklyPlanPresetId) => {
    setPreset(nextPreset)
    setOverrides({})
  }

  const handleSwapTopic = (itemId: string, nextSlug: string) => {
    setOverrides((prev) => ({ ...prev, [itemId]: nextSlug }))
  }

  const handleReset = () => {
    setOverrides({})
  }

  const displayClass = classLabel.trim() ? `${classLabel.trim()} (Kl. ${grade})` : `${grade}. Klasse`

  return (
    <div className="wpb-root space-y-8 print:space-y-0">
      <style
        dangerouslySetInnerHTML={{
          __html: `
            .wpb-root {
              min-width: 0;
              max-width: 100%;
            }
            .wpb-table-wrap {
              width: 100%;
              overflow-x: auto;
              -webkit-overflow-scrolling: touch;
            }
            .wpb-check-box {
              display: inline-block;
              width: 18px;
              height: 18px;
              border: 1.5px solid #14161a;
              border-radius: 3px;
              background: #ffffff;
              vertical-align: middle;
            }
            @media print {
              @page {
                size: A4 portrait;
                margin: 10mm 12mm;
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
              .wpb-root {
                display: block !important;
                margin: 0 !important;
              }
              #wochenplan-print-area,
              #wochenplan-print-area * {
                visibility: visible !important;
              }
              #wochenplan-print-area {
                border: 0 !important;
                box-shadow: none !important;
                padding: 0 !important;
                margin: 0 !important;
                background: #ffffff !important;
                color: #000000 !important;
                page-break-inside: avoid;
                break-inside: avoid;
              }
              #wochenplan-print-area header {
                display: block !important;
                padding-bottom: 10px !important;
              }
              .wpb-table-wrap {
                overflow: visible !important;
              }
              .wpb-sheet-table {
                font-size: 10.5px !important;
              }
              .wpb-sheet-table th,
              .wpb-sheet-table td {
                padding: 5px 7px !important;
                border-color: #222222 !important;
              }
            }
          `,
        }}
      />

      {/* Konfiguration (nur Bildschirm) */}
      <section
        aria-label="Wochenplan konfigurieren"
        className="no-print rounded-xl border border-[#c5bfb3] bg-[#faf8f4] p-4 sm:p-6"
      >
        <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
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
                    onClick={() => handleGradeChange(g)}
                    aria-pressed={active}
                    className={`rounded-lg border py-2 text-sm font-semibold transition-colors ${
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

          {/* Preset */}
          <div className="lg:col-span-2">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a746c]">
              Wochen-Vorlage
            </p>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-3" role="group" aria-label="Vorlage wählen">
              {WEEKLY_PLAN_PRESETS.map((p) => {
                const active = preset === p.id
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handlePresetChange(p.id)}
                    aria-pressed={active}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-semibold transition-colors ${
                      active
                        ? 'border-[#14161a] bg-[#14161a] text-[#faf8f4]'
                        : 'border-[#dcd7cd] bg-white text-[#14161a] hover:border-[#14161a]'
                    }`}
                  >
                    {p.shortLabel}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Zeitraum */}
          <div>
            <label
              htmlFor="wpb-week-title"
              className="block font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#7a746c]"
            >
              Zeitraum / Wochentitel
            </label>
            <input
              id="wpb-week-title"
              type="text"
              value={weekTitle}
              onChange={(e) => setWeekTitle(e.target.value)}
              maxLength={60}
              className="mt-2 w-full rounded-lg border border-[#c5bfb3] bg-white px-3 py-2 text-sm text-[#14161a] focus:border-[#14161a] focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-4 border-t border-[#e5dfd4] pt-4">
          <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm">
            <label className="inline-flex cursor-pointer items-center gap-2 text-[#14161a]">
              <input
                type="checkbox"
                checked={showStars}
                onChange={(e) => setShowStars(e.target.checked)}
                className="h-4 w-4 accent-[#14161a]"
              />
              <span>Sternchen-Aufgaben (★)</span>
            </label>
            <label className="inline-flex cursor-pointer items-center gap-2 text-[#14161a]">
              <input
                type="checkbox"
                checked={showCheckedCol}
                onChange={(e) => setShowCheckedCol(e.target.checked)}
                className="h-4 w-4 accent-[#14161a]"
              />
              <span>Spalte „Kontrolliert“</span>
            </label>
            <div className="flex items-center gap-2">
              <label htmlFor="wpb-class-label" className="text-xs text-[#54504a]">
                Klasse/Bezeichnung:
              </label>
              <input
                id="wpb-class-label"
                type="text"
                placeholder={`z. B. ${grade}a`}
                value={classLabel}
                onChange={(e) => setClassLabel(e.target.value)}
                maxLength={24}
                className="w-24 rounded-md border border-[#c5bfb3] bg-white px-2 py-1 text-xs text-[#14161a] focus:border-[#14161a] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {Object.keys(overrides).length > 0 && (
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#c5bfb3] bg-white px-3 py-2 text-xs font-semibold text-[#14161a] hover:border-[#14161a]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Vorlage zurücksetzen</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#14161a] px-4 py-2 text-sm font-semibold text-[#faf8f4] hover:bg-[#2a2e35]"
            >
              <Printer className="h-4 w-4" aria-hidden="true" />
              <span>Wochenplan drucken / PDF</span>
            </button>
          </div>
        </div>
      </section>

      {/* Druckfertige DIN-A4-Vorschau */}
      <article
        id="wochenplan-print-area"
        aria-label="Druckvorschau Wochenplan"
        className="arbeitsblatt-page atelier-paper rounded-xl border border-[#c5bfb3] bg-white p-5 shadow-sm sm:p-8"
      >
        {/* Kopfzeile */}
        <header className="border-b-2 border-[#14161a] pb-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-[#54504a]">
                Stationen-Laufzettel · 5-Tage-Plan
              </p>
              <h2 className="mt-1 text-xl font-bold text-[#14161a] sm:text-2xl">
                {weekTitle.trim() || 'Wochenplan'}
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#14161a]">
              <span className="rounded border border-[#14161a] px-2.5 py-1">{displayClass}</span>
            </div>
          </div>

          <div className="mt-4 grid gap-3 text-sm sm:grid-cols-3">
            <div className="border-b border-[#7a746c] pb-1 sm:col-span-2">
              <span className="text-xs font-semibold text-[#54504a]">Name: </span>
            </div>
            <div className="flex items-end justify-between border-b border-[#7a746c] pb-1 text-xs text-[#54504a]">
              <span>
                {mandatoryCount} ● Pflicht{showStars ? ` · ${starCount} ★ Sternchen` : ''}
              </span>
              <span className="font-mono">ca. {totalMinutes} Min.</span>
            </div>
          </div>
        </header>

        {/* Tabelle */}
        <div className="wpb-table-wrap mt-5">
          <table className="wpb-sheet-table w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b-2 border-[#14161a] bg-[#f5f2eb] text-xs font-semibold uppercase tracking-[0.06em] text-[#14161a]">
                <th className="border border-[#c5bfb3] px-2.5 py-2.5">Tag</th>
                <th className="border border-[#c5bfb3] px-2.5 py-2.5">Aufgabe &amp; Fach</th>
                <th className="border border-[#c5bfb3] px-2 py-2.5 text-center">Pflicht/★</th>
                <th className="border border-[#c5bfb3] px-2 py-2.5 text-center">Erledigt</th>
                {showCheckedCol && (
                  <th className="border border-[#c5bfb3] px-2 py-2.5 text-center">Kontrolliert</th>
                )}
                <th className="no-print border border-[#c5bfb3] px-2.5 py-2.5 text-center">
                  Atelier-Link
                </th>
              </tr>
            </thead>
            <tbody>
              {items.map((item) => {
                const isMandatory = item.taskKind === 'mandatory'
                return (
                  <tr key={item.id} className="align-top">
                    <td className="border border-[#c5bfb3] px-2.5 py-3 font-semibold whitespace-nowrap text-[#14161a]">
                      <div>{item.day}</div>
                      <div className="mt-0.5 font-mono text-[11px] font-normal text-[#7a746c]">
                        {item.minutes} Min.
                      </div>
                    </td>
                    <td className="border border-[#c5bfb3] px-2.5 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="inline-block rounded border border-[#dcd7cd] bg-[#faf8f4] px-1.5 py-0.5 text-[11px] font-semibold text-[#14161a]">
                          {item.subject}
                        </span>
                        <span className="font-semibold text-[#14161a]">{item.topicTitle}</span>
                      </div>
                      <p className="mt-1 text-xs text-[#54504a]">{item.note}</p>

                      {/* Themenzeile frei tauschen (nur Bildschirm) */}
                      <div className="no-print mt-2">
                        <label className="sr-only" htmlFor={`swap-${item.id}`}>
                          Thema für {item.day} tauschen
                        </label>
                        <select
                          id={`swap-${item.id}`}
                          value={item.slug}
                          onChange={(e) => handleSwapTopic(item.id, e.target.value)}
                          className="w-full max-w-sm rounded-md border border-[#dcd7cd] bg-[#faf8f4] px-2 py-1 text-xs text-[#14161a] focus:border-[#14161a] focus:outline-none"
                        >
                          {topicOptions.map((opt) => (
                            <option key={opt.slug} value={opt.slug}>
                              {opt.subject}: {opt.title}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td className="border border-[#c5bfb3] px-2 py-3 text-center whitespace-nowrap">
                      <span
                        className="inline-flex items-center gap-1 rounded border border-[#dcd7cd] px-2 py-0.5 text-xs font-semibold text-[#14161a]"
                        title={isMandatory ? 'Pflichtaufgabe' : 'Sternchenaufgabe'}
                      >
                        <span aria-hidden="true">{isMandatory ? '●' : '★'}</span>
                        <span>{isMandatory ? 'Pflicht' : 'Sternchen'}</span>
                      </span>
                    </td>
                    <td className="border border-[#c5bfb3] px-2 py-3 text-center">
                      <span className="wpb-check-box" aria-label="Erledigt-Kästchen" />
                    </td>
                    {showCheckedCol && (
                      <td className="border border-[#c5bfb3] px-2 py-3 text-center">
                        <span className="wpb-check-box" aria-label="Kontrolliert-Kästchen" />
                      </td>
                    )}
                    <td className="no-print border border-[#c5bfb3] px-2.5 py-3 text-center whitespace-nowrap">
                      <a
                        href={item.generatorHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-[#14161a] bg-[#faf8f4] px-2.5 py-1.5 text-xs font-semibold text-[#14161a] hover:bg-[#14161a] hover:text-[#faf8f4]"
                      >
                        <span>Blatt erstellen</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Fußbereich: Selbsteinschätzung & Unterschriften */}
        <footer className="mt-6 space-y-5 border-t border-[#c5bfb3] pt-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <SelfCheckSmileys />
            <p className="text-[11px] text-[#54504a]">● Pflichtaufgabe · ★ Sternchenaufgabe</p>
          </div>

          <div className="grid gap-6 pt-2 sm:grid-cols-2">
            <div>
              <div className="h-8 border-b border-[#14161a]" />
              <p className="mt-1 text-xs text-[#54504a]">Unterschrift Eltern</p>
            </div>
            <div>
              <div className="h-8 border-b border-[#14161a]" />
              <p className="mt-1 text-xs text-[#54504a]">Unterschrift Lehrkraft</p>
            </div>
          </div>
        </footer>
      </article>
    </div>
  )
}
